import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, getRoleForEmailAsync } from "@/lib/admin-auth";
import { getSupabaseServerClient, isSupabaseServerConfigured } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    accessToken?: string;
    passcode?: string;
  };

  if (isSupabaseServerConfigured()) {
    if (!body.accessToken) {
      return NextResponse.json({ error: "Missing Supabase access token." }, { status: 400 });
    }
    const supabase = getSupabaseServerClient(true);
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not configured." }, { status: 500 });
    }
    const { data, error } = await supabase.auth.getUser(body.accessToken);
    if (error || !data.user) {
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }
    const role = await getRoleForEmailAsync(data.user.email);
    if (!role) {
      return NextResponse.json(
        { error: "This email is not authorized for GGRC Admin access." },
        { status: 403 }
      );
    }

    const res = NextResponse.json({ ok: true, email: data.user.email, role });
    res.cookies.set(ADMIN_COOKIE_NAME, body.accessToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  }

  const pastorPass = process.env.ADMIN_DEV_PASSCODE || "ggrc2027";
  const editorPass = process.env.ADMIN_EDITOR_PASSCODE || "ggrceditor";

  if (body.passcode === pastorPass) {
    const res = NextResponse.json({
      ok: true,
      email: "Pastor Oyekunle (Lead Pastor)",
      role: "pastor",
    });
    res.cookies.set(ADMIN_COOKIE_NAME, `dev:${pastorPass}`, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  }

  if (body.passcode === editorPass) {
    const res = NextResponse.json({
      ok: true,
      email: "Media Editor",
      role: "editor",
    });
    res.cookies.set(ADMIN_COOKIE_NAME, `dev-editor:${editorPass}`, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  }

  return NextResponse.json({ error: "Incorrect passcode." }, { status: 401 });
}
