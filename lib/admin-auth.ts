import { cookies } from "next/headers";
import { getSupabaseServerClient, isSupabaseServerConfigured } from "@/lib/supabase/server";

export const ADMIN_COOKIE_NAME = "ggrc_admin_session";
export type AdminRole = "pastor" | "editor";

function parseList(raw?: string): string[] {
  return (raw || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export function getRoleForEmail(email?: string | null): AdminRole | null {
  if (!email) return null;
  const clean = email.trim().toLowerCase();
  const pastors = parseList(process.env.ADMIN_PASTOR_EMAILS || process.env.ADMIN_ALLOWED_EMAILS);
  const editors = parseList(process.env.ADMIN_EDITOR_EMAILS);

  if (pastors.length === 0 && editors.length === 0) return "pastor";
  if (pastors.includes(clean)) return "pastor";
  if (editors.includes(clean)) return "editor";
  return null;
}

export function isEmailAllowed(email?: string | null): boolean {
  return getRoleForEmail(email) !== null;
}

export async function getAdminSession(): Promise<{
  authenticated: boolean;
  email: string | null;
  role: AdminRole;
  mode: "supabase" | "local-passcode";
}> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;

  if (!token) {
    return {
      authenticated: false,
      email: null,
      role: "editor",
      mode: isSupabaseServerConfigured() ? "supabase" : "local-passcode",
    };
  }

  if (isSupabaseServerConfigured()) {
    const supabase = getSupabaseServerClient(true);
    if (supabase) {
      const { data, error } = await supabase.auth.getUser(token);
      const role = getRoleForEmail(data.user?.email);
      if (!error && data.user && role) {
        return {
          authenticated: true,
          email: data.user.email ?? null,
          role,
          mode: "supabase",
        };
      }
    }
    return { authenticated: false, email: null, role: "editor", mode: "supabase" };
  }

  const pastorPass = process.env.ADMIN_DEV_PASSCODE || "ggrc2027";
  const editorPass = process.env.ADMIN_EDITOR_PASSCODE || "ggrceditor";

  if (token === `dev:${pastorPass}`) {
    return {
      authenticated: true,
      email: "Pastor Oyekunle (Lead Pastor)",
      role: "pastor",
      mode: "local-passcode",
    };
  }
  if (token === `dev-editor:${editorPass}`) {
    return {
      authenticated: true,
      email: "Media Editor",
      role: "editor",
      mode: "local-passcode",
    };
  }

  return { authenticated: false, email: null, role: "editor", mode: "local-passcode" };
}
