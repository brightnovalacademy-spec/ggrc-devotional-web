import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, Clock, ExternalLink, MapPin, Radio, User } from "lucide-react";
import { getSiteSettings } from "@/lib/site-settings";

export const metadata: Metadata = {
  title: "Services, Location & Leadership",
  description:
    "Worship with Grace Generation Revival Centre (GGRC) in Jankara, Ijaiye-Ojokoro, Lagos or join online on Mixlr.",
};

const ADDRESS =
  "117, Agbado Road, BFB Filling Station, Opp Ebenezer Comp High School, Jankara, Ijaiye-Ojokoro, Lagos";

const SERVICES = [
  {
    name: "Early Morning Devotion (ASK)",
    schedule: "Daily · 6:00 AM",
    location: "Online on Mixlr",
    href: "/podcast",
  },
  {
    name: "Bible Study",
    schedule: "Every Tuesday · 7:30 PM",
    location: "Online on Mixlr",
    href: "/podcast",
  },
  {
    name: "Hour of Grace",
    schedule: "Every Wednesday · 9:00 AM",
    location: "Church Sanctuary",
    href: null,
  },
  {
    name: "Sunday Worship Service",
    schedule: "Every Sunday · 8:00 AM",
    location: "Church Sanctuary",
    href: null,
  },
  {
    name: "Thanksgiving Service",
    schedule: "Every First Sunday of the Month · 8:00 AM",
    location: "Church Sanctuary",
    href: null,
  },
  {
    name: "Monthly Vigil",
    schedule: "Every Last Friday of the Month · 11:00 PM",
    location: "Church Sanctuary",
    href: null,
  },
];

export const revalidate = 60;

export default async function AboutPage() {
  const settings = await getSiteSettings();
  const services = settings.serviceTimes;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`;

  return (
    <div className="space-y-10">
      <header className="space-y-3 border-b border-[var(--border-subtle)] pb-6">
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-gold-700 dark:text-gold-400">
          Grace Generation Revival Centre (GGRC)
        </span>
        <h1 className="font-serif text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
          Worship With Us &amp; Service Times
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Influencing our world positively through the Word, prayer, and fellowship.
        </p>
      </header>

      {/* Lead Pastor & Address Cards */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-gold-500/40 bg-ink-950 p-6 text-white shadow-lg">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-gold-400">
            <User className="h-4 w-4" />
            Lead Pastor
          </div>
          <h2 className="mt-3 font-serif text-2xl font-bold text-white">
            Pastor Oyekunle Julius Oyewale
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-200">
            Shepherding Grace Generation Revival Centre with a mandate to raise a generation
            rooted in grace, truth, and revival.
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-gold-700 dark:text-gold-400">
            <MapPin className="h-4 w-4" />
            Church Address
          </div>
          <p className="mt-3 font-serif text-lg font-semibold leading-relaxed text-[var(--text-primary)]">
            {ADDRESS}
          </p>
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-gold-700 hover:underline dark:text-gold-400"
          >
            Open in Google Maps
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Weekly & Monthly Service Schedule */}
      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-bold text-[var(--text-primary)]">
          Weekly &amp; Monthly Services
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {services.map((svc) => {
            const isMixlr = svc.location.toLowerCase().includes("mixlr");
            return (
              <div
                key={svc.name}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 transition hover:border-gold-500"
              >
                <div>
                  <h3 className="font-serif text-lg font-bold text-[var(--text-primary)]">
                    {svc.name}
                  </h3>
                  <div className="mt-2 flex items-center gap-2 text-xs font-semibold text-gold-700 dark:text-gold-400">
                    <Clock className="h-3.5 w-3.5" />
                    {svc.schedule}
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                    {isMixlr ? (
                      <Radio className="h-3.5 w-3.5 text-gold-600" />
                    ) : (
                      <Calendar className="h-3.5 w-3.5" />
                    )}
                    {svc.location}
                  </div>
                </div>

                {isMixlr && (
                  <Link
                    href="/podcast"
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-gold-700 hover:underline dark:text-gold-400"
                  >
                    Listen Live on Mixlr →
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
