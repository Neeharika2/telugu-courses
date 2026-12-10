import Link from "next/link";
import type { Metadata } from "next";
import { Mail, MessageCircle } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="container-narrow py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
          Contact
        </p>
        <h1 className="mt-3 font-display text-4xl tracking-tight">
          We read every message.
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-soft">
          Questions about a course, a payment, or a bug? Send us an email and we
          will get back to you within two business days.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <a
            href="mailto:support@telugucourses.in"
            className="rounded-card border border-line bg-white/70 p-6 transition hover:border-line-strong"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand-dark">
              <Mail className="size-5" />
            </span>
            <h2 className="mt-4 font-display text-lg">Student support</h2>
            <p className="mt-1 text-sm text-ink-soft">support@telugucourses.in</p>
            <p className="mt-1 text-xs text-ink-faint">
              Courses, access, progress, refunds
            </p>
          </a>
          <a
            href="mailto:hello@telugucourses.in"
            className="rounded-card border border-line bg-white/70 p-6 transition hover:border-line-strong"
          >
            <span className="grid size-10 place-items-center rounded-xl bg-marigold-soft text-marigold-ink">
              <MessageCircle className="size-5" />
            </span>
            <h2 className="mt-4 font-display text-lg">Everything else</h2>
            <p className="mt-1 text-sm text-ink-soft">hello@telugucourses.in</p>
            <p className="mt-1 text-xs text-ink-faint">
              Partnerships, teaching, feedback
            </p>
          </a>
        </div>

        <div className="mt-10 rounded-card border border-line bg-paper-deep/50 p-6">
          <h2 className="font-display text-lg">Before you write</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            Most questions are answered on the{" "}
            <Link href="/#faq" className="text-brand hover:underline">
              FAQ
            </Link>
            . For account issues, include the email address you signed up with so
            we can find you quickly.
          </p>
          <Link
            href="/courses"
            className={buttonVariants({ variant: "outline", size: "sm" }) + " mt-4 inline-flex"}
          >
            Browse courses
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
