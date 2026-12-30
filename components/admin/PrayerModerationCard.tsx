"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Globe } from "lucide-react";
import type { PrayerSubmission, PrayerStatus } from "@/lib/community";

export function PrayerModerationCard({ item }: { item: PrayerSubmission }) {
  const router = useRouter();
  const [status, setStatus] = useState<PrayerStatus>(item.status);
  const [busy, setBusy] = useState(false);

  const update = async (nextStatus: PrayerStatus) => {
    setBusy(true);
    const res = await fetch("/api/admin/prayer", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, status: nextStatus }),
    });
    setBusy(false);
    if (res.ok) {
      setStatus(nextStatus);
      router.refresh();
    }
  };

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-gold-500/15 px-2.5 py-0.5 font-bold uppercase text-gold-700 dark:text-gold-400">
            {item.type}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
              status === "published"
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                : status === "prayed"
                  ? "bg-blue-500/15 text-blue-700 dark:text-blue-400"
                  : "bg-zinc-500/15 text-zinc-600 dark:text-zinc-300"
            }`}
          >
            {status}
          </span>
        </div>

        <span className="text-[var(--text-secondary)]">
          {item.name} · {new Date(item.createdAt).toLocaleDateString()}
        </span>
      </div>

      <p className="mt-2 font-serif text-base text-[var(--text-primary)]">{item.message}</p>

      <div className="mt-3 flex flex-wrap gap-2">
        {status !== "prayed" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => update("prayed")}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3 py-1 text-xs font-semibold hover:border-gold-500"
          >
            <Check className="h-3.5 w-3.5 text-emerald-600" />
            Mark Prayed Over
          </button>
        )}

        {item.type === "testimony" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => update(status === "published" ? "prayed" : "published")}
            className="inline-flex items-center gap-1 rounded-lg bg-ink-950 px-3 py-1 text-xs font-bold text-gold-400 dark:bg-gold-500 dark:text-ink-950"
          >
            <Globe className="h-3.5 w-3.5" />
            {status === "published" ? "Unpublish Testimony" : "Publish to Website"}
          </button>
        )}
      </div>
    </div>
  );
}
