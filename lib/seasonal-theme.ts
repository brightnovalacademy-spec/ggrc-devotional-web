import { getLagosTodayISO } from "@/lib/date";

export type SeasonalThemeId = "default" | "christmas" | "new-year" | "thanksgiving";

export interface SeasonalThemeConfig {
  id: SeasonalThemeId;
  className: string;
  badge: string;
  title: string;
  message: string;
}

export function getSeasonalTheme(
  dateISO?: string,
  override?: string | null
): SeasonalThemeConfig {
  if (override === "none" || override === "default") {
    return { id: "default", className: "", badge: "", title: "", message: "" };
  }

  if (override === "thanksgiving") {
    return {
      id: "thanksgiving",
      className: "theme-thanksgiving",
      badge: "First Sunday",
      title: "Thanksgiving Sunday",
      message:
        "O give thanks unto the LORD; for he is good: for his mercy endureth for ever — Psalm 107:1 (KJV).",
    };
  }

  if (override === "christmas") {
    return {
      id: "christmas",
      className: "theme-christmas",
      badge: "Christmas Season",
      title: "Merry Christmas from GGRC",
      message:
        "Unto us a Child is born, unto us a Son is given — Isaiah 9:6 (KJV).",
    };
  }

  if (override === "new-year") {
    return {
      id: "new-year",
      className: "theme-new-year",
      badge: "New Year Celebration",
      title: "Happy New Year!",
      message:
        "Thou crownest the year with thy goodness; and thy paths drop fatness — Psalm 65:11 (KJV).",
    };
  }

  const iso = dateISO || getLagosTodayISO();
  const mmdd = iso.slice(5, 10); // MM-DD

  // Christmas Period: Dec 24 to Dec 28
  if (mmdd >= "12-24" && mmdd <= "12-28") {
    return {
      id: "christmas",
      className: "theme-christmas",
      badge: "Christmas Season",
      title: "Merry Christmas from GGRC",
      message:
        "Unto us a Child is born, unto us a Son is given — Isaiah 9:6 (KJV).",
    };
  }

  // New Year Period: Dec 31 to Jan 5
  if (mmdd === "12-31" || (mmdd >= "01-01" && mmdd <= "01-05")) {
    return {
      id: "new-year",
      className: "theme-new-year",
      badge: "New Year Celebration",
      title: "Happy New Year!",
      message:
        "Thou crownest the year with thy goodness; and thy paths drop fatness — Psalm 65:11 (KJV).",
    };
  }

  // First Sunday of the Month (Thanksgiving Service)
  const [y, m, d] = iso.split("-").map(Number);
  if (y && m && d && d <= 7) {
    const dayOfWeek = new Date(Date.UTC(y, m - 1, d, 12, 0, 0)).getUTCDay();
    if (dayOfWeek === 0) {
      return {
        id: "thanksgiving",
        className: "theme-thanksgiving",
        badge: "First Sunday",
        title: "Thanksgiving Sunday",
        message:
          "O give thanks unto the LORD; for he is good: for his mercy endureth for ever — Psalm 107:1 (KJV).",
      };
    }
  }

  return {
    id: "default",
    className: "",
    badge: "",
    title: "",
    message: "",
  };
}
