import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { deleteBook, listBooks, saveBook } from "@/lib/books";

export async function GET() {
  const items = await listBooks();
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    id?: string;
    title?: string;
    author?: string;
    description?: string;
    coverImage?: string;
    pdfUrl?: string;
  };

  if (!body.title || !body.pdfUrl) {
    return NextResponse.json({ error: "Title and PDF file URL are required." }, { status: 400 });
  }

  const item = await saveBook({
    id: body.id,
    title: body.title,
    author: body.author,
    description: body.description,
    coverImage: body.coverImage,
    pdfUrl: body.pdfUrl,
  });

  revalidatePath("/books");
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
  await deleteBook(id);
  revalidatePath("/books");
  return NextResponse.json({ ok: true });
}
