import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/auth";
import { initials } from "@/lib/utils";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";

export async function SiteHeader() {
  const user = await getCurrentUser();
  const links = [
    ...(user ? [{ href: "/dashboard", label: "Dashboard" }] : []),
    { href: "/courses", label: "Courses" },
    // These introduce the site, so only visitors who aren't signed in see them.
    ...(user
      ? []
      : [
          { href: "/#how", label: "How it works" },
          { href: "/#faq", label: "FAQ" },
        ]),
    ...(user?.role === "admin" ? [{ href: "/admin", label: "Admin" }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/85 backdrop-blur-md [--logo-ring:#fff]">
      <div className="container-page flex h-16 items-center gap-8">
        <Logo />

        <nav className="hidden items-center gap-1 text-sm font-medium text-ink-soft md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 transition hover:bg-paper hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Link
                href={user.role === "admin" ? "/admin" : "/dashboard"}
                className="flex items-center gap-2 rounded-xl py-1.5 pl-1.5 pr-3 transition hover:bg-paper"
              >
                <span className="grid size-8 place-items-center rounded-lg bg-brand-soft text-xs font-bold text-brand">
                  {initials(user.name)}
                </span>
                <span className="max-w-32 truncate text-sm font-medium">{user.name}</span>
              </Link>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="rounded-lg px-3 py-2 text-sm font-medium text-ink-faint transition hover:bg-paper hover:text-ink"
                >
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-3 py-2 text-sm font-medium text-ink-soft transition hover:bg-paper hover:text-ink"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="inline-flex h-10 items-center rounded-xl bg-brand px-4 text-sm font-semibold text-white transition hover:bg-brand-dark"
              >
                Join free
              </Link>
            </>
          )}
        </div>

        <div className="ml-auto md:hidden">
          <MobileNav user={user ? { name: user.name, role: user.role } : null} />
        </div>
      </div>
    </header>
  );
}
