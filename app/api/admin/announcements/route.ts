import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { listAnnouncements, saveAnnouncement } from "@/lib/announcements";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const includeInactive = searchParams.get("all") === "1";
  const items = await listAnnouncements(!includeInactive);
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    id?: string;
    kind?: string;
    title?: string;
    message?: string;
    imageUrl?: string;
    linkUrl?: string;
    active?: boolean;
  };

  if (!body.title || !body.title.trim()) {
    return NextResponse.json({ error: "Title is required." }, { status: 400 });
  }

  const saved = await saveAnnouncement({
    id: body.id,
    kind: body.kind === "flyer" ? "flyer" : "notification",
    title: body.title,
    message: body.message,
    imageUrl: body.imageUrl,
    linkUrl: body.linkUrl,
    active: body.active ?? true,
  });

  revalidatePath("/");
  revalidatePath("/about");
  return NextResponse.json({ item: saved });
}
