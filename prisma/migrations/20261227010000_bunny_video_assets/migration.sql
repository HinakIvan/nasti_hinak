CREATE TYPE "BunnyVideoKind" AS ENUM ('TRAILER', 'FULL');
CREATE TYPE "BunnyVideoStatus" AS ENUM ('CREATED', 'PROCESSING', 'READY', 'FAILED');

CREATE TABLE "bunny_videos" (
  "id" TEXT NOT NULL,
  "videoId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "productSlug" TEXT,
  "kind" "BunnyVideoKind" NOT NULL DEFAULT 'FULL',
  "status" "BunnyVideoStatus" NOT NULL DEFAULT 'CREATED',
  "encodeProgress" INTEGER NOT NULL DEFAULT 0,
  "durationSeconds" INTEGER,
  "width" INTEGER,
  "height" INTEGER,
  "thumbnailUrl" TEXT,
  "availableResolutions" VARCHAR(120),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "bunny_videos_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "bunny_videos_videoId_key" ON "bunny_videos"("videoId");
CREATE INDEX "bunny_videos_productSlug_kind_idx" ON "bunny_videos"("productSlug", "kind");
CREATE INDEX "bunny_videos_status_createdAt_idx" ON "bunny_videos"("status", "createdAt");
