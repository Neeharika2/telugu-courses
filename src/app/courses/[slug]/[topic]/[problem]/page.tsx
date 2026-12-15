import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { LanguageNote } from "@/components/sheet/language-note";
import { NotesShell } from "@/components/sheet/notes-shell";
import { DifficultyChip, PriorityChip } from "@/components/sheet/priority-chip";
import { ProblemActions } from "@/components/sheet/problem-actions";
import { SheetVideo } from "@/components/sheet/sheet-video";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/lib/auth";
import { getRewards } from "@/lib/rewards";
import { SHEET_COURSE_SLUG, topicNumber } from "@/lib/sheet-paths";
import { getProblemPage, getSheetCourse, getSheetProgress, SHEET_HOME, sheetItemHref } from "@/lib/sheet";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: PageProps<"/courses/[slug]/[topic]/[problem]">): Promise<Metadata> {
  const { slug, topic, problem } = await params;
  const page = slug === SHEET_COURSE_SLUG ? await getProblemPage(topic, problem) : null;
  if (!page) return { title: "Not found" };
  return {
    title: `${page.problem.title} · DSA`,
    description: `Notes, dry run and code for "${page.problem.title}". Practises ${page.problem.practises}.`,
  };
}

export default async function ProblemNotesPage({
  params,
  searchParams,
}: PageProps<"/courses/[slug]/[topic]/[problem]">) {
  const [{ slug, topic: topicSlug, problem: problemSlug }, { tab }] = await Promise.all([params, searchParams]);
  const user = await getCurrentUser();
  const course = await getSheetCourse(slug, user?.role === "admin");
  if (!course) notFound();
  const page = await getProblemPage(topicSlug, problemSlug);
  if (!page) notFound();
  const { problem, topic, step, notes, notesUpdatedAt, prev, next } = page;
  const [progress, rewards] = user
    ? await Promise.all([getSheetProgress(user.id), getRewards(user.id)])
    : [{} as Awaited<ReturnType<typeof getSheetProgress>>, null];
  const href = sheetItemHref(topic.slug, problem.slug);
  const number = topic.problems.findIndex((p) => p.id === problem.id) + 1;

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <NotesShell
        crumbs={[
          { href: SHEET_HOME, label: course.title },
          { href: sheetItemHref(topic.slug), label: topic.title },
        ]}
        eyebrow={
          <span className="inline-flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-night px-2 py-0.5 font-mono text-xs font-bold text-white">
              {topicNumber(step.position, topic.position, step.topics.length)} · Q{number}
            </span>
            <DifficultyChip difficulty={problem.difficulty} />
            <PriorityChip priority={problem.priority} />
            {problem.source ? <span className="text-xs font-semibold text-ink-faint">{problem.source}</span> : null}
          </span>
        }
        title={problem.title}
        meta={
          <div className="space-y-2">
            <p className="text-sm text-ink-soft">
              Practises: <b className="font-semibold text-ink">{problem.practises}</b>
            </p>
            <p className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-ink-faint">
              <LanguageNote hasVideo={problem.hasVideo} />
              {notesUpdatedAt ? <span>Updated {formatDate(notesUpdatedAt)}</span> : null}
            </p>
          </div>
        }
        actions={
          <ProblemActions
            problemId={problem.id}
            initial={progress[problem.id] ?? { done: false, revise: false }}
            signedIn={Boolean(user)}
            practiceUrl={problem.practiceUrl}
            returnTo={href}
            initialStreak={rewards?.streak ?? null}
          />
        }
        video={
          <SheetVideo
            itemId={problem.id}
            hasVideo={problem.hasVideo}
            durationSec={problem.videoDurationSec}
            signedIn={Boolean(user)}
            returnTo={href}
            title={problem.title}
          />
        }
        notes={notes}
        tab={tab}
        emptyNotes={
          <p>
            Meanwhile,{" "}
            {problem.practiceUrl ? (
              <>
                try it on{" "}
                <a
                  href={problem.practiceUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="font-semibold text-brand underline underline-offset-2"
                >
                  {problem.source || "the practice site"}
                </a>{" "}
                and{" "}
              </>
            ) : null}
            revisit the concept notes for{" "}
            <Link href={sheetItemHref(topic.slug)} className="font-semibold text-brand underline underline-offset-2">
              {topic.title}
            </Link>
            .
          </p>
        }
        aside={
          <Link
            href={sheetItemHref(topic.slug)}
            className="flex items-start gap-2.5 rounded-xl border border-line bg-white p-3 text-[13px] text-ink-soft transition hover:border-brand/30 hover:text-ink"
          >
            <BookOpen className="mt-0.5 size-4 shrink-0 text-brand" />
            <span>
              Stuck? Revisit the concept: <b className="font-semibold text-ink">{topic.title}</b>
            </span>
          </Link>
        }
        prev={
          prev
            ? {
                href: sheetItemHref(prev.topic.slug, prev.slug),
                label: prev.title,
                hint: prev.topic.id === topic.id ? "Previous problem" : `Previous: ${prev.topic.title}`,
              }
            : null
        }
        next={
          next
            ? next.topic.id === topic.id
              ? { href: sheetItemHref(next.topic.slug, next.slug), label: next.title, hint: "Next problem" }
              : { href: sheetItemHref(next.topic.slug), label: next.topic.title, hint: "Next topic" }
            : null
        }
      />
      <SiteFooter />
    </div>
  );
}
