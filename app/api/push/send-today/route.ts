import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { getTodayDevotional } from "@/lib/devotionals";
import { sendDailyDevotionalPush } from "@/lib/push";

export async function POST() {
  const session = await getAdminSession();
  if (!session.authenticated || session.role !== "pastor") {
    return NextResponse.json({ error: "Lead Pastor access required." }, { status: 403 });
  }

  const today = await getTodayDevotional();
  if (!today) {
    return NextResponse.json({ error: "No devotional available for today." }, { status: 404 });
  }

  const result = await sendDailyDevotionalPush(today);
  return NextResponse.json({ ok: true, devotional: today.title, ...result });
}
