import { getPublishedOrFutureDevotionalBySlug } from "@/lib/devotionals";
import { formatDevotionalDate } from "@/lib/date";
import { renderGgrcOgFlyer } from "@/lib/og-flyer";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const devotional = await getPublishedOrFutureDevotionalBySlug(slug);

  return renderGgrcOgFlyer({
    badge: devotional ? `DAY ${devotional.dayNumber}` : "GGRC",
    title: devotional?.title ?? "GGRC Daily Devotional",
    scriptureRef: devotional ? `${devotional.leadScriptureRef} (KJV)` : "1 Peter 2:9 (KJV)",
    scriptureText:
      devotional?.leadScriptureText ??
      "Daily biblical teaching, scripture, reflection, and prayer from Grace Generation Revival Centre.",
    pastorName:
      devotional?.author && devotional.author !== "Pastor, GGRC"
        ? devotional.author
        : "Pastor Oyekunle Julius Oyewale",
    footerCta: devotional
      ? `${formatDevotionalDate(devotional.date)} · ggrcglobal.org`
      : "ggrcglobal.org · Tap to Read",
  });
}
