"use client";

import { useState } from "react";
import { CheckCircle2, HandHelping, Hammer, X } from "lucide-react";
import type { VolunteerOpportunity } from "@/lib/volunteer";

export function VolunteerClient({
  opportunities,
}: {
  opportunities: VolunteerOpportunity[];
}) {
  const [selected, setSelected] = useState<VolunteerOpportunity | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const activities = opportunities.filter((o) => o.kind === "activity");
  const projects = opportunities.filter((o) => o.kind === "project");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/volunteer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          opportunityId: selected.id,
          opportunityTitle: selected.title,
          name,
          phone,
          note,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit.");

      setSuccessMsg(`Thank you! Your interest in "${selected.title}" has been sent.`);
      setSelected(null);
      setName("");
      setPhone("");
      setNote("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10">
      {successMsg && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {successMsg}
        </div>
      )}

      {/* Church Activity Jobs */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-gold-700 dark:text-gold-400">
          <HandHelping className="h-4 w-4" />
          Church Service &amp; Activity Roles ({activities.length})
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {activities.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-sm"
            >
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-gold-700 dark:text-gold-400">
                  {item.department}
                </span>
                <h2 className="mt-1 font-serif text-xl font-bold text-[var(--text-primary)]">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{item.description}</p>
                {item.scheduleOrGoal && (
                  <p className="mt-2 text-xs font-semibold text-[var(--text-primary)]">
                    {item.scheduleOrGoal}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelected(item);
                  setError(null);
                }}
                className="mt-4 rounded-xl bg-ink-950 px-4 py-2.5 text-xs font-bold text-gold-400 transition hover:bg-ink-800 dark:bg-gold-500 dark:text-ink-950"
              >
                Volunteer to Serve
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Contribution Projects */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-gold-700 dark:text-gold-400">
          <Hammer className="h-4 w-4" />
          Church Contribution &amp; Outreach Projects ({projects.length})
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {projects.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-gold-500/35 bg-[var(--bg-surface)] p-5 shadow-sm"
            >
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-gold-700 dark:text-gold-400">
                  {item.department}
                </span>
                <h2 className="mt-1 font-serif text-xl font-bold text-[var(--text-primary)]">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{item.description}</p>
                {item.scheduleOrGoal && (
                  <p className="mt-2 text-xs font-semibold text-gold-700 dark:text-gold-400">
                    {item.scheduleOrGoal}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelected(item);
                  setError(null);
                }}
                className="mt-4 rounded-xl bg-gold-500 px-4 py-2.5 text-xs font-bold text-ink-950 transition hover:bg-gold-400"
              >
                Join / Support Project
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Sign-up Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-3xl border border-gold-500/50 bg-[var(--bg-card)] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-gold-700 dark:text-gold-400">
                  {selected.kind === "project" ? "Contribution Project" : "Volunteer Role"}
                </span>
                <h3 className="font-serif text-xl font-bold text-[var(--text-primary)]">
                  {selected.title}
                </h3>
              </div>
              <button type="button" onClick={() => setSelected(null)}>
                <X className="h-5 w-5 text-[var(--text-secondary)]" />
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Phone / WhatsApp Number
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Note / Availability (optional)
              </label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-sm"
              />
            </div>

            {error && <p className="text-xs text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-ink-950 py-3 text-sm font-bold text-gold-400 dark:bg-gold-500 dark:text-ink-950"
            >
              {loading ? "Submitting..." : "Submit"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
