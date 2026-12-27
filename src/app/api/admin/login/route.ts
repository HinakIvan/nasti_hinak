import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, adminSessionOptions, createAdminSession, verifyAdminPassword } from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  let body: { password?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request" }, { status: 400 }); }
  let valid = false;
  try { valid = typeof body.password === "string" && body.password.length <= 256 && verifyAdminPassword(body.password); } catch { return NextResponse.json({ error: "Admin environment variables are not configured" }, { status: 503 }); }
  if (!valid) {
    await new Promise((resolve) => setTimeout(resolve, 350));
    return NextResponse.json({ error: "Invalid password" }, { status: 401 });
  }
  let session: ReturnType<typeof createAdminSession>;
  try { session = createAdminSession(); } catch { return NextResponse.json({ error: "ADMIN_SESSION_SECRET is missing or too short. Set it in Railway Variables." }, { status: 503 }); }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, session.value, { ...adminSessionOptions, expires: new Date(session.expires * 1000) });
  return response;
}
