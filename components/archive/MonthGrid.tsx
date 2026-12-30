import Link from "next/link";
import { Calendar } from "lucide-react";
import { formatMonthHeading } from "@/lib/date";

export function MonthGrid({
  months,
}: {
  months: Array<{ month: string; count: number }>;
}) {
  if (!months.length) return null;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
      {months.map(({ month, count }) => (
        <Link
          key={month}
          href={`/archive/${month}`}
          className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 transition hover:border-gold-500"
        >
          <div className="flex items-center gap-3">
            <Calendar className="h-4 w-4 text-gold-600 dark:text-gold-400" />
            <span className="font-serif text-base font-semibold text-[var(--text-primary)]">
              {formatMonthHeading(month)}
            </span>
          </div>
          <span className="rounded-full bg-[var(--bg-surface)] px-2.5 py-0.5 text-xs font-semibold text-[var(--text-secondary)]">
            {count}
          </span>
        </Link>
      ))}
    </div>
  );
}
