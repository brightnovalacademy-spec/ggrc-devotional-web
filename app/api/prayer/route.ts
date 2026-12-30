import { NextResponse } from "next/server";
import { listPublishedTestimonies, savePrayerSubmission } from "@/lib/community";

export async function GET() {
  const testimonies = await listPublishedTestimonies();
  return NextResponse.json({ testimonies });
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    type?: string;
    name?: string;
    message?: string;
  };

  if (!body.message || body.message.trim().length < 5) {
    return NextResponse.json(
      { error: "Please share a message of at least 5 characters." },
      { status: 400 }
    );
  }

  const type = body.type === "testimony" ? "testimony" : "prayer";
  const saved = await savePrayerSubmission({
    type,
    name: body.name,
    message: body.message,
  });

  return NextResponse.json({ ok: true, item: saved });
}
