import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { getTodayDevotional } from "@/lib/devotionals";
import { listPushSubscriptions, sendDailyDevotionalPush } from "@/lib/push";
import { logAdminAction } from "@/lib/audit";

export async function GET() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [subs, today] = await Promise.all([
    listPushSubscriptions(),
    getTodayDevotional(),
  ]);

  return NextResponse.json({
    subscriberCount: subs.length,
    configured: Boolean(
      process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY
    ),
    today: today
      ? {
          dayNumber: today.dayNumber,
          title: today.title,
          leadScriptureRef: today.leadScriptureRef,
        }
      : null,
  });
}

export async function POST() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const today = await getTodayDevotional();
  if (!today) {
    return NextResponse.json({ error: "No devotional available for today." }, { status: 404 });
  }

  const result = await sendDailyDevotionalPush(today);
  await logAdminAction(
    session.email || "admin",
    "Triggered immediate PWA push notification",
    `Day ${today.dayNumber}: ${today.title} (sent=${result.sent})`
  );

  return NextResponse.json({ ok: true, devotional: today.title, ...result });
}
