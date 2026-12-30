import type { DevotionalInput, DevotionalSection, DevotionalStatus } from "@/types/devotional";

export function dayNumberToDate(dayNumber: number, year = 2027): string {
  const start = Date.UTC(year, 0, 1, 12, 0, 0);
  const target = new Date(start + (Math.max(1, dayNumber) - 1) * 86400000);
  return target.toISOString().slice(0, 10);
}

export function buildSlug(date: string, title: string): string {
  const clean = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
  return clean ? `${date}-${clean}` : date;
}

export function normalizeDevotionalInput(
  raw: Record<string, unknown>,
  index = 0,
  defaultYear = 2027
): DevotionalInput {
  const dayNumber = Number(raw.dayNumber ?? raw.day ?? index + 1);
  const year = Number(raw.year ?? defaultYear);
  const date =
    typeof raw.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.date)
      ? raw.date
      : dayNumberToDate(dayNumber, year);

  const title = String(raw.title ?? `Day ${dayNumber} Devotional`).trim();
  const slug =
    typeof raw.slug === "string" && raw.slug.trim()
      ? raw.slug.trim()
      : buildSlug(date, title);

  const id = typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : slug;

  const leadScriptureRef = String(raw.leadScriptureRef ?? raw.leadText ?? "").trim();
  const leadScriptureText = String(raw.leadScriptureText ?? raw.scriptureText ?? "").trim();

  const additionalRefs = Array.isArray(raw.additionalRefs)
    ? raw.additionalRefs.map((s) => String(s).trim()).filter(Boolean)
    : [];

  const keyNote = typeof raw.keyNote === "string" ? raw.keyNote.trim() : undefined;

  let sections: DevotionalSection[] = [];
  if (Array.isArray(raw.sections)) {
    sections = raw.sections.map((s, idx) => {
      const obj = s as Record<string, unknown>;
      return {
        id: String(obj.id ?? `section-${idx + 1}`),
        heading: String(obj.heading ?? "Teaching"),
        body: String(obj.body ?? ""),
      };
    });
  } else if (typeof raw.teaching === "string" && raw.teaching.trim()) {
    sections = [{ id: "teaching", heading: "Teaching", body: raw.teaching.trim() }];
  }

  const appliedQuestions = Array.isArray(raw.appliedQuestions)
    ? raw.appliedQuestions.map((s) => String(s).trim()).filter(Boolean)
    : Array.isArray(raw.practicalApplication)
      ? raw.practicalApplication.map((s) => String(s).trim()).filter(Boolean)
      : [];

  const reflectionQuestions = Array.isArray(raw.reflectionQuestions)
    ? raw.reflectionQuestions.map((s) => String(s).trim()).filter(Boolean)
    : [];

  let highlights = Array.isArray(raw.highlights)
    ? raw.highlights.map((s) => String(s).trim()).filter(Boolean)
    : [];

  if (highlights.length === 0) {
    if (keyNote) {
      highlights = keyNote
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 4);
    } else if (appliedQuestions.length > 0) {
      highlights = appliedQuestions.slice(0, 4);
    }
  }

  const scriptureTags = Array.isArray(raw.scriptureTags)
    ? raw.scriptureTags.map((s) => String(s).trim()).filter(Boolean)
    : Array.from(new Set([leadScriptureRef, ...additionalRefs].filter(Boolean)));

  const topics = Array.isArray(raw.topics)
    ? raw.topics.map((s) => String(s).trim().toLowerCase()).filter(Boolean)
    : ["grace", "chosen-generation"];

  const statusRaw = String(raw.status ?? "published").toLowerCase();
  const status: DevotionalStatus =
    statusRaw === "draft" || statusRaw === "scheduled" || statusRaw === "published"
      ? statusRaw
      : "published";

  const publishAt =
    typeof raw.publishAt === "string" && raw.publishAt.trim()
      ? raw.publishAt.trim()
      : `${date}T05:00:00.000Z`;

  const coverImage =
    typeof raw.coverImage === "string" && raw.coverImage.trim()
      ? raw.coverImage.trim()
      : "/images/devotionals/default-sanctuary.jpg";

  return {
    id,
    dayNumber,
    date,
    slug,
    seriesTitle:
      typeof raw.seriesTitle === "string" && raw.seriesTitle.trim()
        ? raw.seriesTitle.trim()
        : "THE CHOSEN GENERATION",
    monthlyTheme:
      typeof raw.monthlyTheme === "string" && raw.monthlyTheme.trim()
        ? raw.monthlyTheme.trim()
        : undefined,
    title,
    coverImage,
    leadScriptureRef,
    leadScriptureText,
    additionalRefs,
    keyNote,
    highlights,
    sections,
    appliedQuestions,
    reflectionQuestions,
    meditation: typeof raw.meditation === "string" ? raw.meditation.trim() : undefined,
    prayerFocus: String(raw.prayerFocus ?? raw.prayer ?? "").trim(),
    dailyDeclaration:
      typeof raw.dailyDeclaration === "string" ? raw.dailyDeclaration.trim() : undefined,
    topics,
    scriptureTags,
    status,
    publishAt,
    author: typeof raw.author === "string" && raw.author.trim() ? raw.author.trim() : "Pastor, GGRC",
  };
}
