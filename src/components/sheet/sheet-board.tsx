"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BookOpen,
  Check,
  ArrowRight,
  BookOpenCheck,
  ExternalLink,
  PlayCircle,
  Search,
  Star,
  X,
} from "lucide-react";
import type { BadgeId } from "@/lib/badges";
import type { SheetProgressMap, SheetStep } from "@/lib/sheet";
import type { StreakSummary } from "@/lib/streak";
import { setSheetProgressAction } from "@/lib/actions/sheet";
import { SHEET_HOME, sheetItemHref, topicNumber } from "@/lib/sheet-paths";
import { cn } from "@/lib/utils";
import { DifficultyChip, PriorityChip } from "./priority-chip";

import { ProblemNotesLink } from "./problem-notes-link";
import { RewardToast } from "./reward-toast";
import { StudyArt } from "./study-art";
import { StreakPill } from "./streak-pill";

type Filter = "all" | 3 | 2 | 1 | "revise";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: 3, label: "Must do" },
  { id: 2, label: "Important" },
  { id: 1, label: "Optional" },
  { id: "revise", label: "Marked for revision" },
];

export function SheetBoard({
  steps,
  initialProgress,
  signedIn,
  initialStreak,
}: {
  steps: SheetStep[];
  initialProgress: SheetProgressMap;
  signedIn: boolean;
  initialStreak: StreakSummary | null;
}) {
  const [progress, setProgress] = useState(initialProgress);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [hideDone, setHideDone] = useState(false);
  const topics = useMemo(
    () =>
      steps.flatMap((step) =>
        step.topics.map((topic) => ({
          ...topic,
          number: topicNumber(step.position, topic.position, step.topics.length),
          group: step.title,
        })),
      ),
    [steps],
  );
  const [searchTopic, setSearchTopic] = useState<string>();
  const selected =
    useSearchParams().get("topic") ??
    topics.find((t) => t.problems.some((p) => !initialProgress[p.id]?.done))?.slug;
  function setSelected(slug: string) {
    if (query.trim()) setSearchTopic(slug);
    const url = new URL(location.href);
    url.searchParams.set("topic", slug);
    history.replaceState(null, "", url);
  }
  const [signInHint, setSignInHint] = useState(false);
  const [streak, setStreak] = useState(initialStreak);
  const [unlocked, setUnlocked] = useState<BadgeId[]>([]);
  const [, startTransition] = useTransition();
  const router = useRouter();

  const allProblems = useMemo(() => steps.flatMap((s) => s.topics.flatMap((t) => t.problems)), [steps]);
  const doneCount = allProblems.filter((p) => progress[p.id]?.done).length;
  const searching = query.trim().length > 0 || filter !== "all" || hideDone;
  const matches = (name: string, problem: (typeof allProblems)[number]) => {
    const q = query.trim().toLowerCase();
    if (
      q &&
      !`${name} ${problem.title} ${problem.practises} ${problem.source} ${problem.difficulty}`
        .toLowerCase()
        .includes(q)
    )
      return false;
    if (filter === "revise" && !progress[problem.id]?.revise) return false;
    if (typeof filter === "number" && problem.priority !== filter) return false;
    if (hideDone && progress[problem.id]?.done) return false;
    return true;
  };

  const update = (problemId: string, patch: { done?: boolean; revise?: boolean }) => {
    if (!signedIn) {
      setSignInHint(true);
      return;
    }
    const before = progress[problemId] ?? { done: false, revise: false };
    setProgress((current) => ({ ...current, [problemId]: { ...before, ...patch } }));
    startTransition(async () => {
      const result = await setSheetProgressAction({ problemId, ...patch });
      if (!result.ok) {
        setProgress((current) => ({ ...current, [problemId]: before }));
        if (result.reason === "signin") setSignInHint(true);
        return;
      }
      setStreak(result.streak);
      if (result.earned.length > 0) {
        setUnlocked(result.earned);
      }
      // The badge shelf, streak card and enroll card are rendered by the server.
      // Refresh on every done tick (not only a new badge) so a new streak day shows.
      if (patch.done !== undefined || result.earned.length > 0 || result.enrolled) router.refresh();
    });
  };

  const results = topics
    .map((t) => ({
      ...t,
      visible: searching ? t.problems.filter((p) => matches(t.title + " " + t.group, p)) : t.problems,
    }))
    .filter((t) => !searching || t.visible.length);
  const term = query.trim().toLowerCase();
  if (term) {
    const rank = (title: string) =>
      title.toLowerCase() === term ? 0 : title.toLowerCase().includes(term) ? 1 : 2;
    const topicRank = (topic: (typeof results)[number]) =>
      Math.min(rank(topic.title), ...topic.visible.map((p) => rank(p.title)));
    results.sort((a, b) => topicRank(a) - topicRank(b));
    for (const t of results) t.visible.sort((a, b) => rank(a.title) - rank(b.title));
  }
  const current = results.find((t) => t.slug === (term ? searchTopic : selected)) ?? results[0];
  const following = current && results[results.indexOf(current) + 1];
  const resume = topics.find((t) => t.problems.some((p) => !progress[p.id]?.done)) ?? topics[0];
  const next = resume?.problems.find((p) => !progress[p.id]?.done);
  const percent = Math.floor((100 * doneCount) / (allProblems.length || 1));
  const clear = () => {
    setQuery("");
    setFilter("all");
    setHideDone(false);
  };
  return (
    <div id="sheet" className="scroll-mt-20 space-y-3 sm:space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 sm:gap-4">
          <StudyArt kind="practice" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-[28px]">DSA practice</h1>
            <p className="mt-1 text-sm text-ink-soft">
              {topics.length} topics · {allProblems.length} problems
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4 max-sm:w-full max-sm:justify-between">
          {streak && <StreakPill streak={streak} />}
          <div className="min-w-32 text-xs text-ink-soft">
            <span className="font-bold text-ink">
              {doneCount} / {allProblems.length}
            </span>{" "}
            solved
            <div className="mt-2 h-1 overflow-hidden rounded bg-line">
              <div className="h-full bg-brand" style={{ width: percent + "%" }} />
            </div>
          </div>
          {resume && (
            <Link
              href={sheetItemHref(resume.slug, doneCount ? next?.slug : null)}
              className="inline-flex items-center gap-2 rounded-md bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
            >
              {doneCount ? (next ? "Continue" : "Review course") : "Start learning"}
              <ArrowRight size={16} />
            </Link>
          )}
        </div>
      </div>
      <div className="grid items-start gap-3 lg:gap-5 lg:grid-cols-[310px_1fr]">
        <aside className="min-w-0 rounded-lg border border-line bg-white p-3">
          <h2 className="hidden items-center justify-between px-2 pb-4 pt-1 text-base font-bold tracking-tight lg:flex">
            Topics{" "}
            <span className="rounded-md bg-paper-deep px-2 py-1 text-xs font-bold text-ink-soft">
              {results.length}
            </span>
          </h2>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-3 text-ink-faint" />
            <input
              type="search"
              aria-label="Search topics and problems"
              placeholder="Search topics or problems"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchTopic(undefined);
              }}
              className="h-10 w-full rounded-lg border border-line bg-paper pl-9 pr-2 text-[13px] focus:outline-brand"
            />
          </div>
          {current && (
            <select
              aria-label="Choose topic"
              value={current.slug}
              onChange={(e) => setSelected(e.target.value)}
              className="mt-2 h-10 w-full rounded-md bg-brand-soft px-2 text-sm font-bold text-brand lg:hidden"
            >
              {results.map((t) => (
                <option key={t.id} value={t.slug}>
                  {t.number} · {t.title} ({t.visible.length})
                </option>
              ))}
            </select>
          )}
          <div className="mt-3 hidden max-h-[min(57dvh,29rem)] overflow-y-auto [scrollbar-width:thin] lg:block">
            {results.map((t) => {
              return (
                <button
                  key={t.id}
                  aria-pressed={current.id === t.id}
                  onClick={() => setSelected(t.slug)}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-lg px-2 py-2.5 text-left text-[13px] font-semibold",
                    current.id === t.id ? "bg-brand-soft text-brand" : "text-ink-soft hover:bg-paper",
                  )}
                >
                  <span className="w-7 shrink-0 font-mono text-xs text-ink-faint">{t.number}</span>
                  <span className="flex-1">{t.title}</span>
                  <span className="text-xs tabular-nums">
                    {searching
                      ? t.visible.length
                      : `${t.problems.filter((p) => progress[p.id]?.done).length}/${t.problems.length}`}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>
        <section className="min-w-0 overflow-hidden rounded-lg border border-line bg-white">
          {current && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-3 sm:px-6 sm:py-4">
              <div className="hidden lg:block">
                <p className="mb-1 text-xs font-semibold text-ink-faint">
                  {current.number} {current.group !== current.title && " · " + current.group}
                </p>
                <h2 className="text-xl font-bold tracking-tight">{current.title}</h2>
              </div>
              <div className="flex gap-2 text-[13px] font-semibold max-lg:w-full [&>a]:max-lg:flex-1 [&>a]:justify-center">
                <Link
                  className="flex items-center gap-2 rounded-md bg-brand-soft px-3 py-2.5 text-brand hover:bg-[#d3ebdf]"
                  href={sheetItemHref(current.slug)}
                >
                  <BookOpen size={16} />
                  Concept
                </Link>
                {current.hasQuiz && (
                  <Link
                    className="flex items-center gap-2 rounded-lg border border-line px-3 py-2.5 hover:bg-paper"
                    href={sheetItemHref(current.slug) + "?tab=quiz"}
                  >
                    <BookOpenCheck size={16} />
                    Quiz
                  </Link>
                )}
              </div>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 text-xs font-semibold text-ink-soft sm:px-6">
            <h3 className="mr-auto text-sm font-bold text-ink max-sm:sr-only">
              Problems {current && <span className="ml-1 text-ink-faint">({current.visible.length})</span>}
            </h3>
            <select
              aria-label="Filter by priority"
              className="rounded-lg border border-line px-2 py-2 max-sm:mr-auto"
              value={filter}
              onChange={(e) => setFilter((Number(e.target.value) || e.target.value) as Filter)}
            >
              {FILTERS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.id === "all" ? "All priorities" : f.label}
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={hideDone}
                onChange={(e) => setHideDone(e.target.checked)}
                className="size-4 accent-brand"
              />
              Hide solved
            </label>
          </div>
          {signInHint && (
            <div role="status" className="flex justify-between bg-brand-soft p-3 text-sm font-bold text-brand">
              <Link href={`/login?next=${SHEET_HOME}`}>Sign in to track progress and save problems</Link>
              <button aria-label="Dismiss" onClick={() => setSignInHint(false)}>
                <X size={18} />
              </button>
            </div>
          )}
          {!current && (
            <p className="p-6 text-sm">
              No matching problems.{" "}
              <button onClick={clear} className="font-bold text-brand">
                Clear search and filters
              </button>
            </p>
          )}
          {current?.visible.map((p) => {
            const state = progress[p.id],
              href = sheetItemHref(current.slug, p.slug);
            return (
              <div
                key={p.id}
                className="group relative grid grid-cols-[20px_minmax(0,1fr)_28px] items-center gap-x-3 gap-y-1 border-b border-line px-4 py-3 last:border-none hover:bg-paper/70 sm:px-6 md:grid-cols-[24px_1fr_auto_auto_auto]"
              >
                <button
                  aria-label={`${state?.done ? "Undo completion" : "Mark done"} · ${p.title}`}
                  aria-pressed={!!state?.done}
                  onClick={() => update(p.id, { done: !state?.done })}
                  className={cn(
                    "relative z-10 grid size-5 place-items-center rounded-md border-[1.5px]",
                    state?.done
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-line-strong text-transparent hover:border-brand",
                  )}
                >
                  <Check size={14} />
                </button>
                <div>
                  <Link
                    href={href}
                    className="block text-sm font-semibold group-hover:text-brand after:absolute after:inset-0"
                  >
                    {p.title}
                  </Link>
                  <p className="mt-1 text-xs text-ink-faint">{p.practises}</p>
                </div>
                <div className="col-start-2 row-start-2 flex flex-wrap items-center gap-1 pr-14 md:col-auto md:row-auto md:pr-0 [&>span]:bg-transparent [&>span]:text-ink-soft">
                  <DifficultyChip difficulty={p.difficulty} />
                  {p.priority === 1 ? (
                    <span className="px-1.5 text-[11px] font-semibold">Optional</span>
                  ) : (
                    <PriorityChip priority={p.priority} />
                  )}
                  {p.hasNotes && <ProblemNotesLink href={href} title={p.title} />}
                </div>
                <div className="col-start-2 col-end-4 row-start-2 flex items-center justify-self-end [&>a]:relative [&>a]:z-10 gap-1.5 md:col-auto md:row-auto">
                  {p.hasVideo && (
                    <Link href={href + "#video"} aria-label="Watch video">
                      <PlayCircle size={18} />
                    </Link>
                  )}
                  <ArrowRight aria-hidden size={16} className="text-ink-faint group-hover:text-brand" />
                  {p.practiceUrl && (
                    <a
                      href={p.practiceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Solve on ${p.source || "practice site"}`}
                      title="Open practice site"
                    >
                      <ExternalLink size={16} />
                    </a>
                  )}
                </div>
                <button
                  className={cn(
                    "relative z-10 col-start-3 row-start-1 p-1 md:col-auto md:row-auto",
                    state?.revise ? "text-amber-500" : "text-slate-400 hover:text-amber-500",
                  )}
                  aria-label={`${state?.revise ? "Remove from revision" : "Mark for revision"} · ${p.title}`}
                  aria-pressed={!!state?.revise}
                  onClick={() => update(p.id, { revise: !state?.revise })}
                >
                  <Star size={18} fill={state?.revise ? "currentColor" : "none"} />
                </button>
              </div>
            );
          })}
          {following && (
            <button
              className="flex w-full items-center justify-end gap-2 bg-paper px-5 py-3 text-right text-sm font-semibold text-brand hover:underline"
              onClick={() => {
                setSelected(following.slug);
                document.getElementById("sheet")?.scrollIntoView({ behavior: "instant" });
              }}
            >
              Next topic · {following.title}
              <ArrowRight className="shrink-0" size={16} />
            </button>
          )}
        </section>
      </div>
      <RewardToast badges={unlocked} streak={streak} onClose={() => setUnlocked([])} />
    </div>
  );
}
