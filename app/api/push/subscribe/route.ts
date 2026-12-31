import { NextResponse } from "next/server";
import { removePushSubscription, savePushSubscription } from "@/lib/push";

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      endpoint?: string;
      keys?: { p256dh?: string; auth?: string };
    };

    if (!body.endpoint || !body.keys?.p256dh || !body.keys?.auth) {
      return NextResponse.json({ error: "Invalid push subscription." }, { status: 400 });
    }

    const result = await savePushSubscription({
      endpoint: body.endpoint,
      keys: {
        p256dh: body.keys.p256dh,
        auth: body.keys.auth,
      },
    });

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error || "Could not save subscription. Make sure push_subscriptions table exists in Supabase." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Subscription error." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { endpoint?: string };
  if (!body.endpoint) {
    return NextResponse.json({ error: "Missing endpoint." }, { status: 400 });
  }
  await removePushSubscription(body.endpoint);
  return NextResponse.json({ ok: true });
}
