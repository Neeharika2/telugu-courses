import Link from "next/link";
import { Check, ChevronDown, FileText, Lock, Paperclip, Play } from "lucide-react";
import type { SectionWithLessons } from "@/lib/data";
import { cn, formatClock } from "@/lib/utils";

/** Course contents beside the lesson: modules that fold, lessons with status. */
export function CurriculumNav({
  slug,
  sections,
  currentLessonId,
  completedIds,
  fullAccess,
}: {
  slug: string;
  sections: SectionWithLessons[];
  currentLessonId: string;
  completedIds: Set<string>;
  fullAccess: boolean;
}) {
  const numbers = new Map(
    sections.flatMap((section) => section.lessons).map((lesson, index) => [lesson.id, index + 1]),
  );
  return (
    <nav className="pb-10">
      {sections.map((section, sectionIndex) => {
        const done = section.lessons.filter((l) => completedIds.has(l.id)).length;
        const seconds = section.lessons.reduce((sum, l) => sum + (l.durationSec || 0), 0);
        const hasCurrent = section.lessons.some((l) => l.id === currentLessonId);
        return (
          <details
            key={section.id}
            open={hasCurrent || sections.length <= 3}
            className="border-b border-line"
          >
            <summary className="flex items-start gap-3 px-5 py-4 transition hover:bg-paper-deep/40">
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-faint">
                  Module {sectionIndex + 1}
                </span>
                <span className="mt-0.5 block text-sm font-semibold leading-snug text-ink">
                  {section.title}
                </span>
                <span className="mt-1 block text-xs text-ink-faint">
                  {fullAccess && section.lessons.length > 0
                    ? `${done}/${section.lessons.length} done`
                    : `${section.lessons.length} ${section.lessons.length === 1 ? "lesson" : "lessons"}`}
                  {seconds > 0 ? ` · ${formatClock(seconds)}` : ""}
                </span>
              </span>
              <ChevronDown className="chevron mt-1 size-4 shrink-0 text-ink-faint" />
            </summary>

            <ol className="pb-2">
              {section.lessons.map((lesson) => {
                const isCurrent = lesson.id === currentLessonId;
                const isDone = completedIds.has(lesson.id);
                const canOpen = fullAccess || lesson.isPreview;
                const meta = [
                  lesson.durationSec ? formatClock(lesson.durationSec) : null,
                  !lesson.hasVideo && !lesson.durationSec && (lesson.hasNotes || lesson.fileCount)
                    ? "Reading"
                    : null,
                  !fullAccess && lesson.isPreview ? "Free preview" : null,
                ].filter(Boolean);

                const row = (
                  <span
                    className={cn(
                      "relative flex items-start gap-3 px-5 py-2.5 text-sm transition",
                      isCurrent
                        ? "bg-brand-soft/70 before:absolute before:inset-y-1 before:left-0 before:w-[3px] before:rounded-r before:bg-brand"
                        : canOpen
                          ? "hover:bg-paper-deep/50"
                          : "opacity-55",
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-[10px] font-semibold",
                        isDone
                          ? "bg-brand text-paper"
                          : isCurrent
                            ? "border border-brand text-brand"
                            : "border border-line-strong text-ink-faint",
                      )}
                    >
                      {isDone ? (
                        <Check className="size-3" />
                      ) : !canOpen ? (
                        <Lock className="size-2.5" />
                      ) : isCurrent ? (
                        <Play className="size-2.5 fill-current" />
                      ) : (
                        numbers.get(lesson.id)
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "block leading-snug",
                          isCurrent ? "font-medium text-ink" : "text-ink-soft",
                        )}
                      >
                        {lesson.title}
                      </span>
                      {meta.length > 0 || lesson.hasNotes || lesson.fileCount > 0 ? (
                        <span className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-ink-faint">
                          {meta.length > 0 ? <span>{meta.join(" · ")}</span> : null}
                          {lesson.hasNotes ? (
                            <span className="inline-flex items-center gap-1">
                              <FileText className="size-3" /> Notes
                            </span>
                          ) : null}
                          {lesson.fileCount > 0 ? (
                            <span className="inline-flex items-center gap-1">
                              <Paperclip className="size-3" /> {lesson.fileCount}
                            </span>
                          ) : null}
                        </span>
                      ) : null}
                    </span>
                  </span>
                );

                return (
                  <li key={lesson.id}>
                    {canOpen ? (
                      <Link
                        href={`/learn/${slug}/${lesson.id}`}
                        aria-current={isCurrent ? "page" : undefined}
                        className="block"
                      >
                        {row}
                      </Link>
                    ) : (
                      row
                    )}
                  </li>
                );
              })}
              {section.lessons.length === 0 ? (
                <li className="px-5 py-2 text-xs text-ink-faint">No lessons yet.</li>
              ) : null}
            </ol>
          </details>
        );
      })}
    </nav>
  );
}
