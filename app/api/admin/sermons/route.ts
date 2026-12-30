import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { deleteSermon, listSermons, saveSermon } from "@/lib/sermons";

export async function GET() {
  const items = await listSermons();
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    id?: string;
    date?: string;
    title?: string;
    preacher?: string;
    scripture?: string;
    summary?: string;
    notes?: string;
    coverImage?: string;
    youtubeUrl?: string;
    mixlrUrl?: string;
  };

  if (!body.title || !body.date) {
    return NextResponse.json({ error: "Title and date are required." }, { status: 400 });
  }

  const item = await saveSermon({
    id: body.id,
    date: body.date,
    title: body.title,
    preacher: body.preacher,
    scripture: body.scripture,
    summary: body.summary,
    notes: body.notes,
    coverImage: body.coverImage,
    youtubeUrl: body.youtubeUrl,
    mixlrUrl: body.mixlrUrl,
  });

  revalidatePath("/sermons");
  revalidatePath(`/sermons/${item.slug}`);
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
  await deleteSermon(id);
  revalidatePath("/sermons");
  return NextResponse.json({ ok: true });
}
