import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const dynamic = "force-dynamic";

const documents: Record<
  string,
  { title: string; intro: string; sections: { heading: string; body: string }[] }
> = {
  terms: {
    title: "Terms of Service",
    intro:
      "These terms explain the agreement between you and TeluguCourses when you use this website and its courses.",
    sections: [
      {
        heading: "Using the platform",
        body: "You need an account to enrol in a course. Keep your login details private and use the platform lawfully. We may suspend accounts that abuse the service, share access, or attempt to download and redistribute course videos.",
      },
      {
        heading: "Courses and access",
        body: "During the beta, courses are provided free of charge. When paid courses launch, prices will be shown before checkout. Enrolling grants you a personal, non-transferable licence to watch the course for as long as it remains on the platform.",
      },
      {
        heading: "Payments and refunds",
        body: "Payments are processed by Razorpay. Refunds are governed by the refund policy. Nothing in these terms limits rights you have under applicable Indian consumer law.",
      },
      {
        heading: "Changes",
        body: "We may update these terms as the product evolves. Material changes will be announced on the site. Continued use after a change means you accept the updated terms.",
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    intro:
      "This policy describes what we collect, why we collect it, and the choices you have.",
    sections: [
      {
        heading: "What we collect",
        body: "Account details (name, email), course activity (enrolments, lesson progress), and basic technical data needed to operate the service. Payment card details are handled by Razorpay and never stored on our servers.",
      },
      {
        heading: "How we use it",
        body: "To deliver courses, save your progress, send transactional emails (receipts, password resets), respond to support requests, and understand which courses are working. We do not sell personal data.",
      },
      {
        heading: "Where it is stored",
        body: "Data is stored with Supabase (PostgreSQL) and email is delivered through Zoho ZeptoMail. Video is served from Cloudflare R2. Each provider processes data under its own terms and security commitments.",
      },
      {
        heading: "Your choices",
        body: "You can request access, correction, or deletion of your account data by writing to support@telugucourses.in. Some records, such as payment receipts, may be retained where the law requires it.",
      },
    ],
  },
  refunds: {
    title: "Refund Policy",
    intro:
      "We want you to feel confident trying a course. This policy explains when refunds apply.",
    sections: [
      {
        heading: "Free courses",
        body: "Courses offered free during the beta do not involve a payment, so no refund is applicable.",
      },
      {
        heading: "Paid courses",
        body: "When paid courses launch, you may request a refund within 7 days of purchase if you have watched less than 20% of the course. Refunds are processed to the original payment method through Razorpay.",
      },
      {
        heading: "How to request",
        body: "Email support@telugucourses.in with your order details. We aim to respond within two business days and to complete approved refunds within 5–7 business days.",
      },
      {
        heading: "Exceptions",
        body: "Refunds may be declined where there is evidence of account sharing, content redistribution, or abuse of the refund policy.",
      },
    ],
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = documents[slug];
  return { title: doc?.title ?? "Legal" };
}

export default async function LegalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = documents[slug];
  if (!doc) notFound();

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="container-narrow py-14">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
          Legal
        </p>
        <h1 className="mt-3 font-display text-4xl tracking-tight">
          {doc.title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ink-soft">
          {doc.intro}
        </p>
        <p className="mt-2 text-xs text-ink-faint">
          Last updated: {new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>

        <div className="mt-10 space-y-8">
          {doc.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="font-display text-xl tracking-tight">
                {section.heading}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                {section.body}
              </p>
            </section>
          ))}
        </div>

        <div className="mt-12 rounded-card border border-line bg-white/60 p-5 text-sm text-ink-soft">
          Questions? Write to{" "}
          <a
            href="mailto:support@telugucourses.in"
            className="text-brand hover:underline"
          >
            support@telugucourses.in
          </a>{" "}
          or visit the{" "}
          <Link href="/contact" className="text-brand hover:underline">
            contact page
          </Link>
          .
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
