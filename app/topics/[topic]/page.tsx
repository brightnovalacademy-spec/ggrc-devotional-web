import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getAllTopics, listDevotionalsByTopic } from "@/lib/devotionals";
import { formatDevotionalDate } from "@/lib/date";
import { TopicFilter } from "@/components/archive/TopicFilter";

export const revalidate = 300;

export default async function TopicPage({
  params,
}: {
  params: Promise<{ topic: string }>;
}) {
  const { topic } = await params;
  const decoded = decodeURIComponent(topic);
  const [items, allTopics] = await Promise.all([
    listDevotionalsByTopic(decoded),
    getAllTopics(),
  ]);

  return (
    <div className="space-y-8">
      <div className="space-y-3 border-b border-[var(--border-subtle)] pb-6">
        <Link
          href="/archive"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-700 hover:underline dark:text-gold-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Archive
        </Link>
        <h1 className="font-serif text-3xl font-bold capitalize text-[var(--text-primary)]">
          Topic: {decoded}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          {items.length} {items.length === 1 ? "teaching" : "teachings"} tagged with &ldquo;{decoded}&rdquo;.
        </p>
      </div>

      <TopicFilter topics={allTopics} activeTopic={decoded} />

      {items.length === 0 ? (
        <p className="text-sm text-[var(--text-secondary)]">No published entries for this topic yet.</p>
      ) : (
        <div className="grid gap-3">
          {items.map((item) => (
            <Link
              key={item.slug}
              href={`/devotional/${item.slug}`}
              className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 transition hover:border-gold-500"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold uppercase tracking-wider text-gold-700 dark:text-gold-400">
                  Day {item.dayNumber} · {formatDevotionalDate(item.date)}
                </span>
                <span className="text-[var(--text-secondary)]">{item.leadScriptureRef}</span>
              </div>
              <h2 className="mt-1.5 font-serif text-xl font-bold text-[var(--text-primary)] group-hover:text-gold-700 dark:group-hover:text-gold-400">
                {item.title}
              </h2>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
