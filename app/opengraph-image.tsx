import { getTodayDevotional } from "@/lib/devotionals";
import { formatDevotionalDate } from "@/lib/date";
import { renderGgrcOgFlyer } from "@/lib/og-flyer";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";
export const revalidate = 300;

export default async function OpenGraphImage() {
  const today = await getTodayDevotional();

  return renderGgrcOgFlyer({
    badge: today ? `DAY ${today.dayNumber}` : "DAILY DEVOTIONAL",
    title: today?.title ?? "Daily Devotional & Living Word",
    scriptureRef: today ? `${today.leadScriptureRef} (KJV)` : "1 Peter 2:9 (KJV)",
    scriptureText:
      today?.leadScriptureText ??
      "But ye are a chosen generation, a royal priesthood, an holy nation, a peculiar people; that ye should shew forth the praises of him who hath called you out of darkness into his marvellous light.",
    pastorName: "Pastor Oyekunle Julius Oyewale",
    footerCta: today
      ? `${formatDevotionalDate(today.date)} · ggrcglobal.org`
      : "ggrcglobal.org · Tap to Read",
  });
}
