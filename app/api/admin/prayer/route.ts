import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { updatePrayerStatus, type PrayerStatus } from "@/lib/community";
import { logAdminAction } from "@/lib/audit";

export async function PATCH(req: Request) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    id?: string;
    status?: PrayerStatus;
  };

  if (!body.id || !body.status || !["new", "prayed", "published"].includes(body.status)) {
    return NextResponse.json({ error: "Invalid id or status." }, { status: 400 });
  }

  await updatePrayerStatus(body.id, body.status);
  await logAdminAction(
    session.email || "admin",
    `Moderated prayer/testimony -> ${body.status}`,
    body.id
  );

  revalidatePath("/prayer");
  revalidatePath("/admin/analytics");
  return NextResponse.json({ ok: true });
}
