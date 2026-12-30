import type { Metadata } from "next";
import { listVolunteerOpportunities } from "@/lib/volunteer";
import { VolunteerClient } from "@/components/volunteer/VolunteerClient";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Volunteer & Church Projects",
  description:
    "Serve in a church department or support a community contribution project at Grace Generation Revival Centre.",
};

export default async function VolunteerPage() {
  const opportunities = await listVolunteerOpportunities();

  return (
    <div className="space-y-8">
      <header className="space-y-2 border-b border-[var(--border-subtle)] pb-6">
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-gold-700 dark:text-gold-400">
          Serve With Grace
        </span>
        <h1 className="font-serif text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
          Volunteer &amp; Contribution Projects
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Join a church activity unit or partner with an ongoing contribution project.
        </p>
      </header>

      <VolunteerClient opportunities={opportunities} />
    </div>
  );
}
