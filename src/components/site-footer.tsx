import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line bg-paper-deep/50">
      <div className="container-page py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-brand font-telugu text-lg leading-none text-paper">
                తె
              </span>
              <span className="font-display text-lg tracking-tight">
                TeluguCourses
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-soft">
              Practical, project-based courses taught in Telugu. Learn at your
              pace, build real things, and get job-ready.
            </p>
            <p className="mt-4 font-telugu text-sm text-ink-faint">
              తెలుగులో నేర్చుకోండి
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-ink-faint">
              Learn
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-soft">
              <li>
                <Link href="/courses" className="hover:text-ink">
                  All courses
                </Link>
              </li>
              <li>
                <Link href="/courses?category=Development" className="hover:text-ink">
                  Development
                </Link>
              </li>
              <li>
                <Link href="/courses?category=Data%20Science" className="hover:text-ink">
                  Data science
                </Link>
              </li>
              <li>
                <Link href="/courses?category=Design" className="hover:text-ink">
                  Design
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-ink-faint">
              Company
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-soft">
              <li>
                <Link href="/#instructor" className="hover:text-ink">
                  About the instructor
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="hover:text-ink">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-ink">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-ink-faint">
              Support
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-ink-soft">
              <li>
                <a href="mailto:support@telugucourses.in" className="hover:text-ink">
                  support@telugucourses.in
                </a>
              </li>
              <li>
                <Link href="/legal/terms" className="hover:text-ink">
                  Terms
                </Link>
              </li>
              <li>
                <Link href="/legal/privacy" className="hover:text-ink">
                  Privacy
                </Link>
              </li>
              <li>
                <Link href="/legal/refunds" className="hover:text-ink">
                  Refund policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-line pt-6 text-xs text-ink-faint sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} TeluguCourses. All rights reserved.</p>
          <p>Built in Telugu. Made in India.</p>
        </div>
      </div>
    </footer>
  );
}
