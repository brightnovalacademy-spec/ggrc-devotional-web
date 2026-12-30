import Link from "next/link";
import { ArrowLeft, Calendar, Lock } from "lucide-react";
import type { Devotional } from "@/types/devotional";
import { formatDevotionalDate } from "@/lib/date";

export function LockedDevotionalCard({ devotional }: { devotional: Devotional }) {
  return (
    <div className="mx-auto max-w-xl py-8">
      <div className="overflow-hidden rounded-3xl border border-gold-500/45 bg-ink-950 p-8 text-center text-white shadow-2xl sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold-500/50 bg-gold-500/15 text-gold-400">
          <Lock className="h-7 w-7" />
        </div>

        <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-gold-400">
          {devotional.seriesTitle || "GGRC Daily Devotional"} · Day {devotional.dayNumber}
        </p>

        <h1 className="mt-2 font-serif text-2xl font-bold text-white sm:text-3xl">
          This Sermon Unlocks on Its Day
        </h1>

        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-200">
          To help the church family walk together day by day, this devotional remains locked until
          its scheduled morning. Once unlocked, it stays open forever.
        </p>

        <div className="mx-auto mt-6 inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-white/5 px-4 py-2 text-xs font-semibold text-gold-300">
          <Calendar className="h-4 w-4 text-gold-400" />
          Unlocks: {formatDevotionalDate(devotional.date)}
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-5 py-3 text-xs font-bold text-ink-950 transition hover:bg-gold-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Read Today&apos;s Devotional
          </Link>
          <Link
            href="/archive"
            className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-xs font-semibold text-white transition hover:border-gold-400"
          >
            Browse Past Days
          </Link>
        </div>
      </div>
    </div>
  );
}
