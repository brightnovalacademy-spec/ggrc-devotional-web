"use client";

import { useEffect, useRef } from "react";
import { recordLocalVisitDay, trackEvent } from "@/lib/analytics";

export function PrayerFocus({
  prayer,
  dailyDeclaration,
  slug,
  date,
}: {
  prayer: string;
  dailyDeclaration?: string;
  slug: string;
  date: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const trackedRef = useRef(false);

  useEffect(() => {
    recordLocalVisitDay(date);
    trackEvent("devotional_view", { slug });
  }, [slug, date]);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !trackedRef.current) {
          trackedRef.current = true;
          trackEvent("read_complete", { slug });
        }
      },
      { threshold: 0.4 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [slug]);

  return (
    <div ref={ref} className="my-8 space-y-5">
      <section
        aria-label="Prayer"
        className="rounded-2xl border border-gold-500/50 bg-ink-950 p-6 text-white shadow-md sm:p-7"
      >
        <span className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-gold-400">
          Prayer
        </span>
        <p className="font-serif text-lg italic leading-relaxed text-white sm:text-xl">
          {prayer}
        </p>
      </section>

      {dailyDeclaration && (
        <section
          aria-label="Daily declaration"
          className="rounded-2xl border-2 border-gold-500 bg-gold-50 p-6 text-ink-950 shadow-sm dark:bg-ink-900 dark:text-white sm:p-7"
        >
          <span className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-gold-800 dark:text-gold-400">
            Daily Declaration
          </span>
          <p className="font-serif text-base font-semibold leading-relaxed text-ink-950 dark:text-gold-50 sm:text-lg">
            {dailyDeclaration}
          </p>
        </section>
      )}
    </div>
  );
}
