import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { Clock, FileText, Paperclip } from "lucide-react";
import { CurriculumNav } from "@/components/learn/curriculum-nav";
import { LearnShell } from "@/components/learn/learn-shell";
import { LessonFiles } from "@/components/learn/lesson-files";
import { LessonTabs, type LessonTab } from "@/components/learn/lesson-tabs";
import { NotesMarkdown } from "@/components/learn/notes-markdown";
import { LessonPlayer } from "@/components/lesson-player";
import { SubmitButton } from "@/components/ui/submit-button";
import { enrollAction } from "@/lib/actions/enrollment";
import { isFreeCourse } from "@/lib/config";
import { getCurrentUser } from "@/lib/auth";
import {
  getCourseBySlug,
  getLessonContext,
  getUserCourseProgress,
  isEnrolled,
} from "@/lib/data";
import { formatClock } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getCourseBySlug(slug);
  return { title: data ? data.course.title : "Lesson", robots: { index: false } };
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ slug: string; lessonId: string }>;
}) {
  const { slug, lessonId } = await params;
  const user = await getCurrentUser();
  const data = await getCourseBySlug(slug);
  if (!data) notFound();

  const { course, sections } = data;
  const isAdmin = user?.role === "admin";
  if (course.status !== "published" && !isAdmin) notFound();

  const context = await getLessonContext(course.id, lessonId, user?.id ?? null);
  if (!context) notFound();

  const enrolled = user ? await isEnrolled(user.id, course.id) : false;
  const fullAccess = enrolled || isAdmin;
  if (!fullAccess && !context.lesson.isPreview) {
    if (!user) {
      redirect(`/login?next=${encodeURIComponent(`/learn/${slug}/${lessonId}`)}`);
    }
    redirect(`/courses/${slug}`);
  }

  const progress =
    user && enrolled ? await getUserCourseProgress(user.id, course.id) : null;
  const completedIds = progress?.completedIds ?? new Set<string>();

  const canOpen = (lesson: { isPreview: boolean }) => fullAccess || lesson.isPreview;
  const prevHref =
    context.prev && canOpen(context.prev) ? `/learn/${slug}/${context.prev.id}` : null;
  const nextHref =
    context.next && canOpen(context.next) ? `/learn/${slug}/${context.next.id}` : null;

  const { lesson, notes, files } = context;
  const hasNotes = notes.trim().length > 0;
  const readingOnly = !lesson.hasVideo && (hasNotes || files.length > 0);

  const tabs: LessonTab[] = [];
  if (hasNotes || files.length > 0) {
    tabs.push({
      id: "notes",
      label: "Notes",
      badge: files.length > 0 ? `${files.length} ${files.length === 1 ? "file" : "files"}` : undefined,
      content: (
        <div className="space-y-8">
          <LessonFiles files={files} />
          {hasNotes ? <NotesMarkdown source={notes} /> : null}
        </div>
      ),
    });
  }
  if (lesson.description) {
    tabs.push({
      id: "overview",
      label: "Overview",
      content: (
        <p className="max-w-[70ch] whitespace-pre-line text-[0.975rem] leading-relaxed text-ink-soft">
          {lesson.description}
        </p>
      ),
    });
  }

  const backHref = isAdmin
    ? `/admin/courses/${course.id}`
    : user
      ? "/dashboard"
      : `/courses/${slug}`;

  return (
    <LearnShell
      courseTitle={course.title}
      subtitle={`Lesson ${context.index + 1} of ${context.total}${context.section ? ` · ${context.section.title}` : ""}`}
      backHref={backHref}
      backLabel={isAdmin ? "Back to course editor" : user ? "Back to my courses" : "Back to course page"}
      progressPercent={progress ? progress.percent : null}
      sidebar={
        <CurriculumNav
          slug={slug}
          sections={sections}
          currentLessonId={lesson.id}
          completedIds={completedIds}
          fullAccess={fullAccess}
        />
      }
    >
      <div className="mx-auto w-full max-w-[1100px] pb-16 sm:px-6 sm:pt-6 lg:px-10">
        {course.status !== "published" ? (
          <div className="mx-4 mb-4 rounded-xl border border-marigold/40 bg-marigold-soft/60 px-4 py-2.5 text-xs text-marigold-ink sm:mx-0">
            Admin preview: this course is a draft and students can&apos;t see it yet.
          </div>
        ) : null}

        <LessonPlayer
          key={lesson.id}
          lessonId={lesson.id}
          videoSrc={lesson.hasVideo ? `/api/videos/${lesson.id}` : null}
          showVideoArea={!readingOnly}
          trackProgress={enrolled}
          initialPosition={context.progress?.positionSec ?? 0}
          initialCompleted={context.progress?.completed ?? false}
          prevHref={prevHref}
          nextHref={nextHref}
          nextTitle={context.next?.title ?? null}
          finishHref={fullAccess && !context.next ? (user ? "/dashboard" : null) : null}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand">
            {context.section ? context.section.title : "Lesson"}
            {lesson.isPreview && !fullAccess ? " · Free preview" : ""}
          </p>
          <h1 className="mt-2 font-display text-2xl leading-tight tracking-tight text-ink sm:text-[1.9rem]">
            {lesson.title}
          </h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-faint">
            {lesson.durationSec ? (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5" /> {formatClock(lesson.durationSec)}
              </span>
            ) : null}
            {hasNotes ? (
              <span className="inline-flex items-center gap-1.5">
                <FileText className="size-3.5" /> Notes included
              </span>
            ) : null}
            {files.length > 0 ? (
              <span className="inline-flex items-center gap-1.5">
                <Paperclip className="size-3.5" /> {files.length}{" "}
                {files.length === 1 ? "file" : "files"}
              </span>
            ) : null}
          </p>
        </LessonPlayer>

        {!fullAccess && !isFreeCourse(course.priceInr) ? (
          <p className="mx-4 mt-6 text-sm text-ink-soft">
            This is a free preview. Enrollment is currently unavailable.
          </p>
        ) : !fullAccess ? (
          <div className="mx-4 mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand/20 bg-brand-soft/50 p-5 sm:mx-0">
            <div>
              <p className="font-medium">You&apos;re watching a free preview.</p>
              <p className="mt-1 text-sm text-ink-soft">
                Enroll for free to unlock all {course.lessonCount}{" "}
                {course.lessonCount === 1 ? "lesson" : "lessons"} and save your progress.
              </p>
            </div>
            <form action={enrollAction}>
              <input type="hidden" name="courseId" value={course.id} />
              <SubmitButton pendingLabel="Enrolling…">Enroll for free</SubmitButton>
            </form>
          </div>
        ) : null}

        {tabs.length > 0 ? (
          <div className="mt-8 px-4 sm:px-0">
            <LessonTabs tabs={tabs} />
          </div>
        ) : null}
      </div>
    </LearnShell>
  );
}
