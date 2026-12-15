import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Check, FileText } from "lucide-react";
import { LanguageNote } from "@/components/sheet/language-note";
import { NotesShell } from "@/components/sheet/notes-shell";
import { PriorityChip } from "@/components/sheet/priority-chip";
import { SheetVideo } from "@/components/sheet/sheet-video";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/lib/auth";
import { SHEET_COURSE_SLUG } from "@/lib/sheet-paths";
import { getSheetCourse, getSheetProgress, getTopicPage, SHEET_HOME, sheetItemHref } from "@/lib/sheet";
import { cn, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/courses/[slug]/[topic]">): Promise<Metadata> {
  const { slug, topic } = await params;
  const page = slug === SHEET_COURSE_SLUG ? await getTopicPage(topic) : null;
  if (!page) return { title: "Not found" };
  return { title: `${page.topic.title} · DSA`, description: page.topic.summary };
}

export default async function TopicNotesPage({ params, searchParams }: PageProps<"/courses/[slug]/[topic]">) {
  const [{ slug, topic: topicSlug }, { tab }] = await Promise.all([params, searchParams]);
  const user = await getCurrentUser();
  const course = await getSheetCourse(slug, user?.role === "admin");
  if (!course) notFound();
  const page = await getTopicPage(topicSlug);
  if (!page) notFound();
  const { topic, step, notes, notesUpdatedAt, topicNumber, prev, next } = page;
  const progress = user ? await getSheetProgress(user.id) : {};
  const href = sheetItemHref(topic.slug);
  const first = topic.problems[0];

  const problemList = (
    <div>
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-faint">Problems in this topic</p>
      <ol className="space-y-1">
        {topic.problems.map((problem, index) => (
          <li key={problem.id}>
            <Link
              href={sheetItemHref(topic.slug, problem.slug)}
              className="flex items-start gap-2 rounded-lg px-2 py-1.5 text-[13px] leading-snug text-ink-soft transition hover:bg-white hover:text-ink"
            >
              <span
                className={cn(
                  "mt-px grid size-4 shrink-0 place-items-center rounded text-[10px] font-bold",
                  progress[problem.id]?.done ? "bg-emerald-600 text-white" : "bg-paper-deep text-ink-faint",
                )}
              >
                {progress[problem.id]?.done ? <Check className="size-3" strokeWidth={3} /> : index + 1}
              </span>
              {problem.title}
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <NotesShell
        crumbs={[
          { href: "/courses", label: "Courses" },
          { href: SHEET_HOME, label: course.title },
          { href: `${SHEET_HOME}#sheet`, label: step.title },
        ]}
        eyebrow={
          <span className="inline-flex items-center gap-2">
            <span className="rounded-md bg-night px-2 py-0.5 font-mono text-xs font-bold text-white">{topicNumber}</span>
            <span className="text-sm font-semibold text-marigold-ink">Concept notes</span>
            <PriorityChip priority={topic.priority} />
          </span>
        }
        title={topic.title}
        meta={
          <div className="space-y-3">
            <p className="max-w-2xl text-base leading-relaxed text-ink-soft">{topic.summary}</p>
            <p className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-faint">
              <span className="inline-flex items-center gap-1.5"><FileText aria-hidden className="size-3.5" />{topic.problems.length} practice problems</span>
              <LanguageNote hasVideo={topic.hasVideo} />
              {notesUpdatedAt ? <span>Updated {formatDate(notesUpdatedAt)}</span> : null}
            </p>
          </div>
        }
        actions={
          first ? (
            <Link
              href={sheetItemHref(topic.slug, first.slug)}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-dark"
            >
              Start the problems
            </Link>
          ) : null
        }
        video={
          <SheetVideo
            itemId={topic.id}
            hasVideo={topic.hasVideo}
            durationSec={topic.videoDurationSec}
            signedIn={Boolean(user)}
            returnTo={href}
            title={topic.title}
          />
        }
        notes={notes}
        tab={tab}
        emptyNotes={
          first ? <p>Meanwhile, the practice problems for this topic are ready: start with {first.title}.</p> : null
        }
        aside={problemList}
        prev={prev ? { href: sheetItemHref(prev.slug), label: prev.title, hint: "Previous topic" } : null}
        next={
          first
            ? { href: sheetItemHref(topic.slug, first.slug), label: first.title, hint: "First problem" }
            : next
              ? { href: sheetItemHref(next.slug), label: next.title, hint: "Next topic" }
              : null
        }
      />
      <div className="container-page pb-10 lg:hidden">
        <div className="rounded-card border border-line bg-white p-4">{problemList}</div>
      </div>
      <SiteFooter />
    </div>
  );
}
