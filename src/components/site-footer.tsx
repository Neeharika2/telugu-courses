import Link from "next/link";
import { Logo } from "./logo";

const columns = [
  {
    title: "Learn",
    links: [
      { href: "/courses", label: "All courses" },
      { href: "/dashboard", label: "Dashboard" },
      { href: "/signup", label: "Create an account" },
    ],
  },
  {
    title: "Help",
    links: [{ href: "/contact", label: "Contact" }],
  },
  {
    title: "Legal",
    links: [
      { href: "/legal/terms", label: "Terms" },
      { href: "/legal/privacy", label: "Privacy" },
      { href: "/legal/refunds", label: "Refund policy" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-8 border-t border-line bg-white">
      <div className="container-page flex flex-wrap items-center justify-between gap-4 py-5 text-xs text-ink-soft">
        <Logo />
        <nav className="flex flex-wrap gap-4">
          {columns
            .flatMap((group) => group.links)
            .map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-brand">
                {link.label}
              </Link>
            ))}
        </nav>
        <span>© {new Date().getFullYear()} TeluguCourses</span>
      </div>
    </footer>
  );
}
