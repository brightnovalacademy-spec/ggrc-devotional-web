export interface SavedDevotionalMeta {
  slug: string;
  title: string;
  date: string;
  dayNumber: number;
  leadScriptureRef: string;
  savedAt: string;
}

export interface DevotionalNote {
  slug: string;
  title: string;
  date: string;
  note: string;
  updatedAt: string;
}

const BOOKMARKS_KEY = "ggrc_bookmarks";
const NOTES_KEY = "ggrc_notes";
const VISIT_DAYS_KEY = "ggrc_visit_days";

export function getSavedBookmarks(): SavedDevotionalMeta[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_KEY);
    return raw ? (JSON.parse(raw) as SavedDevotionalMeta[]) : [];
  } catch {
    return [];
  }
}

export function isBookmarked(slug: string): boolean {
  return getSavedBookmarks().some((b) => b.slug === slug);
}

export function toggleBookmark(meta: Omit<SavedDevotionalMeta, "savedAt">): boolean {
  if (typeof window === "undefined") return false;
  const list = getSavedBookmarks();
  const exists = list.some((b) => b.slug === meta.slug);
  const next = exists
    ? list.filter((b) => b.slug !== meta.slug)
    : [{ ...meta, savedAt: new Date().toISOString() }, ...list];
  try {
    window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return !exists;
}

export function getAllNotes(): Record<string, DevotionalNote> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(NOTES_KEY);
    return raw ? (JSON.parse(raw) as Record<string, DevotionalNote>) : {};
  } catch {
    return {};
  }
}

export function getNoteForSlug(slug: string): string {
  return getAllNotes()[slug]?.note ?? "";
}

export function saveNoteForSlug(
  slug: string,
  title: string,
  date: string,
  note: string
): void {
  if (typeof window === "undefined") return;
  const all = getAllNotes();
  if (!note.trim()) {
    delete all[slug];
  } else {
    all[slug] = {
      slug,
      title,
      date,
      note: note.trim(),
      updatedAt: new Date().toISOString(),
    };
  }
  try {
    window.localStorage.setItem(NOTES_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
}

export function getReadingStreakStats(): {
  totalDays: number;
  last7Days: number;
} {
  if (typeof window === "undefined") return { totalDays: 0, last7Days: 0 };
  try {
    const raw = window.localStorage.getItem(VISIT_DAYS_KEY);
    const days: string[] = raw ? JSON.parse(raw) : [];
    const cutoff = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);
    const last7Days = days.filter((d) => d >= cutoff).length;
    return { totalDays: days.length, last7Days: Math.min(7, last7Days) };
  } catch {
    return { totalDays: 0, last7Days: 0 };
  }
}
