import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  BookOpen,
  Clock3,
  Compass,
  PlayCircle,
  Sparkles,
  Trophy,
} from "lucide-react";
import { CourseCover } from "@/components/course-cover";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { requireUser } from "@/lib/auth";
import { getUserStats, listUserCourses } from "@/lib/data";
import { cn, formatDuration, formatRelative } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");
  const courses = await listUserCourses(user.id);
  const stats = await getUserStats(user.id);

  const active = [...courses].sort(
    (a, b) =>
      new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime(),
  )[0];

  return (
    <div className="container-page py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-telugu text-sm text-brand">నమస్కారం</p>
          <h1 className="mt-1 font-display text-3xl tracking-tight sm:text-4xl">
            Welcome back, {user.name.split(" ")[0]}.
          </h1>
          <p className="mt-2 text-sm text-ink-soft">
            {courses.length === 0
              ? "Your first course is one click away."
              : "Pick up where you left off, or start something new."}
          </p>
        </div>
        <Link
          href="/courses"
          className={cn(buttonVariants({ variant: "outline" }), "gap-2")}
        >
          <Compass className="size-4" />
          Explore courses
        </Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          {
            icon: BookOpen,
            label: "Courses enrolled",
            value: `${stats.courses}`,
          },
          {
            icon: Trophy,
            label: "Lessons completed",
            value: `${stats.lessonsCompleted}`,
          },
          {
            icon: Clock3,
            label: "Time learned",
            value: formatDuration(stats.seconds),
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-card border border-line bg-white/70 p-5"
          >
            <div className="flex items-center gap-2 text-ink-faint">
              <stat.icon className="size-4" />
              <span className="text-xs uppercase tracking-widest">
                {stat.label}
              </span>
            </div>
            <p className="mt-3 font-display text-3xl">{stat.value}</p>
          </div>
        ))}
      </div>

      {active ? (
        <section className="mt-10">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl tracking-tight">
              Continue learning
            </h2>
            <span className="text-xs text-ink-faint">
              Last opened {formatRelative(active.lastUpdated)}
            </span>
          </div>

          <div className="mt-4 grid overflow-hidden rounded-card border border-line bg-white/80 sm:grid-cols-[240px_1fr]">
            <CourseCover
              title={active.course.title}
              category={active.course.category}
              accent={active.course.accent}
              className="h-36 sm:h-full"
            />
            <div className="p-6">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="brand">{active.course.category}</Badge>
                <Badge variant="outline">{active.course.level}</Badge>
              </div>
              <h3 className="mt-3 font-display text-xl leading-snug">
                {active.course.title}
              </h3>
              <div className="mt-4 flex items-center gap-3">
                <Progress value={active.percent} className="max-w-xs" />
                <span className="text-xs text-ink-faint">
                  {active.completedLessons}/{active.totalLessons} lessons
                </span>
              </div>
              <Link
                href={
                  active.nextLessonId
                    ? `/learn/${active.course.slug}/${active.nextLessonId}`
                    : `/learn/${active.course.slug}`
                }
                className={cn(
                  buttonVariants({ size: "md" }),
                  "mt-5 inline-flex gap-2",
                )}
              >
                <PlayCircle className="size-4" />
                {active.completedLessons === 0
                  ? "Start course"
                  : "Resume lesson"}
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl tracking-tight">My courses</h2>
          <span className="text-xs text-ink-faint">
            {courses.length} {courses.length === 1 ? "course" : "courses"}
          </span>
        </div>

        {courses.length === 0 ? (
          <div className="mt-4 rounded-card border border-dashed border-line-strong bg-white/50 p-12 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-brand-soft text-brand-dark">
              <Sparkles className="size-5" />
            </span>
            <h3 className="mt-4 font-display text-xl">
              You have not enrolled yet
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-ink-soft">
              Every course is free to join. Pick one and your dashboard will
              fill up.
            </p>
            <Link href="/courses" className={cn(buttonVariants(), "mt-5")}>
              Browse courses <ArrowRight className="size-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {courses.map((item) => (
              <div
                key={item.enrollment.id}
                className="flex flex-col gap-4 rounded-card border border-line bg-white/70 p-4 sm:flex-row sm:items-center"
              >
                <CourseCover
                  title={item.course.title}
                  category={item.course.category}
                  accent={item.course.accent}
                  className="h-24 w-full shrink-0 rounded-xl sm:w-40"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline">{item.course.level}</Badge>
                    <span className="text-xs text-ink-faint">
                      {item.course.instructorName}
                    </span>
                  </div>
                  <h3 className="mt-1.5 truncate font-display text-lg">
                    {item.course.title}
                  </h3>
                  <div className="mt-2 flex items-center gap-3">
                    <Progress value={item.percent} className="max-w-xs" />
                    <span className="shrink-0 text-xs text-ink-faint">
                      {item.percent}%
                    </span>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Link
                    href={
                      item.nextLessonId
                        ? `/learn/${item.course.slug}/${item.nextLessonId}`
                        : `/learn/${item.course.slug}`
                    }
                    className={buttonVariants({ size: "sm" })}
                  >
                    {item.completedLessons === 0 ? "Start" : "Continue"}
                  </Link>
                  <Link
                    href={`/courses/${item.course.slug}`}
                    className={buttonVariants({ variant: "ghost", size: "sm" })}
                  >
                    Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-12 grid gap-4 rounded-card border border-line bg-marigold-soft/40 p-6 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <h2 className="font-display text-xl">Your account</h2>
          <p className="mt-1 text-sm text-ink-soft">
            Update your name, review your details, or sign out.
          </p>
        </div>
        <Link
          href="/dashboard/settings"
          className={buttonVariants({ variant: "secondary" })}
        >
          Account settings
        </Link>
      </section>
    </div>
  );
}
