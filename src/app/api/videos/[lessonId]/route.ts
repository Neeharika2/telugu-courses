import { lessonAccess } from "@/lib/lesson-access";
import { presignPlayback, storageConfigured } from "@/lib/storage";

export const dynamic = "force-dynamic";

/**
 * Plays a lesson video for someone allowed to watch it (see lessonAccess),
 * by redirecting to a short-lived signed R2 URL; R2 serves the bytes (with
 * Range support for seeking).
 */
export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/videos/[lessonId]">,
) {
  const { lessonId } = await ctx.params;
  const access = await lessonAccess(lessonId);

  // 404 for "no access" too, so the response doesn't reveal what exists.
  if (!access?.videoKey) return new Response("Not found", { status: 404 });

  if (!storageConfigured()) {
    return new Response("Video storage is not configured yet", { status: 503 });
  }

  return new Response(null, {
    status: 302,
    headers: {
      Location: await presignPlayback(access.videoKey),
      "Cache-Control": "private, no-store",
    },
  });
}
