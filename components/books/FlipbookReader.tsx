"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Download, Loader2, ZoomIn, ZoomOut } from "lucide-react";

interface PdfJsLib {
  GlobalWorkerOptions: { workerSrc: string };
  getDocument: (url: string) => { promise: Promise<PdfDocumentProxy> };
}

interface PdfDocumentProxy {
  numPages: number;
  getPage: (pageNumber: number) => Promise<PdfPageProxy>;
}

interface PdfPageProxy {
  getViewport: (opts: { scale: number }) => { width: number; height: number };
  render: (opts: {
    canvasContext: CanvasRenderingContext2D;
    viewport: { width: number; height: number };
  }) => { promise: Promise<void> };
}

export function FlipbookReader({ pdfUrl, title }: { pdfUrl: string; title: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [pdfDoc, setPdfDoc] = useState<PdfDocumentProxy | null>(null);
  const [pageNum, setPageNum] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [scale, setScale] = useState(1.25);
  const [loading, setLoading] = useState(true);
  const [fallbackIframe, setFallbackIframe] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        setLoading(true);
        const dynamicImport = new Function("url", "return import(url)") as (
          url: string
        ) => Promise<PdfJsLib>;
        const mod = await dynamicImport(
          "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.8.69/pdf.min.mjs"
        );

        mod.GlobalWorkerOptions.workerSrc =
          "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.8.69/pdf.worker.min.mjs";

        const doc = await mod.getDocument(pdfUrl).promise;
        if (cancelled) return;
        setPdfDoc(doc);
        setNumPages(doc.numPages);
        setPageNum(1);
      } catch {
        if (!cancelled) setFallbackIframe(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    init();
    return () => {
      cancelled = true;
    };
  }, [pdfUrl]);

  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;
    let cancelled = false;

    async function renderPage() {
      const page = await pdfDoc!.getPage(pageNum);
      if (cancelled || !canvasRef.current) return;
      const viewport = page.getViewport({ scale });
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvasContext: ctx, viewport }).promise;
    }

    renderPage();
    return () => {
      cancelled = true;
    };
  }, [pdfDoc, pageNum, scale]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setPageNum((p) => Math.min(numPages || 1, p + 1));
      if (e.key === "ArrowLeft") setPageNum((p) => Math.max(1, p - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [numPages]);

  if (fallbackIframe) {
    return (
      <div className="space-y-3">
        <iframe
          src={pdfUrl}
          title={title}
          className="h-[75vh] w-full rounded-2xl border border-gold-500/40 bg-white"
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold-500/40 bg-ink-950 px-4 py-3 text-white">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPageNum((p) => Math.max(1, p - 1))}
            disabled={pageNum <= 1}
            className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold disabled:opacity-40 hover:bg-gold-500 hover:text-ink-950"
          >
            <ChevronLeft className="h-4 w-4" />
            Prev Page
          </button>

          <span className="px-2 text-xs font-bold text-gold-400">
            Page {pageNum} of {numPages || "..."}
          </span>

          <button
            type="button"
            onClick={() => setPageNum((p) => Math.min(numPages || 1, p + 1))}
            disabled={!numPages || pageNum >= numPages}
            className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold disabled:opacity-40 hover:bg-gold-500 hover:text-ink-950"
          >
            Next Page
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setScale((s) => Math.max(0.75, +(s - 0.2).toFixed(2)))}
            aria-label="Zoom out"
            className="rounded-lg bg-white/10 p-2 hover:bg-white/20"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setScale((s) => Math.min(2.25, +(s + 0.2).toFixed(2)))}
            aria-label="Zoom in"
            className="rounded-lg bg-white/10 p-2 hover:bg-white/20"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <a
            href={pdfUrl}
            download
            className="inline-flex items-center gap-1.5 rounded-xl bg-gold-500 px-3.5 py-1.5 text-xs font-bold text-ink-950 hover:bg-gold-400"
          >
            <Download className="h-3.5 w-3.5" />
            PDF
          </a>
        </div>
      </div>

      {/* Book Page Surface */}
      <div className="flex min-h-[520px] items-center justify-center overflow-x-auto rounded-3xl border-2 border-gold-500/35 bg-ink-900 p-4 shadow-2xl sm:p-8">
        {loading ? (
          <div className="flex flex-col items-center gap-3 text-sm text-gold-300">
            <Loader2 className="h-7 w-7 animate-spin text-gold-400" />
            <span>Opening flipbook...</span>
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            onClick={() => {
              if (pageNum < numPages) setPageNum((p) => p + 1);
            }}
            title="Click page to flip forward"
            className="max-w-full cursor-pointer rounded-lg bg-white shadow-2xl"
          />
        )}
      </div>
    </div>
  );
}
