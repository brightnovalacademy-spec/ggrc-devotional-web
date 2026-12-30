"use client";

import { useState } from "react";
import { ExternalLink, Play, Radio } from "lucide-react";
import type { YouTubeLiveStatus, YouTubeVideo } from "@/lib/youtube";

function formatVideoDate(iso: string): string {
  if (!iso) return "";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(dt);
}

export function VideoFeedGrid({
  videos,
  liveStatus,
}: {
  videos: YouTubeVideo[];
  liveStatus?: YouTubeLiveStatus;
}) {
  const initialVideo: YouTubeVideo | null =
    liveStatus?.isLive && liveStatus.videoId
      ? {
          id: liveStatus.videoId,
          title: liveStatus.title || "Live Broadcast",
          url: liveStatus.watchUrl || `https://www.youtube.com/watch?v=${liveStatus.videoId}`,
          thumbnail: `https://i.ytimg.com/vi/${liveStatus.videoId}/hqdefault.jpg`,
          publishedAt: new Date().toISOString(),
          description: "",
        }
      : videos[0] ?? null;

  const [active, setActive] = useState<YouTubeVideo | null>(initialVideo);
  const isWatchingLive = Boolean(
    liveStatus?.isLive && liveStatus.videoId && active?.id === liveStatus.videoId
  );

  if (!active) {
    return (
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-secondary)]">
        No videos found yet on this channel.
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Live Banner when a YouTube livestream is active */}
      {liveStatus?.isLive && liveStatus.videoId && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-500/50 bg-red-600/15 px-5 py-4 text-sm">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-red-600" />
            </span>
            <span className="font-bold text-[var(--text-primary)]">
              LIVE NOW: {liveStatus.title || "GGRC Live Broadcast"}
            </span>
          </div>

          {!isWatchingLive && (
            <button
              type="button"
              onClick={() =>
                setActive({
                  id: liveStatus.videoId!,
                  title: liveStatus.title || "Live Broadcast",
                  url:
                    liveStatus.watchUrl ||
                    `https://www.youtube.com/watch?v=${liveStatus.videoId}`,
                  thumbnail: `https://i.ytimg.com/vi/${liveStatus.videoId}/hqdefault.jpg`,
                  publishedAt: new Date().toISOString(),
                  description: "",
                })
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-500"
            >
              <Radio className="h-3.5 w-3.5" />
              Switch to Live Stream
            </button>
          )}
        </div>
      )}

      {/* Featured Player */}
      <section className="overflow-hidden rounded-3xl border border-gold-500/45 bg-ink-950 text-white shadow-2xl">
        <div className="aspect-video w-full bg-black">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${active.id}?rel=0`}
            title={active.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 p-6 sm:p-8">
          <div className="max-w-2xl space-y-1.5">
            {isWatchingLive ? (
              <span className="inline-flex items-center gap-2 rounded-full bg-red-600 px-3 py-0.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white">
                <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
                Live Broadcast Ongoing
              </span>
            ) : (
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-gold-400">
                Now Playing · {formatVideoDate(active.publishedAt)}
              </span>
            )}
            <h2 className="font-serif text-xl font-bold text-white sm:text-2xl">
              {active.title}
            </h2>
          </div>

          <a
            href={active.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-gold-500/50 bg-gold-500/10 px-4 py-2.5 text-xs font-bold text-gold-300 transition hover:bg-gold-500 hover:text-ink-950"
          >
            Watch on YouTube
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </section>

      {/* Latest Uploads Grid */}
      {videos.length > 0 && (
        <section className="space-y-5">
          <h2 className="font-serif text-2xl font-bold text-[var(--text-primary)]">
            Recent Sermons &amp; Uploads
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((video) => {
              const isSelected = video.id === active.id;
              return (
                <button
                  key={video.id}
                  type="button"
                  onClick={() => {
                    setActive(video);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className={`group overflow-hidden rounded-2xl border text-left transition ${
                    isSelected
                      ? "border-gold-500 bg-[var(--bg-surface)] ring-1 ring-gold-500"
                      : "border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-gold-500"
                  }`}
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-ink-950">
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition group-hover:opacity-100">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gold-500 text-ink-950 shadow-lg">
                        <Play className="ml-0.5 h-5 w-5" />
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1.5 p-4">
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-gold-700 dark:text-gold-400">
                      {formatVideoDate(video.publishedAt)}
                    </span>
                    <h3 className="line-clamp-2 font-serif text-base font-bold leading-snug text-[var(--text-primary)]">
                      {video.title}
                    </h3>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
