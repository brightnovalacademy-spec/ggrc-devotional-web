import fs from "node:fs/promises";
import path from "node:path";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export interface BookItem {
  id: string;
  title: string;
  author: string;
  description: string;
  coverImage?: string;
  pdfUrl: string;
  createdAt: string;
}

const LOCAL_PATH = path.join(process.cwd(), "content", "seed", "books.json");

async function readLocal(): Promise<BookItem[]> {
  try {
    return JSON.parse(await fs.readFile(LOCAL_PATH, "utf-8")) as BookItem[];
  } catch {
    return [];
  }
}

async function writeLocal(items: BookItem[]): Promise<void> {
  await fs.mkdir(path.dirname(LOCAL_PATH), { recursive: true });
  await fs.writeFile(LOCAL_PATH, JSON.stringify(items, null, 2), "utf-8");
}

export async function listBooks(): Promise<BookItem[]> {
  const supabase = getSupabaseServerClient(false);
  if (supabase) {
    const { data, error } = await supabase
      .from("books")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) {
      return data.map((r) => ({
        id: r.id,
        title: r.title,
        author: r.author || "Pastor Oyekunle Julius Oyewale",
        description: r.description || "",
        coverImage: r.cover_image || undefined,
        pdfUrl: r.pdf_url,
        createdAt: r.created_at,
      }));
    }
  }
  const local = await readLocal();
  return [...local].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getBookById(id: string): Promise<BookItem | null> {
  const all = await listBooks();
  return all.find((b) => b.id === id) ?? null;
}

export async function saveBook(input: {
  id?: string;
  title: string;
  author?: string;
  description?: string;
  coverImage?: string;
  pdfUrl: string;
}): Promise<BookItem> {
  const item: BookItem = {
    id: input.id || `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: input.title.trim(),
    author: input.author?.trim() || "Pastor Oyekunle Julius Oyewale",
    description: input.description?.trim() || "",
    coverImage: input.coverImage?.trim() || "/images/devotionals/day-2-eternal.jpg",
    pdfUrl: input.pdfUrl.trim(),
    createdAt: new Date().toISOString(),
  };

  const supabase = getSupabaseServerClient(true);
  if (supabase) {
    const { error } = await supabase.from("books").upsert(
      {
        id: item.id,
        title: item.title,
        author: item.author,
        description: item.description,
        cover_image: item.coverImage ?? null,
        pdf_url: item.pdfUrl,
        created_at: item.createdAt,
      },
      { onConflict: "id" }
    );
    if (error) throw new Error(error.message);
    return item;
  }

  const local = await readLocal();
  const idx = local.findIndex((b) => b.id === item.id);
  if (idx >= 0) local[idx] = item;
  else local.unshift(item);
  await writeLocal(local);
  return item;
}

export async function deleteBook(id: string): Promise<void> {
  const supabase = getSupabaseServerClient(true);
  if (supabase) {
    await supabase.from("books").delete().eq("id", id);
    return;
  }
  const local = await readLocal();
  await writeLocal(local.filter((b) => b.id !== id));
}
