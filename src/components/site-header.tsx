import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/auth";
import { initials } from "@/lib/utils";
import { MobileNav } from "./mobile-nav";

export async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/85 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-brand font-telugu text-lg leading-none text-paper">
            తె
          </span>
          <span className="font-display text-lg tracking-tight">
            TeluguCourses
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm text-ink-soft md:flex">
          <Link href="/courses" className="transition hover:text-ink">
            Courses
          </Link>
          <Link href="/#why" className="transition hover:text-ink">
            Why us
          </Link>
          <Link href="/#instructor" className="transition hover:text-ink">
            Instructor
          </Link>
          {user ? (
            <Link href="/dashboard" className="transition hover:text-ink">
              Dashboard
            </Link>
          ) : null}
          {user?.role === "admin" ? (
            <Link href="/admin" className="transition hover:text-ink">
              Admin
            </Link>
          ) : null}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link
                href={user.role === "admin" ? "/admin" : "/dashboard"}
                className="flex items-center gap-2.5 rounded-full border border-line bg-white/70 py-1.5 pl-1.5 pr-4 transition hover:bg-white"
              >
                <span className="grid size-8 place-items-center rounded-full bg-brand-soft text-xs font-semibold text-brand-dark">
                  {initials(user.name)}
                </span>
                <span className="max-w-28 truncate text-sm">{user.name}</span>
              </Link>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="text-sm text-ink-faint transition hover:text-ink"
                >
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm text-ink-soft transition hover:text-ink"
              >
                Sign in
              </Link>
              <Link
                href="/courses"
                className="inline-flex h-10 items-center rounded-full bg-brand px-5 text-sm font-medium text-paper transition hover:bg-brand-dark"
              >
                Start learning
              </Link>
            </>
          )}
        </div>

        <MobileNav
          user={
            user
              ? { name: user.name, role: user.role }
              : null
          }
        />
      </div>
    </header>
  );
}
