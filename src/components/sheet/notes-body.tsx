"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { BookOpenText, ChevronDown, ListChecks } from "lucide-react";
import { QuizRunner } from "@/components/notes/quiz-runner";
import { cn } from "@/lib/utils";
import { ReadingProgress } from "./reading-progress";
import { TocNav } from "./toc-nav";

export type NotesTab = "notes" | "quiz";
type Nav = { href: string; label: string; hint: string } | null;

/** Header (64px), plus the sticky tab bar when there is one: where a heading lands. */
const OFFSET_WITH_TABS = 136;
const OFFSET_PLAIN = 96;

/**
 * The reading area of a notes page: Notes | Quiz tabs, the table of contents
 * beside them, and a reading progress bar. The notes themselves are rendered
 * on the server and passed in.
 */
export function NotesBody({
  toc,
  quizzes,
  initialTab,
  notes,
  aside,
  pager,
  next,
}: {
  toc: { id: string; text: string }[];
  quizzes: string[];
  initialTab: NotesTab;
  notes: React.ReactNode;
  aside?: React.ReactNode;
  pager: React.ReactNode;
  next: Nav;
}) {
  const hasQuiz = quizzes.length > 0;
  const [tab, setTab] = useState<NotesTab>(hasQuiz ? initialTab : "notes");
  const baseId = useId();
  const tabsRef = useRef<HTMLDivElement>(null);
  const notesRef = useRef<HTMLDivElement>(null);
  const buttons = useRef<Record<NotesTab, HTMLButtonElement | null>>({ notes: null, quiz: null });

  const select = useCallback(
    (to: NotesTab, focus = false) => {
      setTab(to);
      if (focus) buttons.current[to]?.focus();
      const url = new URL(window.location.href);
      if (to === "quiz") url.searchParams.set("tab", "quiz");
      else url.searchParams.delete("tab");
      url.hash = "";
      window.history.replaceState(window.history.state, "", url);
      // If the tab bar is stuck to the top, start the new tab from its top.
      const bar = tabsRef.current;
      if (bar && bar.getBoundingClientRect().top <= 72) {
        const top = bar.getBoundingClientRect().top + window.scrollY - 64;
        window.scrollTo({ top, behavior: "instant" });
      }
    },
    [],
  );

  // Back/forward or an in-page link to ?tab=quiz.
  useEffect(() => {
    if (!hasQuiz) return;
    const sync = () => {
      const wanted = new URL(window.location.href).searchParams.get("tab") === "quiz" ? "quiz" : "notes";
      setTab(wanted);
    };
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [hasQuiz]);

  const tabs: { id: NotesTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: "notes", label: "Notes", icon: <BookOpenText aria-hidden className="size-4" /> },
    { id: "quiz", label: "Quiz", icon: <ListChecks aria-hidden className="size-4" />, count: quizzes.length },
  ];

  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    let to = -1;
    if (event.key === "ArrowRight") to = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft") to = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") to = 0;
    else if (event.key === "End") to = tabs.length - 1;
    if (to < 0) return;
    event.preventDefault();
    select(tabs[to].id, true);
  };

  const showToc = tab === "notes" && toc.length > 0;

  return (
    <div
      className={cn(
        "container-page grid gap-8 pb-10 pt-5 sm:pt-8 lg:grid-cols-[minmax(0,47rem)_minmax(0,1fr)] lg:gap-10 lg:pb-14 lg:pt-10",
        hasQuiz && "notes-has-tabs",
      )}
    >
      <ReadingProgress target={notesRef} active={tab === "notes"} />
      <div className="mr-auto w-full min-w-0 max-w-[47rem]">
        {hasQuiz ? (
          <div
            ref={tabsRef}
            className="sticky top-16 z-30 -mx-5 mb-5 border-b border-line bg-paper px-5 sm:mx-0 sm:mb-6 sm:px-0"
          >
            <div role="tablist" aria-label="Page sections" className="flex gap-6">
              {tabs.map((item, index) => {
                const selected = item.id === tab;
                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      buttons.current[item.id] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`${baseId}-tab-${item.id}`}
                    aria-selected={selected}
                    aria-controls={`${baseId}-panel-${item.id}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => select(item.id)}
                    onKeyDown={(event) => onKeyDown(event, index)}
                    className={cn(
                      "-mb-px inline-flex h-12 items-center gap-2 border-b-2 text-sm font-semibold transition",
                      selected ? "border-marigold text-ink" : "border-transparent text-ink-soft hover:text-ink",
                    )}
                  >
                    {item.icon}
                    {item.label}
                    {item.count ? (
                      <span
                        className={cn(
                          "rounded-md px-1.5 py-0.5 text-[11px] font-bold tabular-nums",
                          selected ? "bg-marigold-soft text-marigold-ink" : "bg-paper-deep text-ink-soft",
                        )}
                      >
                        <span className="sr-only">(</span>
                        {item.count}
                        <span className="sr-only"> {item.count === 1 ? "question" : "questions"})</span>
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <div
          ref={notesRef}
          {...(hasQuiz
            ? {
                role: "tabpanel",
                id: `${baseId}-panel-notes`,
                "aria-labelledby": `${baseId}-tab-notes`,
                hidden: tab !== "notes",
              }
            : {})}
          className="space-y-6 sm:space-y-8"
        >
          {toc.length > 1 ? <MobileToc toc={toc} /> : null}
          {notes}
        </div>

        {hasQuiz ? (
          <div
            role="tabpanel"
            id={`${baseId}-panel-quiz`}
            aria-labelledby={`${baseId}-tab-quiz`}
            hidden={tab !== "quiz"}
          >
            <QuizRunner sources={quizzes} next={next} />
          </div>
        ) : null}

        <div className="mt-8 sm:mt-10">{pager}</div>
      </div>

      <aside className="hidden min-w-0 max-w-[19rem] lg:block">
        <div className="sticky top-24 max-h-[calc(100dvh-7.5rem)] space-y-8 overflow-y-auto overscroll-contain pb-4 pr-1 [scrollbar-width:thin]">
          {showToc ? <TocNav items={toc} offset={hasQuiz ? OFFSET_WITH_TABS : OFFSET_PLAIN} /> : null}
          {tab === "quiz" ? (
            <p className="rounded-xl border border-line bg-white p-3 text-[13px] leading-relaxed text-ink-soft">
              {quizzes.length === 1 ? "1 question" : `${quizzes.length} questions`} from these notes. Answer
              each one to see why, then check your score at the end.
            </p>
          ) : null}
          {aside}
        </div>
      </aside>
    </div>
  );
}

function MobileToc({ toc }: { toc: { id: string; text: string }[] }) {
  return (
    <details className="rounded-card border border-line bg-white lg:hidden">
      <summary className="flex min-h-11 items-center justify-between px-4 py-3 text-sm font-semibold text-ink">
        On this page
        <ChevronDown aria-hidden className="chevron size-4 text-ink-faint" />
      </summary>
      <ul className="border-t border-line px-4 py-2">
        {toc.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`} className="block py-2 text-[14px] text-ink-soft hover:text-ink">
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}
