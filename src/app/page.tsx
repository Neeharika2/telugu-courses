import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Clock3,
  GraduationCap,
  Laptop,
  Languages,
  PlayCircle,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { CourseCard } from "@/components/course-card";
import { CourseCover } from "@/components/course-cover";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { countStudents, getInstructorProfile, listCourses } from "@/lib/data";
import { cn, formatDuration } from "@/lib/utils";

export const dynamic = "force-dynamic";

const features = [
  {
    icon: Languages,
    title: "Explained in Telugu",
    body: "Concepts are taught in Telugu, while technical terms stay in English so documentation and job interviews feel familiar.",
  },
  {
    icon: Laptop,
    title: "Project-first lessons",
    body: "Every module ends with something you built yourself — not just notes. You leave with work you can show.",
  },
  {
    icon: Clock3,
    title: "Learn at your pace",
    body: "Short lessons, resume where you stopped, and progress that syncs across your phone and laptop.",
  },
  {
    icon: BadgeCheck,
    title: "Job-ready foundations",
    body: "Curriculum shaped around what actually gets people hired, not around what is easy to teach.",
  },
];

const steps = [
  {
    title: "Pick a course",
    body: "Browse the catalog and read the full curriculum before you start. No signup wall.",
  },
  {
    title: "Enrol in seconds",
    body: "Create a free account and the course appears in your dashboard instantly.",
  },
  {
    title: "Learn and track",
    body: "Watch, practise, and mark lessons complete. Your progress is saved automatically.",
  },
];

const testimonials = [
  {
    quote:
      "I always thought coding was for English-medium students. The way Ravi garu explains it in Telugu changed that for me.",
    name: "Sravani K.",
    role: "Design learner, Vijayawada",
  },
  {
    quote:
      "The Pandas module is the first time data cleaning actually made sense. I used the same steps at work the next week.",
    name: "Ajay K.",
    role: "Analyst, Hyderabad",
  },
  {
    quote:
      "Short lessons, clear examples, no wasted time. I finished the web course while working night shifts.",
    name: "Mahesh G.",
    role: "Support engineer, Vizag",
  },
];

const faqs = [
  {
    q: "Are the courses really free?",
    a: "Yes. During the beta, every course is free to enrol and watch. When paid courses launch, anything you have already enrolled in stays available to you.",
  },
  {
    q: "What language are the lessons in?",
    a: "Lessons are taught in Telugu. Technical terms, code and documentation stay in English so you can work confidently outside the course.",
  },
  {
    q: "Do I need coding experience?",
    a: "No. Beginner courses start from the very basics. Each course page lists what you need before you begin.",
  },
  {
    q: "Will I get a certificate?",
    a: "Certificates are planned for a later phase. Right now the focus is on the learning itself: lessons, practice and progress tracking.",
  },
];

export default async function HomePage() {
  const courses = listCourses();
  const featured = courses[0];
  const instructor = getInstructorProfile();
  const totalLessons = courses.reduce((sum, c) => sum + c.lessonCount, 0);
  const totalSeconds = courses.reduce((sum, c) => sum + c.totalSeconds, 0);
  const students = countStudents();

  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="container-page grid items-center gap-14 pb-20 pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:pb-28 lg:pt-20">
            <div>
              <Badge variant="amber" className="gap-2 px-3 py-1.5">
                <Sparkles className="size-3.5" />
                Now in beta — every course is free
              </Badge>

              <h1 className="mt-6 max-w-2xl font-display text-4xl leading-[1.06] tracking-tight sm:text-5xl lg:text-6xl">
                Learn skills that get you hired —{" "}
                <span className="relative whitespace-nowrap">
                  <span className="relative z-10 text-brand">in Telugu.</span>
                  <span
                    aria-hidden
                    className="absolute inset-x-0 bottom-1 z-0 h-3 rounded-sm bg-marigold/40"
                  />
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
                Project-based courses in web development, data science, design
                and more. Clear explanations in Telugu, with real projects you
                can show in an interview.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/courses"
                  className={cn(buttonVariants({ size: "lg" }), "group")}
                >
                  Browse courses
                  <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="#why"
                  className={buttonVariants({ variant: "outline", size: "lg" })}
                >
                  <PlayCircle className="size-4" />
                  How it works
                </Link>
              </div>

              <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6">
                {[
                  { label: "Courses", value: `${courses.length}` },
                  { label: "Lessons", value: `${totalLessons}` },
                  {
                    label: "Learning time",
                    value: formatDuration(totalSeconds),
                  },
                ].map((stat) => (
                  <div key={stat.label}>
                    <dt className="text-xs uppercase tracking-widest text-ink-faint">
                      {stat.label}
                    </dt>
                    <dd className="mt-1 font-display text-2xl">{stat.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Hero visual */}
            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              <div
                aria-hidden
                className="absolute -inset-6 rounded-[2.5rem] bg-marigold-soft/50 blur-3xl"
              />
              {featured ? (
                <div className="relative -rotate-1 rounded-card border border-line bg-white p-3 shadow-[0_40px_80px_-40px_rgba(27,22,17,0.45)]">
                  <CourseCover
                    title={featured.title}
                    category={featured.category}
                    accent={featured.accent}
                    className="h-52 rounded-2xl"
                  />
                  <div className="px-2 pb-1 pt-5">
                    <p className="text-[11px] uppercase tracking-widest text-ink-faint">
                      Featured course
                    </p>
                    <h2 className="mt-1.5 font-display text-xl leading-snug">
                      {featured.title}
                    </h2>
                    <div className="mt-4 flex items-center justify-between text-xs text-ink-faint">
                      <span>{featured.lessonCount} lessons</span>
                      <span>42% complete</span>
                    </div>
                    <Progress value={42} className="mt-2" />
                  </div>
                </div>
              ) : null}

              <div className="absolute -left-4 bottom-14 rotate-[-4deg] rounded-2xl border border-line bg-paper px-4 py-3 shadow-xl sm:-left-8">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-8 place-items-center rounded-full bg-brand-soft text-brand-dark">
                    <CheckCircle2 className="size-4" />
                  </span>
                  <div>
                    <p className="text-xs font-medium">Lesson complete</p>
                    <p className="text-[11px] text-ink-faint">+1 saved to progress</p>
                  </div>
                </div>
              </div>

              <div className="absolute -right-2 -top-5 rotate-3 rounded-2xl bg-brand px-4 py-3 text-paper shadow-xl sm:-right-5">
                <p className="font-telugu text-sm leading-none">తెలుగులో</p>
                <p className="mt-1 text-[11px] text-paper/70">నేర్చుకోండి</p>
              </div>
            </div>
          </div>

          <div className="border-y border-line bg-paper-deep/40">
            <div className="container-page flex flex-wrap items-center justify-center gap-x-8 gap-y-2 py-4 text-xs uppercase tracking-[0.18em] text-ink-faint">
              <span>Made for learners in</span>
              <span>Hyderabad</span>
              <span>Vijayawada</span>
              <span>Visakhapatnam</span>
              <span>Warangal</span>
              <span>Tirupati</span>
            </div>
          </div>
        </section>

        {/* Courses */}
        <section className="container-page py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
                Course catalog
              </p>
              <h2 className="mt-3 max-w-xl font-display text-3xl tracking-tight sm:text-4xl">
                Start with one course. Finish it this month.
              </h2>
            </div>
            <Link
              href="/courses"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline"
            >
              View all courses <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.slice(0, 3).map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </section>

        {/* Why */}
        <section id="why" className="border-y border-line bg-white/40">
          <div className="container-page py-20">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
                Why TeluguCourses
              </p>
              <h2 className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">
                Built around how people actually learn.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-ink-soft">
                No 40-hour lectures. No jargon without explanation. Just short,
                focused lessons that respect your time and your language.
              </p>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-card border border-line bg-paper p-6"
                >
                  <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand-dark">
                    <feature.icon className="size-5" />
                  </span>
                  <h3 className="mt-4 font-display text-lg">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                    {feature.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="container-page py-20">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
                How it works
              </p>
              <h2 className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">
                Three steps. No confusion.
              </h2>
              <p className="mt-4 max-w-md text-base leading-relaxed text-ink-soft">
                The whole experience is designed to get you into the first
                lesson quickly — and keep you coming back.
              </p>
              <Link
                href="/courses"
                className={cn(
                  buttonVariants({ variant: "secondary" }),
                  "mt-6",
                )}
              >
                Find your first course
                <ArrowRight className="size-4" />
              </Link>
            </div>

            <ol className="space-y-4">
              {steps.map((step, index) => (
                <li
                  key={step.title}
                  className="flex gap-5 rounded-card border border-line bg-white/70 p-6"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-ink font-display text-lg text-paper">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="font-display text-lg">{step.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                      {step.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Instructor */}
        {instructor ? (
          <section id="instructor" className="border-y border-line bg-paper-deep/40">
            <div className="container-page grid gap-12 py-20 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
              <div className="relative mx-auto w-full max-w-sm">
                <div className="aspect-square overflow-hidden rounded-card border border-line bg-gradient-to-br from-[#0b4f44] to-[#177a67] p-8 text-paper">
                  <div className="flex h-full flex-col justify-between">
                    <GraduationCap className="size-10 text-white/70" />
                    <div>
                      <p className="font-telugu text-2xl leading-snug">
                        నమస్కారం
                      </p>
                      <p className="mt-2 font-display text-3xl leading-tight">
                        {instructor.name}
                      </p>
                      <p className="mt-1 text-sm text-paper/70">
                        {instructor.headline}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="absolute -bottom-5 -right-4 rotate-2 rounded-2xl border border-line bg-white px-4 py-3 shadow-xl">
                  <div className="flex items-center gap-2">
                    <Star className="size-4 fill-marigold text-marigold" />
                    <span className="text-sm font-semibold">4.9</span>
                    <span className="text-xs text-ink-faint">learner rating</span>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
                  Your instructor
                </p>
                <h2 className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">
                  Taught by someone who ships real products.
                </h2>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-soft">
                  {instructor.bio}
                </p>
                <div className="mt-8 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6">
                  {[
                    { label: "Years building", value: "9+" },
                    { label: "Courses", value: `${courses.length}` },
                    { label: "Lessons", value: `${totalLessons}` },
                  ].map((stat) => (
                    <div key={stat.label}>
                      <p className="font-display text-2xl">{stat.value}</p>
                      <p className="mt-1 text-xs uppercase tracking-widest text-ink-faint">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {/* Testimonials */}
        <section className="container-page py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
                Learner stories
              </p>
              <h2 className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">
                From the first cohort.
              </h2>
            </div>
            <div className="flex items-center gap-1.5 text-sm text-ink-soft">
              <Users className="size-4 text-brand" />
              {students}+ learners enrolled
            </div>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {testimonials.map((testimonial) => (
              <figure
                key={testimonial.name}
                className="flex flex-col rounded-card border border-line bg-white/70 p-6"
              >
                <div className="flex gap-1 text-marigold">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className="size-3.5 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-ink-soft">
                  “{testimonial.quote}”
                </blockquote>
                <figcaption className="mt-5 border-t border-line pt-4">
                  <p className="text-sm font-medium">{testimonial.name}</p>
                  <p className="text-xs text-ink-faint">{testimonial.role}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="border-y border-line bg-white/40">
          <div className="container-narrow py-20">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
                FAQ
              </p>
              <h2 className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">
                Questions people actually ask.
              </h2>
            </div>
            <div className="mt-10 divide-y divide-line rounded-card border border-line bg-paper">
              {faqs.map((faq) => (
                <details key={faq.q} className="group px-6 py-5">
                  <summary className="flex items-center justify-between gap-4">
                    <span className="font-medium">{faq.q}</span>
                    <span className="grid size-7 shrink-0 place-items-center rounded-full border border-line-strong text-ink-soft">
                      <svg
                        viewBox="0 0 16 16"
                        className="chevron size-3.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M4 6l4 4 4-4" strokeLinecap="round" />
                      </svg>
                    </span>
                  </summary>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="container-page py-20">
          <div className="relative overflow-hidden rounded-[2rem] bg-brand px-8 py-14 text-paper sm:px-14">
            <div
              aria-hidden
              className="absolute -right-16 -top-24 size-80 rounded-full border border-white/15"
            />
            <div
              aria-hidden
              className="absolute -bottom-28 left-1/3 size-72 rounded-full border border-white/10"
            />
            <div className="relative max-w-2xl">
              <p className="font-telugu text-sm text-paper/70">
                ఈరోజే మొదలుపెట్టండి
              </p>
              <h2 className="mt-3 font-display text-3xl leading-tight tracking-tight sm:text-4xl">
                Your first lesson is ten minutes away.
              </h2>
              <p className="mt-4 max-w-xl text-paper/80">
                Every course is free while we are in beta. Pick one, enrol, and
                see how much you can learn in a week.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/courses"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-marigold px-7 text-sm font-semibold text-ink transition hover:bg-[#e9b06a]"
                >
                  Browse the catalog
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex h-12 items-center rounded-full border border-white/30 px-7 text-sm font-medium text-paper transition hover:bg-white/10"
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
