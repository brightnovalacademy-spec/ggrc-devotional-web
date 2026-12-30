import Link from "next/link";

export function TopicFilter({
  topics,
  activeTopic,
}: {
  topics: Array<{ topic: string; count: number }>;
  activeTopic?: string;
}) {
  if (!topics.length) return null;

  return (
    <div className="flex flex-wrap gap-2">
      <Link
        href="/archive"
        className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
          !activeTopic
            ? "border-ink-950 bg-ink-950 text-gold-400 dark:border-gold-500 dark:bg-gold-500 dark:text-ink-950"
            : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-gold-500"
        }`}
      >
        All Topics
      </Link>
      {topics.map(({ topic, count }) => {
        const isActive = activeTopic?.toLowerCase() === topic.toLowerCase();
        return (
          <Link
            key={topic}
            href={`/topics/${encodeURIComponent(topic)}`}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold capitalize transition ${
              isActive
                ? "border-ink-950 bg-ink-950 text-gold-400 dark:border-gold-500 dark:bg-gold-500 dark:text-ink-950"
                : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-gold-500"
            }`}
          >
            {topic} ({count})
          </Link>
        );
      })}
    </div>
  );
}
