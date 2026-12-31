import { NextResponse } from "next/server";
import { listDevotionalsByMonth } from "@/lib/devotionals";
import { renderMonthlyPdfBooklet } from "@/lib/pdf";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ month: string }> }
) {
  try {
    const { month } = await params;
    if (!/^\d{4}-\d{2}$/.test(month)) {
      return NextResponse.json({ error: "Invalid month format (YYYY-MM)." }, { status: 400 });
    }

    const items = await listDevotionalsByMonth(month);
    if (items.length === 0) {
      return NextResponse.json({ error: "No unlocked devotionals for this month." }, { status: 404 });
    }

    const pdfBuffer = await renderMonthlyPdfBooklet(month, items);

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="ggrc-devotional-${month}.pdf"`,
        "Cache-Control": "public, max-age=3600, s-maxage=86400",
      },
    });
  } catch (err) {
    console.error("Monthly PDF generation failed:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to generate monthly PDF." },
      { status: 500 }
    );
  }
}
