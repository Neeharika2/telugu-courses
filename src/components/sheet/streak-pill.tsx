import { Flame } from "lucide-react";
import type { StreakSummary } from "@/lib/streak";
import { cn } from "@/lib/utils";

/** Small flame chip: the current streak, used next to progress controls. */
export function StreakPill({
  streak,
  className,
}: {
  streak: Pick<StreakSummary, "current" | "activeToday">;
  className?: string;
}) {
  const alive = streak.current > 0;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold",
        streak.activeToday
          ? "bg-marigold-soft text-marigold-ink"
          : alive
            ? "bg-paper-deep text-ink-soft"
            : "bg-paper-deep text-ink-faint",
        className,
      )}
      title={
        streak.activeToday
          ? "You have studied today"
          : alive
            ? "Study today to keep the streak"
            : "No streak yet"
      }
    >
      <Flame
        className={cn("size-3.5", streak.activeToday && "fill-current text-marigold-ink")}
        aria-hidden
      />
      {alive ? `${streak.current}-day streak` : "Start a streak"}
    </span>
  );
}
