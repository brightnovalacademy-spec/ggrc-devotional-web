"use client";

import React from "react";
import type { DevotionalSection } from "@/types/devotional";
import { useReaderSettings, type TextSize } from "@/components/ui/ThemeProvider";
import { useBibleModal } from "@/components/bible/BibleModalProvider";

const SIZE_CLASSES: Record<TextSize, string> = {
  sm: "text-base",
  md: "text-[17px] sm:text-lg",
  lg: "text-lg sm:text-xl",
  xl: "text-xl sm:text-2xl",
};

// Matches inline Bible references like "Ephesians 1:4", "1 Peter 2:9", "Second Timothy 1:9", "John 15:16-17"
const SCRIPTURE_REGEX =
  /((?:(?:1|2|3|First|Second|Third)\s+)?(?:Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|Samuel|Kings|Chronicles|Ezra|Nehemiah|Esther|Job|Psalms?|Proverbs|Ecclesiastes|Song of Solomon|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|Corinthians|Galatians|Ephesians|Philippians|Colossians|Thessalonians|Timothy|Titus|Philemon|Hebrews|James|Peter|Jude|Revelation)\s+\d+:\d+(?:[–-]\d+)?)/g;

function renderWithEmphasis(text: string): React.ReactNode[] {
  const parts = text.split(/(\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={idx} className="italic text-gold-800 dark:text-gold-300">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderParagraphContent(
  text: string,
  onOpenVerse: (ref: string) => void
): React.ReactNode[] {
  const tokens = text.split(SCRIPTURE_REGEX);
  return tokens.map((token, idx) => {
    if (idx % 2 === 1) {
      return (
        <button
          key={idx}
          type="button"
          onClick={() => onOpenVerse(token)}
          className="inline font-semibold text-gold-700 underline decoration-gold-500/60 decoration-dotted underline-offset-4 transition hover:text-gold-600 hover:decoration-solid dark:text-gold-400"
        >
          {token}
        </button>
      );
    }
    return <React.Fragment key={idx}>{renderWithEmphasis(token)}</React.Fragment>;
  });
}

export function TeachingBody({ sections }: { sections: DevotionalSection[] }) {
  const { textSize } = useReaderSettings();
  const { openVerse } = useBibleModal();
  const proseSize = SIZE_CLASSES[textSize];

  return (
    <div className="my-8 space-y-8">
      {sections.map((section) => {
        const paragraphs = section.body
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean);

        return (
          <section key={section.id} className="space-y-3">
            <h2 className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.16em] text-gold-700 dark:text-gold-400">
              <span className="inline-block h-px w-6 bg-gold-500" />
              {section.heading}
            </h2>
            <div className={`reading-prose space-y-4 text-[var(--text-primary)] ${proseSize}`}>
              {paragraphs.map((para, i) => (
                <p key={i}>{renderParagraphContent(para, openVerse)}</p>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
