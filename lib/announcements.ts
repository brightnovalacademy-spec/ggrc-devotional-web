import fs from "node:fs/promises";
import path from "node:path";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export type AnnouncementKind = "notification" | "flyer";

export interface Announcement {
  id: string;
  kind: AnnouncementKind;
  title: string;
  message: string;
  imageUrl?: string;
  linkUrl?: string;
  active: boolean;
  createdAt: string;
}

const LOCAL_PATH = path.join(process.cwd(), "content", "seed", "announcements.json");

async function readLocal(): Promise<Announcement[]> {
  try {
    const raw = await fs.readFile(LOCAL_PATH, "utf-8");
    return JSON.parse(raw) as Announcement[];
  } catch {
    return [];
  }
}

async function writeLocal(items: Announcement[]): Promise<void> {
  await fs.mkdir(path.dirname(LOCAL_PATH), { recursive: true });
  await fs.writeFile(LOCAL_PATH, JSON.stringify(items, null, 2), "utf-8");
}

export async function listAnnouncements(onlyActive = true): Promise<Announcement[]> {
  const supabase = getSupabaseServerClient(!onlyActive);
  if (supabase) {
    let query = supabase
      .from("announcements")
      .select("*")
      .order("created_at", { ascending: false });
    if (onlyActive) {
      query = query.eq("active", true);
    }
    const { data, error } = await query;
    if (!error && data) {
      return data.map((r) => ({
        id: r.id,
        kind: r.kind as AnnouncementKind,
        title: r.title,
        message: r.message || "",
        imageUrl: r.image_url || undefined,
        linkUrl: r.link_url || undefined,
        active: Boolean(r.active),
        createdAt: r.created_at,
      }));
    }
  }

  const local = await readLocal();
  const sorted = [...local].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return onlyActive ? sorted.filter((a) => a.active) : sorted;
}

export async function saveAnnouncement(input: {
  id?: string;
  kind: AnnouncementKind;
  title: string;
  message?: string;
  imageUrl?: string;
  linkUrl?: string;
  active?: boolean;
}): Promise<Announcement> {
  const item: Announcement = {
    id: input.id || `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    kind: input.kind,
    title: input.title.trim(),
    message: input.message?.trim() || "",
    imageUrl: input.imageUrl?.trim() || undefined,
    linkUrl: input.linkUrl?.trim() || undefined,
    active: input.active ?? true,
    createdAt: new Date().toISOString(),
  };

  const supabase = getSupabaseServerClient(true);
  if (supabase) {
    const { error } = await supabase.from("announcements").upsert(
      {
        id: item.id,
        kind: item.kind,
        title: item.title,
        message: item.message,
        image_url: item.imageUrl ?? null,
        link_url: item.linkUrl ?? null,
        active: item.active,
        created_at: item.createdAt,
      },
      { onConflict: "id" }
    );
    if (error) throw new Error(error.message);
    return item;
  }

  const local = await readLocal();
  const idx = local.findIndex((a) => a.id === item.id);
  if (idx >= 0) local[idx] = item;
  else local.unshift(item);
  await writeLocal(local);
  return item;
}

export async function deleteAnnouncement(id: string): Promise<void> {
  const supabase = getSupabaseServerClient(true);
  if (supabase) {
    await supabase.from("announcements").delete().eq("id", id);
    return;
  }
  const local = await readLocal();
  await writeLocal(local.filter((a) => a.id !== id));
}
