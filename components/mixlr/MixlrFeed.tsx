"use client";

import { useState } from "react";
import { Clock, Headphones, Play, Radio, ExternalLink } from "lucide-react";
import type { MixlrRecording } from "@/lib/mixlr";

function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return "";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m} min`;
}

function formatDate(iso: string): string {
  if (!iso) return "";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(dt);
}

export function MixlrFeed({
  slug,
  recordings,
}: {
  slug: string;
  recordings: MixlrRecording[];
}) {
  const [active, setActive] = useState<MixlrRecording | null>(recordings[0] ?? null);

  return (
    <div className="space-y-10">
      {/* Live Broadcast Player */}
      <section className="overflow-hidden rounded-3xl border border-gold-500/45 bg-ink-950 p-6 text-white shadow-xl sm:p-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-gold-400">
            <Radio className="h-4 w-4" />
            Live Audio Stream · Mixlr
          </div>
          <a
            href={`https://${slug}.mixlr.com`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-200 hover:text-gold-400"
          >
            Open on Mixlr
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-black">
          <iframe
            src={`https://${slug}.mixlr.com/embed`}
            title="Grace Generation Revival Centre Live Audio"
            height="200"
            width="100%"
            className="w-full border-0"
          />
        </div>
      </section>

      {/* Active Recording Player */}
      {active && (
        <section className="rounded-3xl border border-gold-500/40 bg-[var(--bg-surface)] p-6 shadow-sm sm:p-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-gold-700 dark:text-gold-400">
              <Headphones className="h-4 w-4" />
              Playing Recording · {formatDate(active.createdAt)}
            </span>
            {active.durationSeconds > 0 && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)]">
                <Clock className="h-3.5 w-3.5" />
                {formatDuration(active.durationSeconds)}
              </span>
            )}
          </div>

          <h2 className="font-serif text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
            {active.title}
          </h2>
          {active.description && (
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{active.description}</p>
          )}

          <audio
            key={active.id}
            controls
            src={active.audioUrl}
            className="mt-4 w-full"
            preload="metadata"
          />
        </section>
      )}

      {/* Recordings Feed */}
      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-bold text-[var(--text-primary)]">
          Recent Audio Recordings ({recordings.length})
        </h2>

        {recordings.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-8 text-center text-sm text-[var(--text-secondary)]">
            No public recordings found yet on Mixlr.
          </div>
        ) : (
          <div className="grid gap-3">
            {recordings.map((rec) => {
              const isSelected = active?.id === rec.id;
              return (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => setActive(rec)}
                  className={`group flex items-center justify-between gap-4 rounded-2xl border p-4 text-left transition sm:p-5 ${
                    isSelected
                      ? "border-gold-500 bg-[var(--bg-surface)] ring-1 ring-gold-500"
                      : "border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-gold-500"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition ${
                        isSelected
                          ? "bg-gold-500 text-ink-950"
                          : "bg-ink-950 text-gold-400 group-hover:bg-gold-500 group-hover:text-ink-950"
                      }`}
                    >
                      <Play className="ml-0.5 h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-serif text-base font-bold text-[var(--text-primary)] sm:text-lg">
                        {rec.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                        {formatDate(rec.createdAt)}
                        {rec.durationSeconds > 0 ? ` · ${formatDuration(rec.durationSeconds)}` : ""}
                      </p>
                    </div>
                  </div>

                  <span className="shrink-0 text-xs font-bold text-gold-700 dark:text-gold-400">
                    {isSelected ? "Selected" : "Listen"}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
