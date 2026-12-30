"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, FileJson, Upload, CheckCircle2 } from "lucide-react";

const SAMPLE_JSON = `[
  {
    "dayNumber": 3,
    "date": "2027-01-03",
    "seriesTitle": "THE CHOSEN GENERATION",
    "monthlyTheme": "JANUARY THEME: UNDERSTANDING THE CHOSEN GENERATION",
    "title": "A Royal Priesthood",
    "leadScriptureRef": "1 Peter 2:9",
    "leadScriptureText": "But ye are a chosen generation, a royal priesthood, an holy nation, a peculiar people; that ye should shew forth the praises of him who hath called you out of darkness into his marvellous light.",
    "additionalRefs": ["Revelation 1:6", "Exodus 19:6", "Hebrews 13:15"],
    "keyNote": "In Christ, every believer carries both royal authority and priestly ministry—accessing God directly and interceding for others.",
    "teaching": "Under the Old Covenant, only a select tribe could approach the altar. Through Jesus Christ, the veil has been torn and every believer is brought into royal priesthood.\\n\\nA priest represents God to people and brings people before God in prayer. Royalty speaks of spiritual authority; priesthood speaks of sacred service.",
    "practicalApplication": [
      "Approach God boldly in prayer today without spiritual timidity.",
      "Intercede by name for three people in your family or church."
    ],
    "reflectionQuestions": [
      "Do I see my daily work and home as places of priestly service?"
    ],
    "meditation": "I am a royal priest in Christ—called to stand in God's presence and carry His light into my world.",
    "prayerFocus": "Father, thank You for making me a king and a priest unto You in Christ, in Jesus' name. Amen.",
    "dailyDeclaration": "I am a royal priesthood! I have bold access to the Father, in Jesus' name. Amen!",
    "topics": ["chosen-generation", "priesthood", "prayer"],
    "status": "published"
  }
]`;

export default function BulkImportPage() {
  const router = useRouter();
  const [rawJson, setRawJson] = useState(SAMPLE_JSON);
  const [targetYear, setTargetYear] = useState<number>(2026);
  const [fileName, setFileName] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const uploadItems = async (items: unknown[]) => {
    setLoading(true);
    setError(null);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/admin/devotionals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, targetYear }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Import failed");

      setStatusMessage(
        `Generated and saved ${data.savedCount} devotional(s) into the pool! They are now live/scheduled.`
      );
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid JSON or import error.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    try {
      const text = await file.text();
      setRawJson(text);
      const parsed = JSON.parse(text);
      const items = Array.isArray(parsed) ? parsed : [parsed];
      await uploadItems(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not parse uploaded JSON file.");
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const parsed = JSON.parse(rawJson);
      const items = Array.isArray(parsed) ? parsed : [parsed];
      await uploadItems(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid JSON format.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[var(--text-primary)]">
            Upload &amp; Auto-Generate Devotionals (JSON)
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Upload a <code>.json</code> file or paste JSON below. Missing slugs, 2027 dates,
            highlights, and publish times are generated automatically and saved to the pool.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={targetYear}
            onChange={(e) => setTargetYear(Number(e.target.value))}
            aria-label="Default year for entries without explicit dates"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
          >
            <option value={2026}>Series Year: 2026 (Current)</option>
            <option value={2027}>Series Year: 2027 (Upcoming)</option>
          </select>

          <a
            href="/sample-devotionals.json"
            download="sample-devotionals.json"
            className="inline-flex items-center gap-2 rounded-xl border border-gold-500/40 bg-gold-50 px-4 py-2 text-xs font-semibold text-gold-900 hover:bg-gold-100 dark:bg-gold-900/20 dark:text-gold-300"
          >
            <Download className="h-4 w-4" />
            Download Sample JSON
          </a>
        </div>
      </div>

      {/* File Upload Dropzone */}
      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-gold-500/50 bg-[var(--bg-surface)] p-8 text-center transition hover:border-gold-500">
        <FileJson className="h-8 w-8 text-gold-600 dark:text-gold-400" />
        <span className="text-sm font-semibold text-[var(--text-primary)]">
          {fileName ? `Uploaded: ${fileName}` : "Click to upload a .json devotional file"}
        </span>
        <span className="text-xs text-[var(--text-secondary)]">
          Supports a single devotional object or an array of up to 365 days — auto-saves immediately
        </span>
        <input
          type="file"
          accept=".json,application/json"
          onChange={handleFileChange}
          className="hidden"
        />
      </label>

      {statusMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {statusMessage}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-600">
          {error}
        </div>
      )}

      <form onSubmit={handleManualSubmit} className="space-y-3">
        <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
          Or Paste / Edit JSON Payload
        </label>
        <textarea
          rows={15}
          value={rawJson}
          onChange={(e) => setRawJson(e.target.value)}
          className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 font-mono text-xs text-[var(--text-primary)] focus:border-gold-500 focus:outline-none"
        />

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-ink-950 px-5 py-3 text-sm font-bold text-gold-400 hover:bg-ink-800 disabled:opacity-60 dark:bg-gold-500 dark:text-ink-950"
        >
          <Upload className="h-4 w-4" />
          {loading ? "Generating & Saving..." : "Generate & Save to Pool"}
        </button>
      </form>
    </div>
  );
}
