import { createHash } from "node:crypto";

export type BunnyConfig = { libraryId: string; apiKey: string; cdnHostname: string };

export function getBunnyConfig(): BunnyConfig {
  const libraryId = process.env.BUNNY_STREAM_LIBRARY_ID?.trim();
  const apiKey = process.env.BUNNY_STREAM_API_KEY?.trim();
  const cdnHostname = process.env.BUNNY_STREAM_CDN_HOSTNAME?.trim();
  if (!libraryId || !apiKey || !cdnHostname) {
    throw new Error("Bunny Stream is not configured. Set BUNNY_STREAM_LIBRARY_ID, BUNNY_STREAM_CDN_HOSTNAME and BUNNY_STREAM_API_KEY in Railway Variables.");
  }
  if (!/^\d+$/.test(libraryId)) throw new Error("BUNNY_STREAM_LIBRARY_ID must contain only digits.");
  if (!/^[a-z0-9.-]+$/i.test(cdnHostname)) throw new Error("BUNNY_STREAM_CDN_HOSTNAME is invalid.");
  return { libraryId, apiKey, cdnHostname };
}

export function createBunnyUploadSignature(libraryId: string, apiKey: string, videoId: string) {
  const expirationTime = Math.floor(Date.now() / 1000) + 24 * 60 * 60;
  const signature = createHash("sha256")
    .update(`${libraryId}${apiKey}${expirationTime}${videoId}`)
    .digest("hex");
  return { expirationTime, signature };
}

export function bunnyEmbedUrl(libraryId: string, videoId: string) {
  return `https://player.mediadelivery.net/embed/${libraryId}/${encodeURIComponent(videoId)}`;
}

export function bunnyStatus(status: number): "CREATED" | "PROCESSING" | "READY" | "FAILED" {
  if (status === 4) return "READY";
  if (status === 5 || status === 6) return "FAILED";
  if (status === 0) return "CREATED";
  return "PROCESSING";
}
