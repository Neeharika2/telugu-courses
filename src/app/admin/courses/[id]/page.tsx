import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Check, ExternalLink, Plus, Trash2 } from "lucide-react";
import { CourseForm } from "@/components/admin/course-form";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import {
  addLessonAction,
  addSectionAction,
  deleteCourseAction,
  deleteLessonAction,
  deleteSectionAction,
  togglePublishAction,
  updateCourseAction,
} from "@/lib/actions/courses";
import { getCourseById, listCategories } from "@/lib/data";
import { formatDuration } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Edit course" };

export default async function EditCoursePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const data = getCourseById(id);
  if (!data) notFound();

  const { course, sections } = data;
  const categories = listCategories().filter((c) => c !== "All");

  return (
    <div className="max-w-5xl">
      <Link
        href="/admin/courses"
        className="inline-flex items-center gap-1.5 text-sm text-ink-faint transition hover:text-ink"
      >
        <ArrowLeft className="size-4" /> Courses
      </Link>

      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-3xl tracking-tight">
              {course.title}
            </h1>
            <Badge
              variant={
                course.status === "published"
                  ? "brand"
                  : course.status === "draft"
                    ? "amber"
                    : "neutral"
              }
            >
              {course.status}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-ink-soft">
            {course.lessonCount} lessons · {course.studentCount} students · /{course.slug}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {course.status === "published" ? (
            <Link
              href={`/courses/${course.slug}`}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <ExternalLink className="size-3.5" /> View
            </Link>
          ) : null}
          <form action={togglePublishAction}>
            <input type="hidden" name="id" value={course.id} />
            <button
              type="submit"
              className={buttonVariants({ variant: "secondary", size: "sm" })}
            >
              {course.status === "published" ? "Unpublish" : "Publish"}
            </button>
          </form>
        </div>
      </div>

      {query.saved ? (
        <div className="mt-5 flex items-center gap-2 rounded-xl border border-brand/20 bg-brand-soft px-4 py-3 text-sm text-brand-dark">
          <Check className="size-4" /> Course saved.
        </div>
      ) : null}
      {query.error === "title" ? (
        <div className="mt-5 rounded-xl border border-danger/20 bg-danger-soft px-4 py-3 text-sm text-danger">
          A title is required.
        </div>
      ) : null}

      <section className="mt-6 rounded-card border border-line bg-white/70 p-6">
        <h2 className="font-display text-xl">Course details</h2>
        <div className="mt-5">
          <CourseForm
            action={updateCourseAction}
            course={course}
            categories={categories}
            submitLabel="Save changes"
          />
        </div>
      </section>

      <section className="mt-6 rounded-card border border-line bg-white/70">
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <div>
            <h2 className="font-display text-xl">Curriculum</h2>
            <p className="mt-0.5 text-xs text-ink-faint">
              {sections.length} modules · {course.lessonCount} lessons
            </p>
          </div>
        </div>

        <div className="space-y-4 p-6">
          {sections.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line-strong bg-paper/60 p-6 text-center text-sm text-ink-soft">
              No modules yet. Add your first module below.
            </p>
          ) : null}

          {sections.map((section, index) => (
            <div
              key={section.id}
              className="overflow-hidden rounded-xl border border-line bg-paper/50"
            >
              <div className="flex items-center justify-between gap-3 border-b border-line bg-paper-deep/40 px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-6 place-items-center rounded-full bg-white font-display text-xs">
                    {index + 1}
                  </span>
                  <p className="text-sm font-medium">{section.title}</p>
                  <span className="text-xs text-ink-faint">
                    {section.lessons.length} lessons
                  </span>
                </div>
                <form action={deleteSectionAction}>
                  <input type="hidden" name="sectionId" value={section.id} />
                  <input type="hidden" name="courseId" value={course.id} />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 text-xs text-danger/80 transition hover:text-danger"
                  >
                    <Trash2 className="size-3.5" /> Delete
                  </button>
                </form>
              </div>

              {section.lessons.length > 0 ? (
                <ul className="divide-y divide-line/70">
                  {section.lessons.map((lesson) => (
                    <li
                      key={lesson.id}
                      className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="truncate text-ink-soft">
                          {lesson.title}
                        </span>
                        {lesson.isPreview ? (
                          <Badge variant="brand">Preview</Badge>
                        ) : null}
                        <span className="shrink-0 text-xs text-ink-faint">
                          {formatDuration(lesson.durationSec)}
                        </span>
                      </div>
                      <form action={deleteLessonAction}>
                        <input type="hidden" name="lessonId" value={lesson.id} />
                        <input type="hidden" name="courseId" value={course.id} />
                        <button
                          type="submit"
                          aria-label="Delete lesson"
                          className="text-ink-faint transition hover:text-danger"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </form>
                    </li>
                  ))}
                </ul>
              ) : null}

              <form
                action={addLessonAction}
                className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-3"
              >
                <input type="hidden" name="courseId" value={course.id} />
                <input type="hidden" name="sectionId" value={section.id} />
                <Input
                  name="title"
                  placeholder="Lesson title"
                  required
                  className="h-9 min-w-40 flex-1 text-xs"
                />
                <Input
                  name="minutes"
                  type="number"
                  min={1}
                  defaultValue={8}
                  className="h-9 w-20 text-xs"
                  aria-label="Duration in minutes"
                />
                <label className="flex items-center gap-1.5 text-xs text-ink-soft">
                  <input type="checkbox" name="isPreview" className="size-3.5" />
                  Preview
                </label>
                <SubmitButton size="sm" variant="outline" pendingLabel="Adding…">
                  <Plus className="size-3.5" /> Add lesson
                </SubmitButton>
              </form>
            </div>
          ))}

          <form
            action={addSectionAction}
            className="flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-line-strong bg-paper/40 p-4"
          >
            <input type="hidden" name="courseId" value={course.id} />
            <Input
              name="title"
              placeholder="New module title, e.g. Getting started"
              required
              className="h-9 min-w-52 flex-1 text-xs"
            />
            <SubmitButton size="sm" pendingLabel="Adding…">
              <Plus className="size-3.5" /> Add module
            </SubmitButton>
          </form>
        </div>
      </section>

      <section className="mt-6 rounded-card border border-danger/20 bg-danger-soft/40 p-6">
        <h2 className="font-display text-lg text-danger">Danger zone</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Deleting this course also removes its modules, lessons, enrollments and
          progress. This cannot be undone.
        </p>
        <form action={deleteCourseAction} className="mt-4">
          <input type="hidden" name="id" value={course.id} />
          <SubmitButton
            variant="danger"
            size="sm"
            pendingLabel="Deleting…"
            className="inline-flex"
          >
            <Trash2 className="size-3.5" /> Delete course
          </SubmitButton>
        </form>
      </section>
    </div>
  );
}
