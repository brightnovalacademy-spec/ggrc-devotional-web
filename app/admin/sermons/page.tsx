"use client";

import { useEffect, useState } from "react";
import { ImagePlus, Mic, Save, Trash2 } from "lucide-react";
import type { Sermon } from "@/lib/sermons";

export default function AdminSermonsPage() {
  const [items, setItems] = useState<Sermon[]>([]);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [title, setTitle] = useState("");
  const [preacher, setPreacher] = useState("Pastor Oyekunle Julius Oyewale");
  const [scripture, setScripture] = useState("");
  const [summary, setSummary] = useState("");
  const [notes, setNotes] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [mixlrUrl, setMixlrUrl] = useState("");
  const [coverImage, setCoverImage] = useState("/images/devotionals/default-sanctuary.jpg");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const load = async () => {
    const res = await fetch("/api/admin/sermons");
    if (res.ok) {
      const d = await res.json();
      setItems(d.items ?? []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const d = await res.json();
    if (res.ok) setCoverImage(d.url);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const res = await fetch("/api/admin/sermons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date,
        title,
        preacher,
        scripture,
        summary,
        notes,
        coverImage,
        youtubeUrl,
        mixlrUrl,
      }),
    });
    setSaving(false);
    if (res.ok) {
      setTitle("");
      setScripture("");
      setSummary("");
      setNotes("");
      setYoutubeUrl("");
      setMixlrUrl("");
      setMsg("Sermon saved!");
      await load();
    }
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/admin/sermons?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await load();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl font-bold text-[var(--text-primary)]">
          Upload Pastor&apos;s Sermons
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Save daily sermon notes with optional YouTube video or Mixlr audio links.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-3xl border border-gold-500/40 bg-[var(--bg-card)] p-6"
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold">Date</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold">Sermon Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Preacher</label>
            <input
              type="text"
              value={preacher}
              onChange={(e) => setPreacher(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Anchor Scripture</label>
            <input
              type="text"
              value={scripture}
              onChange={(e) => setScripture(e.target.value)}
              placeholder="e.g. Romans 8:28"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">YouTube Link (optional)</label>
            <input
              type="url"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Mixlr Link (optional)</label>
            <input
              type="url"
              value={mixlrUrl}
              onChange={(e) => setMixlrUrl(e.target.value)}
              placeholder="https://ggrcglobal.mixlr.com/recordings/..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">Short Summary</label>
          <textarea
            rows={2}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">Full Sermon Notes</label>
          <textarea
            rows={6}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-semibold">
            <ImagePlus className="h-4 w-4" />
            Upload Cover Image
            <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </label>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-ink-950 px-5 py-2.5 text-xs font-bold text-gold-400 dark:bg-gold-500 dark:text-ink-950"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Sermon"}
          </button>
        </div>

        {msg && <p className="text-xs font-semibold text-emerald-600">{msg}</p>}
      </form>

      <div className="space-y-3">
        <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-700 dark:text-gold-400">
          <Mic className="h-4 w-4" />
          Saved Sermons ({items.length})
        </h2>
        <div className="grid gap-3">
          {items.map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4"
            >
              <div>
                <span className="text-xs font-bold text-gold-700 dark:text-gold-400">{s.date}</span>
                <p className="font-serif font-bold">{s.title}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(s.id)}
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
