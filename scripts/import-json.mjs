// One-time copy of the old local JSON store (.data/db.json) into Postgres.
// Usage: npm run db:import [-- path/to/db.json]
// Refuses to run if the database already has users. Video files are not
// moved: they stay in .data/videos, where the app keeps reading them.
import fs from "node:fs";
import { connect } from "./db-client.mjs";

const file = process.argv[2] || ".data/db.json";
const data = JSON.parse(fs.readFileSync(file, "utf8"));
if (data.schemaVersion !== 2) {
  console.error(`${file} is not a TeluguCourses data file (schemaVersion 2). Nothing imported.`);
  process.exit(1);
}

const sql = connect();
try {
  const [{ count }] = await sql`select count(*)::int as count from users`;
  if (count > 0) {
    console.error("The database already has users. Import only into an empty database.");
    process.exitCode = 1;
  } else {
    await sql.begin(async (tx) => {
      const insert = (table, rows) =>
        rows.length ? tx`insert into ${tx(table)} ${tx(rows)}` : null;
      const now = Date.now();

      await insert("users", data.users.map((u) => ({
        id: u.id, name: u.name, email: u.email, passwordHash: u.passwordHash,
        role: u.role, createdAt: u.createdAt,
      })));
      await insert("sessions", data.sessions
        .filter((s) => new Date(s.expiresAt).getTime() > now)
        .map((s) => ({ id: s.id, userId: s.userId, expiresAt: s.expiresAt })));
      const userIds = new Set(data.users.map((u) => u.id));
      await insert("courses", data.courses.map((c) => ({
        id: c.id, slug: c.slug, title: c.title, subtitle: c.subtitle ?? "",
        description: c.description ?? "", category: c.category || "General",
        level: c.level, language: c.language || "Telugu", priceInr: c.priceInr ?? 0,
        status: c.status, instructorName: c.instructorName ?? "",
        instructorBio: c.instructorBio ?? "", outcomes: c.outcomes ?? [],
        requirements: c.requirements ?? [], accent: c.accent || "teal",
        createdBy: userIds.has(c.createdBy) ? c.createdBy : null,
        createdAt: c.createdAt, publishedAt: c.publishedAt ?? null,
      })));
      await insert("sections", data.sections.map((s) => ({
        id: s.id, courseId: s.courseId, title: s.title, position: s.position,
      })));
      await insert("lessons", data.lessons.map((l) => ({
        id: l.id, courseId: l.courseId, sectionId: l.sectionId, title: l.title,
        description: l.description ?? "", durationSec: l.durationSec ?? 0,
        position: l.position, isPreview: Boolean(l.isPreview),
        videoKey: l.video?.key ?? null, videoName: l.video?.originalName ?? null,
        videoType: l.video?.contentType ?? null, videoSize: l.video?.sizeBytes ?? null,
        videoUploadedAt: l.video?.uploadedAt ?? null,
      })));
      await insert("enrollments", data.enrollments.map((e) => ({
        id: e.id, userId: e.userId, courseId: e.courseId, source: e.source || "free",
        createdAt: e.createdAt,
      })));
      await insert("progress", data.progress.map((p) => ({
        id: p.id, userId: p.userId, courseId: p.courseId, lessonId: p.lessonId,
        positionSec: p.positionSec ?? 0, completed: Boolean(p.completed),
        updatedAt: p.updatedAt,
      })));
      await insert("leads", data.leads.map((l) => ({
        id: l.id, name: l.name, email: l.email ?? "", phone: l.phone ?? "",
        source: l.source || "Website", stage: l.stage, courseInterest: l.courseInterest ?? "",
        note: l.note ?? "", nextFollowUp: l.nextFollowUp ?? null, createdAt: l.createdAt,
      })));
    });
    console.log(
      `Imported ${data.users.length} users, ${data.courses.length} courses, ` +
        `${data.lessons.length} lessons, ${data.enrollments.length} enrollments, ` +
        `${data.leads.length} leads from ${file}.`,
    );
  }
} catch (error) {
  console.error("Import failed, nothing was changed:", error.message);
  process.exitCode = 1;
} finally {
  await sql.end();
}
