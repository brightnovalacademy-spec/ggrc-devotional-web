import Link from "next/link";
import { Calendar, BookOpen } from "lucide-react";
import type { Devotional } from "@/types/devotional";
import { formatDevotionalDate } from "@/lib/date";
import { TextSizeControl } from "@/components/reader/TextSizeControl";

export function DevotionalHeader({ devotional }: { devotional: Devotional }) {
  const coverImage = devotional.coverImage || "/images/devotionals/default-sanctuary.jpg";

  return (
    <header className="space-y-5 border-b border-[var(--border-subtle)] pb-6">
      {/* Sermon Background Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-gold-500/45 bg-royal-950 text-white shadow-xl">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('${coverImage}')` }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-royal-950 via-royal-900/78 to-royal-950/40"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(212,175,55,0.22),transparent_55%)]"
        />

        <div className="relative z-10 space-y-4 p-6 sm:p-8">
          {(devotional.seriesTitle || devotional.monthlyTheme) && (
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-gold-300">
              {devotional.seriesTitle && <span>{devotional.seriesTitle}</span>}
              {devotional.seriesTitle && devotional.monthlyTheme && <span>·</span>}
              {devotional.monthlyTheme && (
                <span className="text-ink-200">{devotional.monthlyTheme}</span>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/50 bg-ink-950/70 px-3 py-1 text-gold-300 backdrop-blur-sm">
              <BookOpen className="h-3.5 w-3.5 text-gold-400" />
              Day {devotional.dayNumber}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-ink-100 backdrop-blur-sm">
              <Calendar className="h-3.5 w-3.5 text-gold-400" />
              {formatDevotionalDate(devotional.date)}
            </span>
          </div>

          <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl md:text-5xl">
            {devotional.title}
          </h1>
        </div>
      </div>

      {/* Topics + Reader Text Size Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {devotional.topics.map((topic) => (
            <Link
              key={topic}
              href={`/topics/${encodeURIComponent(topic.toLowerCase())}`}
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium capitalize text-[var(--text-secondary)] transition hover:border-gold-500 hover:text-gold-700 dark:hover:text-gold-400"
            >
              #{topic}
            </Link>
          ))}
        </div>

        <TextSizeControl />
      </div>
    </header>
  );
}
