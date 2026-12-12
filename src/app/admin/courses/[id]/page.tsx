import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  ExternalLink,
  FileText,
  Film,
  ListChecks,
  Paperclip,
  Pencil,
  PlayCircle,
  Plus,
  Trash2,
} from "lucide-react";
import { CourseForm } from "@/components/admin/course-form";
import { LessonFilesEditor } from "@/components/admin/lesson-files-editor";
import { VideoUploader } from "@/components/admin/video-uploader";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Input, Textarea } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import {
  addLessonAction,
  addSectionAction,
  deleteCourseAction,
  deleteLessonAction,
  deleteSectionAction,
  moveLessonAction,
  moveSectionAction,
  removeLessonVideoAction,
  renameSectionAction,
  togglePublishAction,
  updateCourseAction,
  updateLessonAction,
} from "@/lib/actions/courses";
import { getCourseById, getLessonExtras, listCategories } from "@/lib/data";
import {
  ATTACHMENT_EXTENSIONS,
  MAX_ATTACHMENT_BYTES,
  MAX_VIDEO_BYTES,
} from "@/lib/storage";
import { getSheet, SHEET_COURSE_SLUG } from "@/lib/sheet";
import { formatBytes, formatClock, pluralize } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Edit course" };

const iconButton =
  "grid size-7 place-items-center rounded-lg text-ink-faint transition hover:bg-paper-deep hover:text-ink disabled:pointer-events-none disabled:opacity-30";

function MoveButtons({
  action,
  idName,
  id,
  isFirst,
  isLast,
}: {
  action: (formData: FormData) => Promise<void>;
  idName: string;
  id: string;
  isFirst: boolean;
  isLast: boolean;
}) {
  return (
    <div className="flex items-center">
      <form action={action}>
        <input type="hidden" name={idName} value={id} />
        <input type="hidden" name="direction" value="up" />
        <button type="submit" disabled={isFirst} aria-label="Move up" className={iconButton}>
          <ArrowUp className="size-3.5" />
        </button>
      </form>
      <form action={action}>
        <input type="hidden" name={idName} value={id} />
        <input type="hidden" name="direction" value="down" />
        <button type="submit" disabled={isLast} aria-label="Move down" className={iconButton}>
          <ArrowDown className="size-3.5" />
        </button>
      </form>
    </div>
  );
}

export default async function EditCoursePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string; created?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const data = await getCourseById(id);
  if (!data) notFound();

  const { course, sections } = data;
  const [categories, extras] = await Promise.all([
    listCategories({ includeDrafts: true }).then((list) => list.filter((c) => c !== "All")),
    getLessonExtras(course.id),
  ]);
  // A lesson needs a video, or notes/files if it is a reading lesson.
  const missingVideos = sections
    .flatMap((section) => section.lessons)
    .filter((lesson) => !lesson.hasVideo && !lesson.hasNotes && lesson.fileCount === 0).length;
  const fileAccept = ATTACHMENT_EXTENSIONS.map((ext) => `.${ext}`);

  // The DSA course shows the DSA sheet; its notes and videos are edited on their own page.
  const sheet = course.slug === SHEET_COURSE_SLUG ? await getSheet() : null;
  const sheetTopics = sheet?.flatMap((step) => step.topics) ?? [];
  const sheetItems = [...sheetTopics, ...sheetTopics.flatMap((topic) => topic.problems)];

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
            <h1 className="font-display text-3xl tracking-tight">{course.title}</h1>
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
            {pluralize(sections.length, "module")} ·{" "}
            {pluralize(course.lessonCount, "lesson")} ·{" "}
            {pluralize(course.videoCount, "video")} ·{" "}
            {pluralize(course.studentCount, "student")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/courses/${course.slug}`}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <ExternalLink className="size-3.5" />
            {course.status === "published" ? "View page" : "Preview page"}
          </Link>
          <form action={togglePublishAction}>
            <input type="hidden" name="id" value={course.id} />
            <SubmitButton
              size="sm"
              variant={course.status === "published" ? "outline" : "primary"}
              pendingLabel="Saving…"
            >
              {course.status === "published" ? "Unpublish" : "Publish course"}
            </SubmitButton>
          </form>
        </div>
      </div>

      {query.created ? (
        <Notice>Course created as a draft. Add modules and lessons, upload videos, then publish.</Notice>
      ) : null}
      {query.saved ? <Notice>Course saved.</Notice> : null}
      {query.error === "title" ? <ErrorNotice>A title is required.</ErrorNotice> : null}
      {query.error === "confirm" ? (
        <ErrorNotice>
          Type the course slug exactly to confirm deletion.
        </ErrorNotice>
      ) : null}

      {course.status !== "published" && course.lessonCount > 0 && missingVideos === 0 ? (
        <div className="mt-5 rounded-xl border border-brand/20 bg-brand-soft/60 px-4 py-3 text-sm text-brand-dark">
          Every lesson has content. Publish the course to make it visible to students.
        </div>
      ) : null}

      {sheet ? (
        <section className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-card border border-brand/20 bg-brand-soft/40 px-6 py-5">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-brand">
              <ListChecks className="size-5" />
            </span>
            <div>
              <h2 className="font-display text-xl">DSA sheet</h2>
              <p className="mt-0.5 text-sm text-ink-soft">
                Shown on this course&apos;s page, above the video lessons.{" "}
                {pluralize(sheetTopics.length, "topic")} ·{" "}
                {pluralize(sheetItems.length - sheetTopics.length, "problem")} · notes{" "}
                {sheetItems.filter((item) => item.hasNotes).length}/{sheetItems.length} · videos{" "}
                {sheetItems.filter((item) => item.hasVideo).length}/{sheetItems.length}
              </p>
            </div>
          </div>
          <Link href="/admin/sheet" className={buttonVariants({ size: "sm" })}>
            <Pencil className="size-3.5" /> Notes &amp; videos for each problem
          </Link>
        </section>
      ) : null}

      {/* Curriculum */}
      <section
        id="curriculum"
        className="mt-6 scroll-mt-6 rounded-card border border-line bg-white/70"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-4">
          <div>
            <h2 className="font-display text-xl">Curriculum, videos &amp; notes</h2>
            <p className="mt-0.5 text-xs text-ink-faint">
              Each lesson has a video (MP4 or WebM, up to {formatBytes(MAX_VIDEO_BYTES)}),
              plus optional notes and files. A lesson with only notes works as a reading lesson.
            </p>
          </div>
          {missingVideos > 0 ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-marigold-soft px-3 py-1 text-xs text-marigold-ink">
              <AlertTriangle className="size-3.5" />
              {missingVideos} {missingVideos === 1 ? "lesson needs" : "lessons need"} a video or notes
            </span>
          ) : null}
        </div>

        <div className="space-y-4 p-6">
          {sections.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line-strong bg-paper/60 p-6 text-center text-sm text-ink-soft">
              No modules yet. A module groups lessons, e.g. “Getting started”.
              Add the first one below.
            </p>
          ) : null}

          {sections.map((section, sectionIndex) => (
            <div
              key={section.id}
              className="overflow-hidden rounded-xl border border-line bg-paper/50"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-paper-deep/40 px-4 py-2.5">
                <form
                  action={renameSectionAction}
                  className="flex min-w-0 flex-1 items-center gap-2.5"
                >
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white font-display text-xs">
                    {sectionIndex + 1}
                  </span>
                  <input type="hidden" name="sectionId" value={section.id} />
                  <input
                    name="title"
                    defaultValue={section.title}
                    required
                    aria-label="Module title"
                    className="h-8 min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 text-sm font-medium transition hover:border-line focus:border-brand/50 focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-lg px-2 py-1 text-xs text-ink-faint transition hover:bg-white hover:text-ink"
                  >
                    Rename
                  </button>
                </form>
                <div className="flex items-center gap-1">
                  <MoveButtons
                    action={moveSectionAction}
                    idName="sectionId"
                    id={section.id}
                    isFirst={sectionIndex === 0}
                    isLast={sectionIndex === sections.length - 1}
                  />
                  <form action={deleteSectionAction}>
                    <input type="hidden" name="sectionId" value={section.id} />
                    <ConfirmButton
                      message={`Delete module "${section.title}" and its ${pluralize(section.lessons.length, "lesson")} (videos and files included)?`}
                      aria-label="Delete module"
                      className={iconButton + " hover:text-danger"}
                    >
                      <Trash2 className="size-3.5" />
                    </ConfirmButton>
                  </form>
                </div>
              </div>

              {section.lessons.length > 0 ? (
                <ul className="divide-y divide-line/70">
                  {section.lessons.map((lesson, lessonIndex) => (
                    <li key={lesson.id} className="px-4 py-3">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex min-w-0 flex-1 items-start gap-3">
                          <span
                            className={
                              "mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg " +
                              (lesson.hasVideo
                                ? "bg-brand-soft text-brand-dark"
                                : "bg-marigold-soft text-marigold-ink")
                            }
                          >
                            <Film className="size-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-medium">{lesson.title}</span>
                              {lesson.isPreview ? (
                                <Badge variant="brand">Free preview</Badge>
                              ) : null}
                              {lesson.hasNotes ? (
                                <span className="inline-flex items-center gap-1 text-[11px] text-ink-faint">
                                  <FileText className="size-3" /> Notes
                                </span>
                              ) : null}
                              {lesson.fileCount > 0 ? (
                                <span className="inline-flex items-center gap-1 text-[11px] text-ink-faint">
                                  <Paperclip className="size-3" /> {pluralize(lesson.fileCount, "file")}
                                </span>
                              ) : null}
                            </div>
                            <p className="mt-0.5 truncate text-xs text-ink-faint">
                              {lesson.hasVideo
                                ? `${lesson.videoName} · ${formatBytes(lesson.videoSize ?? 0)}${lesson.durationSec ? ` · ${formatClock(lesson.durationSec)}` : ""}`
                                : lesson.hasNotes || lesson.fileCount > 0
                                  ? "Reading lesson (no video)"
                                  : "No video yet"}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          {lesson.hasVideo || lesson.hasNotes || lesson.fileCount > 0 ? (
                            <Link
                              href={`/learn/${course.slug}/${lesson.id}`}
                              aria-label="Watch lesson"
                              className={iconButton}
                            >
                              <PlayCircle className="size-3.5" />
                            </Link>
                          ) : null}
                          <MoveButtons
                            action={moveLessonAction}
                            idName="lessonId"
                            id={lesson.id}
                            isFirst={lessonIndex === 0}
                            isLast={lessonIndex === section.lessons.length - 1}
                          />
                          <form action={deleteLessonAction}>
                            <input type="hidden" name="lessonId" value={lesson.id} />
                            <ConfirmButton
                              message={`Delete lesson "${lesson.title}"${lesson.hasVideo ? " and its video" : ""}?`}
                              aria-label="Delete lesson"
                              className={iconButton + " hover:text-danger"}
                            >
                              <Trash2 className="size-3.5" />
                            </ConfirmButton>
                          </form>
                        </div>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-start gap-x-4 gap-y-2 pl-11">
                        <VideoUploader
                          endpoint={`/api/admin/lessons/${lesson.id}/video`}
                          hasVideo={lesson.hasVideo}
                          maxBytes={MAX_VIDEO_BYTES}
                        />
                        {lesson.hasVideo ? (
                          <form action={removeLessonVideoAction}>
                            <input type="hidden" name="lessonId" value={lesson.id} />
                            <ConfirmButton
                              message="Remove this lesson's video? Students will no longer be able to watch it."
                              className="inline-flex h-8 items-center text-xs text-ink-faint transition hover:text-danger"
                            >
                              Remove video
                            </ConfirmButton>
                          </form>
                        ) : null}
                      </div>

                      <details className="group mt-2 pl-11">
                        <summary className="inline-flex cursor-pointer items-center gap-1 text-xs text-ink-faint transition hover:text-ink">
                          <Pencil className="size-3" /> Edit details, notes &amp; files
                        </summary>
                        <form action={updateLessonAction} className="mt-3 grid gap-3 rounded-xl border border-line bg-white/70 p-4">
                          <input type="hidden" name="lessonId" value={lesson.id} />
                          <Input
                            name="title"
                            defaultValue={lesson.title}
                            required
                            aria-label="Lesson title"
                            className="h-9 text-sm"
                          />
                          <Textarea
                            name="description"
                            defaultValue={lesson.description}
                            rows={3}
                            placeholder="Short overview: what this lesson covers (optional)"
                            aria-label="Lesson overview"
                            className="min-h-20 text-sm"
                          />
                          <div>
                            <label
                              htmlFor={`notes-${lesson.id}`}
                              className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2 text-xs font-medium text-ink"
                            >
                              Notes (optional)
                              <span className="font-normal text-ink-faint">
                                Markdown: # Heading · **bold** · - list · `code` · ```code block``` · [link](https://…)
                              </span>
                            </label>
                            <Textarea
                              id={`notes-${lesson.id}`}
                              name="notes"
                              defaultValue={extras.notes.get(lesson.id) ?? ""}
                              rows={8}
                              placeholder={"## Key points\n- …\n\n## Practice\n1. …"}
                              className="min-h-40 font-mono text-[13px] leading-relaxed"
                            />
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <label className="flex items-center gap-2 text-xs text-ink-soft">
                              <input
                                type="checkbox"
                                name="isPreview"
                                defaultChecked={lesson.isPreview}
                                className="size-3.5"
                              />
                              Free preview: anyone can watch without enrolling
                            </label>
                            <SubmitButton size="sm" pendingLabel="Saving…">
                              Save lesson
                            </SubmitButton>
                          </div>
                        </form>
                        <div className="mt-3 rounded-xl border border-line bg-white/70 p-4">
                          <p className="mb-2.5 text-xs font-medium text-ink">
                            Files (optional)
                          </p>
                          <LessonFilesEditor
                            lessonId={lesson.id}
                            files={extras.files.get(lesson.id) ?? []}
                            accept={fileAccept}
                            maxBytes={MAX_ATTACHMENT_BYTES}
                          />
                        </div>
                      </details>
                    </li>
                  ))}
                </ul>
              ) : null}

              <form
                action={addLessonAction}
                className="flex flex-wrap items-center gap-2 border-t border-line bg-white/40 px-4 py-3"
              >
                <input type="hidden" name="sectionId" value={section.id} />
                <Input
                  name="title"
                  placeholder="New lesson title"
                  required
                  className="h-9 min-w-40 flex-1 text-xs"
                />
                <label className="flex items-center gap-1.5 text-xs text-ink-soft">
                  <input type="checkbox" name="isPreview" className="size-3.5" />
                  Free preview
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

      <section
        id="danger"
        className="mt-6 scroll-mt-6 rounded-card border border-danger/20 bg-danger-soft/40 p-6"
      >
        <h2 className="font-display text-lg text-danger">Delete course</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Removes the course, its modules, lessons, uploaded videos, enrollments
          and progress. This cannot be undone. Type{" "}
          <code className="rounded bg-white/70 px-1 py-0.5 text-xs">{course.slug}</code>{" "}
          to confirm.
        </p>
        <form action={deleteCourseAction} className="mt-4 flex flex-wrap items-center gap-2">
          <input type="hidden" name="id" value={course.id} />
          <Input
            name="confirm"
            required
            autoComplete="off"
            placeholder={course.slug}
            aria-label="Type the course slug to confirm"
            className="h-9 max-w-xs text-xs"
          />
          <SubmitButton variant="danger" size="sm" pendingLabel="Deleting…">
            <Trash2 className="size-3.5" /> Delete course
          </SubmitButton>
        </form>
      </section>
    </div>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-5 flex items-center gap-2 rounded-xl border border-brand/20 bg-brand-soft px-4 py-3 text-sm text-brand-dark">
      <Check className="size-4 shrink-0" /> {children}
    </div>
  );
}

function ErrorNotice({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-5 rounded-xl border border-danger/20 bg-danger-soft px-4 py-3 text-sm text-danger">
      {children}
    </div>
  );
}
