"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Check, PenLine } from "lucide-react";
import type { Devotional } from "@/types/devotional";
import {
  getNoteForSlug,
  isBookmarked,
  saveNoteForSlug,
  toggleBookmark,
} from "@/lib/reader-journal";

export function JournalAndBookmark({ devotional }: { devotional: Devotional }) {
  const [saved, setSaved] = useState(false);
  const [note, setNote] = useState("");
  const [justSavedNote, setJustSavedNote] = useState(false);

  useEffect(() => {
    setSaved(isBookmarked(devotional.slug));
    setNote(getNoteForSlug(devotional.slug));
  }, [devotional.slug]);

  const handleToggleBookmark = () => {
    const next = toggleBookmark({
      slug: devotional.slug,
      title: devotional.title,
      date: devotional.date,
      dayNumber: devotional.dayNumber,
      leadScriptureRef: devotional.leadScriptureRef,
    });
    setSaved(next);
  };

  const handleSaveNote = () => {
    saveNoteForSlug(devotional.slug, devotional.title, devotional.date, note);
    setJustSavedNote(true);
    setTimeout(() => setJustSavedNote(false), 2000);
  };

  return (
    <section
      aria-label="Personal reflection journal and bookmark"
      className="my-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-gold-700 dark:text-gold-400">
          <PenLine className="h-4 w-4" />
          My Personal Journal
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleBookmark}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-bold transition ${
              saved
                ? "border-gold-500 bg-gold-500 text-ink-950"
                : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-gold-500"
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" fill={saved ? "currentColor" : "none"} />
            {saved ? "Saved" : "Save Devotional"}
          </button>

          <Link
            href="/saved"
            className="text-xs font-semibold text-[var(--text-secondary)] hover:text-gold-600 dark:hover:text-gold-400"
          >
            View All Saved →
          </Link>
        </div>
      </div>

      <textarea
        rows={3}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Write your personal reflection, prayer point, or what God spoke to you today (saved privately on this device)..."
        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-gold-500 focus:outline-none"
      />

      <div className="mt-3 flex items-center justify-between">
        <span className="text-[11px] text-[var(--text-secondary)]">
          Stored privately on your device · No account required
        </span>
        <button
          type="button"
          onClick={handleSaveNote}
          className="inline-flex items-center gap-1.5 rounded-xl bg-ink-950 px-4 py-2 text-xs font-bold text-gold-400 transition hover:bg-ink-800 dark:bg-gold-500 dark:text-ink-950"
        >
          {justSavedNote ? <Check className="h-3.5 w-3.5" /> : null}
          {justSavedNote ? "Note Saved" : "Save Note"}
        </button>
      </div>
    </section>
  );
}
