"use client";

import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { ExternalLink, MessageCircle } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { GGRC_SOCIAL_LINKS } from "@/lib/social";

const FALLBACK_CHANNEL_URL = process.env.NEXT_PUBLIC_WHATSAPP_CHANNEL_URL || "";

export default function JoinChannelPage() {
  const [channelUrl, setChannelUrl] = useState(FALLBACK_CHANNEL_URL);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => {
        const saved = d?.settings?.socialLinks?.whatsappChannel;
        if (saved && !saved.includes("your-channel-id")) {
          setChannelUrl(saved);
        }
      })
      .catch(() => {});
  }, []);

  const hasValidChannel = Boolean(channelUrl && !channelUrl.includes("your-channel-id"));
  return (
    <div className="mx-auto max-w-xl space-y-8 py-4 text-center">
      <div className="space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/40 bg-gold-50 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.14em] text-gold-800 dark:bg-gold-900/20 dark:text-gold-300">
          <MessageCircle className="h-3.5 w-3.5" />
          Official WhatsApp Channel
        </span>
        <h1 className="font-serif text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
          Grace Generation Revival Centre
        </h1>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          Receive today&apos;s 2027 devotional link every morning at 6:00 AM. Tap once to read the
          full teaching, KJV scripture, and prayer on any phone.
        </p>
      </div>

      <div className="mx-auto flex max-w-sm flex-col items-center gap-5 rounded-3xl border border-gold-500/40 bg-white p-8 text-ink-950 shadow-lg">
        {hasValidChannel ? (
          <>
            <div className="rounded-2xl border-2 border-gold-500/30 bg-white p-4">
              <QRCodeSVG value={channelUrl} size={200} bgColor="#FFFFFF" fgColor="#0A0A0A" />
            </div>
            <p className="text-xs font-medium text-ink-600">
              Scan with your phone camera during church announcements or tap below to open WhatsApp.
            </p>
            <a
              href={channelUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("channel_click", { source: "join_page" })}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-ink-950 px-5 py-3.5 text-sm font-bold text-gold-400 transition hover:bg-ink-800"
            >
              Open WhatsApp Channel
              <ExternalLink className="h-4 w-4" />
            </a>
          </>
        ) : (
          <div className="space-y-2 py-4">
            <p className="font-serif text-lg font-bold text-ink-950">
              WhatsApp Channel Coming Soon
            </p>
            <p className="text-xs text-ink-600">
              Our official WhatsApp Channel link will be added shortly. Follow us on our social
              channels below in the meantime!
            </p>
          </div>
        )}
      </div>

      {/* Follow on Social Media */}
      <div className="space-y-3 pt-2">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-gold-700 dark:text-gold-400">
          Connect With GGRC
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {GGRC_SOCIAL_LINKS.map((item) => (
            <a
              key={item.name}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-3 text-center transition hover:border-gold-500"
            >
              <span className="block text-sm font-bold text-[var(--text-primary)]">
                {item.name}
              </span>
              <span className="mt-0.5 block truncate text-[11px] text-[var(--text-secondary)]">
                {item.handle}
              </span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
