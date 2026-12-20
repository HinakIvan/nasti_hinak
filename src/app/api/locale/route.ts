import { NextRequest, NextResponse } from "next/server";
export function GET(request: NextRequest) {
  const locale = request.nextUrl.searchParams.get("locale");
  if (locale !== "en" && locale !== "ru") return NextResponse.json({ error: "Unsupported locale" }, { status: 400 });
  const fallback = locale === "ru" ? "/ru" : "/en";
  const returnTo = request.nextUrl.searchParams.get("returnTo") ?? fallback;
  const safePath = returnTo.startsWith("/") && !returnTo.startsWith("//") ? returnTo : fallback;
  const response = NextResponse.redirect(new URL(safePath, request.url));
  response.cookies.set("NEXT_LOCALE", locale, { httpOnly: true, sameSite: "lax", secure: request.nextUrl.protocol === "https:", path: "/", maxAge: 60 * 60 * 24 * 365 });
  return response;
}
