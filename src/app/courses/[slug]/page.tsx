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
  FileText,
  Lock,
  Paperclip,
  PlayCircle,
  Users,
} from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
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
import { cn, formatClock, formatDuration, initials, pluralize } from "@/lib/utils";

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
  const allLessons = sections.flatMap((section) => section.lessons);
  const firstPreview = allLessons.find((lesson) => lesson.isPreview);
  const notesCount = allLessons.filter((lesson) => lesson.hasNotes).length;
  const fileCount = allLessons.reduce((sum, lesson) => sum + lesson.fileCount, 0);

  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main>
        <div className="border-b border-line bg-white/40">
          <div className="container-page py-10 lg:py-14">
            <nav className="flex items-center gap-1.5 text-xs text-ink-faint">
              <Link href="/" className="hover:text-ink">
                Home
              </Link>
              <ChevronRight className="size-3" />
              <Link href="/courses" className="hover:text-ink">
                Courses
              </Link>
              <ChevronRight className="size-3" />
              <span className="truncate text-ink-soft">{course.category}</span>
            </nav>

            <div className="mt-6 grid gap-10 lg:grid-cols-[1.55fr_0.95fr]">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="brand">{course.category}</Badge>
                  <Badge variant="outline">{course.level}</Badge>
                  <Badge variant="outline">{course.language}</Badge>
                  {course.status !== "published" ? (
                    <Badge variant="danger">
                      {course.status} · only admins can see this page
                    </Badge>
                  ) : null}
                </div>

                <h1 className="mt-5 max-w-2xl font-display text-4xl leading-tight tracking-tight sm:text-5xl">
                  {course.title}
                </h1>
                <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-soft">
                  {course.subtitle}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-soft">
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="size-4 text-brand" />
                    {pluralize(course.lessonCount, "lesson")}
                  </span>
                  {course.totalSeconds > 0 ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="size-4 text-brand" />
                      {formatDuration(course.totalSeconds)}
                    </span>
                  ) : null}
                  <span className="inline-flex items-center gap-1.5">
                    <Globe className="size-4 text-brand" />
                    {course.language}
                  </span>
                  {course.studentCount > 0 ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="size-4 text-brand" />
                      {course.studentCount} enrolled
                    </span>
                  ) : null}
                </div>

                {course.instructorName ? (
                  <div className="mt-6 flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-full bg-brand-soft text-sm font-semibold text-brand-dark">
                      {initials(course.instructorName)}
                    </span>
                    <div className="text-sm">
                      <p className="text-ink-faint">Instructor</p>
                      <p className="font-medium">{course.instructorName}</p>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Purchase card */}
              <aside className="lg:-mt-2">
                <div className="sticky top-24 rounded-card border border-line bg-white p-6 shadow-[0_24px_60px_-40px_rgba(27,22,17,0.45)]">
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-widest text-ink-faint">
                        Price
                      </p>
                      <p className="mt-1 font-display text-4xl">{price}</p>
                    </div>
                  </div>

                  {enrolled && progress ? (
                    <div className="mt-6">
                      <div className="flex items-center justify-between text-xs text-ink-soft">
                        <span>Your progress</span>
                        <span>{progress.percent}%</span>
                      </div>
                      <Progress value={progress.percent} className="mt-2" />
                      <Link
                        href={`/learn/${course.slug}`}
                        className="mt-5 grid h-12 place-items-center rounded-full bg-brand text-sm font-semibold text-paper transition hover:bg-brand-dark"
                      >
                        Continue learning
                      </Link>
                    </div>
                  ) : (
                    <form action={enrollAction} className="mt-6">
                      <input type="hidden" name="courseId" value={course.id} />
                      <SubmitButton
                        size="lg"
                        pendingLabel="Enrolling…"
                        className="w-full"
                      >
                        Enrol for free
                      </SubmitButton>
                      {!user ? (
                        <p className="mt-3 text-center text-xs text-ink-faint">
                          You&apos;ll create a free account first.{" "}
                          <Link
                            href={`/login?next=${encodeURIComponent(`/courses/${course.slug}`)}`}
                            className="text-brand hover:underline"
                          >
                            Have one? Sign in
                          </Link>
                        </p>
                      ) : null}
                    </form>
                  )}

                  <ul className="mt-6 space-y-3 border-t border-line pt-5 text-sm text-ink-soft">
                    {[
                      { icon: BookOpen, label: pluralize(course.lessonCount, "lesson") },
                      ...(course.totalSeconds > 0
                        ? [
                            {
                              icon: Clock,
                              label: `${formatDuration(course.totalSeconds)} of video`,
                            },
                          ]
                        : []),
                      ...(notesCount > 0
                        ? [
                            {
                              icon: FileText,
                              label: `Notes for ${pluralize(notesCount, "lesson")}`,
                            },
                          ]
                        : []),
                      ...(fileCount > 0
                        ? [{ icon: Paperclip, label: `${pluralize(fileCount, "downloadable file")}` }]
                        : []),
                      { icon: BarChart3, label: `${course.level} level` },
                      { icon: InfinityIcon, label: "Lifetime access" },
                    ].map((item) => (
                      <li key={item.label} className="flex items-center gap-2.5">
                        <item.icon className="size-4 text-brand" />
                        {item.label}
                      </li>
                    ))}
                  </ul>
                </div>
              </aside>
            </div>
          </div>
        </div>

        <div className="container-page grid gap-12 py-14 lg:grid-cols-[1.55fr_0.95fr]">
          <div>
            {course.outcomes.length > 0 ? (
            <section className="mb-12">
              <h2 className="font-display text-2xl tracking-tight">
                What you will learn
              </h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {course.outcomes.map((outcome) => (
                  <li
                    key={outcome}
                    className="flex gap-2.5 rounded-xl border border-line bg-white/60 p-3.5 text-sm text-ink-soft"
                  >
                    <Check className="mt-0.5 size-4 shrink-0 text-brand" />
                    {outcome}
                  </li>
                ))}
              </ul>
            </section>
            ) : null}

            <section>
              <div className="flex items-end justify-between gap-4">
                <h2 className="font-display text-2xl tracking-tight">
                  Curriculum
                </h2>
                <p className="text-xs text-ink-faint">
                  {pluralize(sections.length, "module")} · {pluralize(course.lessonCount, "lesson")}
                </p>
              </div>

              <div className="mt-5 overflow-hidden rounded-card border border-line bg-white/70">
                {sections.length === 0 ? (
                  <p className="px-5 py-8 text-center text-sm text-ink-faint">
                    Lessons are being added. Check back soon.
                  </p>
                ) : null}
                {sections.map((section, index) => (
                  <details
                    key={section.id}
                    open={index === 0}
                    className="group border-b border-line last:border-b-0"
                  >
                    <summary className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-paper-deep/40">
                      <div className="flex items-center gap-3">
                        <span className="grid size-7 place-items-center rounded-full bg-paper-deep font-display text-xs">
                          {index + 1}
                        </span>
                        <span className="font-medium">{section.title}</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-ink-faint">
                        <span>{pluralize(section.lessons.length, "lesson")}</span>
                        <svg
                          viewBox="0 0 16 16"
                          className="chevron size-3.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="M4 6l4 4 4-4" strokeLinecap="round" />
                        </svg>
                      </div>
                    </summary>

                    <ul className="border-t border-line bg-paper/60">
                      {section.lessons.map((lesson) => {
                        const canPlay = enrolled || isAdmin || lesson.isPreview;
                        const row = (
                          <div className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
                            <div className="flex min-w-0 items-center gap-3">
                              {canPlay ? (
                                <PlayCircle className="size-4 shrink-0 text-brand" />
                              ) : (
                                <Lock className="size-3.5 shrink-0 text-ink-faint" />
                              )}
                              <span className="truncate text-ink-soft">
                                {lesson.title}
                              </span>
                              {lesson.isPreview ? (
                                <Badge variant="brand" className="shrink-0">
                                  Preview
                                </Badge>
                              ) : null}
                            </div>
                            <span className="flex shrink-0 items-center gap-3 text-xs text-ink-faint">
                              {lesson.hasNotes || lesson.fileCount > 0 ? (
                                <span className="hidden items-center gap-1 sm:inline-flex" title="Includes notes">
                                  <FileText className="size-3.5" /> Notes
                                </span>
                              ) : null}
                              <span>
                                {lesson.durationSec
                                  ? formatClock(lesson.durationSec)
                                  : lesson.hasVideo
                                    ? ""
                                    : lesson.hasNotes || lesson.fileCount > 0
                                      ? "Reading"
                                      : "Coming soon"}
                              </span>
                            </span>
                          </div>
                        );

                        return (
                          <li
                            key={lesson.id}
                            className="border-b border-line/60 last:border-b-0"
                          >
                            {canPlay ? (
                              <Link
                                href={`/learn/${course.slug}/${lesson.id}`}
                                className="block transition hover:bg-white"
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
                ))}
              </div>
            </section>

            {course.description ? (
            <section className="mt-12">
              <h2 className="font-display text-2xl tracking-tight">
                About this course
              </h2>
              <div className="prose-editorial mt-4 max-w-2xl text-sm">
                <p className="whitespace-pre-line">{course.description}</p>
              </div>
            </section>
            ) : null}

            {course.requirements.length > 0 ? (
            <section className="mt-12">
              <h2 className="font-display text-2xl tracking-tight">
                Requirements
              </h2>
              <ul className="mt-4 space-y-2.5">
                {course.requirements.map((requirement) => (
                  <li
                    key={requirement}
                    className="flex items-start gap-2.5 text-sm text-ink-soft"
                  >
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand" />
                    {requirement}
                  </li>
                ))}
              </ul>
            </section>
            ) : null}
          </div>

          <div>
            {course.instructorName && course.instructorBio ? (
              <div className="mb-6 rounded-card border border-line bg-white/70 p-6">
                <p className="text-xs uppercase tracking-widest text-ink-faint">
                  Instructor
                </p>
                <div className="mt-4 flex items-center gap-3">
                  <span className="grid size-12 place-items-center rounded-full bg-brand-soft text-sm font-semibold text-brand-dark">
                    {initials(course.instructorName)}
                  </span>
                  <p className="font-medium">{course.instructorName}</p>
                </div>
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-ink-soft">
                  {course.instructorBio}
                </p>
              </div>
            ) : null}

            {firstPreview && !enrolled ? (
              <div className="rounded-card border border-line bg-marigold-soft/50 p-6">
                <h3 className="font-display text-lg">Not sure yet?</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  Watch a free preview lesson. No account needed.
                </p>
                <Link
                  href={`/learn/${course.slug}/${firstPreview.id}`}
                  className={cn(
                    "mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline",
                  )}
                >
                  <PlayCircle className="size-4" /> Watch “{firstPreview.title}”
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
