import Link from "next/link";
import { Logo } from "./logo";

const columns = [
  {
    title: "Learn",
    links: [
      { href: "/courses", label: "All courses" },
      { href: "/dashboard", label: "My learning" },
      { href: "/signup", label: "Create an account" },
    ],
  },
  {
    title: "About",
    links: [
      { href: "/#how", label: "How it works" },
      { href: "/#faq", label: "FAQ" },
      { href: "/contact", label: "Contact" },
    ],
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
    <footer className="mt-24 bg-night text-white/70 [--logo-ring:#0c1830]">
      <div className="container-page py-16">
        <div className="grid gap-12 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Logo inverted />
            <p className="mt-5 max-w-xs text-sm leading-relaxed">
              Practical video courses taught in Telugu, with notes for every
              lesson. Learn at your own pace.
            </p>
            <p lang="te" className="mt-5 font-telugu text-sm text-white/50">తెలుగులో నేర్చుకోండి</p>
            <a
              href="mailto:support@telugucourses.in"
              className="mt-6 inline-block text-sm font-medium text-white hover:underline"
            >
              support@telugucourses.in
            </a>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-white/45">
                {column.title}
              </h4>
              <ul className="mt-4 space-y-3 text-sm">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="transition hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} TeluguCourses. All rights reserved.</p>
          <p>Made in India, taught in Telugu.</p>
        </div>
      </div>
    </footer>
  );
}
