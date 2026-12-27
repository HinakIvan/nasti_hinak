import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, adminSessionOptions } from "@/lib/admin-auth";
export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, "", { ...adminSessionOptions, maxAge: 0, expires: new Date(0) });
  return response;
}
