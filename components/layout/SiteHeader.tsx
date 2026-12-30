"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/reader/ThemeToggle";

const NAV_LINKS = [
  { href: "/", label: "Today" },
  { href: "/sermons", label: "Sermons" },
  { href: "/archive", label: "Archive" },
  { href: "/videos", label: "Videos" },
  { href: "/podcast", label: "Audio" },
  { href: "/books", label: "Books" },
  { href: "/volunteer", label: "Volunteer" },
  { href: "/give", label: "Give" },
  { href: "/about", label: "Services" },
];

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-page)]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-3">
          <img
            src="/brand/ggrc-logo.jpg"
            alt="Grace Generation Revival Centre"
            className="h-10 w-10 rounded-full border border-gold-500/70 bg-white object-contain p-0.5 shadow-sm transition group-hover:border-gold-400"
          />
          <div className="leading-tight">
            <span className="block text-sm font-bold tracking-tight text-[var(--text-primary)]">
              Grace Generation
            </span>
            <span className="block text-[11px] font-medium uppercase tracking-[0.14em] text-gold-700 dark:text-gold-400">
              Revival Centre
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-1" aria-label="Primary navigation">
          <div className="hidden items-center gap-0.5 md:flex">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-2 py-1.5 text-xs font-semibold transition ${
                  item.href === "/give"
                    ? "bg-gold-500 text-ink-950 hover:bg-gold-400"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="ml-1 flex items-center gap-1.5">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] md:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </nav>
      </div>

      {mobileOpen && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-page)] px-4 py-4 md:hidden">
          <div className="grid grid-cols-3 gap-2">
            {[
              ...NAV_LINKS,
              { href: "/prayer", label: "Prayer" },
              { href: "/saved", label: "Saved" },
              { href: "/join", label: "WhatsApp" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-xl border px-3 py-2 text-center text-xs font-semibold ${
                  item.href === "/give"
                    ? "border-gold-500 bg-gold-500 text-ink-950"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
