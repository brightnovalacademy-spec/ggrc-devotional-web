"use client";

import { useState } from "react";
import { Check, MessageCircle } from "lucide-react";
import type { Devotional } from "@/types/devotional";

export function CopyWhatsAppPostButton({ devotional }: { devotional: Devotional }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const base =
      process.env.NEXT_PUBLIC_SITE_URL ||
      (typeof window !== "undefined" ? window.location.origin : "https://ggrcglobal.org");
    const link = `${base}/devotional/${devotional.slug}?src=channel`;

    const lines = [
      `*GRACE GENERATION REVIVAL CENTRE (GGRC)*`,
      `*Day ${devotional.dayNumber}: ${devotional.title}*`,
      `_${devotional.leadScriptureRef} (KJV)_`,
      "",
      `"${devotional.leadScriptureText}"`,
      "",
      ...(devotional.highlights.slice(0, 2).map((h) => `• ${h}`)),
      "",
      `Read full teaching, listen to audio & pray:`,
      link,
    ];

    await navigator.clipboard.writeText(lines.join("\n")).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title="Copy formatted message for WhatsApp Channel"
      className="inline-flex items-center gap-1 rounded-lg border border-gold-500/40 bg-gold-50 px-2.5 py-1.5 text-xs font-semibold text-gold-900 transition hover:bg-gold-100 dark:bg-gold-900/20 dark:text-gold-300"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <MessageCircle className="h-3.5 w-3.5" />}
      {copied ? "Copied!" : "WhatsApp Post"}
    </button>
  );
}
