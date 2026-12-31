"use client";

import { useEffect, useState } from "react";
import { BellRing, CheckCircle2, Loader2, Send, Smartphone } from "lucide-react";

interface PushStatus {
  subscriberCount: number;
  configured: boolean;
  today: {
    dayNumber: number;
    title: string;
    leadScriptureRef: string;
  } | null;
}

export function SendPushTriggerCard() {
  const [status, setStatus] = useState<PushStatus | null>(null);
  const [sending, setSending] = useState(false);
  const [resultMsg, setResultMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadStatus = () => {
    fetch("/api/push/send-today")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setStatus(d as PushStatus);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const handleTrigger = async () => {
    if (!status?.today) return;
    if (
      !confirm(
        `Send today's devotional notification ("${status.today.title}") to ${status.subscriberCount} subscribed device(s) right now?`
      )
    ) {
      return;
    }

    setSending(true);
    setResultMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/push/send-today", { method: "POST" });
      const raw = await res.text();
      const data = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
      if (!res.ok) {
        throw new Error(String(data.error || `Request failed (HTTP ${res.status}).`));
      }

      setResultMsg(
        `Sent "${data.devotional}" to ${data.sent} device(s)${
          data.removed ? ` (${data.removed} expired removed)` : ""
        }.`
      );
      loadStatus();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not trigger notification.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="rounded-3xl border border-gold-500/45 bg-royal-950 p-5 text-white shadow-xl sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-500 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-royal-950">
              <BellRing className="h-3 w-3" />
              6:00 AM PWA Push Alert
            </span>
            {status && (
              <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-gold-200">
                <Smartphone className="h-3 w-3 text-gold-400" />
                {status.subscriberCount} subscribed device{status.subscriberCount === 1 ? "" : "s"}
              </span>
            )}
          </div>

          <h2 className="font-serif text-lg font-bold text-white sm:text-xl">
            {status?.today
              ? `Day ${status.today.dayNumber}: ${status.today.title}`
              : "Trigger Daily Devotional Notification"}
          </h2>

          <p className="text-xs text-ink-200">
            {status?.today
              ? `Anchor text: ${status.today.leadScriptureRef} (KJV) · Runs automatically at 6:00 AM daily, or trigger immediately.`
              : "Sends today's devotional alert immediately to all phones that enabled 6 AM push alerts."}
          </p>
        </div>

        <button
          type="button"
          onClick={handleTrigger}
          disabled={sending || !status?.today || !status?.configured}
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gold-500 px-5 py-3 text-xs font-bold text-royal-950 shadow-md transition hover:bg-gold-400 disabled:opacity-50"
        >
          {sending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Sending Now...
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Send 6 AM Notification Now
            </>
          )}
        </button>
      </div>

      {status && !status.configured && (
        <p className="mt-3 rounded-xl border border-amber-400/40 bg-amber-500/15 px-3.5 py-2 text-xs text-amber-200">
          VAPID keys are not configured in this environment. Add them in Vercel Environment
          Variables to enable push delivery.
        </p>
      )}

      {resultMsg && (
        <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {resultMsg}
        </div>
      )}

      {errorMsg && (
        <p className="mt-3 rounded-xl border border-red-400/40 bg-red-500/15 px-3.5 py-2 text-xs text-red-200">
          {errorMsg}
        </p>
      )}
    </section>
  );
}
