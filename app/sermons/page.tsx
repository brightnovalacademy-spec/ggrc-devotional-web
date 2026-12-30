import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calendar, Mic, Radio, Youtube } from "lucide-react";
import { listSermons } from "@/lib/sermons";
import { formatDevotionalDate } from "@/lib/date";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Pastor's Sermons",
  description:
    "Read sermon notes, watch YouTube replays, and listen on Mixlr from Pastor Oyekunle Julius Oyewale at Grace Generation Revival Centre.",
};

export default async function SermonsPage() {
  const sermons = await listSermons();

  return (
    <div className="space-y-8">
      <header className="space-y-2 border-b border-[var(--border-subtle)] pb-6">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-gold-700 dark:text-gold-400">
          <Mic className="h-4 w-4" />
          Word Archive · Pastor Oyekunle Julius Oyewale
        </span>
        <h1 className="font-serif text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
          Sermons &amp; Messages
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Saved sermon teachings, notes, YouTube videos, and Mixlr audio messages for every day.
        </p>
      </header>

      {sermons.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--border-subtle)] p-10 text-center">
          <p className="font-serif text-xl font-semibold text-[var(--text-primary)]">
            No sermons uploaded yet.
          </p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Pastors &amp; Admins can upload daily sermons from Team Admin → Sermons.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {sermons.map((s) => (
            <Link
              key={s.id}
              href={`/sermons/${s.slug}`}
              className="group overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-sm transition hover:-translate-y-0.5 hover:border-gold-500"
            >
              <div className="relative h-48 w-full overflow-hidden bg-ink-950">
                <img
                  src={s.coverImage || "/images/devotionals/default-sanctuary.jpg"}
                  alt={s.title}
                  className="h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/50 to-transparent" />
                <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
                  {s.youtubeUrl && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-600/90 px-2.5 py-0.5 text-[10px] font-bold text-white">
                      <Youtube className="h-3 w-3" /> Video
                    </span>
                  )}
                  {s.mixlrUrl && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-gold-500 px-2.5 py-0.5 text-[10px] font-bold text-ink-950">
                      <Radio className="h-3 w-3" /> Mixlr
                    </span>
                  )}
                </div>
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  {s.scripture && (
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gold-400">
                      {s.scripture}
                    </p>
                  )}
                  <h2 className="mt-1 font-serif text-xl font-bold leading-snug">{s.title}</h2>
                </div>
              </div>
              <div className="flex items-center justify-between px-5 py-3.5 text-xs text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-gold-600" />
                  {formatDevotionalDate(s.date)}
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-gold-700 dark:text-gold-400">
                  Read Sermon <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
