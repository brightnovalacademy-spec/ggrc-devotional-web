import { Sparkles } from "lucide-react";
import { QuoteCardButton } from "@/components/share/QuoteCardModal";

export function HighlightsSummary({
  keyNote,
  highlights,
  title,
  scriptureRef,
  slug,
}: {
  keyNote?: string;
  highlights: string[];
  title?: string;
  scriptureRef?: string;
  slug?: string;
}) {
  if (!keyNote && !highlights.length) return null;

  return (
    <section
      aria-label="Key note and highlights"
      className="my-6 space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-gold-700 dark:text-gold-400">
          <Sparkles className="h-4 w-4" />
          Key Note
        </div>
        {keyNote && title && scriptureRef && slug && (
          <QuoteCardButton
            quote={keyNote}
            title={title}
            scriptureRef={scriptureRef}
            slug={slug}
          />
        )}
      </div>

      {keyNote ? (
        <p className="font-serif text-base leading-relaxed text-[var(--text-primary)] sm:text-lg">
          {keyNote}
        </p>
      ) : (
        <ul className="space-y-2.5">
          {highlights.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start justify-between gap-3 text-sm leading-relaxed text-[var(--text-primary)] sm:text-base"
            >
              <span className="flex items-start gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-500" />
                <span>{item}</span>
              </span>
              {title && scriptureRef && slug && (
                <QuoteCardButton
                  quote={item}
                  title={title}
                  scriptureRef={scriptureRef}
                  slug={slug}
                />
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
