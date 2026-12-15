"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Contact,
  ExternalLink,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Settings,
  Users,
} from "lucide-react";
import { LogoMark } from "@/components/logo";
import { logoutAction } from "@/lib/actions/auth";
import { cn, initials } from "@/lib/utils";

const items = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/courses", label: "Courses", icon: BookOpen },
  { href: "/admin/enrollments", label: "Enrollments", icon: GraduationCap },
  { href: "/admin/students", label: "Users", icon: Users },
  { href: "/admin/leads", label: "Leads / CRM", icon: Contact },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminSidebar({ userName }: { userName: string }) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/admin"
      ? pathname === "/admin"
      : pathname.startsWith(href) ||
        // The DSA sheet editor belongs to the DSA course.
        (href === "/admin/courses" && pathname.startsWith("/admin/sheet"));

  const nav = (
    <nav className="flex gap-1 lg:flex-col">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            "flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition",
            isActive(item.href)
              ? "bg-brand text-paper"
              : "text-ink-soft hover:bg-paper hover:text-ink",
          )}
        >
          <item.icon className="size-4 shrink-0" />
          <span className="whitespace-nowrap">{item.label}</span>
        </Link>
      ))}
    </nav>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-line bg-white px-4 py-6 lg:flex">
        <Link href="/admin" className="flex items-center gap-2.5 px-2">
          <LogoMark />
          <div>
            <p className="text-sm font-bold leading-tight tracking-tight">TeluguCourses</p>
            <p className="text-[11px] uppercase tracking-widest text-ink-faint">
              Admin
            </p>
          </div>
        </Link>

        <div className="mt-8 flex-1">{nav}</div>

        <div className="space-y-1 border-t border-line pt-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-ink-soft transition hover:bg-paper hover:text-ink"
          >
            <ExternalLink className="size-4" /> View site
          </Link>
          <div className="flex items-center justify-between gap-2 rounded-xl px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-soft text-xs font-bold text-brand">
                {initials(userName)}
              </span>
              <span className="truncate text-sm">{userName}</span>
            </div>
            <form action={logoutAction}>
              <button
                type="submit"
                aria-label="Sign out"
                className="text-ink-faint transition hover:text-danger"
              >
                <LogOut className="size-4" />
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <Link href="/admin" className="flex items-center gap-2">
            <span lang="te" className="grid size-8 place-items-center rounded-lg bg-brand font-telugu text-base leading-none text-paper">
              తె
            </span>
            <span className="font-display text-sm">Admin</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/" className="text-xs text-ink-faint">
              View site
            </Link>
            <form action={logoutAction}>
              <button type="submit" className="text-xs text-ink-faint">
                Sign out
              </button>
            </form>
          </div>
        </div>
        <div className="overflow-x-auto px-3 pb-2">{nav}</div>
      </div>
    </>
  );
}
