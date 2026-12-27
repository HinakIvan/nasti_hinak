import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { bunnyEmbedUrl, bunnyStatus, getBunnyConfig } from "@/lib/bunny-stream";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type BunnyVideoResponse = {
  guid: string;
  title?: string;
  status?: number;
  encodeProgress?: number;
  length?: number;
  width?: number;
  height?: number;
  thumbnailUrl?: string | null;
  availableResolutions?: string | null;
};

export async function GET() {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let config;
  try { config = getBunnyConfig(); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Bunny Stream is not configured." }, { status: 503 }); }

  try {
    const savedVideos = await prisma.bunnyVideo.findMany({ orderBy: { createdAt: "desc" } });
    const providerResponse = await fetch(
      `https://video.bunnycdn.com/library/${config.libraryId}/videos?page=1&itemsPerPage=1000&orderBy=date`,
      { headers: { Accept: "application/json", AccessKey: config.apiKey }, cache: "no-store" },
    );

    if (!providerResponse.ok) {
      const details = (await providerResponse.text()).slice(0, 300);
      console.error("Bunny list videos failed:", providerResponse.status, details);
      return NextResponse.json({ error: `Bunny could not return the video list (HTTP ${providerResponse.status}).` }, { status: 502 });
    }

    const providerData = await providerResponse.json() as { items?: BunnyVideoResponse[] };
    const byId = new Map((providerData.items ?? []).map((video) => [video.guid, video]));

    const syncedVideos = await Promise.all(savedVideos.map(async (saved) => {
      const remote = byId.get(saved.videoId);
      if (!remote) return saved;
      const status = bunnyStatus(Number(remote.status ?? 0));
      return prisma.bunnyVideo.update({
        where: { id: saved.id },
        data: {
          status,
          encodeProgress: Math.max(0, Math.min(100, Number(remote.encodeProgress ?? 0))),
          durationSeconds: typeof remote.length === "number" && Number.isFinite(remote.length) ? remote.length : null,
          width: typeof remote.width === "number" && Number.isFinite(remote.width) ? remote.width : null,
          height: typeof remote.height === "number" && Number.isFinite(remote.height) ? remote.height : null,
          thumbnailUrl: remote.thumbnailUrl ?? null,
          availableResolutions: remote.availableResolutions ?? null,
        },
      });
    }));

    return NextResponse.json({
      items: syncedVideos.map((video) => ({
        id: video.id,
        videoId: video.videoId,
        title: video.title,
        productSlug: video.productSlug,
        kind: video.kind,
        status: video.status,
        encodeProgress: video.encodeProgress,
        durationSeconds: video.durationSeconds,
        width: video.width,
        height: video.height,
        thumbnailUrl: video.thumbnailUrl,
        availableResolutions: video.availableResolutions,
        createdAt: video.createdAt,
        embedUrl: bunnyEmbedUrl(config.libraryId, video.videoId),
      })),
    });
  } catch (error) {
    console.error("Admin Bunny video list failed:", error);
    return NextResponse.json({ error: "Could not load videos from Bunny Stream." }, { status: 500 });
  }
}
