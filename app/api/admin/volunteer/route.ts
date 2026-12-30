import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import {
  deleteVolunteerOpportunity,
  listVolunteerOpportunities,
  listVolunteerSignups,
  saveVolunteerOpportunity,
} from "@/lib/volunteer";

export async function GET() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const [opportunities, signups] = await Promise.all([
    listVolunteerOpportunities(),
    listVolunteerSignups(),
  ]);
  return NextResponse.json({ opportunities, signups });
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    kind?: string;
    title?: string;
    department?: string;
    description?: string;
    scheduleOrGoal?: string;
  };

  if (!body.title?.trim()) {
    return NextResponse.json({ error: "Title is required." }, { status: 400 });
  }

  const item = await saveVolunteerOpportunity({
    kind: body.kind === "project" ? "project" : "activity",
    title: body.title,
    department: body.department,
    description: body.description,
    scheduleOrGoal: body.scheduleOrGoal,
  });

  revalidatePath("/volunteer");
  return NextResponse.json({ item });
}

export async function DELETE(req: Request) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id." }, { status: 400 });
  await deleteVolunteerOpportunity(id);
  revalidatePath("/volunteer");
  return NextResponse.json({ ok: true });
}
