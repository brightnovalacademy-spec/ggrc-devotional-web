const LAGOS_TZ = "Africa/Lagos";

/**
 * Returns today's date string in YYYY-MM-DD in Africa/Lagos timezone.
 */
export function getLagosTodayISO(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: LAGOS_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((p) => p.type === "year")?.value ?? "2027";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

/**
 * Formats a YYYY-MM-DD date into a human-friendly display string, e.g. "Friday, 1 January 2027".
 */
export function formatDevotionalDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(dt);
}

/**
 * Formats YYYY-MM into "January 2027".
 */
export function formatMonthHeading(monthStr: string): string {
  const [y, m] = monthStr.split("-").map(Number);
  if (!y || !m) return monthStr;
  const dt = new Date(Date.UTC(y, m - 1, 1, 12, 0, 0));
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  }).format(dt);
}

/**
 * Extracts YYYY-MM from YYYY-MM-DD.
 */
export function getMonthKey(dateStr: string): string {
  return dateStr.slice(0, 7);
}
