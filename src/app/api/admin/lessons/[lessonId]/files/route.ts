import { adminApiGuard, jsonError, readJson } from "@/lib/admin-api";
import { db } from "@/lib/db";
import {
  ATTACHMENT_EXTENSIONS,
  MAX_ATTACHMENTS_PER_LESSON,
  MAX_ATTACHMENT_BYTES,
  attachmentType,
  newLessonKey,
  presignUpload,
  storageConfigured,
} from "@/lib/storage";

export const dynamic = "force-dynamic";

/**
 * Step 1 of adding a file to a lesson: returns a signed URL the admin's
 * browser PUTs the file to (straight to R2), with the Content-Type to send.
 * Step 2 is ./complete, which records it.
 *
 * Body: { fileName: string, sizeBytes: number }
 */
export async function POST(
  request: Request,
  ctx: RouteContext<"/api/admin/lessons/[lessonId]/files">,
) {
  const { lessonId } = await ctx.params;
  const guard = await adminApiGuard(request);
  if (guard.error) return guard.error;

  if (!storageConfigured()) {
    return jsonError(503, "File storage (Cloudflare R2) is not configured yet.");
  }

  const body = await readJson(request);
  const type = attachmentType(String(body.fileName ?? ""));
  const sizeBytes = Number(body.sizeBytes);
  if (!type) {
    return jsonError(
      415,
      `This file type isn't supported. Use one of: ${ATTACHMENT_EXTENSIONS.join(", ")}.`,
    );
  }
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) {
    return jsonError(400, "Empty file");
  }
  if (sizeBytes > MAX_ATTACHMENT_BYTES) {
    return jsonError(413, "File is larger than the 100 MB limit");
  }

  const [lesson] = await db()<{ files: number }[]>`
    select (select count(*)::int from lesson_attachments a where a.lesson_id = l.id) as files
    from lessons l where l.id = ${lessonId}`;
  if (!lesson) return jsonError(404, "Lesson not found");
  if (lesson.files >= MAX_ATTACHMENTS_PER_LESSON) {
    return jsonError(409, `A lesson can have up to ${MAX_ATTACHMENTS_PER_LESSON} files.`);
  }

  const key = newLessonKey(lessonId, type.ext);
  return Response.json({
    key,
    contentType: type.contentType,
    uploadUrl: await presignUpload(key, type.contentType),
  });
}
