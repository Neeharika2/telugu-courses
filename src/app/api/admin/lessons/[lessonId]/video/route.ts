import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { db, transaction } from "@/lib/db";
import {
  ALLOWED_VIDEO_TYPES,
  MAX_VIDEO_BYTES,
  VideoTooLargeError,
  deleteVideo,
  newVideoKey,
  saveVideo,
} from "@/lib/storage";

export const dynamic = "force-dynamic";

function error(status: number, message: string) {
  return Response.json({ error: message }, { status });
}

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true; // Same-origin fetches from some browsers omit it.
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/**
 * Upload (or replace) the video for a lesson.
 * The browser sends the raw File as the request body, so large videos are
 * streamed to disk instead of being held in memory.
 *
 * Headers:
 *   Content-Type       video/mp4 | video/webm | video/ogg
 *   X-File-Name        original file name, URI-encoded (display only)
 *   X-Video-Duration   duration in seconds, measured by the browser
 */
export async function PUT(
  request: Request,
  ctx: RouteContext<"/api/admin/lessons/[lessonId]/video">,
) {
  const { lessonId } = await ctx.params;

  if (!sameOrigin(request)) return error(403, "Cross-site upload refused");

  const user = await getCurrentUser();
  if (!user) return error(401, "Sign in again to upload");
  if (user.role !== "admin") return error(403, "Only admins can upload videos");

  const exists = await db()`select 1 from lessons where id = ${lessonId}`;
  if (exists.length === 0) return error(404, "Lesson not found");

  const contentType = (request.headers.get("content-type") ?? "")
    .split(";")[0]
    .trim()
    .toLowerCase();
  if (!ALLOWED_VIDEO_TYPES[contentType]) {
    return error(
      415,
      "Unsupported format. Upload an MP4 (H.264/AAC) or WebM video.",
    );
  }

  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > MAX_VIDEO_BYTES) {
    return error(413, "File is larger than the upload limit");
  }
  if (!request.body) return error(400, "Empty upload");

  let originalName = "video";
  try {
    originalName =
      decodeURIComponent(request.headers.get("x-file-name") ?? "video").slice(0, 200) ||
      "video";
  } catch {
    // keep default
  }
  const duration = Number(request.headers.get("x-video-duration"));
  const durationSec =
    Number.isFinite(duration) && duration > 0 ? Math.round(duration) : 0;

  const key = newVideoKey(contentType);
  let sizeBytes: number;
  try {
    sizeBytes = await saveVideo(key, request.body);
  } catch (cause) {
    if (cause instanceof VideoTooLargeError) {
      return error(413, "File is larger than the upload limit");
    }
    console.error("[upload] failed", cause);
    return error(500, "Upload failed. Please try again.");
  }
  if (sizeBytes === 0) {
    await deleteVideo(key);
    return error(400, "Empty upload");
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
        video_size = ${sizeBytes},
        video_uploaded_at = now(),
        duration_sec = ${durationSec}
      where id = ${lessonId}`;
    return current;
  });

  if (!result) {
    // Lesson was deleted while the upload was running.
    await deleteVideo(key);
    return error(404, "Lesson not found");
  }
  await deleteVideo(result.previousKey);

  revalidatePath(`/admin/courses/${result.courseId}`);
  if (result.slug) {
    revalidatePath(`/courses/${result.slug}`);
    revalidatePath(`/learn/${result.slug}`, "layout");
  }

  return Response.json({ ok: true, sizeBytes, durationSec });
}
