import fs from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import type { Devotional } from "../types/devotional";

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment.");
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const seedPath = path.join(process.cwd(), "content", "seed", "devotionals.json");
  const raw = await fs.readFile(seedPath, "utf-8");
  const items = JSON.parse(raw) as Devotional[];

  const rows = items.map((d) => ({
    id: d.id,
    day_number: d.dayNumber,
    date: d.date,
    slug: d.slug,
    series_title: d.seriesTitle ?? "THE CHOSEN GENERATION",
    monthly_theme: d.monthlyTheme ?? null,
    title: d.title,
    lead_scripture_ref: d.leadScriptureRef,
    lead_scripture_text: d.leadScriptureText,
    additional_refs: d.additionalRefs ?? [],
    key_note: d.keyNote ?? null,
    highlights: d.highlights,
    sections: d.sections,
    applied_questions: d.appliedQuestions,
    reflection_questions: d.reflectionQuestions ?? [],
    meditation: d.meditation ?? null,
    prayer_focus: d.prayerFocus,
    daily_declaration: d.dailyDeclaration ?? null,
    topics: d.topics,
    scripture_tags: d.scriptureTags,
    status: d.status,
    publish_at: d.publishAt,
    slide_images: d.slideImages ?? [],
    author: d.author ?? "Pastor, GGRC",
  }));

  const { error } = await supabase.from("devotionals").upsert(rows, { onConflict: "id" });
  if (error) {
    console.error("Seed failed:", error.message);
    process.exit(1);
  }

  console.log(`Seeded ${rows.length} devotionals into Supabase.`);
}

main();
