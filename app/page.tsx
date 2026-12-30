import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  Compass,
  Download,
  HandHelping,
  Heart,
  HeartHandshake,
  Library,
  MapPin,
  Mic,
  Radio,
  Sparkles,
  Youtube,
} from "lucide-react";
import { getTodayDevotional, listAllDevotionals } from "@/lib/devotionals";
import { fetchYouTubeLiveStatus } from "@/lib/youtube";
import { listAnnouncements } from "@/lib/announcements";
import { formatDevotionalDate } from "@/lib/date";
import { ChannelBanner } from "@/components/layout/ChannelBanner";
import { ShareBar } from "@/components/share/ShareBar";
import { StreakBadge } from "@/components/reader/StreakBadge";
import { EnableDailyPushButton } from "@/components/pwa/EnableDailyPushButton";
import {
  FlyersGallery,
  NotificationsBanner,
} from "@/components/announcements/NotificationsAndFlyers";
import { ParallaxBackdrop, ScrollReveal } from "@/components/ui/MotionPrimitives";

export const revalidate = 60;

export default async function HomePage() {
  const [today, allPublished, liveStatus, announcements] = await Promise.all([
    getTodayDevotional(),
    listAllDevotionals(false),
    fetchYouTubeLiveStatus(),
    listAnnouncements(true),
  ]);

  const notifications = announcements.filter((a) => a.kind === "notification");
  const flyers = announcements.filter((a) => a.kind === "flyer");

  const recent = allPublished
    .filter((d) => d.slug !== today?.slug)
    .slice(-4)
    .reverse();

  const heroImage = today?.coverImage || "/images/devotionals/default-sanctuary.jpg";

  return (
    <div className="space-y-14 sm:space-y-16">
      {/* Top Sanctuary Welcome Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/85 px-4 py-3 backdrop-blur-md sm:px-6">
        <div className="flex items-center gap-3">
          <span className="h-2 w-2 rounded-full bg-gold-500" />
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            <strong className="font-bold text-[var(--text-primary)]">
              Grace Generation Revival Centre
            </strong>{" "}
            · Influencing our world positively
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StreakBadge />
          <EnableDailyPushButton variant="compact" />
          <Link
            href="/videos"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-[11px] font-semibold text-[var(--text-primary)] transition hover:border-gold-500"
          >
            <Youtube className="h-3.5 w-3.5 text-red-500" />
            Watch
          </Link>
          <Link
            href="/podcast"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-[11px] font-semibold text-[var(--text-primary)] transition hover:border-gold-500"
          >
            <Radio className="h-3.5 w-3.5 text-gold-600 dark:text-gold-400" />
            Mixlr Live
          </Link>
        </div>
      </div>

      {/* Pushed Church Notifications (Clickable Link + Image) */}
      <NotificationsBanner items={notifications} />

      {/* Live Service Alert Banner when YouTube is actively streaming */}
      {liveStatus.isLive && (
        <Link
          href="/videos"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-500/50 bg-ink-950 px-5 py-3.5 text-white shadow-lg transition hover:border-gold-400"
        >
          <div className="flex items-center gap-3">
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-red-600" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-red-400">
              Live Now on YouTube
            </span>
            <span className="font-serif text-sm font-semibold text-white">
              {liveStatus.title || "GGRC Live Broadcast"}
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-gold-400">
            Watch Live
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      )}

      {/* 1. Full-Bleed Royal Blue & Gold Parallax Hero */}
      {today ? (
        <section className="relative overflow-hidden rounded-[2.25rem] border border-gold-500/55 bg-royal-950 text-white shadow-2xl gold-border-glow">
          <ParallaxBackdrop imageUrl={heroImage} />

          {/* Multi-layer Royal Blue & Warm Gold Vignette */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-royal-950 via-royal-900/78 to-royal-950/40"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(212,175,55,0.3),transparent_55%)]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(27,66,163,0.4),transparent_55%)]"
          />

          <div className="relative z-10 flex flex-col justify-between gap-8 p-6 sm:p-10 md:p-14">
            {/* Top Meta Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold-500/50 bg-ink-950/75 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-gold-300 backdrop-blur-md">
                <BookOpen className="h-3.5 w-3.5 text-gold-400" />
                <span>
                  {today.seriesTitle || "GGRC DAILY DEVOTIONAL"} · Day {today.dayNumber}
                </span>
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-medium text-ink-100 backdrop-blur-md">
                <Calendar className="h-3.5 w-3.5 text-gold-400" />
                <span>{formatDevotionalDate(today.date)}</span>
              </div>
            </div>

            {/* Title & Monthly Theme */}
            <div className="max-w-2xl space-y-3">
              {today.monthlyTheme && (
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold-400">
                  {today.monthlyTheme}
                </p>
              )}
              <h1 className="font-serif text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl md:text-6xl">
                {today.title}
              </h1>
              {today.author && (
                <p className="text-xs font-medium tracking-wide text-ink-300">
                  By {today.author}
                </p>
              )}
            </div>

            {/* Anchor Scripture Glass Card */}
            <blockquote className="max-w-2xl rounded-2xl border border-gold-500/40 border-l-4 border-l-gold-500 bg-royal-950/75 p-5 backdrop-blur-md transition duration-300 hover:border-gold-400/75 sm:p-6">
              <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.16em] text-gold-400">
                <span>Lead Text · KJV</span>
                <span>{today.leadScriptureRef}</span>
              </div>
              <p className="font-serif text-lg italic leading-relaxed text-white/95 sm:text-xl">
                &ldquo;{today.leadScriptureText}&rdquo;
              </p>
            </blockquote>

            {/* Primary Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={`/devotional/${today.slug}`}
                className="group inline-flex items-center justify-center gap-2.5 rounded-xl bg-gold-500 px-7 py-4 text-sm font-bold text-ink-950 shadow-lg shadow-gold-500/25 transition duration-300 hover:-translate-y-0.5 hover:bg-gold-400"
              >
                Read Today&apos;s Teaching
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>

              <a
                href={`/api/pdf/${today.slug}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-4 text-sm font-semibold text-white backdrop-blur-md transition duration-300 hover:border-gold-400 hover:bg-white/15"
              >
                <Download className="h-4 w-4 text-gold-400" />
                Download PDF
              </a>
            </div>
          </div>
        </section>
      ) : (
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/90 p-10 text-center backdrop-blur-md">
          <h1 className="font-serif text-3xl font-bold text-[var(--text-primary)]">
            Grace Generation Revival Centre
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Today&apos;s devotional is not unlocked yet. Visit Team Admin to upload or publish.
          </p>
          <Link
            href="/admin"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-ink-950 px-5 py-2.5 text-sm font-semibold text-gold-400"
          >
            Open Team Admin
          </Link>
        </div>
      )}

      {/* Quick Share Strip */}
      {today && (
        <ScrollReveal className="-mt-8">
          <ShareBar devotional={today} />
        </ScrollReveal>
      )}

      {/* 2. Two-Column Editorial Showcase: Key Note + Framed Visual */}
      {today && (
        <ScrollReveal>
          <section className="grid items-center gap-8 rounded-3xl border border-gold-500/25 bg-[var(--bg-surface)]/92 p-6 shadow-sm backdrop-blur-md sm:p-10 md:grid-cols-12">
            <div className="space-y-5 md:col-span-7">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-gold-700 dark:text-gold-400">
                <Sparkles className="h-4 w-4" />
                Today&apos;s Key Note
              </div>
              <h2 className="font-serif text-2xl font-bold leading-snug text-[var(--text-primary)] sm:text-3xl">
                Anchored in Grace, Called to Purpose
              </h2>
              <div className="h-px w-16 bg-gold-500/70" />
              <p className="font-serif text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
                {today.keyNote || today.highlights[0]}
              </p>

              {today.additionalRefs && today.additionalRefs.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-gold-700 dark:text-gold-400">
                    Further Reading:
                  </span>
                  {today.additionalRefs.map((ref) => (
                    <span
                      key={ref}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)]"
                    >
                      {ref}
                    </span>
                  ))}
                </div>
              )}

              <div className="pt-2">
                <Link
                  href={`/devotional/${today.slug}`}
                  className="group inline-flex items-center gap-2 text-sm font-bold text-gold-700 hover:underline dark:text-gold-400"
                >
                  Continue to Teaching, Audio, Carousel Slides &amp; Prayer
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>

            <div className="md:col-span-5">
              <div className="group relative overflow-hidden rounded-2xl border-2 border-gold-500/45 bg-ink-950 p-1.5 shadow-xl">
                <div className="relative overflow-hidden rounded-xl">
                  <img
                    src={heroImage}
                    alt={today.title}
                    className="aspect-[4/3] w-full object-cover opacity-75 transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/55 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold-400">
                      Daily Meditation
                    </span>
                    <p className="mt-1 line-clamp-3 font-serif text-sm italic leading-relaxed text-white/95">
                      &ldquo;{today.meditation || today.prayerFocus}&rdquo;
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </ScrollReveal>
      )}

      {/* 3. Explore GGRC Hub (Bento Grid) */}
      <ScrollReveal>
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-gold-700 dark:text-gold-400">
                Church Life &amp; Resources
              </span>
              <h2 className="mt-1 font-serif text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                Explore Grace Generation
              </h2>
            </div>
            <Link
              href="/prayer"
              className="text-xs font-bold text-gold-700 hover:underline dark:text-gold-400"
            >
              Send Prayer Request or Testimony →
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Link
              href="/sermons"
              className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/90 p-5 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-gold-500 hover:shadow-lg"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-950 text-gold-400 transition group-hover:bg-gold-500 group-hover:text-ink-950">
                <Mic className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-serif text-lg font-bold text-[var(--text-primary)]">
                Pastor&apos;s Sermons
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                Read saved daily sermon notes, watch YouTube replays &amp; listen on Mixlr.
              </p>
            </Link>

            <Link
              href="/books"
              className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/90 p-5 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-gold-500 hover:shadow-lg"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-950 text-gold-400 transition group-hover:bg-gold-500 group-hover:text-ink-950">
                <Library className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-serif text-lg font-bold text-[var(--text-primary)]">
                Bookstore (Flipbook)
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                Open and read GGRC books &amp; PDFs page-by-page inside the app.
              </p>
            </Link>

            <Link
              href="/volunteer"
              className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/90 p-5 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-gold-500 hover:shadow-lg"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-950 text-gold-400 transition group-hover:bg-gold-500 group-hover:text-ink-950">
                <HandHelping className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-serif text-lg font-bold text-[var(--text-primary)]">
                Volunteer &amp; Projects
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                Serve in a church department or support a contribution project.
              </p>
            </Link>

            <Link
              href="/videos"
              className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/90 p-5 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-gold-500 hover:shadow-lg"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-950 text-gold-400 transition group-hover:bg-gold-500 group-hover:text-ink-950">
                <Youtube className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-serif text-lg font-bold text-[var(--text-primary)]">
                YouTube Sermons &amp; Live
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                Watch live church services &amp; latest broadcasts automatically.
              </p>
            </Link>

            <Link
              href="/podcast"
              className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/90 p-5 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-gold-500 hover:shadow-lg"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-950 text-gold-400 transition group-hover:bg-gold-500 group-hover:text-ink-950">
                <Radio className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-serif text-lg font-bold text-[var(--text-primary)]">
                Mixlr Audio &amp; Podcast
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                Listen to 6 AM ASK devotion, Bible Study &amp; audio replays.
              </p>
            </Link>

            <Link
              href="/give"
              className="group rounded-2xl border border-gold-500/65 bg-royal-900 p-5 text-white shadow-md transition duration-300 hover:-translate-y-1 hover:border-gold-400 hover:bg-royal-800 hover:shadow-xl"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-500 text-ink-950">
                <Heart className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-serif text-lg font-bold text-white">
                Support God&apos;s Work
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-ink-200">
                Give tithes, offerings &amp; seeds to GGRC.
              </p>
            </Link>
          </div>
        </section>
      </ScrollReveal>

      {/* 4. Recent Devotionals Gallery */}
      {recent.length > 0 && (
        <ScrollReveal>
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-gold-700 dark:text-gold-400">
                  Daily Walk
                </span>
                <h2 className="mt-1 font-serif text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                  Recent Devotionals
                </h2>
              </div>
              <Link
                href="/archive"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/90 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] transition hover:border-gold-500"
              >
                View Full Archive
                <ArrowRight className="h-3.5 w-3.5 text-gold-600 dark:text-gold-400" />
              </Link>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {recent.map((item) => {
                const cardImg = item.coverImage || "/images/devotionals/default-sanctuary.jpg";
                return (
                  <Link
                    key={item.slug}
                    href={`/devotional/${item.slug}`}
                    className="group relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-ink-950 text-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-gold-500 hover:shadow-xl"
                  >
                    <div className="relative h-48 w-full overflow-hidden">
                      <img
                        src={cardImg}
                        alt={item.title}
                        className="h-full w-full object-cover opacity-80 transition duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/55 to-transparent" />
                      <div className="absolute left-4 top-4 rounded-full border border-gold-500/40 bg-ink-950/75 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gold-300 backdrop-blur-sm">
                        Day {item.dayNumber}
                      </div>
                      <div className="absolute bottom-4 left-4 right-4">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-400">
                          {item.leadScriptureRef}
                        </p>
                        <h3 className="mt-1 font-serif text-xl font-bold leading-snug text-white">
                          {item.title}
                        </h3>
                      </div>
                    </div>
                    <div className="flex items-center justify-between bg-[var(--bg-card)] px-5 py-3.5 text-xs text-[var(--text-secondary)]">
                      <span>{formatDevotionalDate(item.date)}</span>
                      <span className="inline-flex items-center gap-1 font-bold text-gold-700 dark:text-gold-400">
                        Read{" "}
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </ScrollReveal>
      )}

      {/* 5. Shareable Church Flyers */}
      <ScrollReveal>
        <FlyersGallery flyers={flyers} />
      </ScrollReveal>

      {/* 6. Weekly Service Rhythm + Sanctuary Location */}
      <ScrollReveal>
        <section className="rounded-3xl border border-gold-500/25 bg-[var(--bg-surface)]/92 p-6 backdrop-blur-md sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-gold-700 dark:text-gold-400">
                Pastor Oyekunle Julius Oyewale
              </span>
              <h2 className="mt-1 font-serif text-2xl font-bold text-[var(--text-primary)]">
                Weekly Worship &amp; Prayer Rhythm
              </h2>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-gold-600 dark:text-gold-400" />
                117, Agbado Road, BFB Filling Station, Opp Ebenezer Comp High School, Jankara,
                Ijaiye-Ojokoro, Lagos
              </p>
            </div>
            <Link
              href="/about"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-gold-700 hover:underline dark:text-gold-400"
            >
              Full Schedule &amp; Directions
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
              <Clock className="h-4 w-4 text-gold-600 dark:text-gold-400" />
              <p className="mt-2 font-serif text-base font-bold">Early Morning (ASK)</p>
              <p className="text-xs text-[var(--text-secondary)]">Daily 6:00 AM · Mixlr</p>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
              <Compass className="h-4 w-4 text-gold-600 dark:text-gold-400" />
              <p className="mt-2 font-serif text-base font-bold">Bible Study</p>
              <p className="text-xs text-[var(--text-secondary)]">Tue 7:30 PM · Mixlr</p>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
              <HeartHandshake className="h-4 w-4 text-gold-600 dark:text-gold-400" />
              <p className="mt-2 font-serif text-base font-bold">Hour of Grace</p>
              <p className="text-xs text-[var(--text-secondary)]">Wed 9:00 AM · Sanctuary</p>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
              <Sparkles className="h-4 w-4 text-gold-600 dark:text-gold-400" />
              <p className="mt-2 font-serif text-base font-bold">Sunday Service</p>
              <p className="text-xs text-[var(--text-secondary)]">Sun 8:00 AM · Sanctuary</p>
            </div>
          </div>
        </section>
      </ScrollReveal>

      <ScrollReveal>
        <ChannelBanner />
      </ScrollReveal>
    </div>
  );
}
