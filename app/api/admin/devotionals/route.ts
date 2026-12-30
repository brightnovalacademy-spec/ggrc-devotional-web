import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { listAllDevotionals, saveDevotional } from "@/lib/devotionals";
import { normalizeDevotionalInput } from "@/lib/normalize-devotional";

export async function GET() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const items = await listAllDevotionals(true);
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as
    | Record<string, unknown>
    | { items: Record<string, unknown>[]; targetYear?: number };

  if ("items" in body && Array.isArray(body.items)) {
    const defaultYear = Number(body.targetYear ?? 2027);
    const saved = [];
    for (let i = 0; i < body.items.length; i++) {
      const normalized = normalizeDevotionalInput(body.items[i], i, defaultYear);
      const item = await saveDevotional(normalized);
      saved.push(item);
      revalidatePath(`/devotional/${item.slug}`);
    }
    revalidatePath("/");
    revalidatePath("/archive");
    return NextResponse.json({ savedCount: saved.length, items: saved });
  }

  const normalized = normalizeDevotionalInput(body as Record<string, unknown>, 0);
  const saved = await saveDevotional(normalized);
  revalidatePath("/");
  revalidatePath("/archive");
  revalidatePath(`/devotional/${saved.slug}`);
  return NextResponse.json({ item: saved });
}
