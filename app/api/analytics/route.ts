import { NextResponse } from "next/server";
import { logAnalyticsEvent } from "@/lib/community";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    event?: string;
    slug?: string;
    src?: string;
  };

  if (!body.event) {
    return NextResponse.json({ error: "Missing event." }, { status: 400 });
  }

  await logAnalyticsEvent({
    event: body.event,
    slug: body.slug ?? null,
    src: body.src || "direct",
    createdAt: new Date().toISOString(),
  });

  return NextResponse.json({ ok: true });
}
