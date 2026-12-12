import type { Metadata } from "next";
import { BookOpen, FileText, ListChecks, PlayCircle } from "lucide-react";
import { SheetBoard } from "@/components/sheet/sheet-board";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/lib/auth";
import { getSheet, getSheetProgress } from "@/lib/sheet";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "DSA Sheet",
  description:
    "A free, step-by-step DSA sheet: every topic and problem with clear notes, animated dry runs and videos in Telugu.",
};

export default async function DsaSheetPage() {
  const [user, steps] = await Promise.all([getCurrentUser(), getSheet()]);
  const progress = user ? await getSheetProgress(user.id) : {};
  const topicCount = steps.reduce((sum, step) => sum + step.topics.length, 0);
  const problemCount = steps.reduce(
    (sum, step) => sum + step.topics.reduce((n, topic) => n + topic.problems.length, 0),
    0,
  );

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>
        <section className="border-b border-line bg-white">
          <div className="container-page pb-10 pt-12">
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-marigold-ink">
              <ListChecks className="size-4" />
              Free DSA sheet
            </p>
            <h1 className="mt-2 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl">
              Learn DSA one clear step at a time
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-soft">
              Start from the basics and move topic by topic. Each problem has its own notes
              page with animated dry runs, code in C++, Java and Python, and the points
              interviewers look for.
            </p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-soft">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="size-4 text-ink-faint" />
                {topicCount} topics
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FileText className="size-4 text-ink-faint" />
                {problemCount} problems with notes
              </span>
              <span className="inline-flex items-center gap-1.5">
                <PlayCircle className="size-4 text-ink-faint" />
                Videos in Telugu, added step by step
              </span>
            </div>
          </div>
        </section>

        <div className="container-page py-8 sm:py-10">
          {steps.length === 0 ? (
            <p className="rounded-card border border-dashed border-line-strong bg-white p-10 text-center text-ink-soft">
              The sheet is being prepared. Check back soon.
            </p>
          ) : (
            <SheetBoard steps={steps} initialProgress={progress} signedIn={Boolean(user)} />
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
