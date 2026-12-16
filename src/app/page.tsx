import Link from "next/link";
import {
  ArrowRight,
  Check,
  FileText,
  Languages,
  MonitorPlay,
  Paperclip,
  Play,
  RotateCcw,
} from "lucide-react";
import { CourseCard } from "@/components/course-card";
import { CourseCover } from "@/components/course-cover";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { buttonVariants } from "@/components/ui/button";
import { listCourses, type CourseSummary } from "@/lib/data";
import { cn, formatDuration, pluralize } from "@/lib/utils";

export const dynamic = "force-dynamic";

const steps = [
  {
    title: "Pick a course",
    body: "Read the full curriculum and watch a free preview lesson. No account needed.",
  },
  {
    title: "Enroll for free",
    body: "Create an account in a minute and press Enroll. The course appears on your dashboard straight away.",
  },
  {
    title: "Learn at your pace",
    body: "Watch, read the notes, and mark lessons complete. We remember where you stopped.",
  },
];

const faqs = [
  {
    q: "Are the courses really free?",
    a: "Yes. Right now every course is free to join and watch. If paid courses are added later, anything you have already joined stays available to you.",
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

/** A static, illustrative picture of the lesson player. */
function PlayerPreview({ course }: { course?: CourseSummary }) {
  return (
    <div aria-hidden className="relative mx-auto w-full max-w-xl [--logo-ring:#fff]">
      <div className="rounded-[1.25rem] border border-line bg-white p-2.5 shadow-[0_40px_80px_-40px_rgba(16,24,40,0.35)]">
        <div className="relative overflow-hidden rounded-xl">
          <CourseCover
            title={course?.title ?? "Telugu Courses"}
            category={course?.category ?? "Coming soon"}
            accent={course?.accent ?? "indigo"}
            showCode={false}
            className="aspect-video"
          />
          <span className="absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-brand shadow-lg">
            <Play className="ml-0.5 size-5 fill-current" />
          </span>
          <div className="absolute inset-x-3 bottom-3 flex items-center gap-3 text-[10px] font-medium text-white">
            <span>4:12</span>
            <span className="h-1 flex-1 rounded-full bg-white/30">
              <span className="block h-full w-[38%] rounded-full bg-white" />
            </span>
            <span>10:25</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 px-2 pt-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-brand">
              Module 1 · Lesson 3
            </p>
            <p className="mt-0.5 truncate text-sm font-bold">
              {course?.title ?? "Your first lesson"}
            </p>
          </div>
          <span className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-line px-2.5 text-xs font-semibold">
            <Check className="size-3.5" /> Mark complete
          </span>
        </div>

        <div className="mt-4 flex gap-5 border-b border-line px-2 text-xs font-semibold">
          <span className="border-b-2 border-brand pb-2 text-ink">Notes</span>
          <span className="pb-2 text-ink-faint">Overview</span>
        </div>
        <div className="space-y-2.5 px-2 pb-3 pt-4">
          <span className="block h-2.5 w-1/3 rounded bg-ink/80" />
          <span className="block h-2 w-11/12 rounded bg-paper-deep" />
          <span className="block h-2 w-4/5 rounded bg-paper-deep" />
          <div className="rounded-lg bg-[#0f1b2e] p-3">
            <span className="block h-1.5 w-1/2 rounded bg-[#7fa3d8]" />
            <span className="mt-2 block h-1.5 w-2/3 rounded bg-white/25" />
            <span className="mt-2 block h-1.5 w-1/3 rounded bg-[#e9a084]" />
          </div>
        </div>
      </div>

      <div className="absolute -bottom-6 -left-4 hidden items-center gap-3 rounded-xl border border-line bg-white px-3.5 py-3 shadow-[0_20px_40px_-20px_rgba(16,24,40,0.3)] sm:flex lg:-left-10">
        <span className="grid size-9 place-items-center rounded-lg bg-marigold-soft text-marigold-ink">
          <Paperclip className="size-4" />
        </span>
        <div>
          <p className="text-xs font-bold">lesson-notes.pdf</p>
          <p className="text-[11px] text-ink-faint">Download with the lesson</p>
        </div>
      </div>

      <div className="absolute -right-3 -top-4 hidden items-center gap-2.5 rounded-xl border border-line bg-white px-3 py-2.5 shadow-[0_20px_40px_-20px_rgba(16,24,40,0.3)] sm:flex lg:-right-8">
        <svg viewBox="0 0 36 36" className="size-8 -rotate-90">
          <circle cx="18" cy="18" r="15" fill="none" stroke="#eceef2" strokeWidth="4" />
          <circle
            cx="18"
            cy="18"
            r="15"
            fill="none"
            stroke="#1b3a6b"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="94.2"
            strokeDashoffset="58"
          />
        </svg>
        <div>
          <p className="text-xs font-bold">38% done</p>
          <p className="text-[11px] text-ink-faint">Saved automatically</p>
        </div>
      </div>
    </div>
  );
}

export default async function HomePage() {
  const courses = await listCourses();
  const featured = courses[0];
  const totalLessons = courses.reduce((sum, c) => sum + c.lessonCount, 0);
  const totalSeconds = courses.reduce((sum, c) => sum + c.totalSeconds, 0);

  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main>
        {/* Hero */}
        <section className="overflow-hidden border-b border-line bg-white">
          <div className="container-page grid grid-cols-1 items-center gap-16 pb-20 pt-14 lg:grid-cols-[1fr_1.05fr] lg:pb-24 lg:pt-20">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-ink-soft">
                <span className="size-1.5 rounded-full bg-marigold" />
                Free to join while we&apos;re in beta
              </span>

              <h1 className="mt-6 max-w-xl text-[2.6rem] font-extrabold leading-[1.05] tracking-[-0.035em] text-ink sm:text-6xl">
                Learn tech skills in Telugu,{" "}
                <span className="text-brand">one calm lesson at a time.</span>
              </h1>

              <p lang="te" className="mt-4 font-telugu text-lg text-ink-soft">
                తెలుగులో నేర్చుకోండి, మీ వేగంతో.
              </p>

              <p className="mt-4 max-w-lg text-base leading-relaxed text-ink-soft sm:text-lg">
                Short video lessons with clear notes, a distraction-free player,
                and progress that follows you from phone to laptop.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/courses" className={cn(buttonVariants({ size: "lg" }), "group")}>
                  Browse courses
                  <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                </Link>
                <Link href="#how" className={buttonVariants({ variant: "outline", size: "lg" })}>
                  How it works
                </Link>
              </div>

              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-soft">
                {["Free to join", "Notes with lessons", "Resume anywhere"].map((item) => (
                  <li key={item} className="inline-flex items-center gap-2">
                    <span className="grid size-5 place-items-center rounded-full bg-brand-soft text-brand">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <PlayerPreview course={featured} />
          </div>
        </section>

        {/* Numbers */}
        {courses.length > 0 ? (
          <section className="border-b border-line bg-white">
            <dl className="container-page grid grid-cols-2 divide-line sm:grid-cols-4 sm:divide-x">
              {[
                { label: courses.length === 1 ? "Course" : "Courses", value: `${courses.length}` },
                { label: totalLessons === 1 ? "Lesson" : "Lessons", value: `${totalLessons}` },
                { label: "Of video", value: totalSeconds > 0 ? formatDuration(totalSeconds) : "—" },
                { label: "Language", value: <span lang="te" className="font-telugu">తెలుగు</span> },
              ].map((stat) => (
                <div key={stat.label} className="px-2 py-6 sm:px-8">
                  <dd className="text-2xl font-extrabold tracking-tight">{stat.value}</dd>
                  <dt className="mt-1 text-xs font-medium text-ink-faint">{stat.label}</dt>
                </div>
              ))}
            </dl>
          </section>
        ) : null}

        {/* Courses */}
        <section className="container-page pt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-marigold-ink">Courses</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Start with one. Finish it this month.
              </h2>
            </div>
            <Link
              href="/courses"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
            >
              All courses <ArrowRight className="size-4" />
            </Link>
          </div>

          {courses.length === 0 ? (
            <div className="mt-10 rounded-card border border-dashed border-line-strong bg-white p-12 text-center">
              <h3 className="text-xl font-bold">Courses are on the way</h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-ink-soft">
                Create a free account now and start learning as soon as the first
                course is published.
              </p>
              <Link href="/signup" className={cn(buttonVariants(), "mt-5")}>
                Create a free account
              </Link>
            </div>
          ) : (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {courses.slice(0, 3).map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}
        </section>

        {/* Features */}
        <section id="how" className="container-page scroll-mt-20 pt-24">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-marigold-ink">Built for focus</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Everything for a lesson, in one quiet place.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-ink-soft">
              No clutter and no endless menus. Just the video, the notes, and a
              clear next step.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <div className="rounded-card border border-line bg-white p-7 md:col-span-2">
              <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand">
                <FileText className="size-5" />
              </span>
              <h3 className="mt-5 text-lg font-bold">Video and notes together</h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
                Read the key points, copy the code and download the PDF right under
                the video. Revise any time without rewatching.
              </p>
              <div className="mt-6 grid gap-2 sm:grid-cols-3">
                {["Key points", "Code samples", "Downloads"].map((item) => (
                  <span
                    key={item}
                    className="rounded-lg border border-line bg-paper px-3 py-2 text-xs font-semibold text-ink-soft"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative overflow-hidden rounded-card bg-brand p-7 text-white">
              <span lang="te" className="pointer-events-none absolute -bottom-10 -right-4 select-none font-telugu text-[9rem] leading-none text-white/10">
                తె
              </span>
              <span className="grid size-10 place-items-center rounded-xl bg-white/15">
                <Languages className="size-5" />
              </span>
              <h3 className="mt-5 text-lg font-bold">Explained in Telugu</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/75">
                Ideas in Telugu; technical words stay in English, just like at work.
              </p>
            </div>

            <div className="rounded-card border border-line bg-white p-7">
              <span className="grid size-10 place-items-center rounded-xl bg-marigold-soft text-marigold-ink">
                <RotateCcw className="size-5" />
              </span>
              <h3 className="mt-5 text-lg font-bold">Pick up where you left off</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Your place in every video is saved, on every device.
              </p>
            </div>

            <div className="rounded-card border border-line bg-white p-7 md:col-span-2">
              <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand">
                <MonitorPlay className="size-5" />
              </span>
              <h3 className="mt-5 text-lg font-bold">A player that gets out of the way</h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
                Focus mode hides everything but the lesson. When a video ends, the
                next lesson is one tap away.
              </p>
            </div>
          </div>
        </section>

        {/* Steps */}
        <section className="container-page pt-24">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Your first lesson in three steps.
          </h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.title} className="rounded-card border border-line bg-white p-7">
                <span className="text-sm font-extrabold text-marigold">0{index + 1}</span>
                <h3 className="mt-3 text-lg font-bold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* FAQ */}
        <section id="faq" className="container-page scroll-mt-20 pt-24">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="text-sm font-semibold text-marigold-ink">FAQ</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Good questions.
              </h2>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-soft">
                Something else on your mind?{" "}
                <Link href="/contact" className="font-semibold text-brand hover:underline">
                  Ask us
                </Link>
                .
              </p>
            </div>
            <div className="divide-y divide-line rounded-card border border-line bg-white">
              {faqs.map((faq) => (
                <details key={faq.q} className="group px-6 py-5">
                  <summary className="flex items-center justify-between gap-4 font-semibold">
                    {faq.q}
                    <svg
                      viewBox="0 0 16 16"
                      className="chevron size-4 shrink-0 text-ink-faint"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M4 6l4 4 4-4" strokeLinecap="round" />
                    </svg>
                  </summary>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="container-page pt-24">
          <div className="relative overflow-hidden rounded-[1.5rem] bg-brand px-8 py-14 text-white sm:px-14">
            <svg
              aria-hidden
              viewBox="0 0 400 300"
              className="absolute -right-24 top-0 h-full opacity-60"
            >
              {[0, 1, 2, 3, 4].map((i) => (
                <circle
                  key={i}
                  cx="400"
                  cy="0"
                  r={80 + i * 55}
                  fill="none"
                  stroke="#ffffff"
                  strokeOpacity={0.18 - i * 0.03}
                  strokeWidth="2"
                />
              ))}
            </svg>
            <div className="relative max-w-2xl">
              <p lang="te" className="font-telugu text-sm text-white/70">ఈరోజే మొదలుపెట్టండి</p>
              <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                Your first lesson is ten minutes away.
              </h2>
              <p className="mt-4 max-w-xl text-white/75">
                {courses.length > 0
                  ? `${pluralize(courses.length, "course")}, free to join. Pick one and see how much you learn in a week.`
                  : "Every course is free to join. Create an account and start as soon as the first course is live."}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/courses"
                  className={cn(buttonVariants({ variant: "accent", size: "lg" }), "group")}
                >
                  Browse courses
                  <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex h-12 items-center rounded-xl border border-white/25 px-7 text-[0.95rem] font-semibold text-white transition hover:bg-white/10"
                >
                  Create a free account
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
