"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { logoutAction } from "@/lib/actions/auth";
import { initials } from "@/lib/utils";

const courses = { href: "/courses", label: "Courses" };
/** These introduce the site, so only visitors who aren't signed in see them. */
const visitorLinks = [
  { href: "/#how", label: "How it works" },
  { href: "/#faq", label: "FAQ" },
];

export function MobileNav({
  user,
}: {
  user: { name: string; role: "student" | "admin" } | null;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        className="grid size-10 place-items-center rounded-xl border border-line bg-white text-ink"
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>

      {open ? (
        <div className="absolute inset-x-0 top-16 border-b border-line bg-white p-4 shadow-[0_24px_40px_-24px_rgba(16,24,40,0.25)]">
          <nav className="flex flex-col gap-1">
            {user ? (
              <Link
                href="/dashboard"
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-3 text-sm font-medium text-ink-soft transition hover:bg-paper hover:text-ink"
              >
                Dashboard
              </Link>
            ) : null}
            {[courses, ...(user ? [] : visitorLinks)].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-3 text-sm font-medium text-ink-soft transition hover:bg-paper hover:text-ink"
              >
                {link.label}
              </Link>
            ))}
            {user?.role === "admin" ? (
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-3 text-sm font-medium text-ink-soft transition hover:bg-paper hover:text-ink"
              >
                Admin
              </Link>
            ) : null}
          </nav>

          <div className="mt-4 border-t border-line pt-4">
            {user ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-9 place-items-center rounded-lg bg-brand-soft text-xs font-bold text-brand">
                    {initials(user.name)}
                  </span>
                  <span className="text-sm">{user.name}</span>
                </div>
                <form action={logoutAction}>
                  <button
                    type="submit"
                    className="text-sm text-ink-faint"
                  >
                    Sign out
                  </button>
                </form>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="grid h-11 place-items-center rounded-xl border border-line-strong text-sm font-semibold"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setOpen(false)}
                  className="grid h-11 place-items-center rounded-xl bg-brand text-sm font-semibold text-white"
                >
                  Join free
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
