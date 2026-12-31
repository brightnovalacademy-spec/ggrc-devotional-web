import { NextResponse } from "next/server";
import { getDevotionalBySlug } from "@/lib/devotionals";
import { renderDevotionalPdf } from "@/lib/pdf";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const devotional = await getDevotionalBySlug(slug, false);

    if (!devotional) {
      return NextResponse.json({ error: "Devotional not found" }, { status: 404 });
    }

    const pdfBuffer = await renderDevotionalPdf(devotional);

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${devotional.slug}.pdf"`,
        "Cache-Control": "public, max-age=3600, s-maxage=86400",
      },
    });
  } catch (err) {
    console.error("PDF generation failed:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to generate PDF." },
      { status: 500 }
    );
  }
}
