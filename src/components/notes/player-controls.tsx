"use client";

import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

/** Play/pause, step and a clickable progress track for animated visuals. */
export function PlayerControls({
  index,
  total,
  playing,
  atEnd,
  onToggle,
  onPrev,
  onNext,
  onSeek,
  dark = false,
}: {
  index: number;
  total: number;
  playing: boolean;
  atEnd: boolean;
  onToggle: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (index: number) => void;
  dark?: boolean;
}) {
  const button = cn(
    "grid size-8 shrink-0 place-items-center rounded-lg transition disabled:opacity-30",
    dark ? "text-white/70 hover:bg-white/10 hover:text-white" : "text-ink-soft hover:bg-paper-deep hover:text-ink",
  );
  return (
    <div className="flex items-center gap-1.5">
      <button type="button" onClick={onPrev} disabled={index === 0} className={button} aria-label="Previous step">
        <ChevronLeft className="size-4" />
      </button>
      <button
        type="button"
        onClick={onToggle}
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-full transition",
          dark ? "bg-white text-night hover:bg-white/90" : "bg-brand text-white hover:bg-brand-dark",
        )}
        aria-label={playing ? "Pause" : atEnd ? "Replay" : "Play"}
      >
        {playing ? (
          <Pause className="size-4" />
        ) : atEnd ? (
          <RotateCcw className="size-4" />
        ) : (
          <Play className="size-4 translate-x-px" />
        )}
      </button>
      <button type="button" onClick={onNext} disabled={index >= total - 1} className={button} aria-label="Next step">
        <ChevronRight className="size-4" />
      </button>
      {/* With many steps the dots join up to one bar, or they would push out the buttons on phones. */}
      <div className={cn("ml-2 flex min-w-0 flex-1 items-center", total > 24 ? "gap-0 sm:gap-px" : "gap-1")} aria-hidden>
        {Array.from({ length: total }, (_, i) => (
          <button
            key={i}
            type="button"
            tabIndex={-1}
            onClick={() => onSeek(i)}
            className={cn(
              "h-1.5 min-w-0 flex-1 transition-colors duration-300",
              total > 24 ? "first:rounded-l-full last:rounded-r-full" : "rounded-full",
              i <= index
                ? dark ? "bg-marigold" : "bg-brand"
                : dark ? "bg-white/15" : "bg-line",
            )}
          />
        ))}
      </div>
      <span className={cn("ml-2 shrink-0 text-xs tabular-nums", dark ? "text-white/50" : "text-ink-faint")}>
        {index + 1}/{total}
      </span>
    </div>
  );
}
