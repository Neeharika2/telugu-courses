import { revalidatePath } from "next/cache";
import { adminApiGuard, jsonError, readJson } from "@/lib/admin-api";
import { newId, transaction } from "@/lib/db";
import {
  MAX_ATTACHMENTS_PER_LESSON,
  MAX_ATTACHMENT_BYTES,
  attachmentType,
  deleteObject,
  headObject,
  keyBelongsToLesson,
} from "@/lib/storage";

export const dynamic = "force-dynamic";

/** Keeps a readable file name: no folders, control characters or huge names. */
function cleanName(value: unknown) {
  const base = String(value ?? "").split(/[\\/]/).pop() ?? "";
  return base.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 200);
}

/**
 * Step 2 of adding a file to a lesson: after the browser has PUT the file to
 * R2, check it is there and list it on the lesson.
 *
 * Body: { key: string, fileName: string }
 */
export async function POST(
  request: Request,
  ctx: RouteContext<"/api/admin/lessons/[lessonId]/files/complete">,
) {
  const { lessonId } = await ctx.params;
  const guard = await adminApiGuard(request);
  if (guard.error) return guard.error;

  const body = await readJson(request);
  const key = String(body.key ?? "");
  const name = cleanName(body.fileName);
  const type = attachmentType(name);
  if (!keyBelongsToLesson(key, lessonId) || !type || !key.endsWith(`.${type.ext}`)) {
    return jsonError(400, "Upload key does not match this lesson and file");
  }

  const stored = await headObject(key);
  if (!stored) return jsonError(400, "The upload did not reach storage. Please try again.");
  if (stored.sizeBytes === 0 || stored.sizeBytes > MAX_ATTACHMENT_BYTES) {
    await deleteObject(key);
    return jsonError(400, "The uploaded file was rejected (empty or too large).");
  }

  const result = await transaction(async (tx) => {
    const [lesson] = await tx<{ courseId: string; slug: string; files: number }[]>`
      select l.course_id, c.slug,
        (select count(*)::int from lesson_attachments a where a.lesson_id = l.id) as files
      from lessons l join courses c on c.id = l.course_id
      where l.id = ${lessonId}
      for update of l`;
    if (!lesson) return null;
    // Sent twice (e.g. a retried request): the file is already listed.
    const [existing] = await tx<{ id: string }[]>`
      select id from lesson_attachments where key = ${key} and lesson_id = ${lessonId}`;
    if (existing) return { ...lesson, fileId: existing.id };
    if (lesson.files >= MAX_ATTACHMENTS_PER_LESSON) return null;
    const [file] = await tx<{ id: string }[]>`
      insert into lesson_attachments (id, lesson_id, key, name, content_type, size_bytes, position)
      select ${newId("file")}, ${lessonId}, ${key}, ${name}, ${type.contentType},
             ${stored.sizeBytes},
             coalesce(max(position) + 1, 0)
      from lesson_attachments where lesson_id = ${lessonId}
      returning id`;
    return file ? { ...lesson, fileId: file.id } : null;
  });

  if (!result) {
    await deleteObject(key);
    return jsonError(409, "Couldn't add the file (lesson deleted or file limit reached).");
  }

  revalidatePath(`/admin/courses/${result.courseId}`);
  revalidatePath(`/learn/${result.slug}`, "layout");
  return Response.json({ ok: true, id: result.fileId, sizeBytes: stored.sizeBytes });
}
