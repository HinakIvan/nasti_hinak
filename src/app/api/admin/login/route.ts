import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, adminSessionOptions, createAdminSession, verifyAdminPassword } from "@/lib/admin-auth";

function sameSiteRequest(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  let originHost: string;
  try { originHost = new URL(origin).host.toLowerCase(); } catch { return false; }
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const expectedHost = (forwardedHost || request.headers.get("host") || request.nextUrl.host).toLowerCase();
  return originHost === expectedHost;
}

export async function POST(request: NextRequest) {
  if (!sameSiteRequest(request)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  let body: { password?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request" }, { status: 400 }); }
  let valid = false;
  try { valid = typeof body.password === "string" && body.password.length <= 256 && verifyAdminPassword(body.password); }
  catch { return NextResponse.json({ error: "ADMIN_PASSWORD is not configured" }, { status: 503 }); }
  if (!valid) {
    await new Promise((resolve) => setTimeout(resolve, 350));
    return NextResponse.json({ error: "Invalid password" }, { status: 401 });
  }
  const session = createAdminSession();
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, session.value, { ...adminSessionOptions, expires: new Date(session.expires * 1000) });
  return response;
}
