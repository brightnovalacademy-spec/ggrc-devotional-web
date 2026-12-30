"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, PenLine } from "lucide-react";
import {
  getAllNotes,
  getSavedBookmarks,
  type DevotionalNote,
  type SavedDevotionalMeta,
} from "@/lib/reader-journal";
import { formatDevotionalDate } from "@/lib/date";
import { StreakBadge } from "@/components/reader/StreakBadge";

export default function SavedPage() {
  const [bookmarks, setBookmarks] = useState<SavedDevotionalMeta[]>([]);
  const [notes, setNotes] = useState<DevotionalNote[]>([]);

  useEffect(() => {
    setBookmarks(getSavedBookmarks());
    setNotes(
      Object.values(getAllNotes()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    );
  }, []);

  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-gold-700 dark:text-gold-400">
            Personal Walk
          </span>
          <h1 className="font-serif text-3xl font-bold text-[var(--text-primary)]">
            Saved Devotionals &amp; Journal
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Your bookmarks and reflection notes are stored privately on this device.
          </p>
        </div>
        <StreakBadge />
      </header>

      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-gold-700 dark:text-gold-400">
          <Bookmark className="h-4 w-4" />
          Bookmarked Devotionals ({bookmarks.length})
        </h2>
        {bookmarks.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[var(--border-subtle)] p-6 text-sm text-[var(--text-secondary)]">
            No saved devotionals yet. Tap <strong>Save Devotional</strong> on any daily reading.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {bookmarks.map((b) => (
              <Link
                key={b.slug}
                href={`/devotional/${b.slug}`}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 transition hover:border-gold-500"
              >
                <span className="text-xs font-bold text-gold-700 dark:text-gold-400">
                  Day {b.dayNumber} · {b.leadScriptureRef}
                </span>
                <h3 className="mt-1 font-serif text-lg font-bold text-[var(--text-primary)]">
                  {b.title}
                </h3>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  {formatDevotionalDate(b.date)}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-gold-700 dark:text-gold-400">
          <PenLine className="h-4 w-4" />
          My Reflection Notes ({notes.length})
        </h2>
        {notes.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[var(--border-subtle)] p-6 text-sm text-[var(--text-secondary)]">
            No journal notes yet.
          </p>
        ) : (
          <div className="grid gap-4">
            {notes.map((n) => (
              <Link
                key={n.slug}
                href={`/devotional/${n.slug}`}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 transition hover:border-gold-500"
              >
                <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                  <span className="font-bold text-gold-700 dark:text-gold-400">{n.title}</span>
                  <span>{formatDevotionalDate(n.date)}</span>
                </div>
                <p className="mt-2 whitespace-pre-line font-serif text-base text-[var(--text-primary)]">
                  {n.note}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
