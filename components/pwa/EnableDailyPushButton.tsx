"use client";

import { useEffect, useState } from "react";
import { Bell, BellRing, Check } from "lucide-react";

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function EnableDailyPushButton({
  variant = "banner",
}: {
  variant?: "banner" | "compact";
}) {
  const [supported, setSupported] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("serviceWorker" in navigator) ||
      !("PushManager" in window) ||
      !vapidPublicKey
    ) {
      return;
    }
    setSupported(true);

    navigator.serviceWorker.ready
      .then((reg) => reg.pushManager.getSubscription())
      .then((sub) => setSubscribed(Boolean(sub)))
      .catch(() => {});
  }, [vapidPublicKey]);

  const handleToggle = async () => {
    if (!supported || !vapidPublicKey) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const reg = await navigator.serviceWorker.ready;
      const existing = await reg.pushManager.getSubscription();

      if (existing) {
        await fetch("/api/push/subscribe", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: existing.endpoint }),
        });
        await existing.unsubscribe();
        setSubscribed(false);
      } else {
        const perm = await Notification.requestPermission();
        if (perm !== "granted") {
          setErrorMsg("Allow notifications in your browser settings to receive 6 AM alerts.");
          setLoading(false);
          return;
        }
        const applicationServerKey = urlBase64ToUint8Array(vapidPublicKey) as BufferSource;
        let sub: PushSubscription;
        try {
          sub = await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey,
          });
        } catch {
          // Retry once after refreshing the service worker registration
          await reg.update().catch(() => {});
          const stale = await reg.pushManager.getSubscription().catch(() => null);
          if (stale) await stale.unsubscribe().catch(() => {});
          sub = await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey,
          });
        }
        const json = sub.toJSON();
        const res = await fetch("/api/push/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            endpoint: sub.endpoint,
            keys: json.keys,
          }),
        });
        if (!res.ok) {
          const text = await res.text();
          let msg = "Could not save alert subscription.";
          try {
            const parsed = JSON.parse(text) as { error?: string };
            if (parsed.error) msg = parsed.error;
          } catch {
            // keep default
          }
          await sub.unsubscribe().catch(() => {});
          setErrorMsg(msg);
          setSubscribed(false);
          return;
        }
        setSubscribed(true);
      }
    } catch (err) {
      const raw = err instanceof Error ? err.message : "Could not update alerts.";
      if (/push service error/i.test(raw)) {
        setErrorMsg(
          "Your browser's push service rejected registration. Try opening ggrcglobal.org in Chrome (not Brave/in-app browser), disable VPN/ad-blockers, or switch networks (Wi-Fi/mobile data) and tap again."
        );
      } else {
        setErrorMsg(raw);
      }
    } finally {
      setLoading(false);
    }
  };

  if (!supported) return null;

  return (
    <div className={variant === "compact" ? "inline-flex flex-col items-end gap-1" : "inline-flex flex-col gap-1.5"}>
      <button
        type="button"
        onClick={handleToggle}
        disabled={loading}
        className={
          variant === "compact"
            ? `inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold transition ${
                subscribed
                  ? "border-gold-500 bg-gold-500 text-ink-950"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-gold-500"
              }`
            : `inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-bold transition ${
                subscribed
                  ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200"
                  : "border-gold-500/50 bg-white/10 text-white hover:bg-white/15"
              }`
        }
      >
        {subscribed ? (
          <>
            <Check className="h-3.5 w-3.5" />
            6 AM Alerts Active
          </>
        ) : loading ? (
          <>
            <BellRing className="h-3.5 w-3.5 animate-pulse text-gold-400" />
            Enabling...
          </>
        ) : (
          <>
            <Bell className="h-3.5 w-3.5 text-gold-400" />
            Enable 6 AM Push Alerts
          </>
        )}
      </button>
      {errorMsg && (
        <p className="max-w-xs text-[11px] font-medium text-rose-300">{errorMsg}</p>
      )}
    </div>
  );
}
