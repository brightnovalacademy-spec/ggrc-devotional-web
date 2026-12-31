import { getSermonBySlug } from "@/lib/sermons";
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
  const sermon = await getSermonBySlug(slug);

  return renderGgrcOgFlyer({
    badge: "SERMON",
    title: sermon?.title ?? "GGRC Sermon Message",
    scriptureRef: sermon?.scripture ? `${sermon.scripture} (KJV)` : "GGRC MESSAGE",
    scriptureText:
      sermon?.summary ||
      sermon?.notes ||
      "Watch, listen, and read sermon notes from Grace Generation Revival Centre.",
    pastorName: sermon?.preacher || "Pastor Oyekunle Julius Oyewale",
    footerCta: sermon
      ? `${formatDevotionalDate(sermon.date)} · ggrcglobal.org`
      : "ggrcglobal.org · Watch & Read",
  });
}
