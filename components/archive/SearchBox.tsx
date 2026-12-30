"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import type { Devotional } from "@/types/devotional";
import { createDevotionalSearchIndex } from "@/lib/search";
import { formatDevotionalDate } from "@/lib/date";

export function SearchBox({ devotionals }: { devotionals: Devotional[] }) {
  const [query, setQuery] = useState("");
  const fuse = useMemo(() => createDevotionalSearchIndex(devotionals), [devotionals]);

  const results = useMemo(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return devotionals;
    return fuse.search(trimmed).map((r) => r.item);
  }, [query, fuse, devotionals]);

  return (
    <div className="space-y-6">
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by title, scripture (e.g. Psalm 5:3), or topic..."
          className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] py-3 pl-11 pr-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-gold-500 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="text-xs font-medium text-[var(--text-secondary)]">
        Showing {results.length} {results.length === 1 ? "devotional" : "devotionals"}
      </div>

      {results.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] p-8 text-center">
          <p className="font-serif text-lg text-[var(--text-primary)]">No matching devotionals found.</p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Try searching a different scripture reference or topic like &ldquo;grace&rdquo; or &ldquo;prayer&rdquo;.
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {results.map((item) => (
            <Link
              key={item.slug}
              href={`/devotional/${item.slug}`}
              className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 transition hover:border-gold-500"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                <span className="font-semibold uppercase tracking-wider text-gold-700 dark:text-gold-400">
                  Day {item.dayNumber} · {formatDevotionalDate(item.date)}
                </span>
                <span className="font-medium">{item.leadScriptureRef}</span>
              </div>
              <h3 className="mt-1.5 font-serif text-xl font-semibold text-[var(--text-primary)] group-hover:text-gold-700 dark:group-hover:text-gold-400">
                {item.title}
              </h3>
              {item.highlights[0] && (
                <p className="mt-1.5 line-clamp-2 text-sm text-[var(--text-secondary)]">
                  {item.highlights[0]}
                </p>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
