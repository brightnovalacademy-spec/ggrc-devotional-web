import type { Devotional } from "@/types/devotional";

export interface CarouselSlide {
  index: number; // 1-based
  total: number;
  tag: string;
  heading: string;
  body: string;
  subtext?: string;
}

/**
 * Splits a devotional into numbered, readable WhatsApp/social carousel slides (1..N)
 * so no single image is overcrowded with tiny text.
 */
export function buildDevotionalSlides(d: Devotional): CarouselSlide[] {
  const rawSlides: Omit<CarouselSlide, "index" | "total">[] = [];

  // Slide 1: Cover Slide
  rawSlides.push({
    tag: d.monthlyTheme || d.seriesTitle || "GGRC 2027 DAILY DEVOTIONAL",
    heading: d.title,
    body: `"${d.leadScriptureText}"`,
    subtext: `${d.leadScriptureRef} (KJV) · Day ${d.dayNumber}`,
  });

  // Slide 2: Key Note
  if (d.keyNote) {
    rawSlides.push({
      tag: "KEY NOTE",
      heading: d.title,
      body: d.keyNote,
      subtext:
        d.additionalRefs && d.additionalRefs.length > 0
          ? `Further Reading: ${d.additionalRefs.join(" · ")}`
          : undefined,
    });
  }

  // Slides 3..K: Teaching paragraphs grouped cleanly (max ~420 chars per slide for crisp readability)
  for (const sec of d.sections) {
    const paragraphs = sec.body
      .replace(/\*([^*]+)\*/g, "$1")
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    let buffer = "";
    let part = 1;
    for (const p of paragraphs) {
      if (buffer && (buffer + "\n\n" + p).length > 430) {
        rawSlides.push({
          tag: `${sec.heading.toUpperCase()} · PART ${part}`,
          heading: d.title,
          body: buffer.trim(),
        });
        part += 1;
        buffer = p;
      } else {
        buffer = buffer ? `${buffer}\n\n${p}` : p;
      }
    }
    if (buffer.trim()) {
      rawSlides.push({
        tag: part > 1 ? `${sec.heading.toUpperCase()} · PART ${part}` : sec.heading.toUpperCase(),
        heading: d.title,
        body: buffer.trim(),
      });
    }
  }

  // Practical Application (split into groups of 3 items max per slide)
  if (d.appliedQuestions.length > 0) {
    for (let i = 0; i < d.appliedQuestions.length; i += 3) {
      const slice = d.appliedQuestions.slice(i, i + 3);
      rawSlides.push({
        tag: "PRACTICAL APPLICATION",
        heading: "Living Out Today's Word",
        body: slice.map((item, idx) => `${i + idx + 1}. ${item}`).join("\n\n"),
      });
    }
  }

  // Meditation / Prayer / Daily Declaration Closing Slide(s)
  if (d.meditation) {
    rawSlides.push({
      tag: "MEDITATION",
      heading: "Carry This Into Your Day",
      body: d.meditation,
    });
  }

  rawSlides.push({
    tag: "PRAYER",
    heading: "Pray With Faith",
    body: d.prayerFocus,
  });

  if (d.dailyDeclaration) {
    rawSlides.push({
      tag: "DAILY DECLARATION",
      heading: "Speak This Over Your Life",
      body: d.dailyDeclaration,
    });
  }

  const total = rawSlides.length;
  return rawSlides.map((s, i) => ({
    ...s,
    index: i + 1,
    total,
  }));
}
