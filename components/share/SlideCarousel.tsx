"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Download, Images } from "lucide-react";
import type { Devotional } from "@/types/devotional";
import { buildDevotionalSlides, type CarouselSlide } from "@/lib/slides";
import { formatDevotionalDate } from "@/lib/date";

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split(/\n+/);
  const lines: string[] = [];
  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/);
    let current = "";
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    lines.push("");
  }
  while (lines.length && lines[lines.length - 1] === "") lines.pop();
  return lines;
}

async function renderSlideToCanvasBlob(
  devotional: Devotional,
  slide: CarouselSlide
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d")!;

  // Background
  ctx.fillStyle = "#0A0A0A";
  ctx.fillRect(0, 0, 1080, 1350);

  // Gold Border
  ctx.strokeStyle = "#D4AF37";
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 1066, 1336);

  // Top GGRC Badge
  ctx.fillStyle = "#D4AF37";
  ctx.fillRect(72, 64, 110, 48);
  ctx.fillStyle = "#0A0A0A";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText("GGRC", 90, 96);

  // Day + Date
  ctx.fillStyle = "#D4AF37";
  ctx.font = "bold 20px sans-serif";
  ctx.fillText(
    `DAY ${devotional.dayNumber} · ${formatDevotionalDate(devotional.date).toUpperCase()}`,
    200,
    86
  );
  ctx.fillStyle = "#B0AEA8";
  ctx.font = "18px sans-serif";
  ctx.fillText("Grace Generation Revival Centre", 200, 112);

  // Slide Counter Pill (1 / N)
  const pillText = `${slide.index} / ${slide.total}`;
  ctx.strokeStyle = "#D4AF37";
  ctx.lineWidth = 2;
  ctx.strokeRect(890, 64, 118, 46);
  ctx.fillStyle = "#D4AF37";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText(pillText, 922, 95);

  // Tag
  let y = 240;
  ctx.fillStyle = "#D4AF37";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText(slide.tag, 72, y);
  y += 56;

  // Heading
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `bold ${slide.index === 1 ? 54 : 40}px Georgia, serif`;
  const headingLines = wrapText(ctx, slide.heading, 936);
  for (const line of headingLines) {
    ctx.fillText(line, 72, y);
    y += slide.index === 1 ? 64 : 50;
  }
  y += 24;

  // Body
  ctx.fillStyle = "#F7F5F0";
  const bodySize = slide.body.length > 320 ? 28 : 33;
  ctx.font = `${bodySize}px Georgia, serif`;
  const bodyLines = wrapText(ctx, slide.body, 936);
  for (const line of bodyLines) {
    if (y > 1140) break;
    if (line === "") {
      y += 22;
    } else {
      ctx.fillText(line, 72, y);
      y += bodySize + 16;
    }
  }

  // Subtext
  if (slide.subtext && y < 1180) {
    y += 18;
    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 22px sans-serif";
    const subLines = wrapText(ctx, slide.subtext, 936);
    for (const line of subLines) {
      ctx.fillText(line, 72, y);
      y += 32;
    }
  }

  // Footer
  ctx.strokeStyle = "#2A2720";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(72, 1235);
  ctx.lineTo(1008, 1235);
  ctx.stroke();

  ctx.fillStyle = "#B0AEA8";
  ctx.font = "20px sans-serif";
  ctx.fillText("Swipe for next slide →", 72, 1278);

  ctx.fillStyle = "#D4AF37";
  ctx.font = "bold 20px sans-serif";
  ctx.fillText(`/devotional/${devotional.slug}`, 540, 1278);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Could not generate slide image."));
    }, "image/png");
  });
}

export function SlideCarousel({ devotional }: { devotional: Devotional }) {
  const slides = useMemo(() => buildDevotionalSlides(devotional), [devotional]);
  const [current, setCurrent] = useState(0);
  const [downloadingAll, setDownloadingAll] = useState(false);

  const slide = slides[current];
  const bgImage = devotional.coverImage || "/images/devotionals/default-sanctuary.jpg";

  const downloadSlide = async (slideObj: CarouselSlide) => {
    let blob: Blob;
    try {
      const res = await fetch(`/api/slides/${devotional.slug}?slide=${slideObj.index}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      blob = await res.blob();
    } catch {
      // Instant client-side canvas fallback so downloading never fails
      blob = await renderSlideToCanvasBlob(devotional, slideObj);
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${devotional.slug}-slide-${slideObj.index}-of-${slides.length}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadAll = async () => {
    setDownloadingAll(true);
    try {
      for (const s of slides) {
        await downloadSlide(s);
        await new Promise((r) => setTimeout(r, 250));
      }
    } finally {
      setDownloadingAll(false);
    }
  };

  return (
    <section
      aria-label="Shareable devotional carousel"
      className="my-10 rounded-3xl border border-gold-500/40 bg-[var(--bg-surface)] p-5 sm:p-7"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-gold-700 dark:text-gold-400">
            <Images className="h-4 w-4" />
            WhatsApp Status Carousel ({slides.length} Slides)
          </div>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Split into numbered, easy-to-read cards (1–{slides.length}) so every line stays clear
            when posted.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadAll}
          disabled={downloadingAll}
          className="inline-flex items-center gap-2 rounded-xl bg-ink-950 px-4 py-2.5 text-xs font-bold text-gold-400 transition hover:bg-ink-800 disabled:opacity-60 dark:bg-gold-500 dark:text-ink-950"
        >
          <Download className="h-3.5 w-3.5" />
          {downloadingAll ? "Downloading..." : `Download All (${slides.length} PNGs)`}
        </button>
      </div>

      {/* Interactive Slide Card */}
      <div className="relative mx-auto max-w-md overflow-hidden rounded-2xl border-2 border-gold-500 bg-ink-950 text-white shadow-xl">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: `url('${bgImage}')` }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-ink-950/70 via-ink-950/85 to-ink-950"
        />

        <div className="relative z-10 flex min-h-[420px] flex-col justify-between p-6 sm:p-7">
          <div className="flex items-center justify-between">
            <span className="rounded-md bg-gold-500 px-2.5 py-1 text-[10px] font-extrabold tracking-wider text-ink-950">
              GGRC · DAY {devotional.dayNumber}
            </span>
            <span className="rounded-full border border-gold-500/60 px-3 py-0.5 text-xs font-bold text-gold-400">
              {slide.index} / {slide.total}
            </span>
          </div>

          <div className="my-5 space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-gold-400">
              {slide.tag}
            </p>
            <h3 className="font-serif text-xl font-bold leading-snug text-white sm:text-2xl">
              {slide.heading}
            </h3>
            <p className="whitespace-pre-line font-serif text-sm leading-relaxed text-ink-100 sm:text-base">
              {slide.body}
            </p>
            {slide.subtext && (
              <p className="pt-1 text-xs font-semibold text-gold-300">{slide.subtext}</p>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-ink-300">
            <span>Grace Generation Revival Centre</span>
            <button
              type="button"
              onClick={() => downloadSlide(slide)}
              className="inline-flex items-center gap-1 font-bold text-gold-400 hover:underline"
            >
              <Download className="h-3 w-3" />
              Save Slide {slide.index}
            </button>
          </div>
        </div>
      </div>

      {/* Carousel Controls */}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setCurrent((c) => Math.max(0, c - 1))}
          disabled={current === 0}
          aria-label="Previous slide"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] disabled:opacity-40 hover:border-gold-500"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {slides.map((s, idx) => (
            <button
              key={s.index}
              type="button"
              onClick={() => setCurrent(idx)}
              className={`h-8 min-w-[2rem] rounded-full px-2 text-xs font-bold transition ${
                idx === current
                  ? "bg-ink-950 text-gold-400 dark:bg-gold-500 dark:text-ink-950"
                  : "border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-gold-500"
              }`}
            >
              {s.index}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setCurrent((c) => Math.min(slides.length - 1, c + 1))}
          disabled={current === slides.length - 1}
          aria-label="Next slide"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] disabled:opacity-40 hover:border-gold-500"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}
