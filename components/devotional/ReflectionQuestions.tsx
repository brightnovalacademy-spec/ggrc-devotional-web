export function ReflectionQuestions({
  questions,
  reflectionQuestions,
  meditation,
}: {
  questions: string[];
  reflectionQuestions?: string[];
  meditation?: string;
}) {
  const hasApp = questions.length > 0;
  const hasRef = Boolean(reflectionQuestions && reflectionQuestions.length > 0);
  if (!hasApp && !hasRef && !meditation) return null;

  return (
    <div className="my-8 space-y-6">
      {hasApp && (
        <section
          aria-label="Practical application"
          className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6"
        >
          <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-gold-700 dark:text-gold-400">
            Practical Application
          </h2>
          <ol className="space-y-3">
            {questions.map((q, idx) => (
              <li
                key={idx}
                className="flex gap-3 text-sm leading-relaxed text-[var(--text-primary)] sm:text-base"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink-950 text-xs font-bold text-gold-400 dark:bg-gold-500 dark:text-ink-950">
                  {idx + 1}
                </span>
                <span>{q}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {(hasRef || meditation) && (
        <section
          aria-label="Reflection and meditation"
          className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6 space-y-4"
        >
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-gold-700 dark:text-gold-400">
            Reflection &amp; Meditation
          </h2>
          {hasRef && (
            <ul className="space-y-2.5">
              {reflectionQuestions!.map((q, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--text-primary)] sm:text-base"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-500" />
                  <span>{q}</span>
                </li>
              ))}
            </ul>
          )}
          {meditation && (
            <div className="rounded-xl border-l-4 border-gold-500 bg-[var(--bg-surface)] p-4">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-gold-700 dark:text-gold-400">
                Meditation
              </span>
              <p className="mt-1 font-serif text-base italic leading-relaxed text-[var(--text-primary)]">
                {meditation}
              </p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
