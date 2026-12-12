import { adminApiGuard, jsonError, readJson } from "@/lib/admin-api";
import { db } from "@/lib/db";
import { sheetItemKind } from "@/lib/sheet";
import {
  ALLOWED_VIDEO_TYPES,
  MAX_VIDEO_BYTES,
  newSheetVideoKey,
  presignUpload,
  storageConfigured,
} from "@/lib/storage";

export const dynamic = "force-dynamic";

/**
 * Step 1 of a sheet video upload (topic or problem): returns a signed URL the
 * admin's browser PUTs the file to. Step 2 is ./complete.
 *
 * Body: { contentType: string, sizeBytes: number }
 */
export async function POST(
  request: Request,
  ctx: RouteContext<"/api/admin/sheet/[itemId]/video">,
) {
  const { itemId } = await ctx.params;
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
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) return jsonError(400, "Empty file");
  if (sizeBytes > MAX_VIDEO_BYTES) return jsonError(413, "File is larger than the upload limit");

  const kind = sheetItemKind(itemId);
  const exists =
    kind === "topic"
      ? await db()`select 1 from sheet_topics where id = ${itemId}`
      : kind === "problem"
        ? await db()`select 1 from sheet_problems where id = ${itemId}`
        : [];
  if (exists.length === 0) return jsonError(404, "Not found");

  const key = newSheetVideoKey(itemId, contentType);
  return Response.json({ key, uploadUrl: await presignUpload(key, contentType) });
}
