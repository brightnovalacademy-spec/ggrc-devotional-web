import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { logAdminAction } from "@/lib/audit";
import { sendCustomPushNotification } from "@/lib/push";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const session = await getAdminSession();
    if (!session.authenticated) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await req.json().catch(() => ({}))) as {
      title?: string;
      message?: string;
      imageUrl?: string;
      linkUrl?: string;
      tag?: string;
    };

    if (!body.title || !body.title.trim()) {
      return NextResponse.json({ error: "Headline is required." }, { status: 400 });
    }

    const result = await sendCustomPushNotification({
      title: body.title,
      body: body.message,
      imageUrl: body.imageUrl,
      url: body.linkUrl,
      tag: body.tag,
    });

    try {
      await logAdminAction(
        session.email || "admin",
        "Sent custom flyer/announcement push notification",
        `${body.title.trim()} (sent=${result.sent})`
      );
    } catch {
      // Never fail push response if audit log storage is unavailable
    }

    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to send push notification.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
