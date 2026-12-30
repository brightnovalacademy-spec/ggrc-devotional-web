import { BarChart3, HeartHandshake } from "lucide-react";
import { listAnalyticsEvents, listPrayerSubmissions } from "@/lib/community";
import { PrayerModerationCard } from "@/components/admin/PrayerModerationCard";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const [events, prayers] = await Promise.all([
    listAnalyticsEvents(),
    listPrayerSubmissions(),
  ]);

  const views = events.filter((e) => e.event === "devotional_view");
  const completions = events.filter((e) => e.event === "read_complete");
  const shares = events.filter((e) => e.event === "share_click");
  const pdfs = events.filter((e) => e.event === "pdf_download");

  const completionRate =
    views.length > 0 ? Math.round((completions.length / views.length) * 100) : 0;

  const sourceCounts = new Map<string, number>();
  for (const v of views) {
    const src = v.src || "direct";
    sourceCounts.set(src, (sourceCounts.get(src) ?? 0) + 1);
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-serif text-2xl font-bold text-[var(--text-primary)]">
          Engagement Analytics &amp; Prayer Inbox
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Tracks devotional views, read completions, WhatsApp traffic sources, and prayer
          submissions.
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Total Views
          </span>
          <p className="mt-1 font-serif text-3xl font-bold text-[var(--text-primary)]">
            {views.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Read Completion
          </span>
          <p className="mt-1 font-serif text-3xl font-bold text-gold-600 dark:text-gold-400">
            {completionRate}%
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            Share Clicks
          </span>
          <p className="mt-1 font-serif text-3xl font-bold text-[var(--text-primary)]">
            {shares.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
            PDF Downloads
          </span>
          <p className="mt-1 font-serif text-3xl font-bold text-[var(--text-primary)]">
            {pdfs.length}
          </p>
        </div>
      </div>

      {/* Traffic Sources */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
        <h2 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-700 dark:text-gold-400">
          <BarChart3 className="h-4 w-4" />
          Visits by Source (?src=)
        </h2>
        {sourceCounts.size === 0 ? (
          <p className="text-xs text-[var(--text-secondary)]">No views recorded yet.</p>
        ) : (
          <div className="flex flex-wrap gap-3">
            {Array.from(sourceCounts.entries()).map(([src, count]) => (
              <div
                key={src}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs"
              >
                <span className="font-bold uppercase text-gold-700 dark:text-gold-400">{src}</span>
                <span className="ml-2 font-semibold text-[var(--text-primary)]">{count}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Prayer Requests & Testimonies */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-700 dark:text-gold-400">
          <HeartHandshake className="h-4 w-4" />
          Prayer Requests &amp; Testimonies ({prayers.length})
        </h2>

        {prayers.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[var(--border-subtle)] p-6 text-sm text-[var(--text-secondary)]">
            No prayer requests or testimonies submitted yet.
          </p>
        ) : (
          <div className="grid gap-3">
            {prayers.map((p) => (
              <PrayerModerationCard key={p.id} item={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
