import { NextResponse } from "next/server";
import { getDevotionalBySlug } from "@/lib/devotionals";
import { buildDevotionalSlides } from "@/lib/slides";
import { renderSlideImageResponse } from "@/lib/slide-image";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const devotional = await getDevotionalBySlug(slug, false);
  if (!devotional) {
    return NextResponse.json({ error: "Devotional not found" }, { status: 404 });
  }

  const slides = buildDevotionalSlides(devotional);
  const { searchParams } = new URL(req.url);

  if (searchParams.get("meta") === "1") {
    return NextResponse.json({ totalSlides: slides.length, slides });
  }

  const slideParam = Number(searchParams.get("slide") || "1");
  const slideIndex = Math.min(Math.max(1, slideParam), slides.length) - 1;
  const slide = slides[slideIndex];

  return renderSlideImageResponse(devotional, slide);
}
