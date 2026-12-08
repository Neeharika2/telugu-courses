"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { mutateDb, newId, readDb } from "@/lib/db/store";
import type { CourseLevel, CourseStatus } from "@/lib/db/types";
import { slugify } from "@/lib/utils";

const LEVELS: CourseLevel[] = ["Beginner", "Intermediate", "Advanced"];

function lines(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function level(value: FormDataEntryValue | null): CourseLevel {
  const raw = String(value ?? "Beginner");
  return LEVELS.includes(raw as CourseLevel)
    ? (raw as CourseLevel)
    : "Beginner";
}

function status(value: FormDataEntryValue | null): CourseStatus {
  const raw = String(value ?? "draft");
  return raw === "published" || raw === "archived" ? raw : "draft";
}

function uniqueSlug(base: string, ignoreId?: string) {
  return readDb((db) => {
    let candidate = base || "course";
    let counter = 2;
    while (
      db.courses.some(
        (c) => c.slug === candidate && c.id !== ignoreId,
      )
    ) {
      candidate = `${base}-${counter++}`;
    }
    return candidate;
  });
}

export async function createCourseAction(formData: FormData) {
  await requireAdmin();

  const title = String(formData.get("title") ?? "").trim();
  if (!title) redirect("/admin/courses/new?error=title");

  const id = newId("c");
  const requestedSlug = String(formData.get("slug") ?? "").trim();
  const slug = uniqueSlug(slugify(requestedSlug || title));
  const now = new Date().toISOString();
  const courseStatus = status(formData.get("status"));

  mutateDb((db) => {
    db.courses.unshift({
      id,
      slug,
      title,
      subtitle: String(formData.get("subtitle") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim(),
      category: String(formData.get("category") ?? "General").trim() || "General",
      level: level(formData.get("level")),
      language: String(formData.get("language") ?? "Telugu").trim() || "Telugu",
      priceInr: Math.max(0, Number(formData.get("priceInr") ?? 0) || 0),
      status: courseStatus,
      instructorId: db.instructors[0]?.id ?? "i_ravi",
      outcomes: lines(formData.get("outcomes")),
      requirements: lines(formData.get("requirements")),
      accent: String(formData.get("accent") ?? "teal"),
      createdAt: now,
      publishedAt: courseStatus === "published" ? now : null,
    });
  });

  revalidatePath("/admin/courses");
  revalidatePath("/courses");
  redirect(`/admin/courses/${id}`);
}

export async function updateCourseAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) redirect("/admin/courses");

  const title = String(formData.get("title") ?? "").trim();
  if (!title) redirect(`/admin/courses/${id}?error=title`);

  const requestedSlug = String(formData.get("slug") ?? "").trim();
  const slug = uniqueSlug(slugify(requestedSlug || title), id);
  const courseStatus = status(formData.get("status"));

  mutateDb((db) => {
    const course = db.courses.find((c) => c.id === id);
    if (!course) return;
    course.title = title;
    course.slug = slug;
    course.subtitle = String(formData.get("subtitle") ?? "").trim();
    course.description = String(formData.get("description") ?? "").trim();
    course.category =
      String(formData.get("category") ?? "").trim() || course.category;
    course.level = level(formData.get("level"));
    course.language =
      String(formData.get("language") ?? "").trim() || course.language;
    course.priceInr = Math.max(
      0,
      Number(formData.get("priceInr") ?? course.priceInr) || 0,
    );
    course.outcomes = lines(formData.get("outcomes"));
    course.requirements = lines(formData.get("requirements"));
    course.accent = String(formData.get("accent") ?? course.accent);
    if (courseStatus !== course.status) {
      course.status = courseStatus;
      if (courseStatus === "published" && !course.publishedAt) {
        course.publishedAt = new Date().toISOString();
      }
    }
  });

  revalidatePath("/admin/courses");
  revalidatePath(`/admin/courses/${id}`);
  revalidatePath("/courses");
  revalidatePath(`/courses/${slug}`);
  redirect(`/admin/courses/${id}?saved=1`);
}

export async function togglePublishAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  mutateDb((db) => {
    const course = db.courses.find((c) => c.id === id);
    if (!course) return;
    if (course.status === "published") {
      course.status = "draft";
    } else {
      course.status = "published";
      course.publishedAt = course.publishedAt ?? new Date().toISOString();
    }
  });
  revalidatePath("/admin/courses");
  revalidatePath("/courses");
}

export async function deleteCourseAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  mutateDb((db) => {
    db.courses = db.courses.filter((c) => c.id !== id);
    db.sections = db.sections.filter((s) => s.courseId !== id);
    db.lessons = db.lessons.filter((l) => l.courseId !== id);
    db.enrollments = db.enrollments.filter((e) => e.courseId !== id);
    db.progress = db.progress.filter((p) => p.courseId !== id);
  });
  revalidatePath("/admin/courses");
  revalidatePath("/courses");
  redirect("/admin/courses");
}

export async function addSectionAction(formData: FormData) {
  await requireAdmin();
  const courseId = String(formData.get("courseId") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  if (!courseId || !title) return;

  mutateDb((db) => {
    const position = db.sections.filter((s) => s.courseId === courseId).length;
    db.sections.push({
      id: newId("sec"),
      courseId,
      title,
      position,
    });
  });
  revalidatePath(`/admin/courses/${courseId}`);
}

export async function deleteSectionAction(formData: FormData) {
  await requireAdmin();
  const sectionId = String(formData.get("sectionId") ?? "");
  const courseId = String(formData.get("courseId") ?? "");
  mutateDb((db) => {
    db.sections = db.sections.filter((s) => s.id !== sectionId);
    db.lessons = db.lessons.filter((l) => l.sectionId !== sectionId);
  });
  revalidatePath(`/admin/courses/${courseId}`);
}

export async function addLessonAction(formData: FormData) {
  await requireAdmin();
  const courseId = String(formData.get("courseId") ?? "");
  const sectionId = String(formData.get("sectionId") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const minutes = Math.max(1, Number(formData.get("minutes") ?? 8) || 8);
  if (!courseId || !sectionId || !title) return;

  mutateDb((db) => {
    const position = db.lessons.filter(
      (l) => l.sectionId === sectionId,
    ).length;
    db.lessons.push({
      id: newId("les"),
      courseId,
      sectionId,
      title,
      description:
        String(formData.get("description") ?? "").trim() ||
        "A practical lesson you can follow along with.",
      durationSec: Math.round(minutes * 60),
      position,
      isPreview: formData.get("isPreview") === "on",
      videoUrl:
        "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    });
  });
  revalidatePath(`/admin/courses/${courseId}`);
}

export async function deleteLessonAction(formData: FormData) {
  await requireAdmin();
  const lessonId = String(formData.get("lessonId") ?? "");
  const courseId = String(formData.get("courseId") ?? "");
  mutateDb((db) => {
    db.lessons = db.lessons.filter((l) => l.id !== lessonId);
    db.progress = db.progress.filter((p) => p.lessonId !== lessonId);
  });
  revalidatePath(`/admin/courses/${courseId}`);
}
