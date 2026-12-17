"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, ExternalLink, Star } from "lucide-react";
import type { BadgeId } from "@/lib/badges";
import type { StreakSummary } from "@/lib/streak";
import { setSheetProgressAction } from "@/lib/actions/sheet";
import { cn } from "@/lib/utils";
import { RewardToast } from "./reward-toast";
import { StreakPill } from "./streak-pill";

/** Mark done / revise / practise buttons on a problem's notes page. */
export function ProblemActions({
  problemId,
  initial,
  signedIn,
  practiceUrl,
  returnTo,
  initialStreak,
}: {
  problemId: string;
  initial: { done: boolean; revise: boolean };
  signedIn: boolean;
  practiceUrl: string;
  returnTo: string;
  initialStreak: StreakSummary | null;
}) {
  const [state, setState] = useState(initial);
  const [streak, setStreak] = useState(initialStreak);
  const [unlocked, setUnlocked] = useState<BadgeId[]>([]);
  const [, startTransition] = useTransition();
  const router = useRouter();

  const update = (patch: Partial<typeof state>) => {
    const before = state;
    setState({ ...state, ...patch });
    startTransition(async () => {
      const result = await setSheetProgressAction({ problemId, ...patch });
      if (!result.ok) {
        setState(before);
        return;
      }
      setStreak(result.streak);
      if (result.earned.length > 0) setUnlocked(result.earned);
      // Keep server-rendered progress/rewards in step with the tick.
      if (patch.done !== undefined || result.earned.length > 0) router.refresh();
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {signedIn ? (
        <>
          <button
            type="button"
            onClick={() => update({ done: !state.done })}
            aria-pressed={state.done}
            className={cn(
              "inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition",
              state.done
                ? "bg-emerald-600 text-white hover:bg-emerald-700"
                : "border border-line-strong bg-white text-ink hover:bg-paper",
            )}
          >
            <Check className="size-4" strokeWidth={3} />
            {state.done ? "Done" : "Mark as done"}
          </button>
          <button
            type="button"
            onClick={() => update({ revise: !state.revise })}
            aria-pressed={state.revise}
            className={cn(
              "inline-flex h-10 items-center gap-2 rounded-xl border px-3.5 text-sm font-semibold transition",
              state.revise
                ? "border-marigold/40 bg-marigold-soft text-marigold-ink"
                : "border-line-strong bg-white text-ink-soft hover:bg-paper",
            )}
          >
            <Star className="size-4" fill={state.revise ? "currentColor" : "none"} />
            Revise later
          </button>
          {streak ? <StreakPill streak={streak} /> : null}
        </>
      ) : (
        <Link
          href={`/login?next=${encodeURIComponent(returnTo)}`}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-line-strong bg-white px-4 text-sm font-semibold text-ink hover:bg-paper"
        >
          <Check className="size-4" />
          Sign in to track progress
        </Link>
      )}
      {practiceUrl ? (
        <a
          href={practiceUrl}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          Solve on LeetCode
          <ExternalLink className="size-3.5" />
        </a>
      ) : null}

      <RewardToast badges={unlocked} streak={streak} onClose={() => setUnlocked([])} />
    </div>
  );
}
