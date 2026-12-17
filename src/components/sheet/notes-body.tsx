"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { QuizRunner } from "@/components/notes/quiz-runner";
import { OpenExample, type Example } from "@/components/practice/example";
import { cn } from "@/lib/utils";

const Editor = dynamic(() => import("@/components/practice/editor"), {
  ssr: false,
  loading: () => <p className="p-4 text-sm">Loading editor…</p>,
});
export type NotesTab = "notes" | "quiz";
type Section = { id: string; text: string; content: ReactNode };

export function NotesBody({
  sections,
  initialTab,
  sample,
  quizzes,
  problem,
  aside,
  video,
  empty,
  pager,
}: {
  sections: Section[];
  initialTab: NotesTab;
  sample: string;
  quizzes: string[];
  problem: boolean;
  aside?: ReactNode;
  video?: ReactNode;
  empty: ReactNode;
  pager: ReactNode;
}) {
  const [tab, setTab] = useState(initialTab);
  const [coding, setCoding] = useState(false);
  const [editorRequested, setEditorRequested] = useState(false);
  // Desktop has a permanently visible pane. Keep it mounted once opened so
  // switching tabs or rotating a phone preserves input and run results.
  useEffect(() => {
    if (editorRequested) return;
    const desktop = window.matchMedia("(min-width: 64rem)");
    function requestEditor() {
      if (desktop.matches) setEditorRequested(true);
    }
    requestEditor();
    desktop.addEventListener("change", requestEditor);
    return () => desktop.removeEventListener("change", requestEditor);
  }, [editorRequested]);
  const [example, setExample] = useState<Example | null>(null);
  const workspace = useRef<HTMLDivElement>(null);
  const tabs: { id: NotesTab; label: string }[] = [{ id: "notes", label: problem ? "Problem" : "Notes" }];
  if (quizzes.length) tabs.push({ id: "quiz", label: "Quiz" });
  useEffect(() => {
    function sync() {
      const url = new URL(location.href);
      const id = url.hash.slice(1);
      const index = sections.findIndex((section) => section.id === id);
      setTab(url.searchParams.get("tab") === "quiz" && quizzes.length ? "quiz" : "notes");
      if (index >= 0)
        requestAnimationFrame(() => {
          const target = document.getElementById(id);
          if (target instanceof HTMLDetailsElement) target.open = true;
          target?.scrollIntoView({ behavior: "instant" });
        });
    }
    sync();
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, [sections, quizzes.length]);
  function show(next: NotesTab) {
    setCoding(false);
    setTab(next);
    if (workspace.current && workspace.current.getBoundingClientRect().top < 64)
      workspace.current.scrollIntoView({ behavior: "instant" });
    const url = new URL(location.href);
    url.hash = "";
    if (next === "notes") url.searchParams.delete("tab");
    else url.searchParams.set("tab", next);
    history.replaceState(null, "", url);
  }
  function edit(value: Example | null) {
    setEditorRequested(true);
    setExample(value);
    setCoding(window.matchMedia("(max-width: 1023px)").matches);
    if (workspace.current && workspace.current.getBoundingClientRect().top < 64)
      workspace.current.scrollIntoView({ behavior: "instant" });
  }
  function section(item: Section, index: number) {
    return (
      <details
        key={item.id}
        id={item.id}
        open={index === 0}
        className="study-step scroll-mt-32 border-b border-line last:border-b-0"
      >
        <summary className="flex items-center justify-between gap-3 px-4 py-3 text-sm font-semibold hover:bg-paper sm:px-5">
          {item.text}
          <ChevronDown className="chevron size-4 shrink-0 text-ink-faint" />
        </summary>
        <div className="px-4 pb-5 sm:px-5">{item.content}</div>
      </details>
    );
  }
  return (
    <OpenExample.Provider value={edit}>
      <div
        ref={workspace}
        className="container-page grid scroll-mt-20 items-start gap-3 pt-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
      >
        <div className="min-w-0 space-y-3">
          <section className="rounded-lg border border-line bg-white">
            <nav
              aria-label="Study tools"
              className="sticky top-16 z-20 flex items-center gap-4 rounded-t-lg border-b border-line bg-white px-3 text-[13px] font-semibold sm:gap-6 sm:px-5 sm:text-sm"
            >
              {tabs.map((item) => (
                <button
                  key={item.id}
                  aria-pressed={tab === item.id && !coding}
                  onClick={() => show(item.id)}
                  className={cn(
                    "border-b-2 py-4",
                    tab === item.id
                      ? "border-brand text-brand"
                      : "border-transparent text-ink-faint hover:text-ink",
                    coding && "max-lg:border-transparent max-lg:text-ink-faint",
                  )}
                >
                  {item.label}
                </button>
              ))}
              <button
                className={cn(
                  "ml-auto border-b-2 py-4 lg:hidden",
                  coding ? "border-brand text-brand" : "border-transparent",
                )}
                onClick={() => {
                  setEditorRequested(true);
                  setCoding(true);
                }}
              >
                Editor
              </button>
            </nav>
            <div
              className={cn(
                "min-w-0 lg:max-h-[calc(100dvh-17rem)] lg:min-h-72 lg:overflow-auto [scrollbar-width:thin]",
                coding && "max-lg:hidden",
              )}
            >
              <div hidden={tab !== "notes"}>
                {video}
                {empty ? (
                  <div className="p-5">{empty}</div>
                ) : problem ? (
                  <article id={sections[0].id} className="study-step scroll-mt-32 p-4 sm:p-5">
                    {sections[0].content}
                  </article>
                ) : (
                  sections.map(section)
                )}
                {aside && <div className="border-t border-line bg-paper/50 p-3">{aside}</div>}
              </div>
              {quizzes.length > 0 && (
                <div hidden={tab !== "quiz"}>
                  <QuizRunner sources={quizzes} />
                </div>
              )}
            </div>
          </section>
          <div className={coding ? "max-lg:hidden" : ""}>{pager}</div>
        </div>
        <div className={cn("min-w-0 lg:sticky lg:top-20", !coding && "max-lg:hidden")}>
          {editorRequested && (
            <Editor
              key={example ? example.language + example.code : "draft"}
              sample={sample}
              problem={problem}
              example={example}
              closeExample={() => edit(null)}
            />
          )}
        </div>
      </div>
    </OpenExample.Provider>
  );
}
