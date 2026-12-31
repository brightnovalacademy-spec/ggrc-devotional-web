import fs from "node:fs/promises";
import path from "node:path";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export interface AuditLogEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  createdAt: string;
}

const LOCAL_PATH = path.join(process.cwd(), "content", "seed", "audit-logs.json");

export async function logAdminAction(
  actor: string,
  action: string,
  target = ""
): Promise<void> {
  const entry: AuditLogEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    actor,
    action,
    target,
    createdAt: new Date().toISOString(),
  };

  const supabase = getSupabaseServerClient(true);
  if (supabase) {
    const { error } = await supabase.from("audit_logs").insert({
      id: entry.id,
      actor: entry.actor,
      action: entry.action,
      target: entry.target,
      created_at: entry.createdAt,
    });
    if (!error) return;
  }

  try {
    let existing: AuditLogEntry[] = [];
    try {
      existing = JSON.parse(await fs.readFile(LOCAL_PATH, "utf-8"));
    } catch {
      existing = [];
    }
    existing.unshift(entry);
    await fs.mkdir(path.dirname(LOCAL_PATH), { recursive: true });
    await fs.writeFile(LOCAL_PATH, JSON.stringify(existing.slice(0, 150), null, 2), "utf-8");
  } catch {
    // Ignore read-only filesystem errors on serverless deployments when Supabase table is missing
  }
}

export async function listAuditLogs(limit = 30): Promise<AuditLogEntry[]> {
  const supabase = getSupabaseServerClient(true);
  if (supabase) {
    const { data, error } = await supabase
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (!error && data) {
      return data.map((r) => ({
        id: r.id,
        actor: r.actor,
        action: r.action,
        target: r.target || "",
        createdAt: r.created_at,
      }));
    }
  }

  try {
    const all = JSON.parse(await fs.readFile(LOCAL_PATH, "utf-8")) as AuditLogEntry[];
    return all.slice(0, limit);
  } catch {
    return [];
  }
}
