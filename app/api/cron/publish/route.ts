import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { publishScheduledDueDevotionals } from "@/lib/devotionals";

export async function GET(req: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const publishedSlugs = await publishScheduledDueDevotionals();

  if (publishedSlugs.length > 0) {
    revalidatePath("/");
    revalidatePath("/archive");
    for (const slug of publishedSlugs) {
      revalidatePath(`/devotional/${slug}`);
    }
  }

  return NextResponse.json({
    ok: true,
    publishedCount: publishedSlugs.length,
    publishedSlugs,
  });
}
