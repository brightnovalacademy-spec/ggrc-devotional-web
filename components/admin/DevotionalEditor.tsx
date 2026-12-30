"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Circle, Eye, ImagePlus, Plus, Save, Trash2 } from "lucide-react";
import type { Devotional, DevotionalSection, DevotionalStatus } from "@/types/devotional";

function slugifyTitle(date: string, title: string): string {
  const clean = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
  return clean ? `${date}-${clean}` : date;
}

const DEFAULT_SECTIONS: DevotionalSection[] = [
  { id: "meditation", heading: "Meditation", body: "" },
  { id: "deeper-teaching", heading: "Deeper Teaching", body: "" },
];

export function DevotionalEditor({ initial }: { initial?: Devotional }) {
  const router = useRouter();
  const isNew = !initial;

  const [dayNumber, setDayNumber] = useState<number>(initial?.dayNumber ?? 1);
  const [date, setDate] = useState<string>(initial?.date ?? "2027-01-01");
  const [title, setTitle] = useState<string>(initial?.title ?? "");
  const [slug, setSlug] = useState<string>(initial?.slug ?? "");
  const [coverImage, setCoverImage] = useState<string>(
    initial?.coverImage ?? "/images/devotionals/default-sanctuary.jpg"
  );
  const [uploadingImage, setUploadingImage] = useState(false);
  const [status, setStatus] = useState<DevotionalStatus>(initial?.status ?? "draft");
  const [publishAt, setPublishAt] = useState<string>(
    initial?.publishAt ?? "2027-01-01T05:00:00.000Z"
  );
  const [leadScriptureRef, setLeadScriptureRef] = useState<string>(
    initial?.leadScriptureRef ?? ""
  );
  const [leadScriptureText, setLeadScriptureText] = useState<string>(
    initial?.leadScriptureText ?? ""
  );
  const [highlightsText, setHighlightsText] = useState<string>(
    initial?.highlights.join("\n") ?? ""
  );
  const [sections, setSections] = useState<DevotionalSection[]>(
    initial?.sections.length ? initial.sections : DEFAULT_SECTIONS
  );
  const [questionsText, setQuestionsText] = useState<string>(
    initial?.appliedQuestions.join("\n") ?? ""
  );
  const [prayerFocus, setPrayerFocus] = useState<string>(initial?.prayerFocus ?? "");
  const [topicsText, setTopicsText] = useState<string>(initial?.topics.join(", ") ?? "");
  const [scriptureTagsText, setScriptureTagsText] = useState<string>(
    initial?.scriptureTags.join(", ") ?? ""
  );
  const [author, setAuthor] = useState<string>(initial?.author ?? "Pastor, GGRC");

  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const effectiveSlug = slug.trim() || slugifyTitle(date, title);
  const highlights = useMemo(
    () =>
      highlightsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    [highlightsText]
  );
  const appliedQuestions = useMemo(
    () =>
      questionsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    [questionsText]
  );

  // Pre-publish checklist
  const checklist = [
    { label: "Title & slug set", ok: title.trim().length > 2 && effectiveSlug.length > 5 },
    {
      label: "KJV scripture reference & text verified",
      ok: leadScriptureRef.trim().length > 2 && leadScriptureText.trim().length > 10,
    },
    { label: "3 to 5 highlights written", ok: highlights.length >= 3 && highlights.length <= 5 },
    {
      label: "Teaching body & prayer focus complete",
      ok: sections.some((s) => s.body.trim().length > 20) && prayerFocus.trim().length > 10,
    },
  ];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);

    const payload = {
      id: initial?.id || effectiveSlug,
      dayNumber: Number(dayNumber),
      date,
      slug: effectiveSlug,
      title: title.trim(),
      coverImage: coverImage.trim() || "/images/devotionals/default-sanctuary.jpg",
      leadScriptureRef: leadScriptureRef.trim(),
      leadScriptureText: leadScriptureText.trim(),
      highlights,
      sections: sections.filter((s) => s.heading.trim() && s.body.trim()),
      appliedQuestions,
      prayerFocus: prayerFocus.trim(),
      topics: topicsText
        .split(",")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
      scriptureTags: scriptureTagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      status,
      publishAt: publishAt || `${date}T05:00:00.000Z`,
      author: author.trim() || "Pastor, GGRC",
    };

    try {
      const url = isNew
        ? "/api/admin/devotionals"
        : `/api/admin/devotionals/${encodeURIComponent(initial.id)}`;
      const res = await fetch(url, {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");

      setMessage("Saved successfully.");
      if (isNew) {
        router.push(`/admin/${encodeURIComponent(data.item.id)}`);
      } else {
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save.");
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Image upload failed");
      setCoverImage(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload image.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDelete = async () => {
    if (!initial || !confirm(`Delete "${initial.title}"? This cannot be undone.`)) return;
    const res = await fetch(`/api/admin/devotionals/${encodeURIComponent(initial.id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      router.push("/admin");
      router.refresh();
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[var(--text-primary)]">
            {isNew ? "New Daily Devotional" : `Edit Day ${dayNumber}: ${title || "Untitled"}`}
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">Slug: /devotional/{effectiveSlug}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPreview((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-gold-500"
          >
            <Eye className="h-4 w-4" />
            {showPreview ? "Hide Preview" : "Live Preview"}
          </button>

          {!isNew && (
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 px-3.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-500/10"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-ink-950 px-5 py-2 text-xs font-bold text-gold-400 hover:bg-ink-800 disabled:opacity-60 dark:bg-gold-500 dark:text-ink-950"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Devotional"}
          </button>
        </div>
      </div>

      {message && (
        <div className="rounded-xl border border-gold-500/40 bg-gold-50 px-4 py-2.5 text-sm font-medium text-gold-900 dark:bg-gold-900/20 dark:text-gold-300">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-600">
          {error}
        </div>
      )}

      {/* Pre-publish checklist */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-gold-700 dark:text-gold-400">
          Pre-Publish Checklist
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {checklist.map((item) => (
            <div key={item.label} className="flex items-center gap-2 text-xs">
              {item.ok ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <Circle className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
              )}
              <span className={item.ok ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)]"}>
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {showPreview ? (
        <div className="rounded-3xl border border-gold-500/40 bg-[var(--bg-card)] p-6 sm:p-8 space-y-6">
          <div className="border-b border-[var(--border-subtle)] pb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-gold-700 dark:text-gold-400">
              Day {dayNumber} · {date}
            </span>
            <h2 className="mt-1 font-serif text-3xl font-bold">{title || "Untitled Devotional"}</h2>
          </div>
          <blockquote className="rounded-xl border-l-4 border-gold-500 bg-[var(--bg-surface)] p-4">
            <p className="text-xs font-bold uppercase text-gold-700 dark:text-gold-400">
              {leadScriptureRef || "Scripture Ref"} (KJV)
            </p>
            <p className="mt-1 font-serif italic">&ldquo;{leadScriptureText}&rdquo;</p>
          </blockquote>
          {highlights.length > 0 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-gold-700">Highlights</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                {highlights.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            </div>
          )}
          {sections.map((s) => (
            <div key={s.id} className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gold-700">{s.heading}</h3>
              <p className="whitespace-pre-line font-serif text-base leading-relaxed">{s.body}</p>
            </div>
          ))}
          <div className="rounded-xl bg-ink-950 p-5 text-white">
            <span className="text-xs font-bold uppercase text-gold-400">Prayer Focus</span>
            <p className="mt-1 font-serif italic">{prayerFocus}</p>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Row 1: Meta */}
          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Day #
              </label>
              <input
                type="number"
                min={1}
                max={366}
                required
                value={dayNumber}
                onChange={(e) => setDayNumber(Number(e.target.value))}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Date
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as DevotionalStatus)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-sm"
              >
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
                <option value="published">Published</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Author
              </label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Walking in Uncommon Grace"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Slug (auto-generated if blank)
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder={slugifyTitle(date, title)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          {/* Sermon Background Image Uploader */}
          <div className="rounded-2xl border border-gold-500/35 bg-[var(--bg-surface)] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gold-700 dark:text-gold-400">
                  Sermon Background Image
                </label>
                <p className="text-xs text-[var(--text-secondary)]">
                  Shown behind today&apos;s devotional hero on the home page &amp; sermon page.
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-ink-950 px-4 py-2 text-xs font-bold text-gold-400 transition hover:bg-ink-800 dark:bg-gold-500 dark:text-ink-950">
                <ImagePlus className="h-4 w-4" />
                {uploadingImage ? "Uploading..." : "Upload Image"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div className="relative aspect-video overflow-hidden rounded-xl border border-gold-500/30 bg-ink-950">
                {coverImage && (
                  <img
                    src={coverImage}
                    alt="Sermon background preview"
                    className="h-full w-full object-cover opacity-85"
                  />
                )}
              </div>
              <div className="space-y-2 sm:col-span-2">
                <input
                  type="text"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="/images/devotionals/default-sanctuary.jpg"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setCoverImage("/images/devotionals/default-sanctuary.jpg")}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1 text-[11px] font-medium hover:border-gold-500"
                  >
                    Sanctuary Cross Preset
                  </button>
                  <button
                    type="button"
                    onClick={() => setCoverImage("/images/devotionals/day-2-eternal.jpg")}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1 text-[11px] font-medium hover:border-gold-500"
                  >
                    Golden Bible Altar Preset
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Lead Scripture (KJV)
              </label>
              <input
                type="text"
                required
                value={leadScriptureRef}
                onChange={(e) => setLeadScriptureRef(e.target.value)}
                placeholder="2 Corinthians 12:9"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Publish At (ISO UTC — 05:00Z = 6:00 AM Lagos)
              </label>
              <input
                type="text"
                value={publishAt}
                onChange={(e) => setPublishAt(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              Lead Scripture Text (KJV)
            </label>
            <textarea
              required
              rows={3}
              value={leadScriptureText}
              onChange={(e) => setLeadScriptureText(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              Highlights (one per line, 3 to 5 lines)
            </label>
            <textarea
              rows={4}
              value={highlightsText}
              onChange={(e) => setHighlightsText(e.target.value)}
              placeholder="One highlight per line..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2.5 text-sm"
            />
          </div>

          {/* Body Sections */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                Teaching Sections
              </label>
              <button
                type="button"
                onClick={() =>
                  setSections((prev) => [
                    ...prev,
                    { id: `sec-${Date.now()}`, heading: "Reflection", body: "" },
                  ])
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-gold-700 hover:underline dark:text-gold-400"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Section
              </button>
            </div>

            {sections.map((sec, idx) => (
              <div
                key={sec.id}
                className="space-y-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={sec.heading}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSections((prev) =>
                        prev.map((s, i) => (i === idx ? { ...s, heading: val } : s))
                      );
                    }}
                    placeholder="Section heading"
                    className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1.5 text-sm font-semibold"
                  />
                  {sections.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setSections((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-xs text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <textarea
                  rows={5}
                  value={sec.body}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSections((prev) =>
                      prev.map((s, i) => (i === idx ? { ...s, body: val } : s))
                    );
                  }}
                  placeholder="Write paragraphs separated by a blank line..."
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-sm"
                />
              </div>
            ))}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              Applied / Reflection Questions (one per line)
            </label>
            <textarea
              rows={3}
              value={questionsText}
              onChange={(e) => setQuestionsText(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              Prayer Focus
            </label>
            <textarea
              required
              rows={3}
              value={prayerFocus}
              onChange={(e) => setPrayerFocus(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Topics (comma-separated)
              </label>
              <input
                type="text"
                value={topicsText}
                onChange={(e) => setTopicsText(e.target.value)}
                placeholder="grace, prayer, faith"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Scripture Tags (comma-separated)
              </label>
              <input
                type="text"
                value={scriptureTagsText}
                onChange={(e) => setScriptureTagsText(e.target.value)}
                placeholder="2 Corinthians 12:9, Hebrews 4:16"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
