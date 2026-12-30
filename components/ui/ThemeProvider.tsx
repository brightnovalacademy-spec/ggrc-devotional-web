"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type TextSize = "sm" | "md" | "lg" | "xl";

interface ReaderSettingsContextValue {
  theme: "light" | "dark";
  toggleTheme: () => void;
  textSize: TextSize;
  setTextSize: (size: TextSize) => void;
}

const ReaderSettingsContext = createContext<ReaderSettingsContextValue>({
  theme: "light",
  toggleTheme: () => {},
  textSize: "md",
  setTextSize: () => {},
});

const TEXT_SIZE_KEY = "ggrc_text_size";
const THEME_KEY = "ggrc_theme";

export function ReaderSettingsProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [textSize, setTextSizeState] = useState<TextSize>("md");

  useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem(THEME_KEY);
      if (savedTheme === "dark" || savedTheme === "light") {
        setTheme(savedTheme);
        document.documentElement.classList.toggle("dark", savedTheme === "dark");
      }
      const savedSize = window.localStorage.getItem(TEXT_SIZE_KEY) as TextSize | null;
      if (savedSize && ["sm", "md", "lg", "xl"].includes(savedSize)) {
        setTextSizeState(savedSize);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      document.documentElement.classList.toggle("dark", next === "dark");
      try {
        window.localStorage.setItem(THEME_KEY, next);
      } catch {
        // ignore
      }
      return next;
    });
  };

  const setTextSize = (size: TextSize) => {
    setTextSizeState(size);
    try {
      window.localStorage.setItem(TEXT_SIZE_KEY, size);
    } catch {
      // ignore
    }
  };

  return (
    <ReaderSettingsContext.Provider value={{ theme, toggleTheme, textSize, setTextSize }}>
      {children}
    </ReaderSettingsContext.Provider>
  );
}

export function useReaderSettings() {
  return useContext(ReaderSettingsContext);
}
