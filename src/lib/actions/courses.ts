"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db, isUniqueViolation, newId, transaction, type Tx } from "@/lib/db";
import type { CourseLevel, CourseStatus } from "@/lib/db/types";
import { deleteObject } from "@/lib/storage";
import { slugify } from "@/lib/utils";

const LEVELS: CourseLevel[] = ["Beginner", "Intermediate", "Advanced"];
const ACCENTS = ["teal", "indigo", "rose", "amber", "sky", "emerald"];

function text(formData: FormData, key: string, max = 5000) {
  return String(formData.get(key) ?? "").trim().slice(0, max);
}

function lines(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 30);
}

function level(value: FormDataEntryValue | null): CourseLevel {
  const raw = String(value ?? "Beginner");
  return LEVELS.includes(raw as CourseLevel) ? (raw as CourseLevel) : "Beginner";
}

function status(value: FormDataEntryValue | null): CourseStatus {
  const raw = String(value ?? "draft");
  return raw === "published" || raw === "archived" ? raw : "draft";
}

function accent(value: FormDataEntryValue | null) {
  const raw = String(value ?? "teal");
  return ACCENTS.includes(raw) ? raw : "teal";
}

async function uniqueSlug(base: string, ignoreId?: string) {
  const root = base || "course";
  const rows = await db()<{ slug: string }[]>`
    select slug from courses
    where (slug = ${root} or slug like ${root.replace(/[\\%_]/g, "\\$&") + "-%"})
      and id <> ${ignoreId ?? ""}`;
  const taken = new Set(rows.map((r) => r.slug));
  let candidate = root;
  let counter = 2;
  while (taken.has(candidate)) candidate = `${root}-${counter++}`;
  return candidate;
}

async function courseSlug(courseId: string) {
  const [row] = await db()<{ slug: string }[]>`
    select slug from courses where id = ${courseId}`;
  return row?.slug;
}

async function revalidateCourse(courseId: string) {
  const slug = await courseSlug(courseId);
  revalidatePath(`/admin/courses/${courseId}`);
  revalidatePath("/admin/courses");
  revalidatePath("/courses");
  revalidatePath("/");
  if (slug) {
    revalidatePath(`/courses/${slug}`);
    revalidatePath(`/learn/${slug}`, "layout");
  }
}

/** Re-numbers positions 0..n-1 so moves stay predictable after deletes. */
async function renumber(tx: Tx, table: "sections" | "lessons", parent: string) {
  const parentColumn = table === "sections" ? "course_id" : "section_id";
  await tx`
    update ${tx(table)} t set position = r.n - 1
    from (
      select id, row_number() over (order by position, id) as n
      from ${tx(table)} where ${tx(parentColumn)} = ${parent}
    ) r
    where t.id = r.id and t.position <> r.n - 1`;
}

/** Swaps an item with its neighbour above or below, inside one transaction. */
async function swapPosition(
  tx: Tx,
  table: "sections" | "lessons",
  parent: string,
  id: string,
  direction: "up" | "down",
) {
  const parentColumn = table === "sections" ? "course_id" : "section_id";
  const siblings = await tx<{ id: string; position: number }[]>`
    select id, position from ${tx(table)}
    where ${tx(parentColumn)} = ${parent}
    order by position, id
    for update`;
  const index = siblings.findIndex((item) => item.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || target < 0 || target >= siblings.length) return;
  // Use list order rather than stored numbers, so duplicates can't stall a move.
  const ordered = siblings.map((item) => item.id);
  [ordered[index], ordered[target]] = [ordered[target], ordered[index]];
  for (const [position, itemId] of ordered.entries()) {
    await tx`update ${tx(table)} set position = ${position} where id = ${itemId}`;
  }
}

/** Storage keys of the videos and files of the lessons being deleted. */
async function videoKeys(tx: Tx, where: { courseId?: string; sectionId?: string; lessonId?: string }) {
  const match = where.courseId
    ? tx`l.course_id = ${where.courseId}`
    : where.sectionId
      ? tx`l.section_id = ${where.sectionId}`
      : tx`l.id = ${where.lessonId ?? ""}`;
  const rows = await tx<{ key: string }[]>`
    select l.video_key as key from lessons l
    where l.video_key is not null and ${match}
    union all
    select a.key from lesson_attachments a
    join lessons l on l.id = a.lesson_id
    where ${match}`;
  return rows.map((r) => r.key);
}

function price(formData: FormData) {
  return Math.min(
    10_000_000,
    Math.max(0, Math.round(Number(formData.get("priceInr")) || 0)),
  );
}

/* ------------------------------------------------------------------ */
/* Courses                                                             */
/* ------------------------------------------------------------------ */

export async function createCourseAction(formData: FormData) {
  const admin = await requireAdmin();

  const title = text(formData, "title", 200);
  if (!title) redirect("/admin/courses/new?error=title");

  const id = newId("c");
  const course = {
    id,
    title,
    subtitle: text(formData, "subtitle", 300),
    description: text(formData, "description"),
    category: text(formData, "category", 60) || "General",
    level: level(formData.get("level")),
    language: text(formData, "language", 40) || "Telugu",
    priceInr: price(formData),
    // New courses always start as drafts: add lessons and videos, then publish.
    status: "draft",
    instructorName: text(formData, "instructorName", 120) || admin.name,
    instructorBio: text(formData, "instructorBio", 2000),
    outcomes: lines(formData.get("outcomes")),
    requirements: lines(formData.get("requirements")),
    accent: accent(formData.get("accent")),
    createdBy: admin.id,
  };

  const base = slugify(text(formData, "slug", 120) || title);
  // Retry once if another course grabbed the same slug in the meantime.
  for (let attempt = 0; ; attempt++) {
    const slug = await uniqueSlug(attempt === 0 ? base : `${base}-${id.slice(-4).toLowerCase()}`);
    try {
      const sql = db();
      await sql`insert into courses ${sql({ ...course, slug })}`;
      break;
    } catch (error) {
      if (!isUniqueViolation(error) || attempt > 0) throw error;
    }
  }

  revalidatePath("/admin/courses");
  redirect(`/admin/courses/${id}?created=1#curriculum`);
}

export async function updateCourseAction(formData: FormData) {
  await requireAdmin();
  const id = text(formData, "id");
  if (!id) redirect("/admin/courses");

  const title = text(formData, "title", 200);
  if (!title) redirect(`/admin/courses/${id}?error=title`);

  const slug = await uniqueSlug(slugify(text(formData, "slug", 120) || title), id);
  const oldSlug = await courseSlug(id);
  const courseStatus = status(formData.get("status"));
  const category = text(formData, "category", 60) || null;
  const language = text(formData, "language", 40) || null;
  const instructorName = text(formData, "instructorName", 120) || null;

  try {
    await db()`
      update courses set
        title = ${title},
        slug = ${slug},
        subtitle = ${text(formData, "subtitle", 300)},
        description = ${text(formData, "description")},
        category = coalesce(${category}::text, category),
        level = ${level(formData.get("level"))},
        language = coalesce(${language}::text, language),
        price_inr = ${price(formData)},
        instructor_name = coalesce(${instructorName}::text, instructor_name),
        instructor_bio = ${text(formData, "instructorBio", 2000)},
        outcomes = ${lines(formData.get("outcomes"))}::text[],
        requirements = ${lines(formData.get("requirements"))}::text[],
        accent = ${accent(formData.get("accent"))},
        status = ${courseStatus},
        published_at = case
          when ${courseStatus} = 'published' then coalesce(published_at, now())
          else published_at end
      where id = ${id}`;
  } catch (error) {
    if (isUniqueViolation(error)) redirect(`/admin/courses/${id}?error=slug`);
    throw error;
  }

  if (oldSlug && oldSlug !== slug) revalidatePath(`/courses/${oldSlug}`);
  await revalidateCourse(id);
  redirect(`/admin/courses/${id}?saved=1`);
}

export async function togglePublishAction(formData: FormData) {
  await requireAdmin();
  const id = text(formData, "id");
  await db()`
    update courses set
      status = case when status = 'published' then 'draft' else 'published' end,
      published_at = case
        when status = 'published' then published_at
        else coalesce(published_at, now()) end
    where id = ${id}`;
  await revalidateCourse(id);
}

export async function deleteCourseAction(formData: FormData) {
  await requireAdmin();
  const id = text(formData, "id");
  const confirm = text(formData, "confirm");
  const slug = await courseSlug(id);
  if (!slug) redirect("/admin/courses");
  if (confirm !== slug) redirect(`/admin/courses/${id}?error=confirm#danger`);

  // Modules, lessons, enrollments and progress are removed by ON DELETE CASCADE.
  const keys = await transaction(async (tx) => {
    const found = await videoKeys(tx, { courseId: id });
    await tx`delete from courses where id = ${id}`;
    return found;
  });
  await Promise.all(keys.map((key) => deleteObject(key)));

  revalidatePath("/admin/courses");
  revalidatePath("/courses");
  revalidatePath(`/courses/${slug}`);
  revalidatePath("/");
  redirect("/admin/courses");
}

/* ------------------------------------------------------------------ */
/* Modules (sections)                                                  */
/* ------------------------------------------------------------------ */

export async function addSectionAction(formData: FormData) {
  await requireAdmin();
  const courseId = text(formData, "courseId");
  const title = text(formData, "title", 200);
  if (!courseId || !title) return;

  await db()`
    insert into sections (id, course_id, title, position)
    select ${newId("sec")}, c.id, ${title},
      coalesce((select max(position) + 1 from sections where course_id = c.id), 0)
    from courses c where c.id = ${courseId}`;
  await revalidateCourse(courseId);
}

export async function renameSectionAction(formData: FormData) {
  await requireAdmin();
  const sectionId = text(formData, "sectionId");
  const title = text(formData, "title", 200);
  if (!title) return;
  const [row] = await db()<{ courseId: string }[]>`
    update sections set title = ${title} where id = ${sectionId}
    returning course_id`;
  if (row) await revalidateCourse(row.courseId);
}

export async function moveSectionAction(formData: FormData) {
  await requireAdmin();
  const sectionId = text(formData, "sectionId");
  const direction = text(formData, "direction") === "up" ? "up" : "down";
  const courseId = await transaction(async (tx) => {
    const [section] = await tx<{ courseId: string }[]>`
      select course_id from sections where id = ${sectionId}`;
    if (!section) return null;
    await swapPosition(tx, "sections", section.courseId, sectionId, direction);
    return section.courseId;
  });
  if (courseId) await revalidateCourse(courseId);
}

export async function deleteSectionAction(formData: FormData) {
  await requireAdmin();
  const sectionId = text(formData, "sectionId");
  const result = await transaction(async (tx) => {
    const [section] = await tx<{ courseId: string }[]>`
      select course_id from sections where id = ${sectionId} for update`;
    if (!section) return null;
    const keys = await videoKeys(tx, { sectionId });
    // Lessons and their progress go with the module (ON DELETE CASCADE).
    await tx`delete from sections where id = ${sectionId}`;
    await renumber(tx, "sections", section.courseId);
    return { courseId: section.courseId, keys };
  });
  if (!result) return;
  await Promise.all(result.keys.map((key) => deleteObject(key)));
  await revalidateCourse(result.courseId);
}

/* ------------------------------------------------------------------ */
/* Lessons                                                             */
/* ------------------------------------------------------------------ */

export async function addLessonAction(formData: FormData) {
  await requireAdmin();
  const sectionId = text(formData, "sectionId");
  const title = text(formData, "title", 200);
  if (!sectionId || !title) return;

  const [row] = await db()<{ courseId: string }[]>`
    insert into lessons (id, course_id, section_id, title, description, position, is_preview)
    select ${newId("les")}, s.course_id, s.id, ${title}, ${text(formData, "description")},
      coalesce((select max(position) + 1 from lessons where section_id = s.id), 0),
      ${formData.get("isPreview") === "on"}
    from sections s where s.id = ${sectionId}
    returning course_id`;
  if (row) await revalidateCourse(row.courseId);
}

export async function updateLessonAction(formData: FormData) {
  await requireAdmin();
  const lessonId = text(formData, "lessonId");
  const title = text(formData, "title", 200);
  if (!title) return;
  const [row] = await db()<{ courseId: string }[]>`
    update lessons set
      title = ${title},
      description = ${text(formData, "description")},
      notes = ${text(formData, "notes", 50_000)},
      is_preview = ${formData.get("isPreview") === "on"}
    where id = ${lessonId}
    returning course_id`;
  if (row) await revalidateCourse(row.courseId);
}

export async function deleteLessonFileAction(formData: FormData) {
  await requireAdmin();
  const fileId = text(formData, "fileId");
  const [file] = await db()<{ key: string; courseId: string }[]>`
    delete from lesson_attachments a
    using lessons l
    where a.id = ${fileId} and l.id = a.lesson_id
    returning a.key, l.course_id`;
  if (!file) return;
  await deleteObject(file.key);
  await revalidateCourse(file.courseId);
}

export async function moveLessonAction(formData: FormData) {
  await requireAdmin();
  const lessonId = text(formData, "lessonId");
  const direction = text(formData, "direction") === "up" ? "up" : "down";
  const courseId = await transaction(async (tx) => {
    const [lesson] = await tx<{ courseId: string; sectionId: string }[]>`
      select course_id, section_id from lessons where id = ${lessonId}`;
    if (!lesson) return null;
    await swapPosition(tx, "lessons", lesson.sectionId, lessonId, direction);
    return lesson.courseId;
  });
  if (courseId) await revalidateCourse(courseId);
}

export async function deleteLessonAction(formData: FormData) {
  await requireAdmin();
  const lessonId = text(formData, "lessonId");
  const result = await transaction(async (tx) => {
    const [lesson] = await tx<{ courseId: string; sectionId: string }[]>`
      select course_id, section_id from lessons where id = ${lessonId} for update`;
    if (!lesson) return null;
    const keys = await videoKeys(tx, { lessonId });
    await tx`delete from lessons where id = ${lessonId}`;
    await renumber(tx, "lessons", lesson.sectionId);
    return { courseId: lesson.courseId, keys };
  });
  if (!result) return;
  await Promise.all(result.keys.map((key) => deleteObject(key)));
  await revalidateCourse(result.courseId);
}

export async function removeLessonVideoAction(formData: FormData) {
  await requireAdmin();
  const lessonId = text(formData, "lessonId");
  const result = await transaction(async (tx) => {
    const [lesson] = await tx<{ courseId: string; videoKey: string | null }[]>`
      select course_id, video_key from lessons where id = ${lessonId} for update`;
    if (!lesson) return null;
    await tx`
      update lessons set
        video_key = null, video_name = null, video_type = null,
        video_size = null, video_uploaded_at = null, duration_sec = 0
      where id = ${lessonId}`;
    return lesson;
  });
  if (!result) return;
  await deleteObject(result.videoKey);
  await revalidateCourse(result.courseId);
}
