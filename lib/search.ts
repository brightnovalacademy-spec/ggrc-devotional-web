import Fuse from "fuse.js";
import type { Devotional } from "@/types/devotional";

export function createDevotionalSearchIndex(items: Devotional[]): Fuse<Devotional> {
  return new Fuse(items, {
    keys: [
      { name: "title", weight: 0.35 },
      { name: "leadScriptureRef", weight: 0.25 },
      { name: "topics", weight: 0.2 },
      { name: "scriptureTags", weight: 0.1 },
      { name: "highlights", weight: 0.1 },
    ],
    threshold: 0.35,
    ignoreLocation: true,
    minMatchCharLength: 2,
  });
}
