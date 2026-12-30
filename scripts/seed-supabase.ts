import fs from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import type { Devotional } from "../types/devotional";

async function loadEnvLocal() {
  try {
    const envPath = path.join(process.cwd(), ".env.local");
    const raw = await fs.readFile(envPath, "utf-8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
      if (!process.env[key]) process.env[key] = val;
    }
  } catch {
    // ignore if .env.local doesn't exist
  }
}

async function readJsonIfExists(filePath: string): Promise<Devotional[]> {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw) as Devotional[];
  } catch {
    return [];
  }
}

async function main() {
  await loadEnvLocal();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment.");
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const series2026 = await readJsonIfExists(
    path.join(process.cwd(), "public", "devotional-2026-series.json")
  );
  const series2027 = await readJsonIfExists(
    path.join(process.cwd(), "content", "seed", "devotionals.json")
  );

  // Merge by id (2027 overrides if same id, though dates/ids differ)
  const map = new Map<string, Devotional>();
  for (const d of [...series2026, ...series2027]) {
    map.set(d.id, d);
  }
  const items = Array.from(map.values());

  const rows = items.map((d) => ({
    id: d.id,
    day_number: d.dayNumber,
    date: d.date,
    slug: d.slug,
    series_title: d.seriesTitle ?? "THE CHOSEN GENERATION",
    monthly_theme: d.monthlyTheme ?? null,
    title: d.title,
    cover_image: d.coverImage ?? "/images/devotionals/default-sanctuary.jpg",
    lead_scripture_ref: d.leadScriptureRef,
    lead_scripture_text: d.leadScriptureText,
    additional_refs: d.additionalRefs ?? [],
    key_note: d.keyNote ?? null,
    highlights: d.highlights ?? [],
    sections: d.sections ?? [],
    applied_questions: d.appliedQuestions ?? [],
    reflection_questions: d.reflectionQuestions ?? [],
    meditation: d.meditation ?? null,
    prayer_focus: d.prayerFocus,
    daily_declaration: d.dailyDeclaration ?? null,
    topics: d.topics ?? [],
    scripture_tags: d.scriptureTags ?? [],
    status: d.status ?? "published",
    publish_at: d.publishAt ?? `${d.date}T05:00:00.000Z`,
    slide_images: d.slideImages ?? [],
    author: d.author ?? "Pastor Oyekunle Julius Oyewale",
  }));

  // Upsert in batches of 100
  for (let i = 0; i < rows.length; i += 100) {
    const batch = rows.slice(i, i + 100);
    const { error } = await supabase.from("devotionals").upsert(batch, { onConflict: "id" });
    if (error) {
      console.error("Seed failed:", error.message);
      process.exit(1);
    }
  }

  console.log(`Seeded ${rows.length} devotionals into Supabase.`);
}

main();
