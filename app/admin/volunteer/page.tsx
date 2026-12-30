"use client";

import { useEffect, useState } from "react";
import { HandHelping, Save, Trash2 } from "lucide-react";
import type { VolunteerKind, VolunteerOpportunity, VolunteerSignup } from "@/lib/volunteer";

export default function AdminVolunteerPage() {
  const [opportunities, setOpportunities] = useState<VolunteerOpportunity[]>([]);
  const [signups, setSignups] = useState<VolunteerSignup[]>([]);
  const [kind, setKind] = useState<VolunteerKind>("activity");
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [description, setDescription] = useState("");
  const [scheduleOrGoal, setScheduleOrGoal] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const res = await fetch("/api/admin/volunteer");
    if (res.ok) {
      const d = await res.json();
      setOpportunities(d.opportunities ?? []);
      setSignups(d.signups ?? []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/admin/volunteer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, title, department, description, scheduleOrGoal }),
    });
    setSaving(false);
    if (res.ok) {
      setTitle("");
      setDepartment("");
      setDescription("");
      setScheduleOrGoal("");
      await load();
    }
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/admin/volunteer?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await load();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl font-bold text-[var(--text-primary)]">
          Volunteer Roles &amp; Contribution Projects
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Post church activity jobs or contribution projects and view member sign-ups.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-3xl border border-gold-500/40 bg-[var(--bg-card)] p-6"
      >
        <div className="grid grid-cols-2 gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
          <button
            type="button"
            onClick={() => setKind("activity")}
            className={`rounded-lg py-2 text-xs font-bold ${
              kind === "activity"
                ? "bg-ink-950 text-gold-400 dark:bg-gold-500 dark:text-ink-950"
                : "text-[var(--text-secondary)]"
            }`}
          >
            Church Activity Job
          </button>
          <button
            type="button"
            onClick={() => setKind("project")}
            className={`rounded-lg py-2 text-xs font-bold ${
              kind === "project"
                ? "bg-ink-950 text-gold-400 dark:bg-gold-500 dark:text-ink-950"
                : "text-[var(--text-secondary)]"
            }`}
          >
            Contribution Project
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Department</label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="e.g. Ushering, Media, Building"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">Schedule / Goal</label>
          <input
            type="text"
            value={scheduleOrGoal}
            onChange={(e) => setScheduleOrGoal(e.target.value)}
            placeholder="e.g. Sundays 7:30 AM or Target: ₦500,000"
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">Description</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-ink-950 px-5 py-2.5 text-xs font-bold text-gold-400 dark:bg-gold-500 dark:text-ink-950"
        >
          <Save className="h-4 w-4" />
          {saving ? "Posting..." : "Post Opportunity"}
        </button>
      </form>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-700 dark:text-gold-400">
            <HandHelping className="h-4 w-4" />
            Active Posts ({opportunities.length})
          </h2>
          {opportunities.map((o) => (
            <div
              key={o.id}
              className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4"
            >
              <div>
                <span className="text-[10px] font-bold uppercase text-gold-700 dark:text-gold-400">
                  {o.kind} · {o.department}
                </span>
                <p className="font-serif font-bold">{o.title}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(o.id)}
                className="rounded-lg p-1.5 text-red-600 hover:bg-red-500/10"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </section>

        <section className="space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-gold-700 dark:text-gold-400">
            Member Sign-Ups ({signups.length})
          </h2>
          {signups.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">No sign-ups yet.</p>
          ) : (
            signups.map((s) => (
              <div
                key={s.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 text-xs"
              >
                <p className="font-bold text-[var(--text-primary)]">
                  {s.name} · {s.phone}
                </p>
                <p className="text-gold-700 dark:text-gold-400">{s.opportunityTitle}</p>
                {s.note && <p className="mt-1 text-[var(--text-secondary)]">{s.note}</p>}
              </div>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
