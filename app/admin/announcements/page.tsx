"use client";

import { useEffect, useState } from "react";
import {
  BellRing,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  ImagePlus,
  Send,
  Trash2,
  X,
} from "lucide-react";
import type { Announcement, AnnouncementKind } from "@/lib/announcements";
import { SendPushTriggerCard } from "@/components/admin/SendPushTriggerCard";

export default function AdminAnnouncementsPage() {
  const [items, setItems] = useState<Announcement[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [kind, setKind] = useState<AnnouncementKind>("notification");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [active, setActive] = useState(true);
  const [sendPushNow, setSendPushNow] = useState(true);
  const [pushingId, setPushingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const res = await fetch("/api/admin/announcements?all=1");
    if (res.ok) {
      const data = await res.json();
      setItems(data.items ?? []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setMessage("");
    setLinkUrl("");
    setImageUrl("");
    setActive(true);
    setSendPushNow(true);
  };

  const handleEdit = (item: Announcement) => {
    setEditingId(item.id);
    setKind(item.kind);
    setTitle(item.title);
    setMessage(item.message || "");
    setLinkUrl(item.linkUrl || "");
    setImageUrl(item.imageUrl || "");
    setActive(item.active);
    setSendPushNow(false);
    setStatusMsg(null);
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePushExisting = async (item: Announcement) => {
    setPushingId(item.id);
    setError(null);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/push/send-custom", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: item.title,
          message: item.message,
          imageUrl: item.imageUrl,
          linkUrl: item.linkUrl,
          tag: `ggrc-announcement-${item.id}`,
        }),
      });
      const text = await res.text();
      let data: { ok?: boolean; sent?: number; configured?: boolean; error?: string } = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        throw new Error(text || `Push failed (${res.status}).`);
      }
      if (!res.ok) throw new Error(data.error || "Could not send push alert.");
      setStatusMsg(
        data.configured === false
          ? "VAPID push keys are not configured on the server."
          : `Pushed "${item.title}" to ${data.sent ?? 0} subscribed device(s).`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send push alert.");
    } finally {
      setPushingId(null);
    }
  };

  const handleToggleActive = async (item: Announcement) => {
    await fetch("/api/admin/announcements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...item, active: !item.active }),
    });
    await load();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed.");
      setImageUrl(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId ?? undefined,
          kind,
          title,
          message,
          linkUrl,
          imageUrl,
          active,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to publish.");

      let pushSuffix = "";
      if (sendPushNow) {
        try {
          const pushRes = await fetch("/api/push/send-custom", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title,
              message,
              imageUrl,
              linkUrl,
              tag: data.item?.id ? `ggrc-announcement-${data.item.id}` : undefined,
            }),
          });
          const pushText = await pushRes.text();
          const pushData = pushText
            ? (JSON.parse(pushText) as { sent?: number; configured?: boolean; error?: string })
            : {};
          if (pushRes.ok && pushData.configured !== false) {
            pushSuffix = ` Live push sent to ${pushData.sent ?? 0} subscribed device(s).`;
          } else {
            pushSuffix = ` (Saved, but push alert failed: ${pushData.error || "VAPID not configured"}).`;
          }
        } catch {
          pushSuffix = " (Saved, but live push alert could not be sent).";
        }
      }

      setStatusMsg(
        (editingId
          ? "Updated successfully!"
          : kind === "notification"
            ? "Notification pushed to website!"
            : "Flyer published for sharing!") + pushSuffix
      );
      resetForm();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: Announcement) => {
    if (!confirm(`Delete "${item.title}"?`)) return;
    const res = await fetch(`/api/admin/announcements/${encodeURIComponent(item.id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      if (editingId === item.id) resetForm();
      await load();
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl font-bold text-[var(--text-primary)]">
          Push Notifications &amp; Shareable Flyers
        </h1>
        <p className="text-xs text-[var(--text-secondary)]">
          Push, edit, hide, or delete clickable notifications and shareable church flyers.
        </p>
      </div>

      <SendPushTriggerCard />

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-3xl border border-gold-500/40 bg-[var(--bg-card)] p-6"
      >
        {editingId && (
          <div className="flex items-center justify-between rounded-xl border border-gold-500/40 bg-gold-500/10 px-4 py-2 text-xs font-bold text-gold-700 dark:text-gold-300">
            <span>Editing: {title}</span>
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 hover:underline"
            >
              <X className="h-3.5 w-3.5" />
              Cancel Edit
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
          <button
            type="button"
            onClick={() => setKind("notification")}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              kind === "notification"
                ? "bg-ink-950 text-gold-400 dark:bg-gold-500 dark:text-ink-950"
                : "text-[var(--text-secondary)]"
            }`}
          >
            Push Notification (Link + Image)
          </button>
          <button
            type="button"
            onClick={() => setKind("flyer")}
            className={`rounded-lg py-2 text-xs font-bold transition ${
              kind === "flyer"
                ? "bg-ink-950 text-gold-400 dark:bg-gold-500 dark:text-ink-950"
                : "text-[var(--text-secondary)]"
            }`}
          >
            Push Shareable Flyer
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              {kind === "notification" ? "Notification Headline" : "Flyer Title"}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                kind === "notification"
                  ? "e.g. Monthly Vigil This Friday 11 PM"
                  : "e.g. Hour of Grace Flyer"
              }
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              Target Link URL (opens when clicked)
            </label>
            <input
              type="text"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="e.g. /podcast or https://youtube.com/..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
            {kind === "notification" ? "Information / Details" : "Share Caption"}
          </label>
          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write the details or invite caption..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3.5 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-ink-950 px-4 py-2.5 text-xs font-bold text-gold-400 hover:bg-ink-800 dark:bg-gold-500 dark:text-ink-950">
            <ImagePlus className="h-4 w-4" />
            {uploading ? "Uploading..." : kind === "flyer" ? "Upload Flyer Image" : "Upload Image"}
            <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </label>

          <input
            type="text"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="Or paste image URL..."
            className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs"
          />

          {imageUrl && (
            <img
              src={imageUrl}
              alt="Preview"
              className="h-14 w-14 rounded-xl border border-gold-500/40 object-cover"
            />
          )}
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-gold-500/30 bg-gold-500/10 px-4 py-3 text-xs font-semibold text-[var(--text-primary)]">
          <input
            type="checkbox"
            checked={sendPushNow}
            onChange={(e) => setSendPushNow(e.target.checked)}
            className="h-4 w-4 accent-[#D4AF37]"
          />
          <span>
            Also send live FCM/PWA push notification with flyer image &amp; link to all subscribed devices immediately
          </span>
        </label>

        {statusMsg && (
          <p className="rounded-xl bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-emerald-600">
            {statusMsg}
          </p>
        )}
        {error && (
          <p className="rounded-xl bg-red-500/10 px-4 py-2.5 text-sm text-red-600">{error}</p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-ink-950 px-6 py-3 text-sm font-bold text-gold-400 hover:bg-ink-800 disabled:opacity-60 dark:bg-gold-500 dark:text-ink-950"
        >
          <Send className="h-4 w-4" />
          {saving
            ? "Saving..."
            : editingId
              ? "Save Changes"
              : kind === "notification"
                ? "Push Notification"
                : "Publish Flyer"}
        </button>
      </form>

      {/* Active & Hidden Items List */}
      <div className="space-y-3">
        <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-700 dark:text-gold-400">
          <BellRing className="h-4 w-4" />
          Notifications &amp; Flyers ({items.length})
        </h2>

        {items.length === 0 ? (
          <p className="text-sm text-[var(--text-secondary)]">None pushed yet.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {items.map((item) => (
              <div
                key={item.id}
                className={`flex flex-col justify-between gap-3 rounded-2xl border bg-[var(--bg-card)] p-4 ${
                  item.active
                    ? "border-[var(--border-subtle)]"
                    : "border-dashed border-zinc-500/40 opacity-65"
                }`}
              >
                <div className="flex min-w-0 gap-3">
                  {item.imageUrl && (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-16 w-16 shrink-0 rounded-xl object-cover"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-gold-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-gold-700 dark:text-gold-400">
                        {item.kind}
                      </span>
                      {!item.active && (
                        <span className="rounded-full bg-zinc-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-zinc-400">
                          Hidden
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 truncate font-serif text-base font-bold text-[var(--text-primary)]">
                      {item.title}
                    </h3>
                    {item.linkUrl && (
                      <p className="inline-flex items-center gap-1 truncate text-xs text-gold-700 dark:text-gold-400">
                        <ExternalLink className="h-3 w-3 shrink-0" />
                        <span className="truncate">{item.linkUrl}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-3">
                  <button
                    type="button"
                    onClick={() => handlePushExisting(item)}
                    disabled={pushingId === item.id}
                    className="inline-flex items-center gap-1 rounded-lg bg-ink-950 px-3 py-1.5 text-xs font-bold text-gold-400 hover:bg-ink-800 disabled:opacity-60 dark:bg-gold-500 dark:text-ink-950"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {pushingId === item.id ? "Pushing..." : "Push Alert"}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleEdit(item)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-gold-500/20"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleActive(item)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:border-gold-500"
                  >
                    {item.active ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        Hide
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" />
                        Show
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="ml-auto inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
