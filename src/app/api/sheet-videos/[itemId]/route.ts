import { getCurrentUser } from "@/lib/auth";
import { getSheetCourse, SHEET_COURSE_SLUG, sheetVideoKey } from "@/lib/sheet";
import { presignPlayback, storageConfigured } from "@/lib/storage";

export const dynamic = "force-dynamic";

/**
 * Plays a DSA sheet video (topic or problem) for an authorized learner, by
 * redirecting to a short-lived signed R2 URL.
 */
export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/sheet-videos/[itemId]">,
) {
  const { itemId } = await ctx.params;
  const user = await getCurrentUser();
  if (!user) return new Response("Sign in to watch", { status: 401 });

  if (!(await getSheetCourse(SHEET_COURSE_SLUG, user))) return new Response("Not found", { status: 404 });
  const key = await sheetVideoKey(itemId);
  if (!key) return new Response("Not found", { status: 404 });
  if (!storageConfigured()) {
    return new Response("Video storage is not configured yet", { status: 503 });
  }
  return new Response(null, {
    status: 302,
    headers: {
      Location: await presignPlayback(key),
      "Cache-Control": "private, no-store",
    },
  });
}
