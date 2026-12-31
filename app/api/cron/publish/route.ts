import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getTodayDevotional, publishScheduledDueDevotionals } from "@/lib/devotionals";
import { sendDailyDevotionalPush } from "@/lib/push";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const cronSecret = process.env.CRON_SECRET?.trim();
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

    // Automatically send 6:00 AM Africa/Lagos morning push notification to all PWA subscribers
    const today = await getTodayDevotional();
    const pushResult = today
      ? await sendDailyDevotionalPush(today)
      : { sent: 0, removed: 0, configured: false };

    return NextResponse.json({
      ok: true,
      publishedCount: publishedSlugs.length,
      publishedSlugs,
      push: pushResult,
      todayTitle: today?.title ?? null,
    });
  } catch (err) {
    console.error("Cron publish failed:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Cron job failed." },
      { status: 500 }
    );
  }
}
