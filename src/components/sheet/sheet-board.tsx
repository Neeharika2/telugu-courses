"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Check,
  ChevronDown,
  ExternalLink,
  FileText,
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
import { ProgressRing } from "./progress-ring";
import { RewardToast } from "./reward-toast";
import { StreakPill } from "./streak-pill";

type Filter = "all" | 3 | 2 | 1 | "revise";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: 3, label: "Must do" },
  { id: 2, label: "Important" },
  { id: 1, label: "Practice" },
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
  const [openSteps, setOpenSteps] = useState<Set<string>>(() => new Set(steps.slice(0, 1).map((s) => s.id)));
  const [openTopics, setOpenTopics] = useState<Set<string>>(
    () => new Set(steps[0]?.topics.slice(0, 1).map((t) => t.id) ?? []),
  );
  const [signInHint, setSignInHint] = useState(false);
  const [streak, setStreak] = useState(initialStreak);
  const [unlocked, setUnlocked] = useState<BadgeId[]>([]);
  const [, startTransition] = useTransition();
  const router = useRouter();

  const allProblems = useMemo(() => steps.flatMap((s) => s.topics.flatMap((t) => t.problems)), [steps]);
  const doneCount = allProblems.filter((p) => progress[p.id]?.done).length;
  const byPriority = ([3, 2, 1] as const).map((priority) => {
    const list = allProblems.filter((p) => p.priority === priority);
    return { priority, total: list.length, done: list.filter((p) => progress[p.id]?.done).length };
  });

  const searching = query.trim().length > 0 || filter !== "all" || hideDone;
  const matches = (problem: (typeof allProblems)[number]) => {
    const q = query.trim().toLowerCase();
    if (q && !`${problem.title} ${problem.practises} ${problem.source} ${problem.difficulty}`.toLowerCase().includes(q)) return false;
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
      if (result.earned.length > 0 || result.enrolled) router.refresh();
    });
  };

  const toggle = (set: Set<string>, id: string) => {
    const next = new Set(set);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  };

  const allOpen = openSteps.size === steps.length && steps.every((s) => s.topics.every((t) => openTopics.has(t.id)));

  return (
    <div className="flex flex-col gap-6">
      {/* Progress summary */}
      <section className="rounded-card border border-line bg-white p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-bold text-ink">Your progress</p>
            <p className="text-xs text-ink-soft">
              {signedIn ? "Saved to your account" : "Sign in to save ticks"}
            </p>
          </div>
          {signedIn && streak ? <StreakPill streak={streak} /> : null}
        </div>
        <div className="grid gap-4 sm:grid-cols-[auto_1fr] sm:items-center">
          <div className="flex items-center gap-4">
            <ProgressRing value={doneCount} total={allProblems.length} label="done" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            {byPriority.map((item) => (
              <div key={item.priority} className="rounded-xl border border-line bg-paper/60 p-3">
                <PriorityChip priority={item.priority} />
                <p className="mt-2 text-xl font-extrabold tracking-tight text-ink">
                  {item.done}
                  <span className="text-sm font-semibold text-ink-faint">/{item.total}</span>
                </p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-paper-deep">
                  <div
                    className={cn("h-full rounded-full transition-[width] duration-500", item.priority === 3 ? "bg-marigold" : item.priority === 2 ? "bg-brand" : "bg-ink-faint")}
                    style={{ width: `${item.total ? (item.done / item.total) * 100 : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {signInHint && !signedIn ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand/20 bg-brand-soft px-4 py-3 text-sm text-brand">
          <span>Sign in (it&apos;s free) to tick problems and keep your progress.</span>
          <span className="flex items-center gap-2">
            <Link href={`/login?next=${encodeURIComponent(SHEET_HOME)}`} className="rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-dark">
              Sign in
            </Link>
            <button type="button" onClick={() => setSignInHint(false)} aria-label="Dismiss" className="text-brand/60 hover:text-brand">
              <X className="size-4" />
            </button>
          </span>
        </div>
      ) : null}

      {/* Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-faint" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search problems…"
            className="h-11 w-full rounded-xl border border-line-strong/80 bg-white pl-10 pr-3 text-sm text-ink placeholder:text-ink-faint focus:border-brand/50 focus:outline-none focus:ring-4 focus:ring-brand/10"
          />
        </label>
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTERS.map((item) => (
            <button
              key={String(item.id)}
              type="button"
              onClick={() => setFilter(item.id)}
              className={cn(
                "h-9 rounded-lg px-3 text-xs font-semibold transition",
                filter === item.id ? "bg-ink text-white" : "bg-white text-ink-soft ring-1 ring-line hover:text-ink",
              )}
            >
              {item.label}
            </button>
          ))}
          <label className="ml-1 inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg bg-white px-3 text-xs font-semibold text-ink-soft ring-1 ring-line">
            <input type="checkbox" checked={hideDone} onChange={(event) => setHideDone(event.target.checked)} className="accent-brand" />
            Hide done
          </label>
          <button
            type="button"
            onClick={() => {
              if (allOpen) {
                setOpenSteps(new Set());
                setOpenTopics(new Set());
              } else {
                setOpenSteps(new Set(steps.map((s) => s.id)));
                setOpenTopics(new Set(steps.flatMap((s) => s.topics.map((t) => t.id))));
              }
            }}
            className="h-9 rounded-lg px-3 text-xs font-semibold text-brand hover:bg-brand-soft"
          >
            {allOpen ? "Collapse all" : "Expand all"}
          </button>
        </div>
      </div>

      {/* Steps */}
      {steps.map((step, stepIndex) => {
        const stepProblems = step.topics.flatMap((t) => t.problems);
        const stepDone = stepProblems.filter((p) => progress[p.id]?.done).length;
        const stepOpen = searching || openSteps.has(step.id);
        const visibleTopics = step.topics.filter((t) => !searching || t.problems.some(matches));
        // A pattern phase has one topic: its problems show straight under the phase.
        const single = step.topics.length === 1;
        if (searching && visibleTopics.length === 0) return null;
        return (
          <section key={step.id} className="overflow-hidden rounded-card border border-line bg-white">
            <button
              type="button"
              onClick={() => setOpenSteps((set) => toggle(set, step.id))}
              className="flex w-full items-center gap-4 p-5 text-left transition hover:bg-paper/50 sm:p-6"
              aria-expanded={stepOpen}
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-night text-base font-extrabold text-white">
                {String(step.position || stepIndex + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="text-lg font-extrabold tracking-tight text-ink sm:text-xl">{step.title}</span>
                  {single ? <PriorityChip priority={step.topics[0].priority} /> : null}
                </span>
                {step.subtitle ? <span className="mt-0.5 block text-sm text-ink-soft">{step.subtitle}</span> : null}
                <span className="mt-2.5 flex items-center gap-3">
                  <span className="h-1.5 max-w-64 flex-1 overflow-hidden rounded-full bg-paper-deep">
                    <span
                      className="block h-full rounded-full bg-marigold transition-[width] duration-500"
                      style={{ width: `${stepProblems.length ? (stepDone / stepProblems.length) * 100 : 0}%` }}
                    />
                  </span>
                  <span className="text-xs font-semibold tabular-nums text-ink-soft">
                    {stepDone}/{stepProblems.length}
                    {single ? " problems" : ` · ${step.topics.length} topics`}
                  </span>
                </span>
              </span>
              <ChevronDown className={cn("size-5 shrink-0 text-ink-faint transition-transform", stepOpen && "rotate-180")} />
            </button>

            {stepOpen ? (
              <div className="border-t border-line">
                {visibleTopics.map((topic) => {
                  const topicDone = topic.problems.filter((p) => progress[p.id]?.done).length;
                  const topicOpen = single || searching || openTopics.has(topic.id);
                  const problems = searching ? topic.problems.filter(matches) : topic.problems;
                  const complete = topic.problems.length > 0 && topicDone === topic.problems.length;
                  return (
                    <div key={topic.id} className={cn("border-b border-line last:border-b-0", single && "pt-4")}>
                      {single ? null : (
                        <div className="flex items-center gap-3 px-4 py-3.5 sm:px-6">
                          <button
                            type="button"
                            onClick={() => setOpenTopics((set) => toggle(set, topic.id))}
                            className="flex min-w-0 flex-1 items-center gap-3 text-left"
                            aria-expanded={topicOpen}
                          >
                            <span
                              className={cn(
                                "grid h-7 min-w-11 shrink-0 place-items-center rounded-lg px-1.5 font-mono text-xs font-bold",
                                complete ? "bg-emerald-50 text-emerald-700" : "bg-paper-deep text-ink-soft",
                              )}
                            >
                              {complete ? <Check className="size-3.5" /> : topicNumber(step.position, topic.position, step.topics.length)}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <span className="font-semibold text-ink">{topic.title}</span>
                                <PriorityChip priority={topic.priority} />
                              </span>
                            </span>
                            <span className="hidden text-xs font-semibold tabular-nums text-ink-faint sm:block">
                              {topicDone}/{topic.problems.length}
                            </span>
                            <ChevronDown className={cn("size-4 shrink-0 text-ink-faint transition-transform", topicOpen && "rotate-180")} />
                          </button>
                        </div>
                      )}

                      {topicOpen ? (
                        <div className="px-3 pb-4 sm:px-6">
                          <div className="mb-3 flex flex-col gap-3 rounded-xl bg-paper/70 p-3.5 sm:flex-row sm:items-center">
                            <p className="flex-1 text-sm leading-relaxed text-ink-soft">
                              {single ? "New to this pattern? Read the idea first, then solve the problems in order." : topic.summary}
                            </p>
                            <Link
                              href={sheetItemHref(topic.slug)}
                              className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-dark sm:self-auto"
                            >
                              <BookOpen className="size-3.5" />
                              Learn the concept
                              {topic.hasVideo ? <PlayCircle className="size-3.5 opacity-80" /> : null}
                            </Link>
                          </div>

                          <div className="overflow-hidden rounded-xl border border-line">
                            <div className="hidden grid-cols-[2.75rem_minmax(0,1fr)_6.5rem_5rem_4.5rem_4.5rem_3rem] items-center gap-2 border-b border-line bg-paper/70 px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-ink-faint md:grid">
                              <span>Done</span>
                              <span>Problem</span>
                              <span>Level</span>
                              <span>Notes</span>
                              <span>Video</span>
                              <span>Practice</span>
                              <span className="text-center">Revise</span>
                            </div>
                            {problems.map((problem) => {
                              const state = progress[problem.id];
                              const href = sheetItemHref(topic.slug, problem.slug);
                              return (
                                <div
                                  key={problem.id}
                                  className={cn(
                                    "grid grid-cols-[2.75rem_minmax(0,1fr)] items-center gap-x-2 gap-y-2 border-b border-line px-3 py-3 transition-colors last:border-b-0 md:grid-cols-[2.75rem_minmax(0,1fr)_6.5rem_5rem_4.5rem_4.5rem_3rem]",
                                    state?.done && "bg-emerald-50/40",
                                  )}
                                >
                                  <span>
                                    <button
                                      type="button"
                                      onClick={() => update(problem.id, { done: !state?.done })}
                                      aria-label={state?.done ? "Mark as not done" : "Mark as done"}
                                      aria-pressed={Boolean(state?.done)}
                                      className={cn(
                                        "grid size-6 place-items-center rounded-md border-2 transition",
                                        state?.done
                                          ? "border-emerald-600 bg-emerald-600 text-white"
                                          : "border-line-strong bg-white text-transparent hover:border-brand",
                                      )}
                                    >
                                      <Check className="size-3.5" strokeWidth={3} />
                                    </button>
                                  </span>
                                  <span className="min-w-0">
                                    <Link href={href} className={cn("text-sm font-semibold leading-snug text-ink hover:text-brand", state?.done && "text-ink-soft")}>
                                      {problem.title}
                                    </Link>
                                    <span className="mt-0.5 block truncate text-xs text-ink-faint">
                                      {problem.practises}
                                      {problem.source ? ` · ${problem.source}` : ""}
                                    </span>
                                  </span>

                                  {/* Actions: a row on mobile, columns on desktop */}
                                  <span className="col-span-2 -mt-1 flex flex-wrap items-center gap-1.5 pl-[3.25rem] md:contents md:mt-0 md:pl-0">
                                    <span className="flex items-center gap-1.5 md:flex-col md:items-start md:gap-1">
                                      <DifficultyChip difficulty={problem.difficulty} />
                                      <PriorityChip priority={problem.priority} />
                                    </span>
                                    <span>
                                      <Link
                                        href={href}
                                        className={cn(
                                          "inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold transition",
                                          problem.hasNotes ? "bg-brand-soft text-brand hover:bg-[#dce5f3]" : "text-ink-faint",
                                        )}
                                      >
                                        <FileText className="size-3.5" />
                                        Notes
                                      </Link>
                                    </span>
                                    <span>
                                      {problem.hasVideo ? (
                                        <Link href={`${href}#video`} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-marigold-ink transition hover:bg-marigold-soft">
                                          <PlayCircle className="size-3.5" />
                                          Watch
                                        </Link>
                                      ) : (
                                        <span className="px-2 text-xs text-ink-faint" title="Video coming soon">Soon</span>
                                      )}
                                    </span>
                                    <span>
                                      {problem.practiceUrl ? (
                                        <a
                                          href={problem.practiceUrl}
                                          target="_blank"
                                          rel="noopener noreferrer nofollow"
                                          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-ink-soft transition hover:bg-paper-deep hover:text-ink"
                                        >
                                          Solve <ExternalLink className="size-3" />
                                        </a>
                                      ) : (
                                        <span className="hidden px-2 text-xs text-ink-faint md:inline">—</span>
                                      )}
                                    </span>
                                    <span className="md:text-center">
                                      <button
                                        type="button"
                                        onClick={() => update(problem.id, { revise: !state?.revise })}
                                        aria-label={state?.revise ? "Remove from revision" : "Mark for revision"}
                                        aria-pressed={Boolean(state?.revise)}
                                        className={cn(
                                          "inline-grid size-7 place-items-center rounded-md transition",
                                          state?.revise ? "text-marigold" : "text-line-strong hover:text-marigold",
                                        )}
                                      >
                                        <Star className="size-4" fill={state?.revise ? "currentColor" : "none"} />
                                      </button>
                                    </span>
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ) : null}
          </section>
        );
      })}

      {searching && steps.every((s) => s.topics.every((t) => !t.problems.some(matches))) ? (
        <p className="rounded-card border border-dashed border-line-strong bg-white p-8 text-center text-sm text-ink-soft">
          No problems match. Try another word or filter.
        </p>
      ) : null}

      <RewardToast badges={unlocked} streak={streak} onClose={() => setUnlocked([])} />
    </div>
  );
}
