import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { setUserRoleAction } from "@/lib/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { listUsers } from "@/lib/data";
import { formatDate, formatRelative, initials } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Admin · Users" };

export default async function AdminUsersPage() {
  const me = await requireAdmin();
  const users = await listUsers();
  const students = users.filter((u) => u.role === "student");
  const admins = users.filter((u) => u.role === "admin");

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
        People
      </p>
      <h1 className="mt-2 font-display text-3xl tracking-tight">Users</h1>
      <p className="mt-1 text-sm text-ink-soft">
        {students.length} {students.length === 1 ? "student" : "students"} ·{" "}
        {admins.length} {admins.length === 1 ? "admin" : "admins"}. Everyone
        who signs up is a student; promote someone here to give them admin
        access.
      </p>

      <div className="mt-6 overflow-hidden rounded-card border border-line bg-white/70">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-widest text-ink-faint">
                <th className="px-5 py-3 font-medium">User</th>
                <th className="px-5 py-3 font-medium">Role</th>
                <th className="px-5 py-3 font-medium">Joined</th>
                <th className="px-5 py-3 font-medium">Courses</th>
                <th className="px-5 py-3 font-medium">Last active</th>
                <th className="px-5 py-3 text-right font-medium">Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 place-items-center rounded-full bg-brand-soft text-xs font-semibold text-brand-dark">
                        {initials(user.name)}
                      </span>
                      <div>
                        <p className="font-medium">
                          {user.name}
                          {user.id === me.id ? (
                            <span className="ml-1.5 text-xs font-normal text-ink-faint">
                              (you)
                            </span>
                          ) : null}
                        </p>
                        <p className="text-xs text-ink-faint">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant={user.role === "admin" ? "amber" : "neutral"}>
                      {user.role}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-ink-faint">
                    {formatDate(user.createdAt)}
                  </td>
                  <td className="px-5 py-3.5 text-ink-soft">{user.enrollmentCount}</td>
                  <td className="px-5 py-3.5 text-xs text-ink-faint">
                    {formatRelative(user.lastActive)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {user.id === me.id ? null : (
                      <form action={setUserRoleAction}>
                        <input type="hidden" name="userId" value={user.id} />
                        <input
                          type="hidden"
                          name="role"
                          value={user.role === "admin" ? "student" : "admin"}
                        />
                        <ConfirmButton
                          message={
                            user.role === "admin"
                              ? `Remove admin access from ${user.name}?`
                              : `Give ${user.name} full admin access (courses, videos, users)?`
                          }
                          className="rounded-lg border border-line px-2.5 py-1.5 text-xs text-ink-soft transition hover:border-line-strong hover:text-ink"
                        >
                          {user.role === "admin" ? "Make student" : "Make admin"}
                        </ConfirmButton>
                      </form>
                    )}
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
