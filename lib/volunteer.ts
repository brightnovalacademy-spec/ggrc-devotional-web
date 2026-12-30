import fs from "node:fs/promises";
import path from "node:path";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export type VolunteerKind = "activity" | "project";

export interface VolunteerOpportunity {
  id: string;
  kind: VolunteerKind;
  title: string;
  department: string;
  description: string;
  scheduleOrGoal: string;
  active: boolean;
  createdAt: string;
}

export interface VolunteerSignup {
  id: string;
  opportunityId: string;
  opportunityTitle: string;
  name: string;
  phone: string;
  note: string;
  createdAt: string;
}

const OPP_PATH = path.join(process.cwd(), "content", "seed", "volunteer-opportunities.json");
const SIGNUP_PATH = path.join(process.cwd(), "content", "seed", "volunteer-signups.json");

const DEFAULT_OPPS: VolunteerOpportunity[] = [
  {
    id: "media-livestream-team",
    kind: "activity",
    title: "Media, Camera & Mixlr Livestream Team",
    department: "Media & Technical",
    description:
      "Serve during Sunday Services (8:00 AM), Hour of Grace (Wed 9:00 AM), and Online Bible Study.",
    scheduleOrGoal: "Weekly · Training provided",
    active: true,
    createdAt: "2026-12-15T00:00:00.000Z",
  },
  {
    id: "choir-worship-team",
    kind: "activity",
    title: "Grace Voices (Choir & Worship Ministry)",
    department: "Worship & Music",
    description: "Lead the congregation in heartfelt praise and worship.",
    scheduleOrGoal: "Weekly rehearsals",
    active: true,
    createdAt: "2026-12-15T00:00:00.000Z",
  },
  {
    id: "sanctuary-outreach-project",
    kind: "project",
    title: "Community Evangelism & Welfare Project",
    department: "Missions & Welfare",
    description:
      "Support our Jankara / Ijaiye-Ojokoro community outreach, tracts distribution, and welfare support.",
    scheduleOrGoal: "Monthly Contribution / Volunteers Needed",
    active: true,
    createdAt: "2026-12-15T00:00:00.000Z",
  },
];

async function readLocalOpps(): Promise<VolunteerOpportunity[]> {
  try {
    return JSON.parse(await fs.readFile(OPP_PATH, "utf-8")) as VolunteerOpportunity[];
  } catch {
    return DEFAULT_OPPS;
  }
}

export async function listVolunteerOpportunities(): Promise<VolunteerOpportunity[]> {
  const supabase = getSupabaseServerClient(false);
  if (supabase) {
    const { data, error } = await supabase
      .from("volunteer_opportunities")
      .select("*")
      .eq("active", true)
      .order("created_at", { ascending: false });
    if (!error && data) {
      return data.map((r) => ({
        id: r.id,
        kind: r.kind as VolunteerKind,
        title: r.title,
        department: r.department || "",
        description: r.description || "",
        scheduleOrGoal: r.schedule_or_goal || "",
        active: Boolean(r.active),
        createdAt: r.created_at,
      }));
    }
  }
  return readLocalOpps();
}

export async function saveVolunteerOpportunity(input: {
  id?: string;
  kind: VolunteerKind;
  title: string;
  department?: string;
  description?: string;
  scheduleOrGoal?: string;
}): Promise<VolunteerOpportunity> {
  const item: VolunteerOpportunity = {
    id: input.id || `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    kind: input.kind,
    title: input.title.trim(),
    department: input.department?.trim() || "General",
    description: input.description?.trim() || "",
    scheduleOrGoal: input.scheduleOrGoal?.trim() || "",
    active: true,
    createdAt: new Date().toISOString(),
  };

  const supabase = getSupabaseServerClient(true);
  if (supabase) {
    const { error } = await supabase.from("volunteer_opportunities").upsert(
      {
        id: item.id,
        kind: item.kind,
        title: item.title,
        department: item.department,
        description: item.description,
        schedule_or_goal: item.scheduleOrGoal,
        active: true,
        created_at: item.createdAt,
      },
      { onConflict: "id" }
    );
    if (error) throw new Error(error.message);
    return item;
  }

  const local = await readLocalOpps();
  const next = [item, ...local.filter((o) => o.id !== item.id)];
  await fs.mkdir(path.dirname(OPP_PATH), { recursive: true });
  await fs.writeFile(OPP_PATH, JSON.stringify(next, null, 2), "utf-8");
  return item;
}

export async function deleteVolunteerOpportunity(id: string): Promise<void> {
  const supabase = getSupabaseServerClient(true);
  if (supabase) {
    await supabase.from("volunteer_opportunities").delete().eq("id", id);
    return;
  }
  const local = await readLocalOpps();
  const next = local.filter((o) => o.id !== id);
  await fs.mkdir(path.dirname(OPP_PATH), { recursive: true });
  await fs.writeFile(OPP_PATH, JSON.stringify(next, null, 2), "utf-8");
}

export async function saveVolunteerSignup(input: {
  opportunityId: string;
  opportunityTitle: string;
  name: string;
  phone: string;
  note?: string;
}): Promise<VolunteerSignup> {
  const item: VolunteerSignup = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    opportunityId: input.opportunityId,
    opportunityTitle: input.opportunityTitle,
    name: input.name.trim(),
    phone: input.phone.trim(),
    note: input.note?.trim() || "",
    createdAt: new Date().toISOString(),
  };

  const supabase = getSupabaseServerClient(true);
  if (supabase) {
    const { error } = await supabase.from("volunteer_signups").insert({
      id: item.id,
      opportunity_id: item.opportunityId,
      opportunity_title: item.opportunityTitle,
      name: item.name,
      phone: item.phone,
      note: item.note,
      created_at: item.createdAt,
    });
    if (!error) return item;
  }

  let existing: VolunteerSignup[] = [];
  try {
    existing = JSON.parse(await fs.readFile(SIGNUP_PATH, "utf-8"));
  } catch {
    existing = [];
  }
  existing.unshift(item);
  await fs.mkdir(path.dirname(SIGNUP_PATH), { recursive: true });
  await fs.writeFile(SIGNUP_PATH, JSON.stringify(existing, null, 2), "utf-8");
  return item;
}

export async function listVolunteerSignups(): Promise<VolunteerSignup[]> {
  const supabase = getSupabaseServerClient(true);
  if (supabase) {
    const { data, error } = await supabase
      .from("volunteer_signups")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) {
      return data.map((r) => ({
        id: r.id,
        opportunityId: r.opportunity_id,
        opportunityTitle: r.opportunity_title,
        name: r.name,
        phone: r.phone,
        note: r.note || "",
        createdAt: r.created_at,
      }));
    }
  }
  try {
    return JSON.parse(await fs.readFile(SIGNUP_PATH, "utf-8"));
  } catch {
    return [];
  }
}
