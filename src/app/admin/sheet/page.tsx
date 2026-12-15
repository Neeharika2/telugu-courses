import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import { SheetItemRow } from "@/components/admin/sheet-item-row";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import {
  createSheetProblemAction,
  createSheetStepAction,
  createSheetTopicAction,
} from "@/lib/actions/sheet";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSheet, SHEET_COURSE_SLUG, SHEET_HOME, sheetItemHref } from "@/lib/sheet";
import { topicNumber } from "@/lib/sheet-paths";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Admin · DSA sheet" };

export default async function AdminSheetPage({ searchParams }: PageProps<"/admin/sheet">) {
  await requireAdmin();
  const params = await searchParams;
  const [steps, courseRows] = await Promise.all([
    getSheet(),
    db()<{ id: string; title: string }[]>`select id, title from courses where slug = ${SHEET_COURSE_SLUG}`,
  ]);
  const course = courseRows[0];
  const topics = steps.flatMap((s) => s.topics);
  const problems = topics.flatMap((t) => t.problems);
  const items = [...topics, ...problems];
  const withNotes = items.filter((i) => i.hasNotes).length;
  const withVideo = items.filter((i) => i.hasVideo).length;

  return (
    <div>
      {course ? (
        <Link
          href={`/admin/courses/${course.id}`}
          className="inline-flex items-center gap-1.5 text-sm text-ink-faint transition hover:text-ink"
        >
          <ArrowLeft className="size-4" /> {course.title} course
        </Link>
      ) : null}
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl tracking-tight">DSA sheet</h1>
          <p className="mt-1 text-sm text-ink-soft">
            {topics.length} topics · {problems.length} problems · notes {withNotes}/{items.length} · videos {withVideo}/{items.length}
          </p>
        </div>
        <a href={SHEET_HOME} target="_blank" rel="noreferrer" className="text-sm font-semibold text-brand hover:underline">
          View on the course page ↗
        </a>
      </div>

      {params.deleted ? (
        <p className="mt-4 rounded-xl border border-line bg-white px-4 py-2.5 text-sm text-ink-soft">Deleted.</p>
      ) : null}

      <p className="mt-4 text-sm text-ink-soft">
        Every topic and problem has its own notes page and an optional video. Use <b>Edit notes</b> to write or upload
        a Markdown file, and <b>Upload video</b> to attach a video (MP4 or WebM).
      </p>

      <div className="mt-6 space-y-8">
        {steps.map((step) => (
          <section key={step.id} className="overflow-hidden rounded-card border border-line bg-white">
            <div className="flex flex-wrap items-center gap-3 border-b border-line bg-night px-4 py-3 text-white">
              <span className="font-mono text-sm font-bold">{String(step.position).padStart(2, "0")}</span>
              <h2 className="font-bold">{step.title}</h2>
              <span className="text-xs text-white/60">{step.subtitle}</span>
            </div>
            <div className="hidden grid-cols-[minmax(0,1fr)_9.5rem_15rem_4.5rem] gap-x-4 border-b border-line px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-ink-faint lg:grid">
              <span>Topic / problem</span>
              <span>Notes</span>
              <span>Video</span>
              <span className="text-right">Order</span>
            </div>

            {step.topics.map((topic, topicIndex) => (
              <div key={topic.id} className="border-b border-line last:border-b-0">
                <SheetItemRow
                  id={topic.id}
                  label={topicNumber(step.position, topic.position, step.topics.length)}
                  title={topic.title}
                  sub="Concept notes for the topic"
                  priority={topic.priority}
                  hasNotes={topic.hasNotes}
                  hasVideo={topic.hasVideo}
                  videoDurationSec={topic.videoDurationSec}
                  publicHref={sheetItemHref(topic.slug)}
                  first={topicIndex === 0}
                  last={topicIndex === step.topics.length - 1}
                  strong
                />
                <div className="divide-y divide-line/70">
                  {topic.problems.map((problem, index) => (
                    <SheetItemRow
                      key={problem.id}
                      id={problem.id}
                      label={`Q${index + 1}`}
                      title={problem.title}
                      sub={[problem.practises, problem.source].filter(Boolean).join(" · ")}
                      priority={problem.priority}
                      hasNotes={problem.hasNotes}
                      hasVideo={problem.hasVideo}
                      videoDurationSec={problem.videoDurationSec}
                      publicHref={sheetItemHref(topic.slug, problem.slug)}
                      first={index === 0}
                      last={index === topic.problems.length - 1}
                    />
                  ))}
                </div>
                <form action={createSheetProblemAction} className="flex gap-2 px-4 py-2.5 pl-16">
                  <input type="hidden" name="topicId" value={topic.id} />
                  <Input name="title" required placeholder="New problem title" className="h-9 max-w-sm text-xs" />
                  <SubmitButton size="sm" variant="outline" pendingLabel="Adding…">
                    <Plus className="size-3.5" /> Add problem
                  </SubmitButton>
                </form>
              </div>
            ))}

            <form action={createSheetTopicAction} className="flex gap-2 border-t border-line bg-paper/50 px-4 py-3">
              <input type="hidden" name="stepId" value={step.id} />
              <Input name="title" required placeholder="New topic title" className="h-9 max-w-sm text-sm" />
              <SubmitButton size="sm" variant="secondary" pendingLabel="Adding…">
                <Plus className="size-3.5" /> Add topic
              </SubmitButton>
            </form>
          </section>
        ))}

        <form action={createSheetStepAction} className="flex flex-wrap gap-2 rounded-card border border-dashed border-line-strong bg-white/60 p-4">
          <Input name="title" required placeholder="New phase title, e.g. Arrays" className="h-10 max-w-xs" />
          <Input name="subtitle" placeholder="Short description (optional)" className="h-10 max-w-sm" />
          <SubmitButton size="sm" pendingLabel="Adding…">
            <Plus className="size-4" /> Add phase
          </SubmitButton>
        </form>
      </div>
    </div>
  );
}
