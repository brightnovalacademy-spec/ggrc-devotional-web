import Link from "next/link";
import { ArrowRight, Bell, MessageCircle } from "lucide-react";
import { EnableDailyPushButton } from "@/components/pwa/EnableDailyPushButton";

export function ChannelBanner() {
  return (
    <section className="my-10 overflow-hidden rounded-2xl border border-gold-500/50 bg-royal-900 p-6 text-white shadow-lg sm:p-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-500/40 bg-gold-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-300">
            <MessageCircle className="h-3.5 w-3.5" />
            Morning Devotional Alert
          </span>
          <h2 className="font-serif text-xl font-semibold text-white sm:text-2xl">
            Get today&apos;s devotional link every morning on WhatsApp
          </h2>
          <p className="max-w-xl text-sm text-ink-200">
            Join the official Grace Generation Revival Centre WhatsApp Channel or add a 6:00 AM
            daily calendar reminder.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <EnableDailyPushButton variant="banner" />
          <a
            href="/api/reminder/ics"
            download="ggrc-daily-reminder.ics"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 px-4 py-3 text-xs font-semibold text-white transition hover:border-gold-400"
          >
            <Bell className="h-3.5 w-3.5 text-gold-400" />
            Calendar Reminder
          </a>
          <Link
            href="/join"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gold-500 px-5 py-3 text-sm font-bold text-ink-950 transition hover:bg-gold-400"
          >
            Join Channel
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
