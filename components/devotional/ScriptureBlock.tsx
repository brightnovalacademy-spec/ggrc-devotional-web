"use client";

import { BookOpen } from "lucide-react";
import { useBibleModal } from "@/components/bible/BibleModalProvider";

export function ScriptureBlock({
  reference,
  text,
  additionalRefs,
}: {
  reference: string;
  text: string;
  additionalRefs?: string[];
}) {
  const { openVerse } = useBibleModal();

  return (
    <div className="my-6 space-y-3">
      <blockquote className="rounded-2xl border border-gold-500/35 bg-[var(--bg-surface)] p-5 sm:p-6">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-[0.14em] text-gold-700 dark:text-gold-400">
            Lead Text · KJV
          </span>
          <button
            type="button"
            onClick={() => openVerse(reference)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-gold-700 underline decoration-gold-500/50 underline-offset-2 transition hover:text-gold-600 dark:text-gold-400"
          >
            <BookOpen className="h-3.5 w-3.5" />
            {reference}
          </button>
        </div>
        <p className="font-serif text-lg italic leading-relaxed text-[var(--text-primary)] sm:text-xl">
          &ldquo;{text}&rdquo;
        </p>
        <footer className="mt-3 text-right">
          <button
            type="button"
            onClick={() => openVerse(reference)}
            className="text-sm font-semibold text-gold-700 hover:underline dark:text-gold-400"
          >
            — {reference} (Read Chapter)
          </button>
        </footer>
      </blockquote>

      {additionalRefs && additionalRefs.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-3">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-gold-700 dark:text-gold-400">
            Additional Reading:
          </span>
          {additionalRefs.map((ref) => (
            <button
              key={ref}
              type="button"
              onClick={() => openVerse(ref)}
              className="rounded-md border border-transparent bg-[var(--bg-surface)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-gold-500 hover:text-gold-700 dark:hover:text-gold-400"
            >
              {ref}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
