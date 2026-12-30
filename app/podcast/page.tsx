import type { Metadata } from "next";
import { ExternalLink, Radio } from "lucide-react";
import { fetchMixlrRecordings, getMixlrSlug } from "@/lib/mixlr";
import { MixlrFeed } from "@/components/mixlr/MixlrFeed";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Live Audio & Podcast Feed",
  description:
    "Listen live and stream recorded sermons automatically synced from Grace Generation Revival Centre on Mixlr.",
};

export default async function PodcastPage() {
  const slug = getMixlrSlug();
  const { recordings, error } = await fetchMixlrRecordings(slug);

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-gold-700 dark:text-gold-400">
            <Radio className="h-4 w-4" />
            Synced Automatically from Mixlr
          </span>
          <h1 className="font-serif text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
            GGRC Audio &amp; Podcast
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Listen to live broadcasts and every sermon recording posted on Mixlr.
          </p>
        </div>

        <a
          href={`https://${slug}.mixlr.com/recordings`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl bg-ink-950 px-5 py-3 text-xs font-bold text-gold-400 transition hover:bg-ink-800 dark:bg-gold-500 dark:text-ink-950"
        >
          View on Mixlr
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </header>

      {error && (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-300">
          {error}
        </div>
      )}

      <MixlrFeed slug={slug} recordings={recordings} />
    </div>
  );
}
