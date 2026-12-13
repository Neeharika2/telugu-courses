"use client";

import { useEffect, useRef } from "react";
import { Flame, Sparkles, X } from "lucide-react";
import { BADGE_BY_ID, type BadgeId } from "@/lib/badges";
import type { StreakSummary } from "@/lib/streak";
import { cn } from "@/lib/utils";
import { BADGE_TONE_CLASS, BadgeIcon } from "./badge-icon";

/**
 * Celebratory toast after a tick unlocks one or more badges. It sits in the
 * corner for a few seconds and can be dismissed; nothing important only lives
 * here, so it is safe to ignore.
 */
export function RewardToast({
  badges,
  streak,
  onClose,
}: {
  badges: BadgeId[];
  streak: Pick<StreakSummary, "current"> | null;
  onClose: () => void;
}) {
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (badges.length === 0) return;
    const timer = window.setTimeout(() => closeRef.current(), 7000);
    return () => window.clearTimeout(timer);
  }, [badges]);

  if (badges.length === 0) return null;
  const unlocked = badges
    .map((id) => BADGE_BY_ID.get(id))
    .filter((badge): badge is NonNullable<typeof badge> => Boolean(badge));

  return (
    <div
      role="status"
      aria-live="polite"
      className="nv-enter fixed bottom-4 right-4 z-[60] w-[min(22rem,calc(100vw-2rem))]"
    >
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_24px_60px_-20px_rgba(16,24,40,0.45)]">
        <div className="flex items-center gap-2 bg-night px-4 py-2.5 text-white">
          <Sparkles className="size-4 text-marigold" aria-hidden />
          <span className="text-xs font-bold uppercase tracking-[0.12em]">
            {unlocked.length === 1 ? "Badge unlocked" : `${unlocked.length} badges unlocked`}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Dismiss"
            className="ml-auto rounded-md p-1 text-white/60 transition hover:bg-white/10 hover:text-white"
          >
            <X className="size-4" />
          </button>
        </div>

        <ul className="divide-y divide-line">
          {unlocked.map((badge) => (
            <li key={badge.id} className="flex items-start gap-3 px-4 py-3">
              <span
                className={cn(
                  "grid size-9 shrink-0 place-items-center rounded-xl",
                  BADGE_TONE_CLASS[badge.tone],
                )}
              >
                <BadgeIcon icon={badge.icon} className="size-4.5" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold text-ink">{badge.name}</span>
                <span className="block text-xs leading-snug text-ink-soft">
                  {badge.description}
                </span>
              </span>
            </li>
          ))}
        </ul>

        {streak && streak.current > 0 ? (
          <div className="flex items-center gap-1.5 border-t border-line bg-paper/60 px-4 py-2 text-xs font-semibold text-marigold-ink">
            <Flame className="size-3.5 fill-current" aria-hidden />
            {streak.current}-day streak — keep it going tomorrow.
          </div>
        ) : null}
      </div>
    </div>
  );
}
