export type AnalyticsEventName =
  | "devotional_view"
  | "read_complete"
  | "share_click"
  | "pdf_download"
  | "channel_click";

function getTrafficSource(): string {
  if (typeof window === "undefined") return "direct";
  try {
    const src = new URLSearchParams(window.location.search).get("src");
    return src ? src.trim().toLowerCase() : "direct";
  } catch {
    return "direct";
  }
}

export function trackEvent(
  name: AnalyticsEventName,
  props?: Record<string, string | number | boolean>
): void {
  if (typeof window === "undefined") return;

  const w = window as unknown as {
    plausible?: (event: string, options?: { props?: Record<string, unknown> }) => void;
    va?: (type: string, name: string, data?: Record<string, unknown>) => void;
  };

  if (typeof w.plausible === "function") {
    w.plausible(name, { props });
  }
  if (typeof w.va === "function") {
    w.va("event", name, props);
  }

  // Send lightweight first-party analytics beacon
  const payload = JSON.stringify({
    event: name,
    slug: typeof props?.slug === "string" ? props.slug : null,
    src: getTrafficSource(),
  });

  if (navigator.sendBeacon) {
    navigator.sendBeacon("/api/analytics", new Blob([payload], { type: "application/json" }));
  } else {
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  }
}

const VISIT_DAYS_KEY = "ggrc_visit_days";

export function recordLocalVisitDay(dateKey: string): number {
  if (typeof window === "undefined") return 1;
  try {
    const raw = window.localStorage.getItem(VISIT_DAYS_KEY);
    const days: string[] = raw ? JSON.parse(raw) : [];
    if (!days.includes(dateKey)) {
      days.push(dateKey);
      const trimmed = days.slice(-30);
      window.localStorage.setItem(VISIT_DAYS_KEY, JSON.stringify(trimmed));
      return trimmed.length;
    }
    return days.length;
  } catch {
    return 1;
  }
}
