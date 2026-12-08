import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowUpRight,
  BookOpen,
  IndianRupee,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { getAdminOverview } from "@/lib/data";
import { formatDate, formatINR, formatRelative } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Admin overview" };

export default async function AdminOverviewPage() {
  const data = getAdminOverview();
  const totalLeads =
    data.leadsByStage.new +
    data.leadsByStage.contacted +
    data.leadsByStage.interested +
    data.leadsByStage.payment_pending +
    data.leadsByStage.converted;

  const stats = [
    {
      label: "Students",
      value: `${data.totalStudents}`,
      hint: `${data.totalEnrollments} enrollments`,
      icon: Users,
    },
    {
      label: "Published courses",
      value: `${data.publishedCourses}`,
      hint: `${data.totalLessons} lessons total`,
      icon: BookOpen,
    },
    {
      label: "Avg. completion",
      value: `${data.completionRate}%`,
      hint: "Across all enrollments",
      icon: TrendingUp,
    },
    {
      label: "Revenue",
      value: formatINR(data.revenue),
      hint: "Billing is off",
      icon: IndianRupee,
    },
  ];

  const funnel = [
    { label: "New", value: data.leadsByStage.new },
    { label: "Contacted", value: data.leadsByStage.contacted },
    { label: "Interested", value: data.leadsByStage.interested },
    { label: "Payment pending", value: data.leadsByStage.payment_pending },
    { label: "Converted", value: data.leadsByStage.converted },
  ];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
            Dashboard
          </p>
          <h1 className="mt-2 font-display text-3xl tracking-tight">Overview</h1>
          <p className="mt-1 text-sm text-ink-soft">
            {formatDate(new Date().toISOString())} · Demo data, stored locally
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-ink-soft transition hover:text-ink"
        >
          View site <ArrowUpRight className="size-4" />
        </Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-card border border-line bg-white/70 p-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-widest text-ink-faint">
                {stat.label}
              </span>
              <stat.icon className="size-4 text-brand" />
            </div>
            <p className="mt-3 font-display text-3xl">{stat.value}</p>
            <p className="mt-1 text-xs text-ink-faint">{stat.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-card border border-line bg-white/70">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-display text-lg">Recent enrollments</h2>
            <Link
              href="/admin/students"
              className="text-xs text-brand hover:underline"
            >
              All students
            </Link>
          </div>
          <ul className="divide-y divide-line">
            {data.recentEnrollments.map((enrollment) => (
              <li
                key={enrollment.id}
                className="flex items-center justify-between gap-4 px-5 py-3.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-soft text-[11px] font-semibold text-brand-dark">
                    {enrollment.userName
                      .split(" ")
                      .map((part) => part[0])
                      .slice(0, 2)
                      .join("")}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {enrollment.userName}
                    </p>
                    <p className="truncate text-xs text-ink-faint">
                      {enrollment.courseTitle}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-xs text-ink-faint">
                  {formatRelative(enrollment.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-card border border-line bg-white/70">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="font-display text-lg">Lead pipeline</h2>
            <Link
              href="/admin/leads"
              className="text-xs text-brand hover:underline"
            >
              Open CRM
            </Link>
          </div>
          <div className="space-y-4 p-5">
            {funnel.map((stage) => (
              <div key={stage.label}>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-ink-soft">{stage.label}</span>
                  <span className="text-ink-faint">{stage.value}</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-paper-deep">
                  <div
                    className="h-full rounded-full bg-brand"
                    style={{
                      width: `${totalLeads ? Math.round((stage.value / totalLeads) * 100) : 0}%`,
                    }}
                  />
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between border-t border-line pt-4 text-xs">
              <span className="inline-flex items-center gap-1.5 text-ink-soft">
                <UserPlus className="size-3.5" /> Active leads
              </span>
              <span className="font-medium">{data.activeLeads}</span>
            </div>
          </div>
        </section>
      </div>

      <section className="mt-6 rounded-card border border-line bg-white/70">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-lg">Course performance</h2>
          <Link
            href="/admin/courses"
            className="text-xs text-brand hover:underline"
          >
            Manage courses
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-widest text-ink-faint">
                <th className="px-5 py-3 font-medium">Course</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Lessons</th>
                <th className="px-5 py-3 font-medium">Students</th>
                <th className="px-5 py-3 font-medium">Avg. completion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.courseRows.map((row) => (
                <tr key={row.course.id}>
                  <td className="px-5 py-3.5">
                    <Link
                      href={`/admin/courses/${row.course.id}`}
                      className="font-medium hover:text-brand"
                    >
                      {row.course.title}
                    </Link>
                    <p className="text-xs text-ink-faint">
                      {row.course.category}
                    </p>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge
                      variant={
                        row.course.status === "published"
                          ? "brand"
                          : row.course.status === "draft"
                            ? "amber"
                            : "neutral"
                      }
                    >
                      {row.course.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-ink-soft">{row.lessons}</td>
                  <td className="px-5 py-3.5 text-ink-soft">
                    {row.enrollments}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <Progress value={row.avgPercent} className="w-24" />
                      <span className="text-xs text-ink-faint">
                        {row.avgPercent}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
