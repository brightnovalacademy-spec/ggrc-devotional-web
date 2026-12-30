import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getBookById } from "@/lib/books";
import { FlipbookReader } from "@/components/books/FlipbookReader";

export const revalidate = 60;

export default async function BookReaderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const book = await getBookById(decodeURIComponent(id));
  if (!book) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/books"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-700 hover:underline dark:text-gold-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Bookstore
          </Link>
          <h1 className="mt-2 font-serif text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
            {book.title}
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">By {book.author}</p>
        </div>
      </div>

      <FlipbookReader pdfUrl={book.pdfUrl} title={book.title} />
    </div>
  );
}
