import type { Metadata } from "next";
import { getAllMonths, getAllTopics, listAllDevotionals } from "@/lib/devotionals";
import { SearchBox } from "@/components/archive/SearchBox";
import { TopicFilter } from "@/components/archive/TopicFilter";
import { MonthGrid } from "@/components/archive/MonthGrid";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Devotional Archive",
  description:
    "Browse and search 2027 daily devotionals from Grace Generation Revival Centre by month, topic, or scripture.",
};

export default async function ArchivePage() {
  const [devotionals, topics, months] = await Promise.all([
    listAllDevotionals(false),
    getAllTopics(),
    getAllMonths(),
  ]);

  return (
    <div className="space-y-10">
      <header className="space-y-2 border-b border-[var(--border-subtle)] pb-6">
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-gold-700 dark:text-gold-400">
          2027 Devotional Archive
        </span>
        <h1 className="font-serif text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
          Search &amp; Browse Past Days
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Find any devotional by title, KJV scripture reference, or topic.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
          Browse by Month
        </h2>
        <MonthGrid months={months} />
      </section>

      <section className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
          Filter by Topic
        </h2>
        <TopicFilter topics={topics} />
      </section>

      <section className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--text-secondary)]">
          Search All Entries
        </h2>
        <SearchBox devotionals={[...devotionals].reverse()} />
      </section>
    </div>
  );
}
