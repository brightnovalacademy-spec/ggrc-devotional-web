import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  const authHeader = req.headers.get("authorization");

  if (secret && authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as { slug?: string };

  revalidatePath("/");
  revalidatePath("/archive");
  if (body.slug) {
    revalidatePath(`/devotional/${body.slug}`);
  }

  return NextResponse.json({ revalidated: true, slug: body.slug ?? null });
}
