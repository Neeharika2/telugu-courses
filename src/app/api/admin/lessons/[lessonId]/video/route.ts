import { adminApiGuard, jsonError, readJson } from "@/lib/admin-api";
import { db } from "@/lib/db";
import {
  ALLOWED_VIDEO_TYPES,
  MAX_VIDEO_BYTES,
  newVideoKey,
  presignUpload,
  storageConfigured,
} from "@/lib/storage";

export const dynamic = "force-dynamic";

/**
 * Step 1 of a video upload: returns a signed URL the admin's browser PUTs the
 * file to (straight to R2). Step 2 is ./complete, which records it.
 *
 * Body: { contentType: string, sizeBytes: number }
 */
export async function POST(
  request: Request,
  ctx: RouteContext<"/api/admin/lessons/[lessonId]/video">,
) {
  const { lessonId } = await ctx.params;
  const guard = await adminApiGuard(request);
  if (guard.error) return guard.error;

  if (!storageConfigured()) {
    return jsonError(503, "Video storage (Cloudflare R2) is not configured yet.");
  }

  const body = await readJson(request);
  const contentType = String(body.contentType ?? "").toLowerCase();
  const sizeBytes = Number(body.sizeBytes);
  if (!ALLOWED_VIDEO_TYPES[contentType]) {
    return jsonError(415, "Unsupported format. Upload an MP4 (H.264/AAC) or WebM video.");
  }
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) {
    return jsonError(400, "Empty file");
  }
  if (sizeBytes > MAX_VIDEO_BYTES) {
    return jsonError(413, "File is larger than the upload limit");
  }

  const exists = await db()`select 1 from lessons where id = ${lessonId}`;
  if (exists.length === 0) return jsonError(404, "Lesson not found");

  const key = newVideoKey(lessonId, contentType);
  return Response.json({ key, uploadUrl: await presignUpload(key, contentType) });
}
