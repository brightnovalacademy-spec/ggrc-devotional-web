import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rawRef = searchParams.get("ref")?.trim();

  if (!rawRef) {
    return NextResponse.json({ error: "Missing scripture reference." }, { status: 400 });
  }

  // Normalize en-dash / em-dash to hyphen for bible-api.com
  const normalized = rawRef
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ")
    .replace(/^Second\s+/i, "2 ")
    .replace(/^First\s+/i, "1 ")
    .replace(/^Third\s+/i, "3 ");

  try {
    const res = await fetch(
      `https://bible-api.com/${encodeURIComponent(normalized)}?translation=kjv`,
      { next: { revalidate: 86400 } }
    );

    if (!res.ok) {
      return NextResponse.json(
        { error: `Could not find "${rawRef}" in KJV.` },
        { status: 404 }
      );
    }

    const data = await res.json();
    return NextResponse.json(data, {
      headers: { "Cache-Control": "public, max-age=86400, s-maxage=86400" },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to load Bible passage right now." },
      { status: 502 }
    );
  }
}
