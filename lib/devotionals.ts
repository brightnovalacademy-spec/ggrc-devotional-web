import fs from "node:fs/promises";
import path from "node:path";
import type { Devotional, DevotionalInput, DevotionalSection, DevotionalStatus } from "@/types/devotional";
import { getSupabaseServerClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import { getLagosTodayISO, getMonthKey } from "@/lib/date";
import { getSiteSettings } from "@/lib/site-settings";

const TABLE = "devotionals";
const SEED_PATH = path.join(process.cwd(), "content", "seed", "devotionals.json");

interface SupabaseDevotionalRow {
  id: string;
  day_number: number;
  date: string;
  slug: string;
  series_title?: string;
  monthly_theme?: string;
  title: string;
  cover_image?: string;
  lead_scripture_ref: string;
  lead_scripture_text: string;
  additional_refs?: string[];
  key_note?: string;
  highlights: string[];
  sections: DevotionalSection[];
  applied_questions: string[];
  reflection_questions?: string[];
  meditation?: string;
  prayer_focus: string;
  daily_declaration?: string;
  topics: string[];
  scripture_tags: string[];
  status: DevotionalStatus;
  publish_at: string;
  slide_images?: string[];
  author?: string;
  created_at?: string;
  updated_at?: string;
}

function fromRow(row: SupabaseDevotionalRow): Devotional {
  return {
    id: row.id,
    dayNumber: row.day_number,
    date: row.date,
    slug: row.slug,
    seriesTitle: row.series_title,
    monthlyTheme: row.monthly_theme,
    title: row.title,
    coverImage: row.cover_image,
    leadScriptureRef: row.lead_scripture_ref,
    leadScriptureText: row.lead_scripture_text,
    additionalRefs: row.additional_refs ?? [],
    keyNote: row.key_note,
    highlights: row.highlights ?? [],
    sections: row.sections ?? [],
    appliedQuestions: row.applied_questions ?? [],
    reflectionQuestions: row.reflection_questions ?? [],
    meditation: row.meditation,
    prayerFocus: row.prayer_focus,
    dailyDeclaration: row.daily_declaration,
    topics: row.topics ?? [],
    scriptureTags: row.scripture_tags ?? [],
    status: row.status,
    publishAt: row.publish_at,
    slideImages: row.slide_images ?? [],
    author: row.author ?? "Pastor, GGRC",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toRow(d: Devotional): SupabaseDevotionalRow {
  return {
    id: d.id,
    day_number: d.dayNumber,
    date: d.date,
    slug: d.slug,
    series_title: d.seriesTitle,
    monthly_theme: d.monthlyTheme,
    title: d.title,
    cover_image: d.coverImage,
    lead_scripture_ref: d.leadScriptureRef,
    lead_scripture_text: d.leadScriptureText,
    additional_refs: d.additionalRefs ?? [],
    key_note: d.keyNote,
    highlights: d.highlights,
    sections: d.sections,
    applied_questions: d.appliedQuestions,
    reflection_questions: d.reflectionQuestions ?? [],
    meditation: d.meditation,
    prayer_focus: d.prayerFocus,
    daily_declaration: d.dailyDeclaration,
    topics: d.topics,
    scripture_tags: d.scriptureTags,
    status: d.status,
    publish_at: d.publishAt,
    slide_images: d.slideImages ?? [],
    author: d.author ?? "Pastor, GGRC",
    updated_at: d.updatedAt,
    created_at: d.createdAt,
  };
}

async function readLocalSeed(): Promise<Devotional[]> {
  try {
    const raw = await fs.readFile(SEED_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Devotional[];
    return parsed.sort((a, b) => a.date.localeCompare(b.date));
  } catch {
    return [];
  }
}

async function writeLocalSeed(items: Devotional[]): Promise<void> {
  const sorted = [...items].sort((a, b) => a.date.localeCompare(b.date));
  await fs.writeFile(SEED_PATH, JSON.stringify(sorted, null, 2), "utf-8");
}

export function isDevotionalUnlocked(d: Devotional, unlockAllOverride = false): boolean {
  if (d.status !== "published") return false;
  if (unlockAllOverride) return true;
  return d.date <= getLagosTodayISO();
}

export async function listAllDevotionals(includeLockedAndUnpublished = false): Promise<Devotional[]> {
  const settings = includeLockedAndUnpublished ? null : await getSiteSettings();
  const unlockAll = Boolean(settings?.unlockAllSermons);

  const supabase = getSupabaseServerClient(includeLockedAndUnpublished);
  if (supabase) {
    let query = supabase.from(TABLE).select("*").order("date", { ascending: true });
    if (!includeLockedAndUnpublished) {
      query = query.eq("status", "published");
      if (!unlockAll) {
        query = query.lte("date", getLagosTodayISO());
      }
    }
    const { data, error } = await query;
    if (!error && data) {
      return (data as SupabaseDevotionalRow[]).map(fromRow);
    }
  }

  const local = await readLocalSeed();
  return includeLockedAndUnpublished
    ? local
    : local.filter((d) => isDevotionalUnlocked(d, unlockAll));
}

export async function getDevotionalBySlug(
  slug: string,
  includeLockedAndUnpublished = false
): Promise<Devotional | null> {
  const all = await listAllDevotionals(includeLockedAndUnpublished);
  return all.find((d) => d.slug === slug) ?? null;
}

/**
 * Finds a published devotional even if its date is in the future (so the page can show a Lock screen).
 */
export async function getPublishedOrFutureDevotionalBySlug(
  slug: string
): Promise<Devotional | null> {
  const all = await listAllDevotionals(true);
  const match = all.find((d) => d.slug === slug && d.status === "published");
  return match ?? null;
}

export async function getDevotionalById(id: string): Promise<Devotional | null> {
  const supabase = getSupabaseServerClient(true);
  if (supabase) {
    const { data, error } = await supabase.from(TABLE).select("*").eq("id", id).maybeSingle();
    if (!error && data) {
      return fromRow(data as SupabaseDevotionalRow);
    }
  }
  const local = await readLocalSeed();
  return local.find((d) => d.id === id) ?? null;
}

export async function getTodayDevotional(): Promise<Devotional | null> {
  const [published, settings] = await Promise.all([
    listAllDevotionals(false),
    getSiteSettings(),
  ]);
  if (published.length === 0) return null;

  if (settings.pinnedTodaySlug) {
    const pinned = published.find((d) => d.slug === settings.pinnedTodaySlug);
    if (pinned) return pinned;
  }

  const today = getLagosTodayISO();
  const exact = published.find((d) => d.date === today);
  if (exact) return exact;

  const pastOrToday = published.filter((d) => d.date <= today);
  if (pastOrToday.length > 0) {
    return pastOrToday[pastOrToday.length - 1];
  }
  return published[0];
}

export async function getAdjacentDevotionals(slug: string): Promise<{
  prev: Devotional | null;
  next: Devotional | null;
}> {
  const published = await listAllDevotionals(false);
  const idx = published.findIndex((d) => d.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? published[idx - 1] : null,
    next: idx < published.length - 1 ? published[idx + 1] : null,
  };
}

export async function listDevotionalsByMonth(month: string): Promise<Devotional[]> {
  const published = await listAllDevotionals(false);
  return published.filter((d) => getMonthKey(d.date) === month);
}

export async function listDevotionalsByTopic(topic: string): Promise<Devotional[]> {
  const target = topic.toLowerCase();
  const published = await listAllDevotionals(false);
  return published.filter((d) => d.topics.some((t) => t.toLowerCase() === target));
}

export async function getAllTopics(): Promise<Array<{ topic: string; count: number }>> {
  const published = await listAllDevotionals(false);
  const counts = new Map<string, number>();
  for (const d of published) {
    for (const t of d.topics) {
      const key = t.toLowerCase();
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count || a.topic.localeCompare(b.topic));
}

export async function getAllMonths(): Promise<Array<{ month: string; count: number }>> {
  const published = await listAllDevotionals(false);
  const counts = new Map<string, number>();
  for (const d of published) {
    const m = getMonthKey(d.date);
    counts.set(m, (counts.get(m) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([month, count]) => ({ month, count }))
    .sort((a, b) => a.month.localeCompare(b.month));
}

export async function saveDevotional(input: DevotionalInput): Promise<Devotional> {
  const now = new Date().toISOString();
  const id = input.id || input.slug;
  const record: Devotional = {
    ...input,
    id,
    updatedAt: now,
    createdAt: now,
  };

  const supabase = getSupabaseServerClient(true);
  if (supabase) {
    const existing = await getDevotionalById(id);
    if (existing?.createdAt) {
      record.createdAt = existing.createdAt;
    }
    const { data, error } = await supabase
      .from(TABLE)
      .upsert(toRow(record), { onConflict: "id" })
      .select("*")
      .single();
    if (error) {
      throw new Error(`Supabase save failed: ${error.message}`);
    }
    return fromRow(data as SupabaseDevotionalRow);
  }

  const local = await readLocalSeed();
  const idx = local.findIndex((d) => d.id === id || d.slug === record.slug);
  if (idx >= 0) {
    record.createdAt = local[idx].createdAt || now;
    local[idx] = record;
  } else {
    local.push(record);
  }
  await writeLocalSeed(local);
  return record;
}

export async function deleteDevotional(id: string): Promise<void> {
  const supabase = getSupabaseServerClient(true);
  if (supabase) {
    const { error } = await supabase.from(TABLE).delete().eq("id", id);
    if (error) throw new Error(`Supabase delete failed: ${error.message}`);
    return;
  }
  const local = await readLocalSeed();
  await writeLocalSeed(local.filter((d) => d.id !== id));
}

export async function publishScheduledDueDevotionals(): Promise<string[]> {
  const nowISO = new Date().toISOString();
  const all = await listAllDevotionals(true);
  const due = all.filter(
    (d) => d.status === "scheduled" && d.publishAt && d.publishAt <= nowISO
  );

  const publishedSlugs: string[] = [];
  for (const item of due) {
    await saveDevotional({ ...item, status: "published" as DevotionalStatus });
    publishedSlugs.push(item.slug);
  }
  return publishedSlugs;
}

export function getStorageMode(): "supabase" | "local-json" {
  return isSupabaseServerConfigured() ? "supabase" : "local-json";
}
