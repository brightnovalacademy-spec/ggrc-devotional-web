"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { getSeasonalTheme, type SeasonalThemeConfig } from "@/lib/seasonal-theme";

export function SeasonalThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<SeasonalThemeConfig>(() => getSeasonalTheme());

  useEffect(() => {
    const apply = (override?: string | null) => {
      const active = getSeasonalTheme(undefined, override);
      setTheme(active);
      const root = document.documentElement;
      root.classList.remove("theme-christmas", "theme-new-year", "theme-thanksgiving");
      if (active.className) root.classList.add(active.className);
    };

    const params = new URLSearchParams(window.location.search);
    const preview = params.get("previewTheme");
    if (preview) {
      apply(preview);
      return;
    }

    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => {
        const override = d?.settings?.themeOverride;
        if (override === "default") {
          apply("none");
        } else if (override && override !== "auto") {
          apply(override);
        } else {
          apply(null);
        }
      })
      .catch(() => apply(null));
  }, []);

  return (
    <>
      {theme.id !== "default" && (
        <div
          className={`relative overflow-hidden border-b px-4 py-2.5 text-center text-xs ${
            theme.id === "christmas"
              ? "border-emerald-700/40 bg-gradient-to-r from-emerald-950 via-red-950 to-emerald-950 text-white"
              : theme.id === "new-year"
                ? "border-gold-500/50 bg-gradient-to-r from-ink-950 via-gold-900 to-ink-950 text-white"
                : "border-gold-500/40 bg-ink-950 text-white"
          }`}
        >
          <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-gold-500 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-ink-950">
              <Sparkles className="h-3 w-3" />
              {theme.badge}
            </span>
            <strong className="font-serif text-sm text-gold-300">{theme.title}</strong>
            <span className="text-ink-200">{theme.message}</span>
          </div>
        </div>
      )}
      {children}
    </>
  );
}
