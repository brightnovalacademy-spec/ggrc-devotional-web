"use client";

import { useEffect, useState } from "react";
import { BookOpen, FileUp, ImagePlus, Save, Trash2 } from "lucide-react";
import type { BookItem } from "@/lib/books";

export default function AdminBooksPage() {
  const [books, setBooks] = useState<BookItem[]>([]);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("Pastor Oyekunle Julius Oyewale");
  const [description, setDescription] = useState("");
  const [coverImage, setCoverImage] = useState("/images/devotionals/day-2-eternal.jpg");
  const [pdfUrl, setPdfUrl] = useState("");
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const load = async () => {
    const res = await fetch("/api/admin/books");
    if (res.ok) {
      const d = await res.json();
      setBooks(d.items ?? []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleUpload = async (file: File, target: "pdf" | "cover") => {
    if (target === "pdf") setUploadingPdf(true);
    setErr(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Upload failed");
      if (target === "pdf") setPdfUrl(d.url);
      else setCoverImage(d.url);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Upload failed");
    } finally {
      if (target === "pdf") setUploadingPdf(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    setErr(null);
    const res = await fetch("/api/admin/books", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, author, description, coverImage, pdfUrl }),
    });
    setSaving(false);
    if (res.ok) {
      setTitle("");
      setDescription("");
      setPdfUrl("");
      setMsg("Book added to Bookstore!");
      await load();
    } else {
      const d = await res.json();
      setErr(d.error || "Failed to save.");
    }
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/admin/books?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await load();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl font-bold text-[var(--text-primary)]">
          Bookstore (PDF Flipbook Library)
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Upload book PDFs (up to 25 MB). Readers open and flip through them page-by-page inside
          the app.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-3xl border border-gold-500/40 bg-[var(--bg-card)] p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Book Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Author</label>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">Description</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-ink-950 px-4 py-2 text-xs font-bold text-gold-400 dark:bg-gold-500 dark:text-ink-950">
            <FileUp className="h-4 w-4" />
            {uploadingPdf ? "Uploading PDF..." : "Upload Book PDF"}
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0], "pdf")}
              className="hidden"
            />
          </label>
          <input
            type="text"
            required
            value={pdfUrl}
            onChange={(e) => setPdfUrl(e.target.value)}
            placeholder="Uploaded PDF URL..."
            className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-semibold">
            <ImagePlus className="h-4 w-4" />
            Upload Cover Image
            <input
              type="file"
              accept="image/*"
              onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0], "cover")}
              className="hidden"
            />
          </label>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-ink-950 px-5 py-2.5 text-xs font-bold text-gold-400 dark:bg-gold-500 dark:text-ink-950"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Publish Book"}
          </button>
        </div>

        {msg && <p className="text-xs font-semibold text-emerald-600">{msg}</p>}
        {err && <p className="text-xs text-red-600">{err}</p>}
      </form>

      <div className="space-y-3">
        <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-700 dark:text-gold-400">
          <BookOpen className="h-4 w-4" />
          Uploaded Books ({books.length})
        </h2>
        <div className="grid gap-3">
          {books.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4"
            >
              <div>
                <p className="font-serif font-bold">{b.title}</p>
                <p className="text-xs text-[var(--text-secondary)]">{b.author}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(b.id)}
                className="rounded-lg p-1.5 text-red-600 hover:bg-red-500/10"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
