"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, Square, Volume2 } from "lucide-react";
import type { Devotional } from "@/types/devotional";

interface SpeechChunk {
  label: string;
  text: string;
}

function buildChunks(d: Devotional): SpeechChunk[] {
  const chunks: SpeechChunk[] = [
    {
      label: "Introduction & Lead Scripture",
      text: `Day ${d.dayNumber}. ${d.title}. Lead scripture: ${d.leadScriptureRef}, King James Version. ${d.leadScriptureText}`,
    },
  ];

  if (d.keyNote) {
    chunks.push({ label: "Key Note", text: `Key Note. ${d.keyNote}` });
  }

  for (const sec of d.sections) {
    const clean = sec.body.replace(/\*([^*]+)\*/g, "$1");
    // Split long teaching sections into ~900-char chunks so speechSynthesis never stalls
    const paragraphs = clean.split(/\n\s*\n/).filter(Boolean);
    let buffer = `${sec.heading}. `;
    let part = 1;
    for (const p of paragraphs) {
      if ((buffer + p).length > 900 && buffer.length > sec.heading.length + 4) {
        chunks.push({ label: `${sec.heading} (Part ${part})`, text: buffer.trim() });
        part += 1;
        buffer = "";
      }
      buffer += `${p} `;
    }
    if (buffer.trim()) {
      chunks.push({
        label: part > 1 ? `${sec.heading} (Part ${part})` : sec.heading,
        text: buffer.trim(),
      });
    }
  }

  if (d.appliedQuestions.length > 0) {
    chunks.push({
      label: "Practical Application",
      text: `Practical Application. ${d.appliedQuestions.join(" ")}`,
    });
  }

  if (d.meditation) {
    chunks.push({ label: "Meditation", text: `Meditation. ${d.meditation}` });
  }

  chunks.push({ label: "Prayer", text: `Prayer. ${d.prayerFocus}` });

  if (d.dailyDeclaration) {
    chunks.push({
      label: "Daily Declaration",
      text: `Daily Declaration. ${d.dailyDeclaration}`,
    });
  }

  return chunks;
}

export function AudioPlayer({ devotional }: { devotional: Devotional }) {
  const chunks = useMemo(() => buildChunks(devotional), [devotional]);
  const [supported, setSupported] = useState(true);
  const [status, setStatus] = useState<"idle" | "playing" | "paused">("idle");
  const [chunkIndex, setChunkIndex] = useState(0);
  const [rate, setRate] = useState(1);

  const cancelledRef = useRef(false);
  const indexRef = useRef(0);
  const rateRef = useRef(1);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSupported(false);
      return;
    }
    return () => {
      cancelledRef.current = true;
      window.speechSynthesis.cancel();
    };
  }, []);

  const speakAt = (idx: number, currentRate: number) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (idx >= chunks.length) {
      setStatus("idle");
      setChunkIndex(0);
      indexRef.current = 0;
      return;
    }

    cancelledRef.current = false;
    indexRef.current = idx;
    setChunkIndex(idx);

    const utterance = new SpeechSynthesisUtterance(chunks[idx].text);
    utterance.rate = currentRate;
    utterance.lang = "en-GB";

    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => v.lang.startsWith("en") && v.name.toLowerCase().includes("natural")) ||
      voices.find((v) => v.lang.startsWith("en-GB")) ||
      voices.find((v) => v.lang.startsWith("en"));
    if (preferred) {
      utterance.voice = preferred;
    }

    utterance.onend = () => {
      if (!cancelledRef.current) {
        speakAt(idx + 1, rateRef.current);
      }
    };

    utterance.onerror = () => {
      if (!cancelledRef.current) {
        setStatus("idle");
      }
    };

    window.speechSynthesis.speak(utterance);
  };

  const handlePlayPause = () => {
    if (!supported) return;
    if (status === "idle") {
      window.speechSynthesis.cancel();
      setStatus("playing");
      speakAt(chunkIndex, rate);
    } else if (status === "playing") {
      window.speechSynthesis.pause();
      setStatus("paused");
    } else {
      window.speechSynthesis.resume();
      setStatus("playing");
    }
  };

  const handleStop = () => {
    if (!supported) return;
    cancelledRef.current = true;
    window.speechSynthesis.cancel();
    setStatus("idle");
    setChunkIndex(0);
    indexRef.current = 0;
  };

  const handleRateChange = (nextRate: number) => {
    setRate(nextRate);
    rateRef.current = nextRate;
    if (status === "playing") {
      cancelledRef.current = true;
      window.speechSynthesis.cancel();
      speakAt(indexRef.current, nextRate);
    }
  };

  if (!supported) return null;

  const progressPct =
    status === "idle" ? 0 : Math.round(((chunkIndex + 1) / chunks.length) * 100);

  return (
    <div className="my-6 rounded-2xl border border-gold-500/35 bg-[var(--bg-card)] p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handlePlayPause}
            aria-label={status === "playing" ? "Pause audio" : "Listen to devotional"}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink-950 text-gold-400 shadow-sm transition hover:bg-ink-800 dark:bg-gold-500 dark:text-ink-950"
          >
            {status === "playing" ? (
              <Pause className="h-5 w-5" />
            ) : (
              <Play className="ml-0.5 h-5 w-5" />
            )}
          </button>

          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-gold-700 dark:text-gold-400">
              <Volume2 className="h-3.5 w-3.5" />
              Listen to Today&apos;s Devotional
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              {status === "idle"
                ? `Tap play to hear the full teaching & prayer (${chunks.length} sections)`
                : `${status === "paused" ? "Paused · " : "Reading: "}${chunks[chunkIndex]?.label ?? ""}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
            {[0.9, 1, 1.15, 1.25].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleRateChange(r)}
                className={`rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                  rate === r
                    ? "bg-ink-950 text-gold-400 dark:bg-gold-500 dark:text-ink-950"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {r}x
              </button>
            ))}
          </div>

          {status !== "idle" && (
            <button
              type="button"
              onClick={handleStop}
              aria-label="Stop audio"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-red-500 hover:text-red-500"
            >
              <Square className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {status !== "idle" && (
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface)]">
          <div
            className="h-full rounded-full bg-gold-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}
    </div>
  );
}
