import Link from "next/link";
import { Edit3, ExternalLink, Plus, Upload } from "lucide-react";
import { listAllDevotionals } from "@/lib/devotionals";
import { formatDevotionalDate } from "@/lib/date";
import { CopyWhatsAppPostButton } from "@/components/admin/CopyWhatsAppPostButton";
import { SendPushTriggerCard } from "@/components/admin/SendPushTriggerCard";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const all = await listAllDevotionals(true);

  const counts = {
    published: all.filter((d) => d.status === "published").length,
    scheduled: all.filter((d) => d.status === "scheduled").length,
    draft: all.filter((d) => d.status === "draft").length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[var(--text-primary)]">
            2027 Devotionals ({all.length})
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            {counts.published} published · {counts.scheduled} scheduled · {counts.draft} draft
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/import"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-gold-500"
          >
            <Upload className="h-3.5 w-3.5" />
            Bulk Import
          </Link>
          <Link
            href="/admin/new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-ink-950 px-4 py-2 text-xs font-bold text-gold-400 hover:bg-ink-800 dark:bg-gold-500 dark:text-ink-950"
          >
            <Plus className="h-3.5 w-3.5" />
            New Devotional
          </Link>
        </div>
      </div>

      <SendPushTriggerCard />

      <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
        <div className="divide-y divide-[var(--border-subtle)]">
          {all.map((d) => (
            <div
              key={d.id}
              className="flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-[var(--bg-surface)]"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold text-gold-700 dark:text-gold-400">
                    Day {d.dayNumber}
                  </span>
                  <span className="text-[var(--text-secondary)]">{formatDevotionalDate(d.date)}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      d.status === "published"
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                        : d.status === "scheduled"
                          ? "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                          : "bg-zinc-500/15 text-zinc-600 dark:text-zinc-300"
                    }`}
                  >
                    {d.status}
                  </span>
                </div>
                <p className="mt-1 truncate font-serif text-base font-semibold text-[var(--text-primary)]">
                  {d.title}
                </p>
                <p className="text-xs text-[var(--text-secondary)]">{d.leadScriptureRef}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {d.status === "published" && (
                  <>
                    <CopyWhatsAppPostButton devotional={d} />
                    <Link
                      href={`/devotional/${d.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:border-gold-500 hover:text-[var(--text-primary)]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      View
                    </Link>
                  </>
                )}
                <Link
                  href={`/admin/${encodeURIComponent(d.id)}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-gold-500/20"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
