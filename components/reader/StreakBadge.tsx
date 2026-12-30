"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Flame } from "lucide-react";
import { getReadingStreakStats } from "@/lib/reader-journal";

export function StreakBadge() {
  const [stats, setStats] = useState<{ totalDays: number; last7Days: number }>({
    totalDays: 0,
    last7Days: 0,
  });

  useEffect(() => {
    setStats(getReadingStreakStats());
  }, []);

  if (stats.totalDays === 0) return null;

  return (
    <Link
      href="/saved"
      className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-50 px-3.5 py-1.5 text-xs font-bold text-gold-900 transition hover:border-gold-500 dark:bg-gold-900/20 dark:text-gold-300"
    >
      <Flame className="h-3.5 w-3.5 text-gold-600 dark:text-gold-400" />
      <span>
        {stats.last7Days}/7 days this week · {stats.totalDays} total
      </span>
    </Link>
  );
}
