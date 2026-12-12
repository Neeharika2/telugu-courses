import { revalidatePath } from "next/cache";
import { adminApiGuard, jsonError, readJson } from "@/lib/admin-api";
import { transaction } from "@/lib/db";
import { sheetItemKind } from "@/lib/sheet";
import { SHEET_HOME } from "@/lib/sheet-paths";
import {
  ALLOWED_VIDEO_TYPES,
  MAX_VIDEO_BYTES,
  deleteObject,
  headObject,
  keyBelongsToSheetItem,
} from "@/lib/storage";

export const dynamic = "force-dynamic";

/**
 * Step 2 of a sheet video upload: check the file reached R2 and attach it to
 * the topic or problem (replacing any previous video).
 *
 * Body: { key: string, fileName: string, durationSec: number }
 */
export async function POST(
  request: Request,
  ctx: RouteContext<"/api/admin/sheet/[itemId]/video/complete">,
) {
  const { itemId } = await ctx.params;
  const guard = await adminApiGuard(request);
  if (guard.error) return guard.error;

  const kind = sheetItemKind(itemId);
  const body = await readJson(request);
  const key = String(body.key ?? "");
  if (!kind || !keyBelongsToSheetItem(key, itemId)) {
    return jsonError(400, "Upload key does not belong to this item");
  }
  const originalName = String(body.fileName ?? "video").slice(0, 200) || "video";
  const duration = Number(body.durationSec);
  const durationSec = Number.isFinite(duration) && duration > 0 ? Math.round(duration) : 0;

  const stored = await headObject(key);
  if (!stored) return jsonError(400, "The upload did not reach storage. Please try again.");
  const contentType = stored.contentType.split(";")[0].trim().toLowerCase();
  if (
    stored.sizeBytes === 0 ||
    stored.sizeBytes > MAX_VIDEO_BYTES ||
    !ALLOWED_VIDEO_TYPES[contentType]
  ) {
    await deleteObject(key);
    return jsonError(400, "The uploaded file was rejected (empty, too large or not a video).");
  }

  const previous = await transaction(async (tx) => {
    const rows =
      kind === "topic"
        ? await tx<{ videoKey: string | null }[]>`
            select video_key from sheet_topics where id = ${itemId} for update`
        : await tx<{ videoKey: string | null }[]>`
            select video_key from sheet_problems where id = ${itemId} for update`;
    if (rows.length === 0) return undefined;
    const values = {
      videoKey: key,
      videoName: originalName,
      videoType: contentType,
      videoSize: stored.sizeBytes,
      videoDurationSec: durationSec,
    };
    if (kind === "topic") {
      await tx`update sheet_topics set ${tx(values)}, video_uploaded_at = now() where id = ${itemId}`;
    } else {
      await tx`update sheet_problems set ${tx(values)}, video_uploaded_at = now() where id = ${itemId}`;
    }
    return rows[0].videoKey;
  });

  if (previous === undefined) {
    await deleteObject(key);
    return jsonError(404, "Not found");
  }
  if (previous && previous !== key) await deleteObject(previous);

  revalidatePath(SHEET_HOME, "layout");
  revalidatePath("/admin/sheet", "layout");
  return Response.json({ ok: true, sizeBytes: stored.sizeBytes, durationSec });
}
