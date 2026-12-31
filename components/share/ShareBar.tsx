"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Download, MessageCircle, Share2 } from "lucide-react";
import type { Devotional } from "@/types/devotional";
import { buildDevotionalUrl, buildWhatsAppShareUrl } from "@/lib/share";
import { trackEvent } from "@/lib/analytics";

export function ShareBar({ devotional }: { devotional: Devotional }) {
  const [copied, setCopied] = useState(false);
  const [whatsappHref, setWhatsappHref] = useState(() =>
    buildWhatsAppShareUrl(devotional, "whatsapp", false)
  );

  useEffect(() => {
    setWhatsappHref(buildWhatsAppShareUrl(devotional, "whatsapp", true));
  }, [devotional]);

  const handleCopy = async () => {
    const url = buildDevotionalUrl(devotional.slug, "copy", true);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      trackEvent("share_click", { method: "copy", slug: devotional.slug });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleNativeShare = async () => {
    const url = buildDevotionalUrl(devotional.slug, "native", true);
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${devotional.title} — GGRC Daily Devotional`,
          text: `${devotional.leadScriptureRef}: "${devotional.leadScriptureText}"`,
          url,
        });
        trackEvent("share_click", { method: "native", slug: devotional.slug });
      } catch {
        // User cancelled
      }
    } else {
      await handleCopy();
    }
  };

  return (
    <div className="my-6 flex flex-wrap items-center gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 sm:p-4">
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent("share_click", { method: "whatsapp", slug: devotional.slug })}
        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-ink-950 px-4 py-2.5 text-sm font-semibold text-gold-400 transition hover:bg-ink-800 dark:bg-gold-500 dark:text-ink-950 dark:hover:bg-gold-400 sm:flex-none"
      >
        <MessageCircle className="h-4 w-4" />
        Share on WhatsApp
      </a>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition hover:border-gold-500"
      >
        {copied ? <Check className="h-4 w-4 text-gold-600" /> : <Copy className="h-4 w-4" />}
        {copied ? "Copied" : "Copy Link"}
      </button>

      <button
        type="button"
        onClick={handleNativeShare}
        className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition hover:border-gold-500"
      >
        <Share2 className="h-4 w-4" />
        Share
      </button>

      <a
        href={`/api/pdf/${devotional.slug}`}
        download={`${devotional.slug}.pdf`}
        onClick={() => trackEvent("pdf_download", { slug: devotional.slug })}
        className="inline-flex items-center justify-center gap-2 rounded-xl border border-gold-500/40 bg-gold-50 px-3.5 py-2.5 text-sm font-semibold text-gold-800 transition hover:bg-gold-100 dark:bg-gold-900/20 dark:text-gold-300 dark:hover:bg-gold-900/40"
      >
        <Download className="h-4 w-4" />
        PDF
      </a>
    </div>
  );
}
