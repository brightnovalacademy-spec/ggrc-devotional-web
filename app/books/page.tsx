import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, ArrowRight } from "lucide-react";
import { listBooks } from "@/lib/books";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "GGRC Bookstore & Flipbook Library",
  description:
    "Read Christian books and teaching PDFs page-by-page inside the Grace Generation Revival Centre app.",
};

export default async function BooksPage() {
  const books = await listBooks();

  return (
    <div className="space-y-8">
      <header className="space-y-2 border-b border-[var(--border-subtle)] pb-6">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-gold-700 dark:text-gold-400">
          <BookOpen className="h-4 w-4" />
          GGRC Library &amp; Bookstore
        </span>
        <h1 className="font-serif text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
          Books &amp; Teaching PDFs
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Tap any book to open and read page-by-page in the built-in flipbook reader.
        </p>
      </header>

      {books.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--border-subtle)] p-10 text-center">
          <p className="font-serif text-xl font-semibold text-[var(--text-primary)]">
            No books uploaded yet.
          </p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Admins can upload PDF books from Team Admin → Bookstore.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
          {books.map((book) => (
            <Link
              key={book.id}
              href={`/books/${encodeURIComponent(book.id)}`}
              className="group overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-sm transition hover:-translate-y-0.5 hover:border-gold-500"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-ink-950">
                <img
                  src={book.coverImage || "/images/devotionals/day-2-eternal.jpg"}
                  alt={book.title}
                  className="h-full w-full object-cover opacity-85 transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/35 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-400">
                    {book.author}
                  </p>
                  <h2 className="mt-1 font-serif text-lg font-bold leading-snug">{book.title}</h2>
                </div>
              </div>
              <div className="flex items-center justify-between px-4 py-3 text-xs font-bold text-gold-700 dark:text-gold-400">
                <span>Open Flipbook</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
