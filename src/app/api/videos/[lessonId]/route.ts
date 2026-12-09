import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { presignPlayback, storageConfigured } from "@/lib/storage";

export const dynamic = "force-dynamic";

/**
 * Plays a lesson video for someone allowed to watch it:
 *   - admins: any lesson, including drafts
 *   - anyone: free-preview lessons of published courses
 *   - students: every lesson of a published course they are enrolled in
 * Then redirects to a short-lived signed R2 URL; R2 serves the bytes
 * (with Range support for seeking).
 */
export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/videos/[lessonId]">,
) {
  const { lessonId } = await ctx.params;
  const user = await getCurrentUser();

  const [lesson] = await db()<
    {
      videoKey: string;
      videoType: string;
      isPreview: boolean;
      courseStatus: string;
      enrolled: boolean;
    }[]
  >`
    select l.video_key, l.video_type, l.is_preview, c.status as course_status,
      exists (
        select 1 from enrollments e
        where e.course_id = c.id and e.user_id = ${user?.id ?? ""}
      ) as enrolled
    from lessons l
    join courses c on c.id = l.course_id
    where l.id = ${lessonId} and l.video_key is not null`;

  const allowed =
    lesson &&
    (user?.role === "admin" ||
      (lesson.courseStatus === "published" &&
        (lesson.isPreview || (user !== null && lesson.enrolled))));
  const access = allowed ? { key: lesson.videoKey } : null;

  // 404 for "no access" too, so the response doesn't reveal what exists.
  if (!access) return new Response("Not found", { status: 404 });

  if (!storageConfigured()) {
    return new Response("Video storage is not configured yet", { status: 503 });
  }

  return new Response(null, {
    status: 302,
    headers: {
      Location: await presignPlayback(access.key),
      "Cache-Control": "private, no-store",
    },
  });
}
