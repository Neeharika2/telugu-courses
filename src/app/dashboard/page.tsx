import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ChevronRight, Compass, Flame, Play, Settings } from "lucide-react";
import { CourseCover } from "@/components/course-cover";
import { buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { requireUser } from "@/lib/auth";
import { BADGES } from "@/lib/badges";
import { getUserStats, listUserCourses } from "@/lib/data";
import { getRewards } from "@/lib/rewards";
import { SHEET_COURSE_SLUG } from "@/lib/sheet-paths";
import { cn, formatDuration, formatRelative, pluralize } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");
  const [courses, stats, rewards] = await Promise.all([
    listUserCourses(user.id),
    getUserStats(user.id),
    getRewards(user.id),
  ]);

  const byRecent = [...courses].sort(
    (a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime(),
  );
  const active = byRecent.find((item) => item.percent < 100) ?? byRecent[0];
  const firstName = user.name.split(" ")[0];

  return (
    <div className="container-page py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p lang="te" className="font-telugu text-sm font-medium text-marigold-ink">నమస్కారం, {firstName}</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">Dashboard</h1>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/settings" className={buttonVariants({ variant: "outline" })}>
            <Settings className="size-4" /> Account
          </Link>
          <Link href="/courses" className={buttonVariants({ variant: "secondary" })}>
            <Compass className="size-4" /> Explore courses
          </Link>
        </div>
      </div>

      {active ? (
        <section className="mt-8 grid grid-cols-1 overflow-hidden rounded-card bg-night text-white md:grid-cols-[1.1fr_1fr]">
          <div className="flex flex-col justify-between gap-8 p-7 sm:p-9">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/50">
                {active.completed === 0 ? "Ready to start" : "Continue where you left off"}
              </p>
              <h2 className="mt-3 text-2xl font-extrabold leading-snug tracking-tight sm:text-3xl">
                {active.course.title}
              </h2>
              <p className="mt-2 text-sm text-white/60">
                Last opened {formatRelative(active.lastUpdated)}
              </p>
            </div>
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-white/70">
                <span>
                  {active.completed} of {pluralize(active.total, active.unit)} done
                </span>
                <span>{active.percent}%</span>
              </div>
              <Progress value={active.percent} className="mt-2 bg-white/15" barClassName="bg-marigold" />
              <Link
                href={active.continueHref}
                className={cn(buttonVariants({ variant: "accent", size: "lg" }), "mt-6")}
              >
                <Play className="size-4 fill-current" />
                {active.completed === 0
                  ? "Start learning"
                  : active.unit === "problem"
                    ? "Go to the next problem"
                    : "Resume lesson"}
              </Link>
            </div>
          </div>
          <CourseCover
            title={active.course.title}
            category={active.course.category}
            accent={active.course.accent}
            className="hidden min-h-64 md:block"
          />
        </section>
      ) : null}

      <dl className="mt-4 grid grid-cols-2 gap-3 sm:mt-6 sm:gap-4 lg:grid-cols-4">
        {[
          { label: "Courses joined", value: `${stats.courses}` },
          { label: "Problems solved", value: `${rewards.stats.solved}` },
          { label: "Lessons completed", value: `${stats.lessonsCompleted}` },
          { label: "Time learned", value: formatDuration(stats.seconds) },
        ].map((stat) => (
          <div key={stat.label} className="rounded-card border border-line bg-white px-4 py-4 sm:px-6 sm:py-5">
            <dt className="text-xs font-medium text-ink-faint">{stat.label}</dt>
            <dd className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">{stat.value}</dd>
          </div>
        ))}
      </dl>

      {rewards.streak.longest > 0 || rewards.earned.length > 0 ? (
        <Link
          href={`/courses/${SHEET_COURSE_SLUG}#rewards`}
          className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-card border border-line bg-white px-5 py-4 transition hover:border-brand/30"
        >
          <span className="flex items-center gap-2 text-sm font-bold text-ink">
            <Flame
              className={cn(
                "size-4",
                rewards.streak.activeToday ? "fill-marigold text-marigold" : "text-marigold",
              )}
            />
            {rewards.streak.current > 0
              ? `${rewards.streak.current}-day DSA streak`
              : "Start a new DSA streak"}
          </span>
          <span className="text-xs text-ink-faint">
            Best {rewards.streak.longest} {rewards.streak.longest === 1 ? "day" : "days"} ·{" "}
            {rewards.earned.length} of {BADGES.length} badges
          </span>
          <ChevronRight className="ml-auto size-4 text-ink-faint" />
        </Link>
      ) : null}

      <section className="mt-12">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-extrabold tracking-tight">Your courses</h2>
          <span className="text-sm text-ink-faint">
            {courses.length} {courses.length === 1 ? "course" : "courses"}
          </span>
        </div>

        {courses.length === 0 ? (
          <div className="mt-4 rounded-card border border-dashed border-line-strong bg-white p-12 text-center">
            <h3 className="text-xl font-bold">You haven&apos;t enrolled in a course yet</h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-ink-soft">
              Every course is free for now. Open one, press Enroll, and it will show up here.
            </p>
            <Link href="/courses" className={cn(buttonVariants(), "mt-5")}>
              Browse courses <ArrowRight className="size-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((item) => (
              <div
                key={item.enrollment.id}
                className="flex flex-col rounded-card border border-line bg-white p-2 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
              >
                <CourseCover
                  title={item.course.title}
                  category={item.course.category}
                  accent={item.course.accent}
                  className="aspect-[16/8] rounded-[0.7rem]"
                />
                <div className="flex flex-1 flex-col px-3 pb-3 pt-4">
                  <h3 className="font-bold leading-snug tracking-tight">{item.course.title}</h3>
                  <div className="mt-3 flex items-center gap-3">
                    <Progress value={item.percent} />
                    <span className="shrink-0 text-xs font-semibold text-ink-soft">
                      {item.percent}%
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-ink-faint">
                    {item.completed} of {pluralize(item.total, item.unit)}
                  </p>
                  <div className="mt-auto flex gap-2 pt-5">
                    <Link href={item.continueHref} className={cn(buttonVariants({ size: "sm" }), "flex-1")}>
                      {item.percent >= 100 ? "Review" : item.completed === 0 ? "Start" : "Continue"}
                    </Link>
                    <Link
                      href={`/courses/${item.course.slug}`}
                      className={buttonVariants({ variant: "outline", size: "sm" })}
                    >
                      Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
