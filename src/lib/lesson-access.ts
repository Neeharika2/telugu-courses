import "server-only";
import { getCurrentUser } from "./auth";
import { db } from "./db";

/**
 * Who may open a lesson's video and files:
 *   - admins: any lesson, including drafts
 *   - anyone: free-preview lessons of published courses
 *   - students: every lesson of a published course they are enrolled in
 * Returns the lesson's video key (if any) when allowed, otherwise null.
 */
export async function lessonAccess(lessonId: string) {
  const user = await getCurrentUser();
  const [lesson] = await db()<
    {
      videoKey: string | null;
      isPreview: boolean;
      courseStatus: string;
      enrolled: boolean;
    }[]
  >`
    select l.video_key, l.is_preview, c.status as course_status,
      exists (
        select 1 from enrollments e
        where e.course_id = c.id and e.user_id = ${user?.id ?? ""}
      ) as enrolled
    from lessons l
    join courses c on c.id = l.course_id
    where l.id = ${lessonId}`;

  const allowed =
    lesson &&
    (user?.role === "admin" ||
      (lesson.courseStatus === "published" &&
        (lesson.isPreview || (user !== null && lesson.enrolled))));
  return allowed ? { videoKey: lesson.videoKey } : null;
}
