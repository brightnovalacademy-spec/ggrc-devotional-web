import fs from "node:fs/promises";
import path from "node:path";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export interface Sermon {
  id: string;
  slug: string;
  date: string;
  title: string;
  preacher: string;
  scripture: string;
  summary: string;
  notes: string;
  coverImage?: string;
  youtubeUrl?: string;
  mixlrUrl?: string;
  createdAt: string;
}

const LOCAL_PATH = path.join(process.cwd(), "content", "seed", "sermons.json");

async function readLocal(): Promise<Sermon[]> {
  try {
    return JSON.parse(await fs.readFile(LOCAL_PATH, "utf-8")) as Sermon[];
  } catch {
    return [];
  }
}

async function writeLocal(items: Sermon[]): Promise<void> {
  await fs.mkdir(path.dirname(LOCAL_PATH), { recursive: true });
  await fs.writeFile(LOCAL_PATH, JSON.stringify(items, null, 2), "utf-8");
}

export async function listSermons(): Promise<Sermon[]> {
  const supabase = getSupabaseServerClient(false);
  if (supabase) {
    const { data, error } = await supabase
      .from("sermons")
      .select("*")
      .order("date", { ascending: false });
    if (!error && data) {
      return data.map((r) => ({
        id: r.id,
        slug: r.slug,
        date: r.date,
        title: r.title,
        preacher: r.preacher || "Pastor Oyekunle Julius Oyewale",
        scripture: r.scripture || "",
        summary: r.summary || "",
        notes: r.notes || "",
        coverImage: r.cover_image || undefined,
        youtubeUrl: r.youtube_url || undefined,
        mixlrUrl: r.mixlr_url || undefined,
        createdAt: r.created_at,
      }));
    }
  }
  const local = await readLocal();
  return [...local].sort((a, b) => b.date.localeCompare(a.date));
}

export async function getSermonBySlug(slug: string): Promise<Sermon | null> {
  const all = await listSermons();
  return all.find((s) => s.slug === slug) ?? null;
}

export async function saveSermon(input: {
  id?: string;
  date: string;
  title: string;
  preacher?: string;
  scripture?: string;
  summary?: string;
  notes?: string;
  coverImage?: string;
  youtubeUrl?: string;
  mixlrUrl?: string;
}): Promise<Sermon> {
  const cleanTitle = input.title.trim();
  const slugBase = cleanTitle
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
  const slug = `${input.date}-${slugBase || "sermon"}`;
  const id = input.id || slug;

  const item: Sermon = {
    id,
    slug,
    date: input.date,
    title: cleanTitle,
    preacher: input.preacher?.trim() || "Pastor Oyekunle Julius Oyewale",
    scripture: input.scripture?.trim() || "",
    summary: input.summary?.trim() || "",
    notes: input.notes?.trim() || "",
    coverImage: input.coverImage?.trim() || "/images/devotionals/default-sanctuary.jpg",
    youtubeUrl: input.youtubeUrl?.trim() || undefined,
    mixlrUrl: input.mixlrUrl?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };

  const supabase = getSupabaseServerClient(true);
  if (supabase) {
    const { error } = await supabase.from("sermons").upsert(
      {
        id: item.id,
        slug: item.slug,
        date: item.date,
        title: item.title,
        preacher: item.preacher,
        scripture: item.scripture,
        summary: item.summary,
        notes: item.notes,
        cover_image: item.coverImage ?? null,
        youtube_url: item.youtubeUrl ?? null,
        mixlr_url: item.mixlrUrl ?? null,
        created_at: item.createdAt,
      },
      { onConflict: "id" }
    );
    if (error) throw new Error(error.message);
    return item;
  }

  const local = await readLocal();
  const idx = local.findIndex((s) => s.id === item.id);
  if (idx >= 0) local[idx] = item;
  else local.unshift(item);
  await writeLocal(local);
  return item;
}

export async function deleteSermon(id: string): Promise<void> {
  const supabase = getSupabaseServerClient(true);
  if (supabase) {
    await supabase.from("sermons").delete().eq("id", id);
    return;
  }
  const local = await readLocal();
  await writeLocal(local.filter((s) => s.id !== id));
}
