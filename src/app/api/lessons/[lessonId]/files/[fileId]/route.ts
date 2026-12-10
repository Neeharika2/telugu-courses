import { db } from "@/lib/db";
import { lessonAccess } from "@/lib/lesson-access";
import { presignDownload, storageConfigured } from "@/lib/storage";

export const dynamic = "force-dynamic";

/** Downloads a lesson file for someone allowed to open the lesson. */
export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/lessons/[lessonId]/files/[fileId]">,
) {
  const { lessonId, fileId } = await ctx.params;
  const access = await lessonAccess(lessonId);
  const [file] = access
    ? await db()<{ key: string; name: string; contentType: string }[]>`
        select key, name, content_type from lesson_attachments
        where id = ${fileId} and lesson_id = ${lessonId}`
    : [];
  if (!file) return new Response("Not found", { status: 404 });

  if (!storageConfigured()) {
    return new Response("File storage is not configured yet", { status: 503 });
  }

  return new Response(null, {
    status: 302,
    headers: {
      Location: await presignDownload(file.key, file.name, file.contentType),
      "Cache-Control": "private, no-store",
    },
  });
}
