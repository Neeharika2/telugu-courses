import { revalidatePath } from "next/cache";
import { adminApiGuard, jsonError, readJson } from "@/lib/admin-api";
import { transaction } from "@/lib/db";
import {
  ALLOWED_VIDEO_TYPES,
  MAX_VIDEO_BYTES,
  deleteObject,
  headObject,
  keyBelongsToLesson,
} from "@/lib/storage";

export const dynamic = "force-dynamic";

/**
 * Step 2 of a video upload: after the browser has PUT the file to R2, check
 * it is there and attach it to the lesson (replacing any previous video).
 *
 * Body: { key: string, fileName: string, durationSec: number }
 */
export async function POST(
  request: Request,
  ctx: RouteContext<"/api/admin/lessons/[lessonId]/video/complete">,
) {
  const { lessonId } = await ctx.params;
  const guard = await adminApiGuard(request);
  if (guard.error) return guard.error;

  const body = await readJson(request);
  const key = String(body.key ?? "");
  if (!keyBelongsToLesson(key, lessonId)) {
    return jsonError(400, "Upload key does not belong to this lesson");
  }
  const originalName = String(body.fileName ?? "video").slice(0, 200) || "video";
  const duration = Number(body.durationSec);
  const durationSec =
    Number.isFinite(duration) && duration > 0 ? Math.round(duration) : 0;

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

  const result = await transaction(async (tx) => {
    const [current] = await tx<
      { previousKey: string | null; courseId: string; slug: string }[]
    >`
      select l.video_key as previous_key, l.course_id, c.slug
      from lessons l join courses c on c.id = l.course_id
      where l.id = ${lessonId}
      for update of l`;
    if (!current) return null;
    await tx`
      update lessons set
        video_key = ${key},
        video_name = ${originalName},
        video_type = ${contentType},
        video_size = ${stored.sizeBytes},
        video_uploaded_at = now(),
        duration_sec = ${durationSec}
      where id = ${lessonId}`;
    return current;
  });

  if (!result) {
    // Lesson was deleted while the upload was running.
    await deleteObject(key);
    return jsonError(404, "Lesson not found");
  }
  if (result.previousKey && result.previousKey !== key) {
    await deleteObject(result.previousKey);
  }

  revalidatePath(`/admin/courses/${result.courseId}`);
  revalidatePath(`/courses/${result.slug}`);
  revalidatePath(`/learn/${result.slug}`, "layout");

  return Response.json({ ok: true, sizeBytes: stored.sizeBytes, durationSec });
}
