import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAdjacentDevotionals,
  getPublishedOrFutureDevotionalBySlug,
  isDevotionalUnlocked,
  listAllDevotionals,
} from "@/lib/devotionals";
import { formatDevotionalDate } from "@/lib/date";
import { DevotionalHeader } from "@/components/devotional/DevotionalHeader";
import { LockedDevotionalCard } from "@/components/devotional/LockedDevotionalCard";
import { ScriptureBlock } from "@/components/devotional/ScriptureBlock";
import { HighlightsSummary } from "@/components/devotional/HighlightsSummary";
import { TeachingBody } from "@/components/devotional/TeachingBody";
import { ReflectionQuestions } from "@/components/devotional/ReflectionQuestions";
import { PrayerFocus } from "@/components/devotional/PrayerFocus";
import { DayNav } from "@/components/devotional/DayNav";
import { ShareBar } from "@/components/share/ShareBar";
import { SlideCarousel } from "@/components/share/SlideCarousel";
import { AudioPlayer } from "@/components/devotional/AudioPlayer";
import { JournalAndBookmark } from "@/components/devotional/JournalAndBookmark";
import { ChannelBanner } from "@/components/layout/ChannelBanner";

export const revalidate = 60;

export async function generateStaticParams() {
  const published = await listAllDevotionals(false);
  return published.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const devotional = await getPublishedOrFutureDevotionalBySlug(slug);
  if (!devotional) {
    return { title: "Devotional Not Found" };
  }

  if (!isDevotionalUnlocked(devotional)) {
    return {
      title: `Day ${devotional.dayNumber} · Unlocks ${formatDevotionalDate(devotional.date)}`,
      description: "This GGRC daily devotional unlocks on its scheduled date.",
    };
  }

  const description = `${devotional.leadScriptureRef} (KJV) — ${
    devotional.keyNote || devotional.highlights[0] || devotional.leadScriptureText
  }`;

  return {
    title: devotional.title,
    description,
    openGraph: {
      title: `${devotional.title} · GGRC Daily Devotional`,
      description,
      type: "article",
      publishedTime: devotional.publishAt,
    },
    twitter: {
      card: "summary_large_image",
      title: `${devotional.title} (${devotional.leadScriptureRef})`,
      description,
    },
    alternates: {
      canonical: `/devotional/${devotional.slug}`,
    },
  };
}

export default async function DevotionalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const devotional = await getPublishedOrFutureDevotionalBySlug(slug);
  if (!devotional) {
    notFound();
  }

  if (!isDevotionalUnlocked(devotional)) {
    return <LockedDevotionalCard devotional={devotional} />;
  }

  const { prev, next } = await getAdjacentDevotionals(slug);

  return (
    <article className="mx-auto max-w-reading">
      <DevotionalHeader devotional={devotional} />

      <ScriptureBlock
        reference={devotional.leadScriptureRef}
        text={devotional.leadScriptureText}
        additionalRefs={devotional.additionalRefs}
      />

      <ShareBar devotional={devotional} />

      <AudioPlayer devotional={devotional} />

      <HighlightsSummary
        keyNote={devotional.keyNote}
        highlights={devotional.highlights}
        title={devotional.title}
        scriptureRef={devotional.leadScriptureRef}
        slug={devotional.slug}
      />

      <TeachingBody sections={devotional.sections} />

      <ReflectionQuestions
        questions={devotional.appliedQuestions}
        reflectionQuestions={devotional.reflectionQuestions}
        meditation={devotional.meditation}
      />

      <PrayerFocus
        prayer={devotional.prayerFocus}
        dailyDeclaration={devotional.dailyDeclaration}
        slug={devotional.slug}
        date={devotional.date}
      />

      <JournalAndBookmark devotional={devotional} />

      <SlideCarousel devotional={devotional} />

      <div className="mt-4 text-center text-xs text-[var(--text-secondary)]">
        Written for Grace Generation Revival Centre · {formatDevotionalDate(devotional.date)}
      </div>

      <DayNav prev={prev} next={next} />

      <ChannelBanner />
    </article>
  );
}
