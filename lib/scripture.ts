/**
 * Normalizes a scripture reference for consistent tagging and search.
 * e.g. "  john  3:16 " -> "John 3:16"
 */
export function normalizeScriptureRef(ref: string): string {
  const cleaned = ref.trim().replace(/\s+/g, " ");
  if (!cleaned) return "";
  return cleaned.replace(/\b([a-z])/g, (m, ch: string, offset: number) => {
    // Keep lowercase for tiny connector words if any, otherwise title-case book names
    if (offset > 0 && cleaned[offset - 1] === ":") return m;
    return ch.toUpperCase();
  });
}

/**
 * Extracts the book name from a reference (e.g. "2 Corinthians 12:9" -> "2 Corinthians").
 */
export function extractScriptureBook(ref: string): string {
  const match = ref.trim().match(/^((?:[1-3]\s+)?[A-Za-z]+)/);
  return match ? match[1] : ref.trim();
}
