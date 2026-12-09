import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Lock,
  PlayCircle,
} from "lucide-react";
import { LessonPlayer } from "@/components/lesson-player";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { SubmitButton } from "@/components/ui/submit-button";
import { enrollAction } from "@/lib/actions/enrollment";
import { getCurrentUser } from "@/lib/auth";
import {
  getCourseBySlug,
  getLessonContext,
  getUserCourseProgress,
  isEnrolled,
} from "@/lib/data";
import { cn, formatClock } from "@/lib/utils";

export const dynamic = "force-dynamic";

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

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
        <div className="container-page flex h-14 items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/"
              className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand font-telugu text-base leading-none text-paper"
            >
              తె
            </Link>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{course.title}</p>
              <p className="text-[11px] text-ink-faint">
                Lesson {context.index + 1} of {context.total}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {progress ? (
              <div className="hidden items-center gap-2 sm:flex">
                <Progress value={progress.percent} className="w-28" />
                <span className="text-xs text-ink-faint">
                  {progress.percent}%
                </span>
              </div>
            ) : null}
            <Link
              href={isAdmin ? `/admin/courses/${course.id}` : user ? "/dashboard" : `/courses/${slug}`}
              className="inline-flex items-center gap-1.5 text-xs text-ink-faint transition hover:text-ink"
            >
              <ArrowLeft className="size-3.5" />
              {isAdmin ? "Edit course" : user ? "Dashboard" : "Course page"}
            </Link>
          </div>
        </div>
      </header>

      <div className="container-page grid gap-8 py-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
          {course.status !== "published" ? (
            <div className="mb-4 rounded-xl border border-marigold/40 bg-marigold-soft/60 px-4 py-2.5 text-xs text-[#7a4a12]">
              Admin preview: this course is a draft and students can&apos;t see it yet.
            </div>
          ) : null}

          <LessonPlayer
            key={context.lesson.id}
            lessonId={context.lesson.id}
            videoSrc={context.lesson.hasVideo ? `/api/videos/${context.lesson.id}` : null}
            trackProgress={enrolled}
            initialPosition={context.progress?.positionSec ?? 0}
            initialCompleted={context.progress?.completed ?? false}
            prevHref={prevHref}
            nextHref={nextHref}
            isLast={fullAccess && !context.next}
          />

          {!fullAccess ? (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-card border border-brand/20 bg-brand-soft/50 p-5">
              <div>
                <p className="font-medium">You&apos;re watching a free preview.</p>
                <p className="mt-1 text-sm text-ink-soft">
                  Enrol for free to unlock all {course.lessonCount} lessons and save your progress.
                </p>
              </div>
              <form action={enrollAction}>
                <input type="hidden" name="courseId" value={course.id} />
                <SubmitButton pendingLabel="Enrolling…">Enrol for free</SubmitButton>
              </form>
            </div>
          ) : null}

          <div className="mt-6">
            <div className="flex flex-wrap items-center gap-2">
              {context.section ? (
                <Badge variant="brand">{context.section.title}</Badge>
              ) : null}
              {context.lesson.isPreview && !fullAccess ? (
                <Badge variant="amber">Free preview</Badge>
              ) : null}
              {context.lesson.durationSec ? (
                <span className="text-xs text-ink-faint">
                  {formatClock(context.lesson.durationSec)}
                </span>
              ) : null}
            </div>
            <h1 className="mt-3 font-display text-2xl tracking-tight sm:text-3xl">
              {context.lesson.title}
            </h1>
            {context.lesson.description ? (
              <p className="mt-3 max-w-2xl whitespace-pre-line text-sm leading-relaxed text-ink-soft">
                {context.lesson.description}
              </p>
            ) : null}
          </div>
        </div>

        <aside className="lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto">
          <div className="rounded-card border border-line bg-white/80">
            <div className="border-b border-line px-5 py-4">
              <h2 className="font-display text-lg">Course content</h2>
              {progress ? (
                <>
                  <p className="mt-1 text-xs text-ink-faint">
                    {progress.completed} of {progress.total} lessons complete
                  </p>
                  <Progress value={progress.percent} className="mt-3" />
                </>
              ) : (
                <p className="mt-1 text-xs text-ink-faint">
                  {context.total} lessons
                </p>
              )}
            </div>

            <div className="divide-y divide-line/70">
              {sections.map((section, sectionIndex) => (
                <div key={section.id}>
                  <div className="flex items-center justify-between gap-3 bg-paper-deep/40 px-5 py-2.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-soft">
                      {sectionIndex + 1}. {section.title}
                    </p>
                    <span className="text-[11px] text-ink-faint">
                      {section.lessons.length}
                    </span>
                  </div>
                  <ul>
                    {section.lessons.map((lesson) => {
                      const isCurrent = lesson.id === context.lesson.id;
                      const isDone = completedIds.has(lesson.id);
                      const canPlay = canOpen(lesson);

                      const content = (
                        <div
                          className={cn(
                            "flex items-start gap-3 px-5 py-3 text-sm transition",
                            isCurrent
                              ? "bg-brand-soft/70"
                              : canPlay
                                ? "hover:bg-paper-deep/40"
                                : "opacity-60",
                          )}
                        >
                          <span className="mt-0.5 shrink-0">
                            {isDone ? (
                              <span className="grid size-5 place-items-center rounded-full bg-brand text-paper">
                                <Check className="size-3" />
                              </span>
                            ) : canPlay ? (
                              <PlayCircle
                                className={cn(
                                  "size-5",
                                  isCurrent ? "text-brand" : "text-ink-faint",
                                )}
                              />
                            ) : (
                              <Lock className="size-4 text-ink-faint" />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span
                              className={cn(
                                "block leading-snug",
                                isCurrent
                                  ? "font-medium text-ink"
                                  : "text-ink-soft",
                              )}
                            >
                              {lesson.title}
                            </span>
                            <span className="mt-0.5 block text-[11px] text-ink-faint">
                              {lesson.durationSec
                                ? formatClock(lesson.durationSec)
                                : lesson.hasVideo
                                  ? "Video"
                                  : "Video coming soon"}
                              {lesson.isPreview && !fullAccess ? " · Preview" : ""}
                            </span>
                          </span>
                          {isCurrent ? (
                            <ChevronRight className="mt-1 size-4 shrink-0 text-brand" />
                          ) : null}
                        </div>
                      );

                      return (
                        <li key={lesson.id}>
                          {canPlay ? (
                            <Link href={`/learn/${slug}/${lesson.id}`}>
                              {content}
                            </Link>
                          ) : (
                            content
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>

            <div className="border-t border-line p-4">
              <Link
                href={`/courses/${slug}`}
                className="inline-flex items-center gap-1.5 text-xs text-ink-faint transition hover:text-ink"
              >
                <ChevronLeft className="size-3.5" /> Course details
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
