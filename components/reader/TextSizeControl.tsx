"use client";

import React from "react";
import { useReaderSettings, type TextSize } from "@/components/ui/ThemeProvider";

const SIZES: Array<{ key: TextSize; label: string; aria: string }> = [
  { key: "sm", label: "A-", aria: "Small text" },
  { key: "md", label: "A", aria: "Default text" },
  { key: "lg", label: "A+", aria: "Large text" },
  { key: "xl", label: "A++", aria: "Extra large text" },
];

export function TextSizeControl() {
  const { textSize, setTextSize } = useReaderSettings();

  return (
    <div
      className="inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5"
      role="group"
      aria-label="Adjust reading text size"
    >
      {SIZES.map((s) => {
        const active = textSize === s.key;
        return (
          <button
            key={s.key}
            type="button"
            onClick={() => setTextSize(s.key)}
            aria-label={s.aria}
            aria-pressed={active}
            className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
              active
                ? "bg-ink-950 text-gold-400 dark:bg-gold-500 dark:text-ink-950"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            {s.label}
          </button>
        );
      })}
    </div>
  );
}
