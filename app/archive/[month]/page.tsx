import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download } from "lucide-react";
import { listDevotionalsByMonth } from "@/lib/devotionals";
import { formatDevotionalDate, formatMonthHeading } from "@/lib/date";

export const revalidate = 300;

export default async function ArchiveMonthPage({
  params,
}: {
  params: Promise<{ month: string }>;
}) {
  const { month } = await params;
  if (!/^\d{4}-\d{2}$/.test(month)) {
    notFound();
  }

  const items = await listDevotionalsByMonth(month);
  const heading = formatMonthHeading(month);

  return (
    <div className="space-y-8">
      <div className="space-y-3 border-b border-[var(--border-subtle)] pb-6">
        <Link
          href="/archive"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-700 hover:underline dark:text-gold-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Months
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-serif text-3xl font-bold text-[var(--text-primary)]">{heading}</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              {items.length} {items.length === 1 ? "devotional" : "devotionals"} unlocked in {heading}.
            </p>
          </div>
          {items.length > 0 && (
            <a
              href={`/api/pdf/month/${month}`}
              className="inline-flex items-center gap-2 rounded-xl bg-ink-950 px-4 py-2.5 text-xs font-bold text-gold-400 transition hover:bg-ink-800 dark:bg-gold-500 dark:text-ink-950"
            >
              <Download className="h-3.5 w-3.5" />
              Download Monthly Booklet (PDF)
            </a>
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-[var(--text-secondary)]">No published entries for this month yet.</p>
      ) : (
        <div className="grid gap-3">
          {items.map((item) => (
            <Link
              key={item.slug}
              href={`/devotional/${item.slug}`}
              className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 transition hover:border-gold-500"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold uppercase tracking-wider text-gold-700 dark:text-gold-400">
                  Day {item.dayNumber} · {formatDevotionalDate(item.date)}
                </span>
                <span className="text-[var(--text-secondary)]">{item.leadScriptureRef}</span>
              </div>
              <h2 className="mt-1.5 font-serif text-xl font-bold text-[var(--text-primary)] group-hover:text-gold-700 dark:group-hover:text-gold-400">
                {item.title}
              </h2>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
