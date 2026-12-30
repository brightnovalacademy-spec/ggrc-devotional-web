"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { getSupabaseBrowserClient, isSupabaseClientConfigured } from "@/lib/supabase/client";

export function AdminLoginForm({ mode }: { mode: "supabase" | "local-passcode" }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const useSupabase = mode === "supabase" && isSupabaseClientConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (useSupabase) {
        const supabase = getSupabaseBrowserClient();
        if (!supabase) throw new Error("Supabase client is not configured.");
        const { data, error: authErr } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (authErr || !data.session) {
          throw new Error(authErr?.message || "Sign-in failed.");
        }
        const res = await fetch("/api/admin/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ accessToken: data.session.access_token }),
        });
        const payload = await res.json();
        if (!res.ok) throw new Error(payload.error || "Unauthorized.");
      } else {
        const res = await fetch("/api/admin/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ passcode }),
        });
        const payload = await res.json();
        if (!res.ok) throw new Error(payload.error || "Incorrect passcode.");
      }

      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-12">
      <div className="rounded-3xl border border-gold-500/40 bg-[var(--bg-card)] p-8 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-950 text-gold-400">
            <Lock className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-serif text-xl font-bold text-[var(--text-primary)]">
              GGRC Team Admin
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Pastor &amp; Admin Devotional Editor
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {useSupabase ? (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Editor Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="pastor@ggrcglobal.org"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
                />
              </div>
            </>
          ) : (
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Local Admin Passcode
              </label>
              <input
                type="password"
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Default: ggrc2027"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5 text-sm focus:border-gold-500 focus:outline-none"
              />
              <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                Supabase env vars not set yet — running in local mode (default passcode:{" "}
                <code>ggrc2027</code>).
              </p>
            </div>
          )}

          {error && (
            <p className="rounded-lg bg-red-500/10 px-3 py-2 text-xs font-medium text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-ink-950 py-3 text-sm font-bold text-gold-400 transition hover:bg-ink-800 disabled:opacity-60 dark:bg-gold-500 dark:text-ink-950"
          >
            {loading ? "Signing in..." : "Sign In to Editor"}
          </button>
        </form>
      </div>
    </div>
  );
}
