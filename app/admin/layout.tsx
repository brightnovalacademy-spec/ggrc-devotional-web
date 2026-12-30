import type { Metadata } from "next";
import Link from "next/link";
import { getAdminSession } from "@/lib/admin-auth";
import { getStorageMode } from "@/lib/devotionals";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { AdminLogoutButton } from "@/components/admin/AdminLogoutButton";

export const metadata: Metadata = {
  title: "Team Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();

  if (!session.authenticated) {
    return <AdminLoginForm mode={session.mode} />;
  }

  const storageMode = getStorageMode();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold-500/30 bg-[var(--bg-surface)] px-4 py-3">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <Link href="/admin" className="font-bold text-[var(--text-primary)] hover:text-gold-600">
            Dashboard
          </Link>
          <span className="text-[var(--border-subtle)]">|</span>
          <Link href="/admin/new" className="font-semibold text-[var(--text-secondary)] hover:text-gold-600">
            + New Entry
          </Link>
          <Link href="/admin/import" className="font-semibold text-[var(--text-secondary)] hover:text-gold-600">
            Bulk Import
          </Link>
          <Link href="/admin/analytics" className="font-semibold text-[var(--text-secondary)] hover:text-gold-600">
            Analytics &amp; Prayer
          </Link>
          <Link href="/admin/announcements" className="font-semibold text-[var(--text-secondary)] hover:text-gold-600">
            Push &amp; Flyers
          </Link>
          <Link href="/admin/sermons" className="font-semibold text-[var(--text-secondary)] hover:text-gold-600">
            Sermons
          </Link>
          <Link href="/admin/books" className="font-semibold text-[var(--text-secondary)] hover:text-gold-600">
            Bookstore
          </Link>
          <Link href="/admin/volunteer" className="font-semibold text-[var(--text-secondary)] hover:text-gold-600">
            Volunteer
          </Link>
          <Link href="/admin/controls" className="font-bold text-gold-700 hover:underline dark:text-gold-400">
            Site Controls
          </Link>
          <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
            Storage: {storageMode === "supabase" ? "Supabase" : "Local JSON"}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-full bg-gold-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold-700 dark:text-gold-400">
            {session.role === "pastor" ? "Lead Pastor" : "Media Editor"}
          </span>
          <span className="hidden text-xs text-[var(--text-secondary)] sm:inline">
            {session.email}
          </span>
          <AdminLogoutButton />
        </div>
      </div>

      {children}
    </div>
  );
}
