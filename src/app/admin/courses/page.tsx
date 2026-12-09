import Link from "next/link";
import type { Metadata } from "next";
import { ExternalLink, Pencil, Plus } from "lucide-react";
import { accentGradient } from "@/components/course-cover";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { togglePublishAction } from "@/lib/actions/courses";
import { listCourses } from "@/lib/data";
import { cn, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Admin · Courses" };

export default async function AdminCoursesPage() {
  const courses = await listCourses({ includeDrafts: true });

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
            Content
          </p>
          <h1 className="mt-2 font-display text-3xl tracking-tight">Courses</h1>
          <p className="mt-1 text-sm text-ink-soft">
            {courses.length} courses ·{" "}
            {courses.filter((c) => c.status === "published").length} published
          </p>
        </div>
        <Link href="/admin/courses/new" className={buttonVariants()}>
          <Plus className="size-4" /> New course
        </Link>
      </div>

      {courses.length === 0 ? (
        <div className="mt-6 rounded-card border border-dashed border-line-strong bg-white/50 p-12 text-center">
          <h2 className="font-display text-xl">No courses yet</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-ink-soft">
            Create a course, add modules and lessons, upload a video for each
            lesson, then publish it for students.
          </p>
          <Link href="/admin/courses/new" className={cn(buttonVariants(), "mt-5")}>
            <Plus className="size-4" /> Create your first course
          </Link>
        </div>
      ) : (
      <div className="mt-6 overflow-hidden rounded-card border border-line bg-white/70">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-widest text-ink-faint">
                <th className="px-5 py-3 font-medium">Course</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Lessons</th>
                <th className="px-5 py-3 font-medium">Videos</th>
                <th className="px-5 py-3 font-medium">Students</th>
                <th className="px-5 py-3 font-medium">Created</th>
                <th className="px-5 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {courses.map((course) => (
                <tr key={course.id} className="align-middle">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          "size-9 shrink-0 rounded-lg bg-gradient-to-br",
                          accentGradient(course.accent),
                        )}
                      />
                      <div className="min-w-0">
                        <Link
                          href={`/admin/courses/${course.id}`}
                          className="block truncate font-medium hover:text-brand"
                        >
                          {course.title}
                        </Link>
                        <p className="truncate text-xs text-ink-faint">
                          /{course.slug}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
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
                  </td>
                  <td className="px-5 py-3.5 text-ink-soft">
                    {course.lessonCount}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={
                        course.videoCount < course.lessonCount
                          ? "text-[#9c5f1b]"
                          : "text-ink-soft"
                      }
                    >
                      {course.videoCount}/{course.lessonCount}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-ink-soft">
                    {course.studentCount}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-ink-faint">
                    {formatDate(course.createdAt)}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-2">
                      {course.status === "published" ? (
                        <Link
                          href={`/courses/${course.slug}`}
                          className="grid size-8 place-items-center rounded-lg border border-line text-ink-faint transition hover:text-ink"
                          aria-label="View course"
                        >
                          <ExternalLink className="size-3.5" />
                        </Link>
                      ) : null}
                      <form action={togglePublishAction}>
                        <input type="hidden" name="id" value={course.id} />
                        <button
                          type="submit"
                          className="rounded-lg border border-line px-2.5 py-1.5 text-xs text-ink-soft transition hover:border-line-strong hover:text-ink"
                        >
                          {course.status === "published" ? "Unpublish" : "Publish"}
                        </button>
                      </form>
                      <Link
                        href={`/admin/courses/${course.id}`}
                        className="grid size-8 place-items-center rounded-lg border border-line text-ink-faint transition hover:text-ink"
                        aria-label="Edit course"
                      >
                        <Pencil className="size-3.5" />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      )}
    </div>
  );
}
