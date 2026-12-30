import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, ExternalLink, Radio, User, Youtube } from "lucide-react";
import { getSermonBySlug } from "@/lib/sermons";
import { formatDevotionalDate } from "@/lib/date";

export const revalidate = 60;

function extractYouTubeId(url: string): string | null {
  const m = url.match(/(?:v=|youtu\.be\/|embed\/|live\/)([a-zA-Z0-9_-]{11})/);
  return m?.[1] ?? null;
}

export default async function SermonDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const sermon = await getSermonBySlug(slug);
  if (!sermon) notFound();

  const ytId = sermon.youtubeUrl ? extractYouTubeId(sermon.youtubeUrl) : null;
  const coverImage = sermon.coverImage || "/images/devotionals/default-sanctuary.jpg";

  return (
    <article className="mx-auto max-w-reading space-y-8">
      <Link
        href="/sermons"
        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-700 hover:underline dark:text-gold-400"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All Sermons
      </Link>

      {/* Hero Banner */}
      <header className="relative overflow-hidden rounded-3xl border border-gold-500/40 bg-ink-950 p-6 text-white shadow-xl sm:p-8">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center opacity-50"
          style={{ backgroundImage: `url('${coverImage}')` }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/80 to-ink-950/40"
        />

        <div className="relative z-10 space-y-3">
          <div className="flex flex-wrap items-center gap-3 text-xs text-gold-300">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {formatDevotionalDate(sermon.date)}
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1.5">
              <User className="h-3.5 w-3.5" />
              {sermon.preacher}
            </span>
          </div>
          <h1 className="font-serif text-3xl font-bold leading-tight text-white sm:text-4xl">
            {sermon.title}
          </h1>
          {sermon.scripture && (
            <p className="text-sm font-semibold text-gold-400">
              Anchor Scripture: {sermon.scripture}
            </p>
          )}
        </div>
      </header>

      {/* Optional YouTube Video Embed */}
      {ytId && (
        <section className="overflow-hidden rounded-2xl border border-gold-500/35 bg-ink-950 shadow-lg">
          <div className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-gold-400">
            <Youtube className="h-4 w-4 text-red-500" />
            Watch Sermon on YouTube
          </div>
          <div className="aspect-video w-full bg-black">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${ytId}?rel=0`}
              title={sermon.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>
        </section>
      )}

      {/* Optional Mixlr Audio Link / Embed */}
      {sermon.mixlrUrl && (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold-500/40 bg-[var(--bg-surface)] p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink-950 text-gold-400">
              <Radio className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-gold-700 dark:text-gold-400">
                Mixlr Audio Recording
              </p>
              <p className="text-sm text-[var(--text-primary)]">
                Listen to this sermon on Mixlr
              </p>
            </div>
          </div>
          <a
            href={sermon.mixlrUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-ink-950 px-4 py-2.5 text-xs font-bold text-gold-400 dark:bg-gold-500 dark:text-ink-950"
          >
            Listen on Mixlr
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </section>
      )}

      {sermon.summary && (
        <div className="rounded-2xl border-l-4 border-gold-500 bg-[var(--bg-surface)] p-5 font-serif text-lg italic leading-relaxed text-[var(--text-primary)]">
          {sermon.summary}
        </div>
      )}

      {sermon.notes && (
        <div className="reading-prose space-y-4 text-[17px] leading-[1.8] text-[var(--text-primary)]">
          {sermon.notes
            .split(/\n\s*\n/)
            .filter(Boolean)
            .map((p, i) => (
              <p key={i}>{p.trim()}</p>
            ))}
        </div>
      )}
    </article>
  );
}
