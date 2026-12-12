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

/** Lesson files (PDF notes, slides, code...) students can download. */
export const MAX_ATTACHMENT_BYTES = 100 * 1024 * 1024;
export const MAX_ATTACHMENTS_PER_LESSON = 20;

/** Allowed attachment extensions and the type they are stored with. */
const ATTACHMENT_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  csv: "text/csv",
  zip: "application/zip",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  // Text and source code download as plain text.
  txt: "text/plain",
  md: "text/plain",
  py: "text/plain",
  java: "text/plain",
  c: "text/plain",
  cpp: "text/plain",
  js: "text/plain",
  ts: "text/plain",
  sql: "text/plain",
  json: "text/plain",
  ipynb: "text/plain",
};

export const ATTACHMENT_EXTENSIONS = Object.keys(ATTACHMENT_TYPES);

/** Extension and stored type for an attachment file name, or null if not allowed. */
export function attachmentType(fileName: string) {
  const ext = fileName.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] ?? "";
  const contentType = ATTACHMENT_TYPES[ext];
  return contentType ? { ext, contentType } : null;
}

/** How long a signed upload link stays valid. */
const UPLOAD_URL_SECONDS = 60 * 60 * 6;
/** How long a playback link stays valid (covers a long viewing session). */
const PLAYBACK_URL_SECONDS = 60 * 60 * 4;
/** How long a file download link stays valid. */
const DOWNLOAD_URL_SECONDS = 60 * 10;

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
 * Keys look like `lessons/<lessonId>/<random>.mp4` or, for the DSA sheet,
 * `sheet/<itemId>/<random>.mp4`. Older uploads used a bare `<random>.mp4`.
 * Only these characters are allowed, so keys never need escaping in URLs.
 */
const KEY_RE = /^((lessons|sheet)\/[A-Za-z0-9_-]+\/)?[A-Za-z0-9_-]+\.[a-z0-9]+$/;

function objectUrl(key: string) {
  if (!KEY_RE.test(key)) throw new Error("Invalid storage key");
  return new URL(`${r2().base}/${key}`);
}

export function newVideoKey(lessonId: string, contentType: string) {
  return newLessonKey(lessonId, ALLOWED_VIDEO_TYPES[contentType] ?? "bin");
}

/** A new storage key for a file of this lesson. */
export function newLessonKey(lessonId: string, ext: string) {
  return `lessons/${lessonId}/${randomBytes(16).toString("hex")}.${ext}`;
}

/** True if `key` was issued for this lesson by newVideoKey. */
export function keyBelongsToLesson(key: string, lessonId: string) {
  return KEY_RE.test(key) && key.startsWith(`lessons/${lessonId}/`);
}

/** A new storage key for a video of a sheet topic or problem. */
export function newSheetVideoKey(itemId: string, contentType: string) {
  return `sheet/${itemId}/${randomBytes(16).toString("hex")}.${ALLOWED_VIDEO_TYPES[contentType] ?? "bin"}`;
}

/** True if `key` was issued for this sheet item by newSheetVideoKey. */
export function keyBelongsToSheetItem(key: string, itemId: string) {
  return KEY_RE.test(key) && key.startsWith(`sheet/${itemId}/`);
}

async function presign(
  key: string,
  method: "GET" | "PUT",
  seconds: number,
  headers?: Record<string, string>,
  query?: Record<string, string>,
) {
  const url = objectUrl(key);
  for (const [name, value] of Object.entries(query ?? {})) {
    url.searchParams.set(name, value);
  }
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

/**
 * Signed, short-lived URL for downloading a lesson file under its original
 * name. PDFs and images open in the browser; other files download.
 */
export function presignDownload(key: string, fileName: string, contentType: string) {
  const inline = contentType === "application/pdf" || contentType.startsWith("image/");
  const ascii = fileName.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_");
  const disposition = `${inline ? "inline" : "attachment"}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(fileName).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)}`;
  return presign(key, "GET", DOWNLOAD_URL_SECONDS, undefined, {
    "response-content-disposition": disposition,
    "response-content-type": contentType,
  });
}

/** Size and type of a stored object, or null if it isn't there. */
export async function headObject(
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

export async function deleteObject(key: string | null | undefined) {
  if (!key) return;
  try {
    const res = await r2().client.fetch(objectUrl(key), { method: "DELETE" });
    if (!res.ok && res.status !== 404) {
      console.error("[storage] could not delete", key, res.status);
    }
  } catch (error) {
    console.error("[storage] could not delete", key, error);
  }
}
