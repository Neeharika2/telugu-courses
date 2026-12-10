// One-time copy of videos stored on disk (.data/videos, the old storage) to
// Cloudflare R2, keeping the same keys so the database needs no change.
// Usage: npm run videos:upload-local
import fs from "node:fs";
import path from "node:path";
import { AwsClient } from "aws4fetch";
import { connect } from "./db-client.mjs";

const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME } = process.env;
if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET_NAME) {
  console.error("Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY and R2_BUCKET_NAME in .env.local.");
  process.exit(1);
}
const dir = process.env.VIDEO_DIR || path.join(process.cwd(), ".data", "videos");
const r2 = new AwsClient({
  accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY, service: "s3", region: "auto",
});
const base = `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${R2_BUCKET_NAME}`;

const sql = connect();
try {
  const lessons = await sql`
    select id, title, video_key, video_type from lessons where video_key is not null`;
  let copied = 0;
  for (const lesson of lessons) {
    const key = lesson.videoKey;
    const head = await r2.fetch(`${base}/${key}`, { method: "HEAD" });
    if (head.ok) {
      console.log(`already in R2: ${lesson.title}`);
      continue;
    }
    const file = path.join(dir, key);
    if (!fs.existsSync(file)) {
      console.warn(`missing on disk, skipped: ${lesson.title} (${key})`);
      continue;
    }
    const res = await r2.fetch(`${base}/${key}`, {
      method: "PUT",
      headers: { "Content-Type": lesson.videoType || "video/mp4" },
      body: fs.readFileSync(file),
    });
    if (!res.ok) throw new Error(`upload of ${key} failed: ${res.status} ${await res.text()}`);
    console.log(`uploaded: ${lesson.title}`);
    copied++;
  }
  console.log(`Done: ${copied} video(s) copied to R2.`);
} catch (error) {
  console.error("Failed:", error.message, error.cause ?? "");
  process.exitCode = 1;
} finally {
  await sql.end();
}
