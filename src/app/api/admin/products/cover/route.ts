import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const mimeToExtension: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      const expected = (request.headers.get("x-forwarded-host") || request.headers.get("host") || request.nextUrl.host).split(",")[0].trim().toLowerCase();
      if (new URL(origin).host.toLowerCase() !== expected) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    } catch { return NextResponse.json({ error: "Forbidden" }, { status: 403 }); }
  }
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const zone = process.env.BUNNY_STORAGE_ZONE?.trim();
  const apiKey = process.env.BUNNY_STORAGE_API_KEY?.trim();
  const cdn = process.env.BUNNY_STORAGE_CDN_HOSTNAME?.trim();
  if (!zone || !apiKey || !cdn) return NextResponse.json({ error: "Cover image storage is not configured. Set BUNNY_STORAGE_ZONE, BUNNY_STORAGE_API_KEY and BUNNY_STORAGE_CDN_HOSTNAME in Railway." }, { status: 503 });
  if (!/^[a-z0-9.-]+$/i.test(cdn)) return NextResponse.json({ error: "Invalid Bunny Storage CDN hostname." }, { status: 500 });

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose a cover image." }, { status: 400 });
  const extension = mimeToExtension[file.type];
  if (!extension) return NextResponse.json({ error: "Use JPG, PNG, WebP or AVIF." }, { status: 400 });
  if (file.size > 12 * 1024 * 1024) return NextResponse.json({ error: "Cover image must be 12 MB or smaller." }, { status: 400 });

  const path = `covers/${randomUUID()}.${extension}`;
  try {
    const upload = await fetch(`https://storage.bunnycdn.com/${encodeURIComponent(zone)}/${path}`, {
      method: "PUT",
      headers: { AccessKey: apiKey, "Content-Type": file.type },
      body: await file.arrayBuffer(),
      cache: "no-store",
    });
    if (!upload.ok) {
      const details = (await upload.text()).slice(0, 300);
      console.error("Bunny Storage cover upload failed:", upload.status, details);
      return NextResponse.json({ error: `Bunny Storage upload failed (HTTP ${upload.status}).` }, { status: 502 });
    }
    return NextResponse.json({ url: `https://${cdn}/${path}` });
  } catch (error) {
    console.error("Cover upload failed:", error);
    return NextResponse.json({ error: "Could not upload the cover image." }, { status: 500 });
  }
}
