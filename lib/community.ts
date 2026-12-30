import fs from "node:fs/promises";
import path from "node:path";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export type PrayerStatus = "new" | "prayed" | "published";

export interface PrayerSubmission {
  id: string;
  type: "prayer" | "testimony";
  name: string;
  message: string;
  status: PrayerStatus;
  createdAt: string;
}

export interface AnalyticsEventRecord {
  event: string;
  slug?: string | null;
  src?: string;
  createdAt: string;
}

const PRAYER_PATH = path.join(process.cwd(), "content", "seed", "prayer-requests.json");
const ANALYTICS_PATH = path.join(process.cwd(), "content", "seed", "analytics.json");

export async function savePrayerSubmission(input: {
  type: "prayer" | "testimony";
  name?: string;
  message: string;
}): Promise<PrayerSubmission> {
  const item: PrayerSubmission = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type: input.type,
    name: input.name?.trim() || "Anonymous",
    message: input.message.trim(),
    status: "new",
    createdAt: new Date().toISOString(),
  };

  const supabase = getSupabaseServerClient(true);
  if (supabase) {
    const { error } = await supabase.from("prayer_requests").insert({
      id: item.id,
      type: item.type,
      name: item.name,
      message: item.message,
      status: item.status,
      created_at: item.createdAt,
    });
    if (!error) return item;
  }

  let existing: PrayerSubmission[] = [];
  try {
    existing = JSON.parse(await fs.readFile(PRAYER_PATH, "utf-8"));
  } catch {
    existing = [];
  }
  existing.unshift(item);
  await fs.mkdir(path.dirname(PRAYER_PATH), { recursive: true });
  await fs.writeFile(PRAYER_PATH, JSON.stringify(existing.slice(0, 200), null, 2), "utf-8");
  return item;
}

export async function listPrayerSubmissions(): Promise<PrayerSubmission[]> {
  const supabase = getSupabaseServerClient(true);
  if (supabase) {
    const { data, error } = await supabase
      .from("prayer_requests")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    if (!error && data) {
      return data.map((r) => ({
        id: r.id,
        type: r.type,
        name: r.name,
        message: r.message,
        status: (r.status as PrayerStatus) || "new",
        createdAt: r.created_at,
      }));
    }
  }

  try {
    const raw = JSON.parse(await fs.readFile(PRAYER_PATH, "utf-8")) as PrayerSubmission[];
    return raw.map((r) => ({ ...r, status: r.status || "new" }));
  } catch {
    return [];
  }
}

export async function listPublishedTestimonies(): Promise<PrayerSubmission[]> {
  const all = await listPrayerSubmissions();
  return all.filter((item) => item.type === "testimony" && item.status === "published");
}

export async function updatePrayerStatus(id: string, status: PrayerStatus): Promise<void> {
  const supabase = getSupabaseServerClient(true);
  if (supabase) {
    const { error } = await supabase.from("prayer_requests").update({ status }).eq("id", id);
    if (!error) return;
  }

  const all = await listPrayerSubmissions();
  const next = all.map((p) => (p.id === id ? { ...p, status } : p));
  await fs.mkdir(path.dirname(PRAYER_PATH), { recursive: true });
  await fs.writeFile(PRAYER_PATH, JSON.stringify(next, null, 2), "utf-8");
}

export async function logAnalyticsEvent(record: AnalyticsEventRecord): Promise<void> {
  const supabase = getSupabaseServerClient(true);
  if (supabase) {
    const { error } = await supabase.from("analytics_events").insert({
      event: record.event,
      slug: record.slug ?? null,
      src: record.src ?? "direct",
      created_at: record.createdAt,
    });
    if (!error) return;
  }

  let existing: AnalyticsEventRecord[] = [];
  try {
    existing = JSON.parse(await fs.readFile(ANALYTICS_PATH, "utf-8"));
  } catch {
    existing = [];
  }
  existing.push(record);
  await fs.mkdir(path.dirname(ANALYTICS_PATH), { recursive: true });
  await fs.writeFile(ANALYTICS_PATH, JSON.stringify(existing.slice(-2000), null, 2), "utf-8");
}

export async function listAnalyticsEvents(): Promise<AnalyticsEventRecord[]> {
  const supabase = getSupabaseServerClient(true);
  if (supabase) {
    const { data, error } = await supabase
      .from("analytics_events")
      .select("event, slug, src, created_at")
      .order("created_at", { ascending: false })
      .limit(2000);
    if (!error && data) {
      return data.map((r) => ({
        event: r.event,
        slug: r.slug,
        src: r.src,
        createdAt: r.created_at,
      }));
    }
  }

  try {
    return JSON.parse(await fs.readFile(ANALYTICS_PATH, "utf-8"));
  } catch {
    return [];
  }
}
