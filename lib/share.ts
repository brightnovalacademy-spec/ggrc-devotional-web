import type { Devotional } from "@/types/devotional";

export type ShareSource = "whatsapp" | "status" | "channel" | "copy" | "native";

export function getSiteUrl(preferWindow = false): string {
  if (preferWindow && typeof window !== "undefined") {
    return window.location.origin;
  }
  return process.env.NEXT_PUBLIC_SITE_URL || "https://ggrcglobal.org";
}

export function buildDevotionalUrl(
  slug: string,
  src?: ShareSource,
  preferWindow = false
): string {
  const base = `${getSiteUrl(preferWindow)}/devotional/${slug}`;
  return src ? `${base}?src=${src}` : base;
}

export function buildWhatsAppShareUrl(
  devotional: Devotional,
  src: ShareSource = "whatsapp",
  preferWindow = false
): string {
  const url = buildDevotionalUrl(devotional.slug, src, preferWindow);
  const text = [
    `*${devotional.title}*`,
    `_${devotional.leadScriptureRef} (KJV)_`,
    "",
    `"${devotional.leadScriptureText}"`,
    "",
    `Read today's full GGRC devotional:`,
    url,
  ].join("\n");

  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
