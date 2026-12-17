import Link from "next/link";
import { SheetBoard } from "@/components/sheet/sheet-board";
import { getCurrentUser } from "@/lib/auth";
import { getSheet, getSheetProgress, SHEET_COURSE_SLUG } from "@/lib/sheet";
import { getRewards } from "@/lib/rewards";
import { BILLING_ENABLED, isFreeCourse } from "@/lib/config";
import { isEnrolled, listCourses } from "@/lib/data";
import { CourseCard } from "@/components/course-card";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const dynamic = "force-dynamic";

const faqs = [
  {
    q: "Are the courses really free?",
    a: BILLING_ENABLED ? "Check each course page for pricing and enrollment availability." : "Yes. Right now every course is free to join and watch. If paid courses are added later, anything you have already joined stays available to you.",
  },
  {
    q: "What language are the lessons in?",
    a: "Lessons are taught in Telugu. Technical terms, code and documentation stay in English so you can work confidently outside the course.",
  },
  {
    q: "Do lessons come with notes?",
    a: "Many lessons include written notes and downloadable files such as PDFs and code, right under the video. Some lessons are reading-only.",
  },
  {
    q: "Do I need experience?",
    a: "No. Beginner courses start from the basics, and each course page lists what you need before you begin.",
  },
  {
    q: "Can I try a course before joining?",
    a: "Yes. Look for lessons marked Free preview in the curriculum. You can watch them without an account.",
  },
];

export default async function HomePage() {
  const [courses, user] = await Promise.all([listCourses(), getCurrentUser()]);
  const dsa = courses.find((c) => c.slug === SHEET_COURSE_SLUG);
  const hasDSA = dsa && (isFreeCourse(dsa.priceInr) || user?.role === "admin" || (user && await isEnrolled(user.id, dsa.id)));
  const [steps, progress, rewards] = await Promise.all([
    hasDSA ? getSheet() : [],
    hasDSA && user ? getSheetProgress(user.id) : {},
    hasDSA && user ? getRewards(user.id) : null,
  ]);
  const others = courses.filter((c) => !steps.length || c.slug !== SHEET_COURSE_SLUG);
  return (
    <>
      <SiteHeader />
      <main className="container-page pt-5 sm:pt-7">
        {steps.length ? (
          <SheetBoard
            steps={steps}
            initialProgress={progress}
            signedIn={!!user}
            initialStreak={rewards?.streak ?? null}
          />
        ) : (
          <h1 className="text-3xl font-bold">Learn tech skills in Telugu</h1>
        )}
        {others.length > 0 && (
          <section className="mt-6">
            <h2 className="mb-4 text-xl font-bold">{steps.length ? "More courses" : "Courses"}</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {others.slice(0, 3).map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          </section>
        )}
        {!courses.length && <p className="mt-4">New courses are on the way.</p>}
        <section id="faq" className="mt-6 scroll-mt-20">
          <h2 className="mb-3 text-lg font-bold">Frequently asked questions</h2>
          <div className="divide-y divide-line rounded-card border border-line bg-white">
            {faqs.map((f) => (
              <details key={f.q} className="group px-5 py-3 text-sm">
                <summary className="flex justify-between font-semibold">
                  {f.q}
                  <span className="text-brand group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 text-ink-soft">{f.a}</p>
              </details>
            ))}
          </div>
          <Link href="/contact" className="mt-3 inline-block text-sm font-semibold text-brand">
            Contact us
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
