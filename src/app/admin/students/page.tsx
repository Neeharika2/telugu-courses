import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { listStudents } from "@/lib/data";
import { formatDate, formatRelative, initials } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Admin · Students" };

export default async function AdminStudentsPage() {
  const students = listStudents();

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
        People
      </p>
      <h1 className="mt-2 font-display text-3xl tracking-tight">Students</h1>
      <p className="mt-1 text-sm text-ink-soft">
        {students.length} registered students ·{" "}
        {students.filter((s) => s.enrollmentCount > 0).length} enrolled in a
        course
      </p>

      <div className="mt-6 overflow-hidden rounded-card border border-line bg-white/70">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-widest text-ink-faint">
                <th className="px-5 py-3 font-medium">Student</th>
                <th className="px-5 py-3 font-medium">Joined</th>
                <th className="px-5 py-3 font-medium">Courses</th>
                <th className="px-5 py-3 font-medium">Last active</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {students.map((student) => (
                <tr key={student.id}>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 place-items-center rounded-full bg-brand-soft text-xs font-semibold text-brand-dark">
                        {initials(student.name)}
                      </span>
                      <div>
                        <p className="font-medium">{student.name}</p>
                        <p className="text-xs text-ink-faint">{student.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-ink-faint">
                    {formatDate(student.createdAt)}
                  </td>
                  <td className="px-5 py-3.5 text-ink-soft">
                    {student.enrollmentCount}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-ink-faint">
                    {formatRelative(student.lastActive)}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant={student.enrollmentCount > 0 ? "brand" : "neutral"}>
                      {student.enrollmentCount > 0 ? "Active" : "Signed up"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
