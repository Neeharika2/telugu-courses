import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  BarChart3,
  BookOpen,
  Check,
  ChevronRight,
  Clock,
  Globe,
  Infinity as InfinityIcon,
  ListChecks,
  FileText,
  Flame,
  Lock,
  Paperclip,
  Play,
  PlayCircle,
  Users,
} from "lucide-react";
import { CourseCover } from "@/components/course-cover";
import { SheetBoard } from "@/components/sheet/sheet-board";
import { RewardsPanel } from "@/components/sheet/rewards-panel";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { SubmitButton } from "@/components/ui/submit-button";
import { enrollAction } from "@/lib/actions/enrollment";
import { getCurrentUser } from "@/lib/auth";
import { priceLabel } from "@/lib/config";
import {
  getCourseBySlug,
  getUserCourseProgress,
  isEnrolled,
} from "@/lib/data";
import { getRewards } from "@/lib/rewards";
import { getSheet, getSheetProgress, SHEET_COURSE_SLUG, sheetItemHref, type SheetProgressMap } from "@/lib/sheet";
import { cn, formatClock, formatDuration, pluralize } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getCourseBySlug(slug);
  if (!data || data.course.status !== "published") {
    return { title: "Course not found" };
  }
  return {
    title: data.course.title,
    description: data.course.subtitle,
  };
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getCourseBySlug(slug);
  if (!data) notFound();

  const { course, sections } = data;
  const user = await getCurrentUser();
  const isAdmin = user?.role === "admin";
  if (course.status !== "published" && !isAdmin) notFound();

  const enrolled = user ? await isEnrolled(user.id, course.id) : false;
  const progress =
    user && enrolled ? await getUserCourseProgress(user.id, course.id) : null;
  const price = priceLabel(course.priceInr);

  // The DSA course shows the DSA sheet as its curriculum, above its video lessons.
  const sheet = course.slug === SHEET_COURSE_SLUG ? await getSheet() : [];
  const hasSheet = sheet.length > 0;
  const [sheetProgress, rewards] = await Promise.all([
    hasSheet && user ? getSheetProgress(user.id) : Promise.resolve<SheetProgressMap>({}),
    hasSheet && user ? getRewards(user.id) : Promise.resolve(null),
  ]);
  const sheetTopics = sheet.reduce((sum, step) => sum + step.topics.length, 0);
  const sheetProblems = sheet.reduce(
    (sum, step) => sum + step.topics.reduce((n, topic) => n + topic.problems.length, 0),
    0,
  );
  // With no video lessons, the join card leads into the sheet instead: to the
  // first topic, or for a returning learner the next problem they haven't ticked.
  const sheetOnly = hasSheet && course.lessonCount === 0;
  const sheetDone = Object.values(sheetProgress).filter((p) => p.done).length;
  const sheetNext = (() => {
    const topics = sheet.flatMap((step) => step.topics);
    if (sheetDone === 0) return topics[0] ? sheetItemHref(topics[0].slug) : null;
    for (const topic of topics) {
      const problem = topic.problems.find((p) => !sheetProgress[p.id]?.done);
      if (problem) return sheetItemHref(topic.slug, problem.slug);
    }
    return topics[0] ? sheetItemHref(topics[0].slug) : null;
  })();
  const allLessons = sections.flatMap((section) => section.lessons);
  const firstPreview = allLessons.find((lesson) => lesson.isPreview);
  const notesCount = allLessons.filter((lesson) => lesson.hasNotes).length;
  const fileCount = allLessons.reduce((sum, lesson) => sum + lesson.fileCount, 0);

  const lessonCountLabel = pluralize(course.lessonCount, "lesson");
  const includes = [
    ...(hasSheet
      ? [
          { icon: ListChecks, label: `${pluralize(sheetTopics, "topic")}, ${pluralize(sheetProblems, "problem")}` },
          { icon: FileText, label: "Notes with animated dry runs" },
          { icon: Flame, label: "Daily streaks and badges" },
        ]
      : []),
    ...(course.lessonCount > 0 || !hasSheet ? [{ icon: BookOpen, label: lessonCountLabel }] : []),
    ...(course.totalSeconds > 0
      ? [{ icon: Clock, label: `${formatDuration(course.totalSeconds)} of video` }]
      : []),
    ...(notesCount > 0
      ? [{ icon: FileText, label: `Notes for ${pluralize(notesCount, "lesson")}` }]
      : []),
    ...(fileCount > 0
      ? [{ icon: Paperclip, label: pluralize(fileCount, "downloadable file") }]
      : []),
    { icon: BarChart3, label: `${course.level} level` },
    { icon: InfinityIcon, label: "Lifetime access" },
  ];

  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main>
        {/* Banner */}
        <section className="bg-night text-white">
          <div className="container-page grid grid-cols-1 gap-10 pb-14 pt-10 lg:grid-cols-[1fr_380px] lg:pb-20 lg:pt-12">
            <div>
              <nav className="flex items-center gap-1.5 text-xs font-medium text-white/50">
                <Link href="/" className="hover:text-white">
                  Home
                </Link>
                <ChevronRight className="size-3" />
                <Link href="/courses" className="hover:text-white">
                  Courses
                </Link>
                <ChevronRight className="size-3" />
                <span className="truncate text-white/75">{course.category}</span>
              </nav>

              <div className="mt-6 flex flex-wrap items-center gap-2 text-xs font-semibold">
                {[course.category, course.level, course.language].map((item) => (
                  <span key={item} className="rounded-md bg-white/10 px-2 py-1 text-white/85">
                    {item}
                  </span>
                ))}
                {course.status !== "published" ? (
                  <span className="rounded-md bg-marigold px-2 py-1 text-white">
                    {course.status} · only admins can see this page
                  </span>
                ) : null}
              </div>

              <h1 className="mt-5 max-w-2xl text-4xl font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-5xl">
                {course.title}
              </h1>
              <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/70">
                {course.subtitle}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-white/75">
                {hasSheet ? (
                  <span className="inline-flex items-center gap-1.5">
                    <ListChecks className="size-4 text-white/50" />
                    {pluralize(sheetTopics, "topic")} · {pluralize(sheetProblems, "problem")}
                  </span>
                ) : null}
                {course.lessonCount > 0 || !hasSheet ? (
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="size-4 text-white/50" />
                    {lessonCountLabel}
                  </span>
                ) : null}
                {course.totalSeconds > 0 ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="size-4 text-white/50" />
                    {formatDuration(course.totalSeconds)}
                  </span>
                ) : null}
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="size-4 text-white/50" />
                  {course.language}
                </span>
                {course.studentCount > 0 ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="size-4 text-white/50" />
                    {course.studentCount} learning
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        <div className="container-page grid grid-cols-1 gap-12 pt-10 lg:grid-cols-[1fr_380px]">
          {/* Join card (pulled up into the banner on large screens) */}
          <aside className="lg:col-start-2 lg:row-start-1 lg:-mt-64">
            <div className="space-y-4 lg:sticky lg:top-24">
              <div className="overflow-hidden rounded-card border border-line bg-white shadow-[0_32px_64px_-32px_rgba(16,24,40,0.35)]">
                <CourseCover
                  title={course.title}
                  category={course.category}
                  accent={course.accent}
                  className="aspect-[16/8]"
                />
                <div className="p-6">
                  <p className="text-3xl font-extrabold tracking-tight">{price}</p>

                  {sheetOnly ? (
                    <div className="mt-5">
                      {user ? (
                        <>
                          <div className="flex items-center justify-between text-xs font-medium text-ink-soft">
                            <span>Sheet progress</span>
                            <span>
                              {sheetDone}/{sheetProblems} problems
                            </span>
                          </div>
                          <Progress
                            value={sheetProblems ? Math.round((sheetDone / sheetProblems) * 100) : 0}
                            className="mt-2"
                          />
                        </>
                      ) : null}
                      {sheetNext ? (
                        <Link href={sheetNext} className={cn(buttonVariants({ size: "lg" }), "mt-5 w-full")}>
                          {sheetDone > 0 ? "Continue the sheet" : "Start the sheet"}
                        </Link>
                      ) : null}
                      <a
                        href="#sheet"
                        className={cn(buttonVariants({ variant: "outline", size: "lg" }), "mt-2.5 w-full")}
                      >
                        <ListChecks className="size-4" /> See all problems
                      </a>
                      {!user ? (
                        <p className="mt-3 text-center text-xs text-ink-faint">
                          Notes are free to read.{" "}
                          <Link
                            href={`/login?next=${encodeURIComponent(`/courses/${course.slug}`)}`}
                            className="font-semibold text-brand hover:underline"
                          >
                            Sign in
                          </Link>{" "}
                          to tick problems off and watch videos.
                        </p>
                      ) : null}
                    </div>
                  ) : enrolled && progress ? (
                    <div className="mt-5">
                      <div className="flex items-center justify-between text-xs font-medium text-ink-soft">
                        <span>Your progress</span>
                        <span>{progress.percent}%</span>
                      </div>
                      <Progress value={progress.percent} className="mt-2" />
                      <Link
                        href={`/learn/${course.slug}`}
                        className={cn(buttonVariants({ size: "lg" }), "mt-5 w-full")}
                      >
                        Continue learning
                      </Link>
                    </div>
                  ) : (
                    <form action={enrollAction} className="mt-5">
                      <input type="hidden" name="courseId" value={course.id} />
                      <SubmitButton size="lg" pendingLabel="Joining…" className="w-full">
                        Join for free
                      </SubmitButton>
                      {firstPreview ? (
                        <Link
                          href={`/learn/${course.slug}/${firstPreview.id}`}
                          className={cn(buttonVariants({ variant: "outline", size: "lg" }), "mt-2.5 w-full")}
                        >
                          <PlayCircle className="size-4" /> Watch a free lesson
                        </Link>
                      ) : null}
                      {!user ? (
                        <p className="mt-3 text-center text-xs text-ink-faint">
                          You&apos;ll create a free account first.{" "}
                          <Link
                            href={`/login?next=${encodeURIComponent(`/courses/${course.slug}`)}`}
                            className="font-semibold text-brand hover:underline"
                          >
                            Sign in
                          </Link>
                        </p>
                      ) : null}
                    </form>
                  )}

                  <p className="mt-6 text-xs font-semibold uppercase tracking-[0.12em] text-ink-faint">
                    This course includes
                  </p>
                  <ul className="mt-3 space-y-2.5 text-sm text-ink-soft">
                    {includes.map((item) => (
                      <li key={item.label} className="flex items-center gap-2.5">
                        <item.icon className="size-4 text-brand" />
                        {item.label}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </aside>

          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            {course.outcomes.length > 0 ? (
              <section className="rounded-card border border-line bg-white p-7">
                <h2 className="text-xl font-bold tracking-tight">What you&apos;ll learn</h2>
                <ul className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                  {course.outcomes.map((outcome) => (
                    <li key={outcome} className="flex gap-2.5 text-sm leading-relaxed text-ink-soft">
                      <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
                        <Check className="size-3" strokeWidth={3} />
                      </span>
                      {outcome}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {hasSheet ? (
              <RewardsPanel
                rewards={rewards}
                signedIn={Boolean(user)}
                signInHref={`/login?next=${encodeURIComponent(`/courses/${course.slug}#rewards`)}`}
              />
            ) : null}

            {hasSheet ? (
              <section id="sheet" className="mt-12 scroll-mt-24">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <h2 className="text-2xl font-extrabold tracking-tight">DSA sheet</h2>
                  <p className="text-sm text-ink-faint">
                    {pluralize(sheetTopics, "topic")} · {pluralize(sheetProblems, "problem")}
                  </p>
                </div>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
                  Go topic by topic. Every topic and problem has its own notes page with an animated
                  dry run, code in C++, Java and Python, and a video as it&apos;s added.
                </p>
                <div className="mt-5">
                  <SheetBoard
                    steps={sheet}
                    initialProgress={sheetProgress}
                    signedIn={Boolean(user)}
                    initialStreak={rewards?.streak ?? null}
                  />
                </div>
              </section>
            ) : null}

            {hasSheet && sections.length === 0 ? null : (
            <section className="mt-12">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <h2 className="text-2xl font-extrabold tracking-tight">{hasSheet ? "Video lessons" : "Curriculum"}</h2>
                <p className="text-sm text-ink-faint">
                  {pluralize(sections.length, "module")} · {lessonCountLabel}
                  {course.totalSeconds > 0 ? ` · ${formatDuration(course.totalSeconds)}` : ""}
                </p>
              </div>

              <div className="mt-5 space-y-3">
                {sections.length === 0 ? (
                  <p className="rounded-card border border-line bg-white px-5 py-8 text-center text-sm text-ink-faint">
                    Lessons are being added. Check back soon.
                  </p>
                ) : null}
                {sections.map((section, index) => {
                  const seconds = section.lessons.reduce((sum, l) => sum + (l.durationSec ?? 0), 0);
                  return (
                    <details
                      key={section.id}
                      open={index === 0}
                      className="group overflow-hidden rounded-card border border-line bg-white"
                    >
                      <summary className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-paper/60">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-ink-faint">Module {index + 1}</p>
                          <p className="mt-0.5 truncate font-bold">{section.title}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-3 text-xs text-ink-faint">
                          <span>
                            {pluralize(section.lessons.length, "lesson")}
                            {seconds > 0 ? ` · ${formatDuration(seconds)}` : ""}
                          </span>
                          <svg
                            viewBox="0 0 16 16"
                            className="chevron size-4"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M4 6l4 4 4-4" strokeLinecap="round" />
                          </svg>
                        </div>
                      </summary>

                      <ul className="border-t border-line">
                        {section.lessons.map((lesson) => {
                          const canPlay = enrolled || isAdmin || lesson.isPreview;
                          const reading = !lesson.hasVideo && (lesson.hasNotes || lesson.fileCount > 0);
                          const row = (
                            <div className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm">
                              <div className="flex min-w-0 items-center gap-3">
                                <span
                                  className={cn(
                                    "grid size-7 shrink-0 place-items-center rounded-lg",
                                    canPlay ? "bg-brand-soft text-brand" : "bg-paper text-ink-faint",
                                  )}
                                >
                                  {!canPlay ? (
                                    <Lock className="size-3.5" />
                                  ) : reading ? (
                                    <FileText className="size-3.5" />
                                  ) : (
                                    <Play className="ml-px size-3 fill-current" />
                                  )}
                                </span>
                                <span className={cn("truncate", canPlay ? "text-ink" : "text-ink-soft")}>
                                  {lesson.title}
                                </span>
                                {lesson.isPreview && !enrolled ? (
                                  <span className="shrink-0 rounded-md bg-marigold-soft px-1.5 py-0.5 text-[11px] font-semibold text-marigold-ink">
                                    Free preview
                                  </span>
                                ) : null}
                              </div>
                              <span className="flex shrink-0 items-center gap-3 text-xs text-ink-faint">
                                {lesson.hasNotes && !reading ? (
                                  <span className="hidden items-center gap-1 sm:inline-flex" title="Includes notes">
                                    <FileText className="size-3.5" /> Notes
                                  </span>
                                ) : null}
                                <span>
                                  {lesson.durationSec
                                    ? formatClock(lesson.durationSec)
                                    : lesson.hasVideo
                                      ? ""
                                      : reading
                                        ? "Reading"
                                        : "Coming soon"}
                                </span>
                              </span>
                            </div>
                          );

                          return (
                            <li key={lesson.id} className="border-b border-line/70 last:border-b-0">
                              {canPlay ? (
                                <Link
                                  href={`/learn/${course.slug}/${lesson.id}`}
                                  className="block transition hover:bg-paper/60"
                                >
                                  {row}
                                </Link>
                              ) : (
                                row
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </details>
                  );
                })}
              </div>
            </section>
            )}

            {course.description ? (
              <section className="mt-12">
                <h2 className="text-2xl font-extrabold tracking-tight">About this course</h2>
                <p className="mt-4 max-w-2xl whitespace-pre-line text-[0.95rem] leading-relaxed text-ink-soft">
                  {course.description}
                </p>
              </section>
            ) : null}

            {course.requirements.length > 0 ? (
              <section className="mt-12">
                <h2 className="text-2xl font-extrabold tracking-tight">Before you start</h2>
                <ul className="mt-4 space-y-2.5">
                  {course.requirements.map((requirement) => (
                    <li key={requirement} className="flex items-start gap-2.5 text-sm text-ink-soft">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-marigold" />
                      {requirement}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
