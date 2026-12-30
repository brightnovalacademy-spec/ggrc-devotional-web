"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, HeartHandshake, Send, Sparkles } from "lucide-react";

interface PublicTestimony {
  id: string;
  name: string;
  message: string;
  createdAt: string;
}

export default function PrayerPage() {
  const [type, setType] = useState<"prayer" | "testimony">("prayer");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [testimonies, setTestimonies] = useState<PublicTestimony[]>([]);

  useEffect(() => {
    fetch("/api/prayer")
      .then((r) => r.json())
      .then((d) => setTestimonies(d.testimonies ?? []))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSent(false);

    try {
      const res = await fetch("/api/prayer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, name, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send.");

      setSent(true);
      setMessage("");
      setName("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-8">
      <header className="space-y-2 border-b border-[var(--border-subtle)] pb-6">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-gold-700 dark:text-gold-400">
          <HeartHandshake className="h-4 w-4" />
          Pastoral Care &amp; Praise
        </span>
        <h1 className="font-serif text-3xl font-bold text-[var(--text-primary)]">
          Prayer Requests &amp; Testimonies
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Share a prayer need or praise report with the Grace Generation Revival Centre pastoral
          team.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-3xl border border-gold-500/35 bg-[var(--bg-card)] p-6 shadow-sm sm:p-8"
      >
        <div className="grid grid-cols-2 gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
          <button
            type="button"
            onClick={() => setType("prayer")}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              type === "prayer"
                ? "bg-ink-950 text-gold-400 dark:bg-gold-500 dark:text-ink-950"
                : "text-[var(--text-secondary)]"
            }`}
          >
            Prayer Request
          </button>
          <button
            type="button"
            onClick={() => setType("testimony")}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              type === "testimony"
                ? "bg-ink-950 text-gold-400 dark:bg-gold-500 dark:text-ink-950"
                : "text-[var(--text-secondary)]"
            }`}
          >
            Share a Testimony
          </button>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
            Your Name (optional)
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Leave blank to remain anonymous"
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
            {type === "prayer" ? "How can we pray with you?" : "What has God done for you?"}
          </label>
          <textarea
            required
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={
              type === "prayer"
                ? "Write your prayer request..."
                : "Share your testimony to encourage the church..."
            }
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3.5 text-sm focus:border-gold-500 focus:outline-none"
          />
        </div>

        {sent && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Received! Our pastoral team will stand in faith with you.
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-ink-950 py-3.5 text-sm font-bold text-gold-400 transition hover:bg-ink-800 disabled:opacity-60 dark:bg-gold-500 dark:text-ink-950"
        >
          <Send className="h-4 w-4" />
          {loading ? "Sending..." : type === "prayer" ? "Send Prayer Request" : "Submit Testimony"}
        </button>
      </form>

      {testimonies.length > 0 && (
        <section className="space-y-4 pt-2">
          <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-gold-700 dark:text-gold-400">
            <Sparkles className="h-4 w-4" />
            Church Testimonies ({testimonies.length})
          </h2>
          <div className="grid gap-4">
            {testimonies.map((t) => (
              <div
                key={t.id}
                className="rounded-2xl border border-gold-500/35 bg-[var(--bg-surface)] p-5"
              >
                <p className="font-serif text-base italic leading-relaxed text-[var(--text-primary)]">
                  &ldquo;{t.message}&rdquo;
                </p>
                <p className="mt-2 text-xs font-semibold text-gold-700 dark:text-gold-400">
                  — {t.name}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
