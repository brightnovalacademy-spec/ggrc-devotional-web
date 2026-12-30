import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { getSupabaseServerClient } from "@/lib/supabase/server";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const BUCKET = "devotional-covers";

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await req.formData().catch(() => null);
  const file = formData?.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }

  const isImage = file.type.startsWith("image/");
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

  if (!isImage && !isPdf) {
    return NextResponse.json(
      { error: "File must be an image (PNG/JPG/WebP) or a PDF book." },
      { status: 400 }
    );
  }

  const maxBytes = isPdf ? 25 * 1024 * 1024 : 5 * 1024 * 1024;
  if (file.size > maxBytes) {
    return NextResponse.json(
      { error: isPdf ? "PDF must be 25 MB or smaller." : "Image must be 5 MB or smaller." },
      { status: 400 }
    );
  }

  const ext =
    file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") ||
    (isPdf ? "pdf" : "png");
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const supabase = getSupabaseServerClient(true);
  if (supabase) {
    const { error } = await supabase.storage.from(BUCKET).upload(safeName, buffer, {
      contentType: file.type || (isPdf ? "application/pdf" : "image/png"),
      upsert: true,
    });
    if (!error) {
      const { data } = supabase.storage.from(BUCKET).getPublicUrl(safeName);
      return NextResponse.json({ url: data.publicUrl });
    }
  }

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, safeName), buffer);

  return NextResponse.json({ url: `/uploads/${safeName}` });
}
