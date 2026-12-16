import Link from "next/link";
import type { Metadata } from "next";
import { Trash2 } from "lucide-react";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Progress } from "@/components/ui/progress";
import { removeEnrollmentAction } from "@/lib/actions/admin";
import { listAllEnrollments } from "@/lib/data";
import { formatDate, formatRelative, initials } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Admin · Enrollments" };

export default async function AdminEnrollmentsPage() {
  const enrollments = await listAllEnrollments();

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
        Learning
      </p>
      <h1 className="mt-2 font-display text-3xl tracking-tight">Enrollments</h1>
      <p className="mt-1 text-sm text-ink-soft">
        {enrollments.length} {enrollments.length === 1 ? "enrollment" : "enrollments"} ·
        free enrolment (billing off)
      </p>

      {enrollments.length === 0 ? (
        <div className="mt-6 rounded-card border border-dashed border-line-strong bg-white/50 p-12 text-center text-sm text-ink-soft">
          No enrollments yet. Students appear here when they join a published
          course.
        </div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-card border border-line bg-white/70">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-widest text-ink-faint">
                  <th className="px-5 py-3 font-medium">Student</th>
                  <th className="px-5 py-3 font-medium">Course</th>
                  <th className="px-5 py-3 font-medium">Progress</th>
                  <th className="px-5 py-3 font-medium">Enrolled</th>
                  <th className="px-5 py-3 font-medium">Last active</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {enrollments.map((row) => (
                  <tr key={row.id}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-soft text-[11px] font-semibold text-brand-dark">
                          {initials(row.userName)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium">{row.userName}</p>
                          <p className="truncate text-xs text-ink-faint">{row.userEmail}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <Link
                        href={`/admin/courses/${row.courseId}`}
                        className="hover:text-brand"
                      >
                        {row.courseTitle}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <Progress value={row.percent} className="w-24" />
                        <span className="text-xs text-ink-faint">{row.percent}%</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-ink-faint">
                      {formatDate(row.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-ink-faint">
                      {formatRelative(row.lastActive)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <form action={removeEnrollmentAction}>
                        <input type="hidden" name="enrollmentId" value={row.id} />
                        <ConfirmButton
                          message={`Remove ${row.userName} from "${row.courseTitle}"? Their video lesson progress in this course is deleted.`}
                          aria-label="Remove enrollment"
                          className="text-ink-faint transition hover:text-danger"
                        >
                          <Trash2 className="size-3.5" />
                        </ConfirmButton>
                      </form>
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
