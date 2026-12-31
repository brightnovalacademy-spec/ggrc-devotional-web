import fs from "node:fs/promises";
import path from "node:path";
import * as webpushModule from "web-push";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { Devotional } from "@/types/devotional";

const webpush =
  (webpushModule as unknown as { default?: typeof webpushModule }).default ?? webpushModule;

export interface StoredPushSubscription {
  endpoint: string;
  keys: {
    p256dh: string;
    auth: string;
  };
  createdAt: string;
}

const LOCAL_PATH = path.join(process.cwd(), "content", "seed", "push-subscriptions.json");

function configureVapid(): boolean {
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();
  const priv = process.env.VAPID_PRIVATE_KEY?.trim();
  const subject = (process.env.VAPID_SUBJECT || "mailto:admin@ggrcglobal.org").trim();
  if (!pub || !priv) return false;
  webpush.setVapidDetails(subject, pub, priv);
  return true;
}

export async function savePushSubscription(sub: {
  endpoint: string;
  keys: { p256dh: string; auth: string };
}): Promise<{ ok: boolean; error?: string }> {
  const supabase = getSupabaseServerClient(true);
  if (supabase) {
    const { error } = await supabase.from("push_subscriptions").upsert(
      {
        endpoint: sub.endpoint,
        p256dh: sub.keys.p256dh,
        auth: sub.keys.auth,
        created_at: new Date().toISOString(),
      },
      { onConflict: "endpoint" }
    );
    if (!error) return { ok: true };
    if (process.env.VERCEL) {
      return { ok: false, error: error.message };
    }
  }

  try {
    let list: StoredPushSubscription[] = [];
    try {
      list = JSON.parse(await fs.readFile(LOCAL_PATH, "utf-8"));
    } catch {
      list = [];
    }
    const filtered = list.filter((s) => s.endpoint !== sub.endpoint);
    filtered.push({
      endpoint: sub.endpoint,
      keys: sub.keys,
      createdAt: new Date().toISOString(),
    });
    await fs.mkdir(path.dirname(LOCAL_PATH), { recursive: true });
    await fs.writeFile(LOCAL_PATH, JSON.stringify(filtered, null, 2), "utf-8");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not save push subscription.",
    };
  }
}

export async function removePushSubscription(endpoint: string): Promise<void> {
  const supabase = getSupabaseServerClient(true);
  if (supabase) {
    await supabase.from("push_subscriptions").delete().eq("endpoint", endpoint);
    return;
  }

  try {
    const list = JSON.parse(await fs.readFile(LOCAL_PATH, "utf-8")) as StoredPushSubscription[];
    const next = list.filter((s) => s.endpoint !== endpoint);
    await fs.writeFile(LOCAL_PATH, JSON.stringify(next, null, 2), "utf-8");
  } catch {
    // ignore
  }
}

export async function listPushSubscriptions(): Promise<StoredPushSubscription[]> {
  const supabase = getSupabaseServerClient(true);
  if (supabase) {
    const { data, error } = await supabase.from("push_subscriptions").select("*");
    if (!error && data) {
      return data.map((r) => ({
        endpoint: r.endpoint,
        keys: { p256dh: r.p256dh, auth: r.auth },
        createdAt: r.created_at,
      }));
    }
  }

  try {
    return JSON.parse(await fs.readFile(LOCAL_PATH, "utf-8")) as StoredPushSubscription[];
  } catch {
    return [];
  }
}

function toAbsoluteUrl(value?: string): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.ggrcglobal.org")
    .trim()
    .replace(/\/+$/, "");
  return `${base}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
}

export async function sendCustomPushNotification(input: {
  title: string;
  body?: string;
  url?: string;
  imageUrl?: string;
  tag?: string;
}): Promise<{ sent: number; removed: number; configured: boolean }> {
  if (!configureVapid()) {
    return { sent: 0, removed: 0, configured: false };
  }

  const subs = await listPushSubscriptions();
  if (subs.length === 0) {
    return { sent: 0, removed: 0, configured: true };
  }

  const targetUrl = input.url?.trim() || "/";
  const absoluteImage = toAbsoluteUrl(input.imageUrl);
  const absoluteIcon = toAbsoluteUrl("/api/pwa-icon?size=192") || "https://www.ggrcglobal.org/api/pwa-icon?size=192";
  const payload = JSON.stringify({
    title: input.title.trim(),
    body: input.body?.trim() || "Tap to view details from GGRC.",
    url: targetUrl,
    image: absoluteImage,
    icon: absoluteIcon,
    badge: absoluteIcon,
    tag: input.tag || `ggrc-announcement-${Date.now()}`,
  });

  let sent = 0;
  let removed = 0;

  await Promise.all(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: sub.keys,
          },
          payload
        );
        sent += 1;
      } catch (err: unknown) {
        const statusCode = (err as { statusCode?: number })?.statusCode;
        if (statusCode === 404 || statusCode === 410) {
          await removePushSubscription(sub.endpoint);
          removed += 1;
        }
      }
    })
  );

  return { sent, removed, configured: true };
}

export async function sendDailyDevotionalPush(
  devotional: Devotional
): Promise<{ sent: number; removed: number; configured: boolean }> {
  return sendCustomPushNotification({
    title: `Day ${devotional.dayNumber}: ${devotional.title}`,
    body: `${devotional.leadScriptureRef} (KJV) — Tap to read today's GGRC devotional & pray.`,
    url: `/devotional/${devotional.slug}?src=push`,
    imageUrl: `/devotional/${devotional.slug}/opengraph-image`,
    tag: "ggrc-daily-devotional",
  });
}
