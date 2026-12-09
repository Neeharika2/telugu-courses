import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { openVideoRange, videoSize } from "@/lib/storage";

export const dynamic = "force-dynamic";

/**
 * Streams a lesson video to someone allowed to watch it:
 *   - admins: any lesson, including drafts
 *   - anyone: free-preview lessons of published courses
 *   - students: every lesson of a published course they are enrolled in
 * Supports HTTP Range requests so the player can seek.
 */
export async function GET(
  request: Request,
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
  const access = allowed
    ? { key: lesson.videoKey, contentType: lesson.videoType || "video/mp4" }
    : null;

  // 404 for "no access" too, so the response doesn't reveal what exists.
  if (!access) return new Response("Not found", { status: 404 });

  const size = await videoSize(access.key);
  if (size === null) return new Response("Not found", { status: 404 });

  const headers = new Headers({
    "Content-Type": access.contentType,
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, no-store",
    "Content-Disposition": "inline",
    "X-Content-Type-Options": "nosniff",
  });

  const range = request.headers.get("range");
  if (!range) {
    headers.set("Content-Length", String(size));
    return new Response(openVideoRange(access.key, 0, size - 1), {
      status: 200,
      headers,
    });
  }

  const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  let start: number;
  let end: number;
  if (!match || (match[1] === "" && match[2] === "")) {
    return unsatisfiable(size);
  }
  if (match[1] === "") {
    // Suffix range: last N bytes.
    const suffix = Number(match[2]);
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(match[1]);
    end = match[2] === "" ? size - 1 : Math.min(Number(match[2]), size - 1);
  }
  if (start >= size || start > end) return unsatisfiable(size);

  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(openVideoRange(access.key, start, end), {
    status: 206,
    headers,
  });
}

function unsatisfiable(size: number) {
  return new Response(null, {
    status: 416,
    headers: { "Content-Range": `bytes */${size}` },
  });
}
