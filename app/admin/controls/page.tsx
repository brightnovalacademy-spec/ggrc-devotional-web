"use client";

import { useEffect, useState } from "react";
import { BellRing, CheckCircle2, ClipboardList, RefreshCw, Save, ShieldAlert } from "lucide-react";
import type { SiteSettings, ThemeOverride } from "@/lib/site-settings";
import type { AuditLogEntry } from "@/lib/audit";

export default function AdminControlsPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [role, setRole] = useState<"pastor" | "editor">("pastor");
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [saving, setSaving] = useState(false);
  const [sendingPush, setSendingPush] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const load = () => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => {
        setSettings(d.settings ?? null);
        if (d.role) setRole(d.role);
        setAuditLogs(d.auditLogs ?? []);
      })
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setSavedMsg(null);
    setErrMsg(null);

    const payload =
      role === "pastor"
        ? settings
        : {
            pinnedTodaySlug: settings.pinnedTodaySlug,
            themeOverride: settings.themeOverride,
            socialLinks: settings.socialLinks,
            serviceTimes: settings.serviceTimes,
          };

    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setSaving(false);
    if (res.ok) {
      setSavedMsg("Override settings applied & user pages refreshed!");
      load();
    } else {
      setErrMsg(data.error || "Could not save settings.");
    }
  };

  const handleSendTestPush = async () => {
    setSendingPush(true);
    setSavedMsg(null);
    setErrMsg(null);
    try {
      const res = await fetch("/api/push/send-today", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send push.");
      setSavedMsg(
        `Sent today's devotional push notification ("${data.devotional}") to ${data.sent} subscribed device(s).`
      );
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : "Could not send push.");
    } finally {
      setSendingPush(false);
    }
  };

  if (!settings) {
    return <p className="text-sm text-[var(--text-secondary)]">Loading site controls...</p>;
  }

  const isPastor = role === "pastor";

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 font-serif text-2xl font-bold text-[var(--text-primary)]">
            <ShieldAlert className="h-6 w-6 text-gold-600 dark:text-gold-400" />
            Admin Overrides &amp; Site Controls
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Role: <strong>{isPastor ? "Lead Pastor (Full Access)" : "Media Editor"}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isPastor && (
            <button
              type="button"
              disabled={sendingPush}
              onClick={handleSendTestPush}
              className="inline-flex items-center gap-2 rounded-xl border border-gold-500/50 bg-gold-50 px-4 py-2.5 text-xs font-bold text-gold-900 hover:bg-gold-100 disabled:opacity-60 dark:bg-gold-900/20 dark:text-gold-300"
            >
              <BellRing className="h-4 w-4" />
              {sendingPush ? "Sending..." : "Send Today's Push Now"}
            </button>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-ink-950 px-5 py-2.5 text-xs font-bold text-gold-400 hover:bg-ink-800 dark:bg-gold-500 dark:text-ink-950"
          >
            <Save className="h-4 w-4" />
            {saving ? "Applying..." : "Save & Apply Overrides"}
          </button>
        </div>
      </div>

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {savedMsg}
        </div>
      )}
      {errMsg && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-600">
          {errMsg}
        </div>
      )}

      {/* 1. Sermon & Content Overrides */}
      <section className="space-y-4 rounded-3xl border border-gold-500/40 bg-[var(--bg-card)] p-6">
        <h2 className="text-xs font-bold uppercase tracking-wider text-gold-700 dark:text-gold-400">
          Sermon &amp; Devotional Overrides
        </h2>

        <label className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div>
            <p className="text-sm font-bold text-[var(--text-primary)]">
              Override Sermon Date Lock (Unlock All) {!isPastor && "· Lead Pastor Only"}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              When ON, future devotionals are immediately readable by all users.
            </p>
          </div>
          <input
            type="checkbox"
            disabled={!isPastor}
            checked={settings.unlockAllSermons}
            onChange={(e) =>
              setSettings({ ...settings, unlockAllSermons: e.target.checked })
            }
            className="h-5 w-5 accent-gold-500 disabled:opacity-40"
          />
        </label>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
            Pin Specific Devotional as Today&apos;s Hero (slug, leave blank for Auto by Date)
          </label>
          <input
            type="text"
            value={settings.pinnedTodaySlug}
            onChange={(e) => setSettings({ ...settings, pinnedTodaySlug: e.target.value })}
            placeholder="e.g. 2027-01-01-i-am-chosen-by-god (blank = automatic)"
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm"
          />
        </div>
      </section>

      {/* 2. Seasonal Theme & Maintenance */}
      <section className="space-y-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6">
        <h2 className="text-xs font-bold uppercase tracking-wider text-gold-700 dark:text-gold-400">
          Theme &amp; Availability
        </h2>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
            Website Seasonal Theme Override
          </label>
          <select
            value={settings.themeOverride}
            onChange={(e) =>
              setSettings({ ...settings, themeOverride: e.target.value as ThemeOverride })
            }
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm"
          >
            <option value="auto">Automatic (Christmas Dec 24–28, New Year Dec 31–Jan 5, etc.)</option>
            <option value="default">Classic Gold, Black &amp; White</option>
            <option value="christmas">Force Christmas Theme</option>
            <option value="new-year">Force New Year Theme</option>
            <option value="thanksgiving">Force Thanksgiving Sunday Theme</option>
          </select>
        </div>

        <label className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div>
            <p className="text-sm font-bold text-[var(--text-primary)]">
              Maintenance Mode {!isPastor && "· Lead Pastor Only"}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              Pauses public Home page while Team Admin remains open.
            </p>
          </div>
          <input
            type="checkbox"
            disabled={!isPastor}
            checked={settings.maintenanceMode}
            onChange={(e) =>
              setSettings({ ...settings, maintenanceMode: e.target.checked })
            }
            className="h-5 w-5 accent-gold-500 disabled:opacity-40"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              Lead Pastor Emails (comma-separated) {!isPastor && "· Lead Pastor Only"}
            </label>
            <input
              type="text"
              disabled={!isPastor}
              value={settings.pastorEmails}
              onChange={(e) => setSettings({ ...settings, pastorEmails: e.target.value })}
              placeholder="pastor@ggrcglobal.org"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-xs disabled:opacity-60"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              Media Editor Emails (comma-separated) {!isPastor && "· Lead Pastor Only"}
            </label>
            <input
              type="text"
              disabled={!isPastor}
              value={settings.editorEmails}
              onChange={(e) => setSettings({ ...settings, editorEmails: e.target.value })}
              placeholder="admin@ggrcglobal.org"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-xs disabled:opacity-60"
            />
          </div>
        </div>
      </section>

      {/* 3. Give / Bank Accounts (Lead Pastor Only) */}
      <section className="space-y-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6">
        <h2 className="text-xs font-bold uppercase tracking-wider text-gold-700 dark:text-gold-400">
          Give Page Bank Accounts {!isPastor && "(Lead Pastor Only)"}
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <input
            type="text"
            disabled={!isPastor}
            value={settings.titheAccount.accountName}
            onChange={(e) =>
              setSettings({
                ...settings,
                titheAccount: { ...settings.titheAccount, accountName: e.target.value },
              })
            }
            placeholder="Tithe Account Name"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm disabled:opacity-60"
          />
          <input
            type="text"
            disabled={!isPastor}
            value={settings.titheAccount.bankName}
            onChange={(e) =>
              setSettings({
                ...settings,
                titheAccount: { ...settings.titheAccount, bankName: e.target.value },
              })
            }
            placeholder="Tithe Bank"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm disabled:opacity-60"
          />
          <input
            type="text"
            disabled={!isPastor}
            value={settings.titheAccount.accountNumber}
            onChange={(e) =>
              setSettings({
                ...settings,
                titheAccount: { ...settings.titheAccount, accountNumber: e.target.value },
              })
            }
            placeholder="Tithe Account Number"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm disabled:opacity-60"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <input
            type="text"
            disabled={!isPastor}
            value={settings.offeringAccount.accountName}
            onChange={(e) =>
              setSettings({
                ...settings,
                offeringAccount: { ...settings.offeringAccount, accountName: e.target.value },
              })
            }
            placeholder="Offerings Account Name"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm disabled:opacity-60"
          />
          <input
            type="text"
            disabled={!isPastor}
            value={settings.offeringAccount.bankName}
            onChange={(e) =>
              setSettings({
                ...settings,
                offeringAccount: { ...settings.offeringAccount, bankName: e.target.value },
              })
            }
            placeholder="Offerings Bank"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm disabled:opacity-60"
          />
          <input
            type="text"
            disabled={!isPastor}
            value={settings.offeringAccount.accountNumber}
            onChange={(e) =>
              setSettings({
                ...settings,
                offeringAccount: { ...settings.offeringAccount, accountNumber: e.target.value },
              })
            }
            placeholder="Offerings Account Number"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm disabled:opacity-60"
          />
        </div>
      </section>

      {/* 4. Social Links & Service Times Editor */}
      <section className="space-y-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6">
        <h2 className="text-xs font-bold uppercase tracking-wider text-gold-700 dark:text-gold-400">
          Social Links &amp; Service Times
        </h2>

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="url"
            value={settings.socialLinks.facebook}
            onChange={(e) =>
              setSettings({
                ...settings,
                socialLinks: { ...settings.socialLinks, facebook: e.target.value },
              })
            }
            placeholder="Facebook URL"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-xs"
          />
          <input
            type="url"
            value={settings.socialLinks.youtube}
            onChange={(e) =>
              setSettings({
                ...settings,
                socialLinks: { ...settings.socialLinks, youtube: e.target.value },
              })
            }
            placeholder="YouTube URL"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-xs"
          />
          <input
            type="url"
            value={settings.socialLinks.instagram}
            onChange={(e) =>
              setSettings({
                ...settings,
                socialLinks: { ...settings.socialLinks, instagram: e.target.value },
              })
            }
            placeholder="Instagram URL"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-xs"
          />
          <input
            type="url"
            value={settings.socialLinks.tiktok}
            onChange={(e) =>
              setSettings({
                ...settings,
                socialLinks: { ...settings.socialLinks, tiktok: e.target.value },
              })
            }
            placeholder="TikTok URL"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-xs"
          />
          <input
            type="url"
            value={settings.socialLinks.whatsappChannel}
            onChange={(e) =>
              setSettings({
                ...settings,
                socialLinks: { ...settings.socialLinks, whatsappChannel: e.target.value },
              })
            }
            placeholder="WhatsApp Channel URL (e.g. https://whatsapp.com/channel/...)"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-xs sm:col-span-2"
          />
        </div>

        <div className="space-y-2 pt-2">
          <p className="text-xs font-semibold text-[var(--text-secondary)]">
            Weekly &amp; Monthly Services
          </p>
          {settings.serviceTimes.map((svc, idx) => (
            <div key={idx} className="grid gap-2 sm:grid-cols-3">
              <input
                type="text"
                value={svc.name}
                onChange={(e) => {
                  const next = [...settings.serviceTimes];
                  next[idx] = { ...svc, name: e.target.value };
                  setSettings({ ...settings, serviceTimes: next });
                }}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={svc.schedule}
                onChange={(e) => {
                  const next = [...settings.serviceTimes];
                  next[idx] = { ...svc, schedule: e.target.value };
                  setSettings({ ...settings, serviceTimes: next });
                }}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={svc.location}
                onChange={(e) => {
                  const next = [...settings.serviceTimes];
                  next[idx] = { ...svc, location: e.target.value };
                  setSettings({ ...settings, serviceTimes: next });
                }}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-xs"
              />
            </div>
          ))}
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-ink-950 px-6 py-3 text-sm font-bold text-gold-400 hover:bg-ink-800 dark:bg-gold-500 dark:text-ink-950"
        >
          <RefreshCw className="h-4 w-4" />
          {saving ? "Saving..." : "Save & Refresh Live Site"}
        </button>
      </div>

      {/* 5. Admin Activity / Audit Log */}
      <section className="space-y-3 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-700 dark:text-gold-400">
          <ClipboardList className="h-4 w-4" />
          Admin Activity Log ({auditLogs.length})
        </h2>
        {auditLogs.length === 0 ? (
          <p className="text-xs text-[var(--text-secondary)]">No activity logged yet.</p>
        ) : (
          <div className="space-y-2">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2.5 text-xs"
              >
                <div>
                  <span className="font-bold text-[var(--text-primary)]">{log.actor}</span>{" "}
                  <span className="text-[var(--text-secondary)]">· {log.action}</span>
                  {log.target && (
                    <span className="ml-1 text-gold-700 dark:text-gold-400">({log.target})</span>
                  )}
                </div>
                <span className="text-[11px] text-[var(--text-secondary)]">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </form>
  );
}
