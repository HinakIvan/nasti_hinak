import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { bunnyEmbedUrl, createBunnyUploadSignature, getBunnyConfig } from "@/lib/bunny-stream";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: { title?: unknown; productSlug?: unknown; kind?: unknown; fileType?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const productSlug = body.productSlug === null || body.productSlug === "" ? null : body.productSlug;
  const kind = body.kind;
  const fileType = typeof body.fileType === "string" ? body.fileType.trim().toLowerCase() : "";

  if (!title || title.length > 200) return NextResponse.json({ error: "Video title must be between 1 and 200 characters." }, { status: 400 });
  if (productSlug !== null && typeof productSlug !== "string") return NextResponse.json({ error: "Choose a valid product or leave it unassigned." }, { status: 400 });
  if (typeof productSlug === "string") {
    const linkedProduct = await prisma.product.findUnique({ where: { slug: productSlug }, select: { id: true } });
    if (!linkedProduct) return NextResponse.json({ error: "Choose an existing product or leave it unassigned." }, { status: 400 });
  }
  if (kind !== "TRAILER" && kind !== "FULL") return NextResponse.json({ error: "Choose Trailer or Full lesson." }, { status: 400 });
  if (!fileType.startsWith("video/")) return NextResponse.json({ error: "Choose a valid video file." }, { status: 400 });

  let config;
  try { config = getBunnyConfig(); }
  catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Bunny Stream is not configured." }, { status: 503 });
  }

  try {
    const createResponse = await fetch(`https://video.bunnycdn.com/library/${config.libraryId}/videos`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json", AccessKey: config.apiKey },
      body: JSON.stringify({ title }),
      cache: "no-store",
    });
    if (!createResponse.ok) {
      const providerMessage = (await createResponse.text()).slice(0, 500);
      console.error("Bunny create video failed:", createResponse.status, providerMessage);
      return NextResponse.json({ error: `Bunny could not create the video (HTTP ${createResponse.status}). Check the Stream API key and library ID.` }, { status: 502 });
    }

    const video = await createResponse.json() as { guid?: string };
    if (!video.guid) return NextResponse.json({ error: "Bunny created a video without returning its ID." }, { status: 502 });

    try {
      await prisma.bunnyVideo.create({
        data: {
          videoId: video.guid,
          title,
          productSlug,
          kind,
          status: "CREATED",
        },
      });
    } catch (databaseError) {
      await fetch(`https://video.bunnycdn.com/library/${config.libraryId}/videos/${encodeURIComponent(video.guid)}`, {
        method: "DELETE",
        headers: { AccessKey: config.apiKey },
      }).catch(() => undefined);
      throw databaseError;
    }

    const { expirationTime, signature } = createBunnyUploadSignature(config.libraryId, config.apiKey, video.guid);
    return NextResponse.json({
      videoId: video.guid,
      libraryId: config.libraryId,
      expirationTime,
      signature,
      fileType,
      title,
      endpoint: "https://video.bunnycdn.com/tusupload",
      embedUrl: bunnyEmbedUrl(config.libraryId, video.guid),
    });
  } catch (error) {
    console.error("Admin Bunny upload initialization failed:", error);
    return NextResponse.json({ error: "Could not initialise the Bunny upload. Check the server logs and database connection." }, { status: 500 });
  }
}
