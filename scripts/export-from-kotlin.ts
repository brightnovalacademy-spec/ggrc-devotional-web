import fs from "node:fs/promises";
import path from "node:path";
import { dayNumberToDate, buildSlug } from "../lib/normalize-devotional";

const STOP_WORDS = new Set([
  "grace", "the", "and", "for", "that", "with", "into", "from", "your", "when",
  "what", "was", "are", "you", "not", "all", "can", "his", "her", "our", "this",
  "must", "will", "how", "who", "why", "god", "jesus", "lord",
]);

function inferTopics(title: string): string[] {
  const words = title
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
  return Array.from(new Set(["grace", ...words.slice(0, 3)]));
}

function unescapeKotlinString(s: string): string {
  return s.replace(/\\"/g, '"').replace(/\\n/g, "\n").trim();
}

async function main() {
  const srcPath = path.join(process.cwd(), "devotional2026.txt");
  const raw = await fs.readFile(srcPath, "utf-8");

  const entryRegex =
    /(\d+)\s*->\s*Devotional\(\s*day\s*=\s*(\d+),\s*title\s*=\s*"((?:[^"\\]|\\.)*)",\s*leadText\s*=\s*"((?:[^"\\]|\\.)*)",\s*scripture\s*=\s*"((?:[^"\\]|\\.)*)",\s*meditation\s*=\s*"((?:[^"\\]|\\.)*)",\s*reflection\s*=\s*"((?:[^"\\]|\\.)*)",\s*prayer\s*=\s*"((?:[^"\\]|\\.)*)"\s*\)/g;

  const items = [];
  let match: RegExpExecArray | null;
  while ((match = entryRegex.exec(raw)) !== null) {
    const dayNumber = Number(match[2]);
    const date = dayNumberToDate(dayNumber, 2026);
    const title = unescapeKotlinString(match[3]);
    const leadScriptureText = unescapeKotlinString(match[4]);
    const leadScriptureRef = unescapeKotlinString(match[5]).replace(/–/g, "-");
    const meditation = unescapeKotlinString(match[6]);
    const reflection = unescapeKotlinString(match[7]);
    const prayerFocus = unescapeKotlinString(match[8]);
    const slug = buildSlug(date, title);

    items.push({
      id: slug,
      dayNumber,
      date,
      slug,
      seriesTitle: "GGRC GRACE DEVOTIONAL GUIDE",
      title,
      coverImage: "/images/devotionals/default-sanctuary.jpg",
      leadScriptureRef,
      leadScriptureText,
      keyNote: meditation.split(/(?<=[.!?])\s+/)[0] || meditation,
      highlights: meditation
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 3),
      sections: [{ id: "meditation", heading: "Meditation", body: meditation }],
      appliedQuestions: reflection ? [reflection] : [],
      prayerFocus,
      topics: inferTopics(title),
      scriptureTags: [leadScriptureRef],
      author: "Pastor Kunle Oyewale",
      status: "published",
      publishAt: `${date}T05:00:00.000Z`,
    });
  }

  const outPath = path.join(process.cwd(), "public", "devotional-2026-series.json");
  await fs.writeFile(outPath, JSON.stringify(items, null, 2), "utf-8");
  console.log(`Exported ${items.length} devotionals to ${outPath}`);
}

main();
