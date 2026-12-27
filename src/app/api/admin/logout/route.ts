import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, adminSessionOptions } from "@/lib/admin-auth";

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
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, "", { ...adminSessionOptions, maxAge: 0, expires: new Date(0) });
  return response;
}
