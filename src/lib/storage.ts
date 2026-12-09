import "server-only";
import { randomBytes } from "node:crypto";
import { AwsClient } from "aws4fetch";

/**
 * Private video storage in Cloudflare R2 (S3-compatible).
 *
 * The bucket is private. Admin uploads go straight from the browser to R2
 * with a short-lived signed PUT URL, so large files never pass through the
 * app (Vercel caps request bodies at 4.5 MB). Playback goes through
 * /api/videos/[lessonId], which checks access and then redirects to a
 * short-lived signed GET URL.
 *
 * Env: R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME.
 */

export const MAX_VIDEO_BYTES =
  // A single R2 PUT is limited to about 5 GB.
  Math.min(4900, Math.max(1, Number(process.env.MAX_VIDEO_MB) || 4096)) *
  1024 *
  1024;

/** Formats every modern browser can play in a <video> element. */
export const ALLOWED_VIDEO_TYPES: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/ogg": "ogv",
};

/** How long a signed upload link stays valid. */
const UPLOAD_URL_SECONDS = 60 * 60 * 6;
/** How long a playback link stays valid (covers a long viewing session). */
const PLAYBACK_URL_SECONDS = 60 * 60 * 4;

type R2 = { client: AwsClient; base: string };
const globalR2 = globalThis as typeof globalThis & { __courseflowR2?: R2 };

export function storageConfigured() {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      process.env.R2_BUCKET_NAME,
  );
}

export function bucketName() {
  return process.env.R2_BUCKET_NAME ?? "";
}

function r2(): R2 {
  if (!storageConfigured()) {
    throw new Error(
      "Video storage is not configured. Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY and R2_BUCKET_NAME.",
    );
  }
  globalR2.__courseflowR2 ??= {
    client: new AwsClient({
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
      service: "s3",
      region: "auto",
    }),
    base: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${process.env.R2_BUCKET_NAME}`,
  };
  return globalR2.__courseflowR2;
}

/**
 * Keys look like `lessons/<lessonId>/<random>.mp4`. Older uploads used a bare
 * `<random>.mp4`. Only these characters are allowed, so keys never need
 * escaping in URLs.
 */
const KEY_RE = /^(lessons\/[A-Za-z0-9_-]+\/)?[A-Za-z0-9_-]+\.[a-z0-9]+$/;

function objectUrl(key: string) {
  if (!KEY_RE.test(key)) throw new Error("Invalid storage key");
  return new URL(`${r2().base}/${key}`);
}

export function newVideoKey(lessonId: string, contentType: string) {
  const ext = ALLOWED_VIDEO_TYPES[contentType] ?? "bin";
  return `lessons/${lessonId}/${randomBytes(16).toString("hex")}.${ext}`;
}

/** True if `key` was issued for this lesson by newVideoKey. */
export function keyBelongsToLesson(key: string, lessonId: string) {
  return KEY_RE.test(key) && key.startsWith(`lessons/${lessonId}/`);
}

async function presign(
  key: string,
  method: "GET" | "PUT",
  seconds: number,
  headers?: Record<string, string>,
) {
  const url = objectUrl(key);
  url.searchParams.set("X-Amz-Expires", String(seconds));
  const signed = await r2().client.sign(
    new Request(url, { method, headers }),
    { aws: { signQuery: true } },
  );
  return signed.url;
}

/** Signed URL the browser PUTs the file to. The Content-Type must match. */
export function presignUpload(key: string, contentType: string) {
  return presign(key, "PUT", UPLOAD_URL_SECONDS, {
    "Content-Type": contentType,
  });
}

/** Signed, short-lived URL for playback. */
export function presignPlayback(key: string) {
  return presign(key, "GET", PLAYBACK_URL_SECONDS);
}

/** Size and type of a stored video, or null if it isn't there. */
export async function headVideo(
  key: string,
): Promise<{ sizeBytes: number; contentType: string } | null> {
  const res = await r2().client.fetch(objectUrl(key), { method: "HEAD" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`R2 HEAD ${key} failed: ${res.status}`);
  return {
    sizeBytes: Number(res.headers.get("content-length") ?? 0),
    contentType: res.headers.get("content-type") ?? "",
  };
}

export async function deleteVideo(key: string | null | undefined) {
  if (!key) return;
  try {
    const res = await r2().client.fetch(objectUrl(key), { method: "DELETE" });
    if (!res.ok && res.status !== 404) {
      console.error("[storage] could not delete video", key, res.status);
    }
  } catch (error) {
    console.error("[storage] could not delete video", key, error);
  }
}
