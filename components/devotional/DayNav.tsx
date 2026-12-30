import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Devotional } from "@/types/devotional";

export function DayNav({
  prev,
  next,
}: {
  prev: Devotional | null;
  next: Devotional | null;
}) {
  if (!prev && !next) return null;

  return (
    <nav
      aria-label="Previous and next devotional"
      className="my-8 grid grid-cols-1 gap-3 border-t border-[var(--border-subtle)] pt-6 sm:grid-cols-2"
    >
      {prev ? (
        <Link
          href={`/devotional/${prev.slug}`}
          className="group flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 transition hover:border-gold-500"
        >
          <ArrowLeft className="h-4 w-4 shrink-0 text-gold-600 transition group-hover:-translate-x-0.5 dark:text-gold-400" />
          <div className="min-w-0">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Previous · Day {prev.dayNumber}
            </span>
            <span className="block truncate font-serif text-sm font-semibold text-[var(--text-primary)]">
              {prev.title}
            </span>
          </div>
        </Link>
      ) : (
        <div />
      )}

      {next ? (
        <Link
          href={`/devotional/${next.slug}`}
          className="group flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 text-right transition hover:border-gold-500"
        >
          <div className="min-w-0 flex-1">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Next · Day {next.dayNumber}
            </span>
            <span className="block truncate font-serif text-sm font-semibold text-[var(--text-primary)]">
              {next.title}
            </span>
          </div>
          <ArrowRight className="h-4 w-4 shrink-0 text-gold-600 transition group-hover:translate-x-0.5 dark:text-gold-400" />
        </Link>
      ) : (
        <div />
      )}
    </nav>
  );
}
