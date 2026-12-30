import { NextResponse } from "next/server";
import { saveVolunteerSignup } from "@/lib/volunteer";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    opportunityId?: string;
    opportunityTitle?: string;
    name?: string;
    phone?: string;
    note?: string;
  };

  if (!body.opportunityId || !body.name?.trim() || !body.phone?.trim()) {
    return NextResponse.json(
      { error: "Name and phone/WhatsApp number are required." },
      { status: 400 }
    );
  }

  const saved = await saveVolunteerSignup({
    opportunityId: body.opportunityId,
    opportunityTitle: body.opportunityTitle || body.opportunityId,
    name: body.name,
    phone: body.phone,
    note: body.note,
  });

  return NextResponse.json({ ok: true, item: saved });
}
