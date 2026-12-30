"use client";

import { BellRing, Download, ExternalLink, Share2 } from "lucide-react";
import type { Announcement } from "@/lib/announcements";

export function NotificationsBanner({ items }: { items: Announcement[] }) {
  if (items.length === 0) return null;

  return (
    <section aria-label="Church notifications" className="space-y-3">
      {items.map((n) => {
        const isExternal = n.linkUrl?.startsWith("http");
        const content = (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold-500/50 bg-ink-950 p-4 text-white shadow-lg transition hover:border-gold-400 sm:px-6">
            <div className="flex items-center gap-4">
              {n.imageUrl ? (
                <img
                  src={n.imageUrl}
                  alt={n.title}
                  className="h-14 w-14 shrink-0 rounded-xl border border-gold-500/40 object-cover"
                />
              ) : (
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold-500/15 text-gold-400">
                  <BellRing className="h-5 w-5" />
                </span>
              )}
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-gold-400">
                  GGRC Announcement
                </span>
                <h2 className="font-serif text-base font-bold text-white sm:text-lg">
                  {n.title}
                </h2>
                {n.message && <p className="text-xs text-ink-200">{n.message}</p>}
              </div>
            </div>

            {n.linkUrl && (
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-gold-500 px-4 py-2 text-xs font-bold text-ink-950">
                Open Link
                <ExternalLink className="h-3.5 w-3.5" />
              </span>
            )}
          </div>
        );

        if (!n.linkUrl) return <div key={n.id}>{content}</div>;
        return (
          <a
            key={n.id}
            href={n.linkUrl}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            className="block"
          >
            {content}
          </a>
        );
      })}
    </section>
  );
}

export function FlyersGallery({ flyers }: { flyers: Announcement[] }) {
  if (flyers.length === 0) return null;

  const handleShareFlyer = async (flyer: Announcement) => {
    const shareUrl = flyer.linkUrl || window.location.origin;
    const text = `${flyer.title}${flyer.message ? `\n\n${flyer.message}` : ""}\n\n${shareUrl}`;

    if (navigator.share) {
      try {
        if (flyer.imageUrl) {
          const res = await fetch(flyer.imageUrl);
          const blob = await res.blob();
          const file = new File([blob], `${flyer.id}.png`, { type: blob.type || "image/png" });
          if (navigator.canShare?.({ files: [file] })) {
            await navigator.share({ title: flyer.title, text, files: [file] });
            return;
          }
        }
        await navigator.share({ title: flyer.title, text, url: shareUrl });
        return;
      } catch {
        // Fallback to WhatsApp share
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <section className="space-y-5">
      <div>
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-gold-700 dark:text-gold-400">
          Invite Someone
        </span>
        <h2 className="mt-1 font-serif text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
          Church Flyers &amp; Upcoming Programs
        </h2>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {flyers.map((flyer) => (
          <div
            key={flyer.id}
            className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-sm"
          >
            {flyer.imageUrl && (
              <img
                src={flyer.imageUrl}
                alt={flyer.title}
                className="aspect-[4/3] w-full object-cover"
              />
            )}
            <div className="space-y-3 p-5">
              <h3 className="font-serif text-xl font-bold text-[var(--text-primary)]">
                {flyer.title}
              </h3>
              {flyer.message && (
                <p className="text-sm text-[var(--text-secondary)]">{flyer.message}</p>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleShareFlyer(flyer)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-ink-950 px-4 py-2 text-xs font-bold text-gold-400 hover:bg-ink-800 dark:bg-gold-500 dark:text-ink-950"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  Share Flyer
                </button>
                {flyer.imageUrl && (
                  <a
                    href={flyer.imageUrl}
                    download
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-gold-500"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
