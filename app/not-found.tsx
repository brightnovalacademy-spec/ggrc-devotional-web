import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-700 dark:text-gold-400">
        GGRC 2027 Devotional
      </p>
      <h1 className="mt-2 font-serif text-3xl font-bold text-[var(--text-primary)]">
        Devotional Not Found
      </h1>
      <p className="mt-3 text-sm text-[var(--text-secondary)]">
        The devotional you are looking for may not be published yet or the link may have changed.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link
          href="/"
          className="rounded-xl bg-ink-950 px-5 py-2.5 text-sm font-semibold text-gold-400 dark:bg-gold-500 dark:text-ink-950"
        >
          Today&apos;s Reading
        </Link>
        <Link
          href="/archive"
          className="rounded-xl border border-[var(--border-subtle)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)]"
        >
          Browse Archive
        </Link>
      </div>
    </div>
  );
}
