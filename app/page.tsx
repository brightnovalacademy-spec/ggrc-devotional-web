import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronDown,
  Clock,
  Compass,
  Download,
  ExternalLink,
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
import {
  ParallaxBackdrop,
  ParallaxFloat,
  ScrollProgressBar,
  ScrollReveal,
  SpotlightCard,
} from "@/components/ui/MotionPrimitives";

export const revalidate = 60;

const MARQUEE_ITEMS = [
  "Grace Generation Revival Centre",
  "Daily KJV Teaching",
  "Early Morning ASK · 6:00 AM",
  "Bible Study · Tue 7:30 PM",
  "Hour of Grace · Wed 9:00 AM",
  "Sunday Worship · 8:00 AM",
  "Monthly Vigil · Last Friday",
  "Influencing Our World Positively",
];

const ADDRESS =
  "117, Agbado Road, BFB Filling Station, Opp Ebenezer Comp High School, Jankara, Ijaiye-Ojokoro, Lagos";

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
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`;

  return (
    <div className="space-y-12 sm:space-y-16">
      <ScrollProgressBar />

      {/* Top Sanctuary Welcome Strip */}
      <div className="animate-hero-rise flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold-500/25 bg-[var(--bg-card)]/85 px-4 py-3 shadow-sm backdrop-blur-md sm:px-6">
        <div className="flex items-center gap-3">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-500 opacity-70" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-gold-500" />
          </span>
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            <strong className="font-bold text-[var(--text-primary)]">
              Grace Generation Revival Centre
            </strong>{" "}
            <span className="hidden sm:inline">· Influencing our world positively</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StreakBadge />
          <EnableDailyPushButton variant="compact" />
          <Link
            href="/videos"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-[11px] font-semibold text-[var(--text-primary)] transition hover:-translate-y-0.5 hover:border-gold-500"
          >
            <Youtube className="h-3.5 w-3.5 text-red-500" />
            Watch
          </Link>
          <Link
            href="/podcast"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-[11px] font-semibold text-[var(--text-primary)] transition hover:-translate-y-0.5 hover:border-gold-500"
          >
            <Radio className="h-3.5 w-3.5 text-gold-600 dark:text-gold-400" />
            Mixlr
          </Link>
        </div>
      </div>

      {/* Pushed Church Notifications (Clickable Link + Image) */}
      <NotificationsBanner items={notifications} />

      {/* Live Service Alert Banner when YouTube is actively streaming */}
      {liveStatus.isLive && (
        <Link
          href="/videos"
          className="animate-hero-rise flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-500/50 bg-royal-950 px-5 py-3.5 text-white shadow-lg transition hover:border-gold-400"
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

      {/* 1. Cinematic Multi-Layer Parallax Hero (Royal Blue + Gold + White) */}
      {today ? (
        <section className="relative overflow-hidden rounded-[2.25rem] border border-gold-500/55 bg-royal-950 text-white shadow-2xl gold-border-glow">
          {/* Layer 1: Ken Burns + Scroll-linked Parallax Backdrop */}
          <ParallaxBackdrop imageUrl={heroImage} speed={0.22} />

          {/* Layer 2: Royal Blue Atmospheric Gradient & Gold Lighting */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-royal-950 via-royal-900/76 to-royal-950/38"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-royal-950/85 via-royal-950/45 to-transparent"
          />

          {/* Layer 3: Drifting Ambient Gold Orbs */}
          <div
            aria-hidden="true"
            className="animate-orb pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-gold-400/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="animate-orb-alt pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-royal-400/30 blur-3xl"
          />

          {/* Layer 4: Subtle Decorative Architectural Hairline Frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-[1.75rem] border border-gold-400/20 sm:inset-5"
          />

          {/* Foreground Content */}
          <div className="relative z-10 grid items-end gap-8 p-6 sm:p-10 md:grid-cols-12 md:p-14">
            <div className="flex flex-col gap-7 md:col-span-8">
              {/* Top Meta Strip */}
              <div className="animate-hero-rise flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center gap-2 rounded-full border border-gold-500/55 bg-royal-950/75 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-gold-300 backdrop-blur-md">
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
              <div className="animate-hero-rise-1 max-w-2xl space-y-3">
                {today.monthlyTheme && (
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold-300">
                    {today.monthlyTheme}
                  </p>
                )}
                <h1 className="font-serif text-4xl font-bold leading-[1.06] tracking-tight text-white sm:text-5xl md:text-6xl">
                  {today.title}
                </h1>
                {today.author && (
                  <p className="text-xs font-medium tracking-wider text-gold-200/85">
                    — {today.author}
                  </p>
                )}
              </div>

              {/* Anchor Scripture Frosted Glass Card */}
              <blockquote className="animate-hero-rise-2 max-w-2xl rounded-2xl border border-gold-500/40 border-l-4 border-l-gold-400 bg-royal-950/72 p-5 backdrop-blur-md transition duration-300 hover:border-gold-300/75 sm:p-6">
                <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.16em] text-gold-300">
                  <span>Lead Text · KJV</span>
                  <span>{today.leadScriptureRef}</span>
                </div>
                <p className="font-serif text-lg italic leading-relaxed text-white/95 sm:text-xl">
                  &ldquo;{today.leadScriptureText}&rdquo;
                </p>
              </blockquote>

              {/* Primary Actions */}
              <div className="animate-hero-rise-3 flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href={`/devotional/${today.slug}`}
                  className="btn-shimmer group inline-flex items-center justify-center gap-2.5 rounded-xl bg-gold-500 px-7 py-4 text-sm font-bold text-royal-950 shadow-lg shadow-gold-500/25 transition duration-300 hover:-translate-y-0.5 hover:bg-gold-400"
                >
                  Read Today&apos;s Teaching
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>

                <a
                  href={`/api/pdf/${today.slug}`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-4 text-sm font-semibold text-white backdrop-blur-md transition duration-300 hover:-translate-y-0.5 hover:border-gold-400 hover:bg-white/15"
                >
                  <Download className="h-4 w-4 text-gold-400" />
                  Download PDF
                </a>
              </div>
            </div>

            {/* Right Column Floating Parallax GGRC Crest (desktop) */}
            <div className="hidden md:col-span-4 md:flex md:flex-col md:items-end md:justify-between md:gap-8">
              <ParallaxFloat speed={-0.08} className="w-full max-w-[240px]">
                <div className="rounded-3xl border border-gold-400/35 bg-royal-950/60 p-5 text-center backdrop-blur-md shadow-2xl">
                  <div className="mx-auto flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-gold-400 bg-white p-1 shadow-lg">
                    <img
                      src="/brand/ggrc-logo.jpg"
                      alt="GGRC Logo"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.2em] text-gold-300">
                    Day {today.dayNumber} of 365
                  </p>
                  <div className="mx-auto mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-gold-600 via-gold-300 to-gold-500 transition-all duration-700"
                      style={{
                        width: `${Math.min(100, Math.max(2, Math.round((today.dayNumber / 365) * 100)))}%`,
                      }}
                    />
                  </div>
                  <p className="mt-2.5 font-serif text-xs italic text-ink-200">
                    &ldquo;Walk daily in grace &amp; truth.&rdquo;
                  </p>
                </div>
              </ParallaxFloat>

              <a
                href="#today-keynote"
                className="animate-bob inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-300/90 transition hover:text-white"
              >
                Scroll to explore
                <ChevronDown className="h-4 w-4" />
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
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-royal-900 px-5 py-2.5 text-sm font-semibold text-gold-400"
          >
            Open Team Admin
          </Link>
        </div>
      )}

      {/* Quick Share Strip */}
      {today && (
        <div className="-mt-6 sm:-mt-8">
          <ShareBar devotional={today} />
        </div>
      )}

      {/* Kinetic Royal Blue & Gold Marquee Ticker */}
      <div
        aria-hidden="true"
        className="marquee-wrap overflow-hidden rounded-2xl border border-gold-500/35 bg-royal-900 py-3.5 text-white shadow-md"
      >
        <div className="marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-5 px-5 text-xs font-bold uppercase tracking-[0.2em] text-gold-200"
            >
              <span>{item}</span>
              <Sparkles className="h-3 w-3 text-gold-400" />
            </span>
          ))}
        </div>
      </div>

      {/* 2. Two-Column Editorial Showcase: Key Note + Parallax Framed Visual */}
      {today && (
        <ScrollReveal>
          <section
            id="today-keynote"
            className="grid items-center gap-8 rounded-[2rem] border border-gold-500/30 bg-[var(--bg-surface)]/92 p-6 shadow-sm backdrop-blur-md sm:p-10 md:grid-cols-12"
          >
            <div className="space-y-5 md:col-span-7">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-gold-700 dark:text-gold-400">
                <span className="h-px w-6 bg-gold-500" />
                <Sparkles className="h-4 w-4" />
                Today&apos;s Key Note
              </div>
              <h2 className="font-serif text-3xl font-bold leading-tight text-[var(--text-primary)] sm:text-4xl">
                Anchored in Grace, Called to Purpose
              </h2>
              <p className="font-serif text-base leading-[1.8] text-[var(--text-secondary)] sm:text-lg">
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
                      className="rounded-lg border border-gold-500/25 bg-[var(--bg-card)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] transition hover:border-gold-500"
                    >
                      {ref}
                    </span>
                  ))}
                </div>
              )}

              <div className="pt-2">
                <Link
                  href={`/devotional/${today.slug}`}
                  className="group inline-flex items-center gap-2 rounded-xl border border-royal-900/15 bg-royal-900 px-5 py-3 text-xs font-bold uppercase tracking-wider text-gold-300 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-royal-800 dark:border-gold-500/40 dark:bg-gold-500 dark:text-royal-950"
                >
                  Open Full Teaching, Audio &amp; Slides
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>

            <div className="md:col-span-5">
              <ParallaxFloat speed={-0.06}>
                <div className="group relative">
                  {/* Offset gold architectural backing frame */}
                  <div
                    aria-hidden="true"
                    className="absolute -bottom-3 -right-3 h-full w-full rounded-2xl border border-gold-500/45 bg-gold-500/10 transition-transform duration-500 group-hover:translate-x-1 group-hover:translate-y-1"
                  />
                  <div className="relative overflow-hidden rounded-2xl border-2 border-gold-500/50 bg-royal-950 p-1.5 shadow-2xl">
                    <div className="relative overflow-hidden rounded-xl">
                      <img
                        src={heroImage}
                        alt={today.title}
                        className="aspect-[4/3] w-full object-cover opacity-80 transition duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-royal-950 via-royal-950/55 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-400">
                          Daily Meditation
                        </span>
                        <p className="mt-1.5 line-clamp-3 font-serif text-sm italic leading-relaxed text-white/95">
                          &ldquo;{today.meditation || today.prayerFocus}&rdquo;
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </ParallaxFloat>
            </div>
          </section>
        </ScrollReveal>
      )}

      {/* 3. Explore GGRC Hub (Interactive Spotlight Bento Grid) */}
      <ScrollReveal>
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-gold-700 dark:text-gold-400">
                <span className="h-px w-6 bg-gold-500" />
                Church Life &amp; Resources
              </span>
              <h2 className="mt-1.5 font-serif text-3xl font-bold text-[var(--text-primary)]">
                Explore Grace Generation
              </h2>
            </div>
            <Link
              href="/prayer"
              className="group inline-flex items-center gap-1.5 rounded-full border border-gold-500/35 bg-[var(--bg-card)]/90 px-4 py-2 text-xs font-bold text-gold-700 transition hover:border-gold-500 hover:bg-gold-50 dark:text-gold-400 dark:hover:bg-royal-800"
            >
              Send Prayer Request or Testimony
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                href: "/sermons",
                icon: Mic,
                title: "Pastor's Sermons",
                desc: "Read saved daily sermon notes, watch YouTube replays & listen on Mixlr.",
                dark: false,
              },
              {
                href: "/books",
                icon: Library,
                title: "Bookstore (Flipbook)",
                desc: "Open and read GGRC books & PDFs page-by-page inside the app.",
                dark: false,
              },
              {
                href: "/volunteer",
                icon: HandHelping,
                title: "Volunteer & Projects",
                desc: "Serve in a church department or support a contribution project.",
                dark: false,
              },
              {
                href: "/videos",
                icon: Youtube,
                title: "YouTube Sermons & Live",
                desc: "Watch live church services & latest broadcasts automatically.",
                dark: false,
              },
              {
                href: "/podcast",
                icon: Radio,
                title: "Mixlr Audio & Podcast",
                desc: "Listen to 6 AM ASK devotion, Bible Study & audio replays.",
                dark: false,
              },
              {
                href: "/give",
                icon: Heart,
                title: "Support God's Work",
                desc: "Give tithes, offerings & seeds safely to GGRC.",
                dark: true,
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <Link key={card.href} href={card.href} className="group block">
                  <SpotlightCard
                    dark={card.dark}
                    className={`h-full rounded-2xl border p-6 transition duration-300 group-hover:-translate-y-1.5 group-hover:shadow-xl ${
                      card.dark
                        ? "border-gold-500/65 bg-royal-900 text-white shadow-md group-hover:border-gold-300 group-hover:bg-royal-800"
                        : "border-[var(--border-subtle)] bg-[var(--bg-card)]/92 backdrop-blur-sm group-hover:border-gold-500"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <span
                        className={`flex h-11 w-11 items-center justify-center rounded-xl transition duration-300 ${
                          card.dark
                            ? "bg-gold-500 text-royal-950"
                            : "bg-royal-900 text-gold-400 group-hover:scale-105 group-hover:bg-gold-500 group-hover:text-royal-950"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <ArrowRight
                        className={`h-4 w-4 transition-all duration-300 group-hover:translate-x-1 ${
                          card.dark
                            ? "text-gold-300"
                            : "text-[var(--text-secondary)] opacity-60 group-hover:text-gold-600 group-hover:opacity-100"
                        }`}
                      />
                    </div>
                    <h3
                      className={`mt-5 font-serif text-xl font-bold ${
                        card.dark ? "text-white" : "text-[var(--text-primary)]"
                      }`}
                    >
                      {card.title}
                    </h3>
                    <p
                      className={`mt-1.5 text-xs leading-relaxed ${
                        card.dark ? "text-ink-200" : "text-[var(--text-secondary)]"
                      }`}
                    >
                      {card.desc}
                    </p>
                  </SpotlightCard>
                </Link>
              );
            })}
          </div>
        </section>
      </ScrollReveal>

      {/* 4. Recent Devotionals Gallery */}
      {recent.length > 0 && (
        <ScrollReveal>
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-gold-700 dark:text-gold-400">
                  <span className="h-px w-6 bg-gold-500" />
                  Daily Walk
                </span>
                <h2 className="mt-1.5 font-serif text-3xl font-bold text-[var(--text-primary)]">
                  Recent Devotionals
                </h2>
              </div>
              <Link
                href="/archive"
                className="group inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/90 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] transition hover:border-gold-500"
              >
                View Full Archive
                <ArrowRight className="h-3.5 w-3.5 text-gold-600 transition-transform group-hover:translate-x-0.5 dark:text-gold-400" />
              </Link>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {recent.map((item) => {
                const cardImg = item.coverImage || "/images/devotionals/default-sanctuary.jpg";
                return (
                  <Link
                    key={item.slug}
                    href={`/devotional/${item.slug}`}
                    className="group relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-royal-950 text-white shadow-sm transition duration-300 hover:-translate-y-1.5 hover:border-gold-500 hover:shadow-2xl"
                  >
                    <div className="relative h-52 w-full overflow-hidden">
                      <img
                        src={cardImg}
                        alt={item.title}
                        className="h-full w-full object-cover opacity-80 transition duration-700 ease-out group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-royal-950 via-royal-900/55 to-transparent" />
                      <div className="absolute left-4 top-4 rounded-full border border-gold-500/45 bg-royal-950/75 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gold-300 backdrop-blur-sm">
                        Day {item.dayNumber}
                      </div>
                      <div className="absolute bottom-4 left-4 right-4">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-300">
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

      {/* 6. Weekly Service Rhythm + Royal Blue Sanctuary Banner */}
      <ScrollReveal>
        <section className="relative overflow-hidden rounded-[2rem] border border-gold-500/45 bg-royal-950 p-6 text-white shadow-2xl sm:p-10">
          <div
            aria-hidden="true"
            className="animate-orb pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-gold-500/18 blur-3xl"
          />

          <div className="relative z-10 flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-6">
            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
                Pastor Oyekunle Julius Oyewale
              </span>
              <h2 className="font-serif text-2xl font-bold text-white sm:text-3xl">
                Weekly Worship &amp; Prayer Rhythm
              </h2>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-ink-200 transition hover:text-gold-300"
              >
                <MapPin className="h-3.5 w-3.5 shrink-0 text-gold-400" />
                <span>{ADDRESS}</span>
                <ExternalLink className="h-3 w-3 shrink-0 text-gold-400" />
              </a>
            </div>
            <Link
              href="/about"
              className="group inline-flex items-center gap-1.5 rounded-xl bg-gold-500 px-4 py-2.5 text-xs font-bold text-royal-950 transition hover:bg-gold-400"
            >
              Full Schedule &amp; Directions
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="relative z-10 mt-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Clock, title: "Early Morning (ASK)", detail: "Daily 6:00 AM · Mixlr" },
              { icon: Compass, title: "Bible Study", detail: "Tue 7:30 PM · Mixlr" },
              { icon: HeartHandshake, title: "Hour of Grace", detail: "Wed 9:00 AM · Sanctuary" },
              { icon: Sparkles, title: "Sunday Service", detail: "Sun 8:00 AM · Sanctuary" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-gold-500/25 bg-white/5 p-5 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-gold-400/60 hover:bg-white/10"
                >
                  <Icon className="h-5 w-5 text-gold-400" />
                  <p className="mt-3 font-serif text-base font-bold text-white">{item.title}</p>
                  <p className="mt-0.5 text-xs text-ink-200">{item.detail}</p>
                </div>
              );
            })}
          </div>
        </section>
      </ScrollReveal>

      <ScrollReveal>
        <ChannelBanner />
      </ScrollReveal>
    </div>
  );
}
