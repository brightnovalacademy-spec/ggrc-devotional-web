"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { BookOpen, Check, Copy, Loader2, X } from "lucide-react";

interface BibleVerse {
  book_name: string;
  chapter: number;
  verse: number;
  text: string;
}

interface BiblePassage {
  reference: string;
  verses: BibleVerse[];
  text: string;
}

interface BibleModalContextValue {
  openVerse: (reference: string) => void;
}

const BibleModalContext = createContext<BibleModalContextValue>({
  openVerse: () => {},
});

export function useBibleModal() {
  return useContext(BibleModalContext);
}

export function BibleModalProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [requestedRef, setRequestedRef] = useState("");
  const [passage, setPassage] = useState<BiblePassage | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const fetchPassage = useCallback(async (ref: string) => {
    setRequestedRef(ref);
    setIsOpen(true);
    setLoading(true);
    setError(null);
    setCopied(false);

    try {
      const res = await fetch(`/api/bible?ref=${encodeURIComponent(ref)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Passage not found.");
      setPassage(data as BiblePassage);
    } catch (err) {
      setPassage(null);
      setError(err instanceof Error ? err.message : "Could not load scripture.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const handleReadFullChapter = () => {
    const first = passage?.verses?.[0];
    if (!first) return;
    fetchPassage(`${first.book_name} ${first.chapter}`);
  };

  const handleCopy = async () => {
    if (!passage) return;
    const content = `${passage.reference} (KJV)\n\n${passage.verses
      .map((v) => `${v.verse} ${v.text.trim()}`)
      .join(" ")}`;
    await navigator.clipboard.writeText(content).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <BibleModalContext.Provider value={{ openVerse: fetchPassage }}>
      {children}

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setIsOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`Bible passage ${requestedRef}`}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-gold-500/50 bg-[var(--bg-card)] text-[var(--text-primary)] shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-ink-950 px-5 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <BookOpen className="h-4 w-4 text-gold-400" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-gold-400">
                    King James Version (KJV)
                  </p>
                  <h2 className="font-serif text-lg font-bold leading-tight text-white">
                    {passage?.reference || requestedRef}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close Bible passage"
                className="rounded-full p-1.5 text-ink-300 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              {loading ? (
                <div className="flex flex-col items-center justify-center gap-3 py-12 text-sm text-[var(--text-secondary)]">
                  <Loader2 className="h-6 w-6 animate-spin text-gold-500" />
                  <span>Opening {requestedRef}...</span>
                </div>
              ) : error ? (
                <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-400">
                  {error}
                </div>
              ) : passage ? (
                <div className="space-y-3 font-serif text-base leading-relaxed sm:text-lg">
                  {passage.verses.map((v) => (
                    <p key={`${v.chapter}-${v.verse}`}>
                      <sup className="mr-1.5 font-sans text-xs font-bold text-gold-600 dark:text-gold-400">
                        {v.verse}
                      </sup>
                      <span>{v.text.trim()}</span>
                    </p>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Modal Footer */}
            {passage && !loading && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3">
                <button
                  type="button"
                  onClick={handleReadFullChapter}
                  className="rounded-xl border border-gold-500/40 bg-gold-50 px-3.5 py-2 text-xs font-bold text-gold-900 transition hover:bg-gold-100 dark:bg-gold-900/20 dark:text-gold-300"
                >
                  Read Full Chapter ({passage.verses[0]?.book_name} {passage.verses[0]?.chapter})
                </button>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-gold-500"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-gold-600" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </BibleModalContext.Provider>
  );
}
