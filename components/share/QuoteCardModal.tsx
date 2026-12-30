"use client";

import { useState } from "react";
import { Download, Quote, X } from "lucide-react";

async function renderQuoteCardPng(
  quote: string,
  title: string,
  scriptureRef: string,
  slug: string
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#0A0A0A";
  ctx.fillRect(0, 0, 1080, 1080);

  ctx.strokeStyle = "#D4AF37";
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 1066, 1066);

  // Header
  ctx.fillStyle = "#D4AF37";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText("GRACE GENERATION REVIVAL CENTRE", 80, 100);

  ctx.fillStyle = "#B0AEA8";
  ctx.font = "20px sans-serif";
  ctx.fillText(`${title} · ${scriptureRef} (KJV)`, 80, 136);

  // Big Quote Mark
  ctx.fillStyle = "#D4AF37";
  ctx.font = "bold 120px Georgia, serif";
  ctx.fillText("“", 72, 290);

  // Wrapped Quote
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "italic 44px Georgia, serif";
  const words = quote.trim().split(/\s+/);
  let line = "";
  let y = 340;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 920 && line) {
      ctx.fillText(line, 80, y);
      line = w;
      y += 62;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 80, y);

  // Footer
  ctx.strokeStyle = "#2A2720";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(80, 940);
  ctx.lineTo(1000, 940);
  ctx.stroke();

  ctx.fillStyle = "#D4AF37";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText(`/devotional/${slug}`, 80, 990);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Canvas failed"));
    }, "image/png");
  });
}

export function QuoteCardButton({
  quote,
  title,
  scriptureRef,
  slug,
}: {
  quote: string;
  title: string;
  scriptureRef: string;
  slug: string;
}) {
  const [open, setOpen] = useState(false);

  const handleDownload = async () => {
    const blob = await renderQuoteCardPng(quote, title, scriptureRef, slug);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug}-quote.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Share as quote image"
        className="ml-2 inline-flex shrink-0 items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2 py-0.5 text-[11px] font-semibold text-gold-700 transition hover:border-gold-500 dark:text-gold-400"
      >
        <Quote className="h-3 w-3" />
        Quote Card
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md space-y-4 rounded-3xl border-2 border-gold-500 bg-ink-950 p-6 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-gold-400">
                GGRC Quote Card
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full p-1 text-ink-300 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-2xl border border-gold-500/40 bg-black p-6">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-400">
                {title} · {scriptureRef}
              </p>
              <p className="mt-4 font-serif text-xl italic leading-relaxed text-white">
                &ldquo;{quote}&rdquo;
              </p>
            </div>

            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gold-500 py-3 text-sm font-bold text-ink-950 hover:bg-gold-400"
            >
              <Download className="h-4 w-4" />
              Download Quote Image (PNG)
            </button>
          </div>
        </div>
      )}
    </>
  );
}
