import Link from "next/link";
import { GGRC_SOCIAL_LINKS } from "@/lib/social";

function SocialIcon({ name }: { name: string }) {
  switch (name) {
    case "Facebook":
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.99 3.66 9.13 8.44 9.88v-6.99H7.9v-2.89h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.87h2.78l-.44 2.89h-2.34v6.99C18.34 21.13 22 16.99 22 12z" />
        </svg>
      );
    case "YouTube":
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M23.5 6.2a3.01 3.01 0 0 0-2.12-2.13C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.38.57A3.01 3.01 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3.01 3.01 0 0 0 2.12 2.13c1.88.57 9.38.57 9.38.57s7.5 0 9.38-.57a3.01 3.01 0 0 0 2.12-2.13A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8zM9.6 15.6V8.4l6.2 3.6-6.2 3.6z" />
        </svg>
      );
    case "Instagram":
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
        </svg>
      );
    default:
      // TikTok
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.74a4.85 4.85 0 0 1-1.01-.05z" />
        </svg>
      );
  }
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="mx-auto flex max-w-4xl flex-col gap-8 px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/brand/ggrc-logo.jpg"
              alt="GGRC Logo"
              className="h-11 w-11 shrink-0 rounded-full border border-gold-500/60 bg-white object-contain p-0.5"
            />
            <div>
              <p className="text-sm font-bold text-[var(--text-primary)]">
                Grace Generation Revival Centre (GGRC)
              </p>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Influencing our world positively · 2027 Daily Devotional (KJV).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[var(--text-secondary)]">
            <Link href="/" className="hover:text-gold-600 dark:hover:text-gold-400">
              Today
            </Link>
            <Link href="/sermons" className="hover:text-gold-600 dark:hover:text-gold-400">
              Sermons
            </Link>
            <Link href="/archive" className="hover:text-gold-600 dark:hover:text-gold-400">
              Archive
            </Link>
            <Link href="/books" className="hover:text-gold-600 dark:hover:text-gold-400">
              Bookstore
            </Link>
            <Link href="/volunteer" className="hover:text-gold-600 dark:hover:text-gold-400">
              Volunteer
            </Link>
            <Link href="/give" className="hover:text-gold-600 dark:hover:text-gold-400">
              Give
            </Link>
            <Link href="/videos" className="hover:text-gold-600 dark:hover:text-gold-400">
              Videos
            </Link>
            <Link href="/podcast" className="hover:text-gold-600 dark:hover:text-gold-400">
              Audio &amp; Podcast
            </Link>
            <Link href="/prayer" className="hover:text-gold-600 dark:hover:text-gold-400">
              Prayer &amp; Testimony
            </Link>
            <Link href="/saved" className="hover:text-gold-600 dark:hover:text-gold-400">
              Saved Journal
            </Link>
            <Link href="/about" className="hover:text-gold-600 dark:hover:text-gold-400">
              Services &amp; Location
            </Link>
            <Link href="/join" className="hover:text-gold-600 dark:hover:text-gold-400">
              WhatsApp Channel
            </Link>
            <Link href="/admin" className="hover:text-gold-600 dark:hover:text-gold-400">
              Team Admin
            </Link>
          </div>
        </div>

        {/* Official Social Channels */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-6">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-gold-700 dark:text-gold-400">
            Follow GGRC Online
          </span>
          <div className="flex flex-wrap items-center gap-2.5">
            {GGRC_SOCIAL_LINKS.map((item) => (
              <a
                key={item.name}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${item.name} (${item.handle})`}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-gold-500 hover:text-gold-700 dark:hover:text-gold-400"
              >
                <SocialIcon name={item.name} />
                <span>{item.name}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
