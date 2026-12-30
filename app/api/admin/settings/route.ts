import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { getSiteSettings, saveSiteSettings, type SiteSettings } from "@/lib/site-settings";
import { listAuditLogs, logAdminAction } from "@/lib/audit";

export async function GET() {
  const [settings, session] = await Promise.all([getSiteSettings(), getAdminSession()]);
  const auditLogs = session.authenticated ? await listAuditLogs(30) : [];
  return NextResponse.json({
    settings,
    role: session.authenticated ? session.role : null,
    auditLogs,
  });
}

export async function PUT(req: Request) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as Partial<SiteSettings>;

  // Lead Pastor-only protections for sensitive overrides & bank accounts
  if (session.role !== "pastor") {
    const triesSensitive =
      body.titheAccount !== undefined ||
      body.offeringAccount !== undefined ||
      body.unlockAllSermons !== undefined ||
      body.maintenanceMode !== undefined ||
      body.pastorEmails !== undefined ||
      body.editorEmails !== undefined;
    if (triesSensitive) {
      return NextResponse.json(
        { error: "Only Lead Pastor can modify Bank Accounts, Sermon Lock Override, or Maintenance Mode." },
        { status: 403 }
      );
    }
  }

  const saved = await saveSiteSettings(body);
  await logAdminAction(
    session.email || "admin",
    "Updated Site Controls & Overrides",
    `theme=${saved.themeOverride}, unlockAll=${saved.unlockAllSermons}`
  );

  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/archive");
  revalidatePath("/give");
  revalidatePath("/about");

  return NextResponse.json({ settings: saved });
}
