import type { Metadata } from "next";
import { Youtube, ExternalLink } from "lucide-react";
import {
  fetchYouTubeChannelFeed,
  fetchYouTubeLiveStatus,
  getConfiguredYouTubeChannelId,
} from "@/lib/youtube";
import { VideoFeedGrid } from "@/components/youtube/VideoFeedGrid";

export const revalidate = 60; // Check live status & feed every 60 seconds

export const metadata: Metadata = {
  title: "YouTube Sermons & Live Feed",
  description:
    "Watch live broadcasts and the latest sermons automatically synced from the Grace Generation Revival Centre YouTube channel.",
};

export default async function VideosPage() {
  const channelId = getConfiguredYouTubeChannelId();
  const [{ channelTitle, videos, error }, liveStatus] = await Promise.all([
    fetchYouTubeChannelFeed(channelId),
    fetchYouTubeLiveStatus(channelId),
  ]);

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-gold-700 dark:text-gold-400">
              <Youtube className="h-4 w-4" />
              Synced Automatically from YouTube
            </span>
            {liveStatus.isLive ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                <span className="h-1.5 w-1.5 animate-ping rounded-full bg-white" />
                Live Now
              </span>
            ) : (
              <span className="rounded-full border border-[var(--border-subtle)] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Offline · Replay Mode
              </span>
            )}
          </div>
          <h1 className="font-serif text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
            GGRC Video Feed
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Every live broadcast and new sermon uploaded to {channelTitle} appears here
            automatically.
          </p>
        </div>

        {channelId && (
          <a
            href={`https://www.youtube.com/channel/${channelId}?sub_confirmation=1`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-ink-950 px-5 py-3 text-xs font-bold text-gold-400 transition hover:bg-ink-800 dark:bg-gold-500 dark:text-ink-950"
          >
            Subscribe on YouTube
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </header>

      {!channelId ? (
        <div className="rounded-3xl border border-gold-500/40 bg-[var(--bg-surface)] p-8 text-center">
          <Youtube className="mx-auto h-10 w-10 text-gold-600 dark:text-gold-400" />
          <h2 className="mt-3 font-serif text-2xl font-bold text-[var(--text-primary)]">
            Connect Your YouTube Channel
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[var(--text-secondary)]">
            Add <code>NEXT_PUBLIC_YOUTUBE_CHANNEL_ID=UC...</code> to your <code>.env.local</code>.
          </p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-500/40 bg-red-500/10 p-6 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      ) : (
        <VideoFeedGrid videos={videos} liveStatus={liveStatus} />
      )}
    </div>
  );
}
