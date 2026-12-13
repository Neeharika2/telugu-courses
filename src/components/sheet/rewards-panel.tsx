import Link from "next/link";
import { Flame, Lock } from "lucide-react";
import { BADGES, type Rewards } from "@/lib/badges";
import { streakMessage } from "@/lib/streak";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BADGE_TONE_CLASS, BadgeIcon } from "./badge-icon";

/**
 * The streak card and badge shelf for the DSA course. Written to be gentle:
 * the streak bar is one problem a day, the best run is always shown, and a
 * broken streak reads as "start a fresh one" rather than a loss.
 */
export function RewardsPanel({
  rewards,
  signedIn,
  signInHref,
}: {
  rewards: Rewards | null;
  signedIn: boolean;
  signInHref: string;
}) {
  if (!signedIn || !rewards) {
    return (
      <section id="rewards" className="mt-12 scroll-mt-24">
        <div className="flex flex-col items-start justify-between gap-5 rounded-card border border-line bg-white p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-marigold-soft text-marigold-ink">
              <Flame className="size-5" aria-hidden />
            </span>
            <div>
              <p className="font-bold tracking-tight">Studying every day pays off</p>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-ink-soft">
                Solve one problem a day to build a streak, and unlock badges for problems,
                topics and consistency. Sign in (it&apos;s free) to start yours.
              </p>
            </div>
          </div>
          <Link href={signInHref} className={cn(buttonVariants({ size: "sm" }), "shrink-0")}>
            Sign in to start
          </Link>
        </div>
      </section>
    );
  }

  const { streak, stats, earned } = rewards;
  const earnedIds = new Set(earned.map((badge) => badge.id));

  return (
    <section id="rewards" className="mt-12 scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 className="text-2xl font-extrabold tracking-tight">Your rewards</h2>
        <p className="text-sm text-ink-faint">One problem a day keeps the streak alive.</p>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        {/* Streak */}
        <div className="relative overflow-hidden rounded-card bg-night p-6 text-white sm:p-7">
          <Flame
            className="pointer-events-none absolute -right-7 -top-7 size-36 text-white/[0.04]"
            strokeWidth={1.5}
            aria-hidden
          />
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">
            Daily streak
          </p>
          <div className="mt-2 flex items-end gap-2">
            <span className="text-5xl font-extrabold leading-none tracking-tight">
              {streak.current}
            </span>
            <span className="pb-1 text-sm text-white/60">
              {streak.current === 1 ? "day" : "days"}
            </span>
            <Flame
              className={cn(
                "mb-1 ml-1 size-5",
                streak.activeToday ? "fill-marigold text-marigold" : "text-white/25",
              )}
              aria-hidden
            />
          </div>
          <p className="mt-2 min-h-10 text-sm leading-relaxed text-white/65">
            {streakMessage(streak)}
          </p>

          <div className="mt-4 grid grid-cols-7 gap-1.5">
            {streak.days.map((day) => (
              <div
                key={day.key}
                className="flex flex-col items-center gap-1.5"
                title={`${day.key}${day.today ? " · today" : ""}${day.active ? " · studied" : ""}`}
              >
                <span className="text-[10px] font-semibold uppercase tracking-wide text-white/35">
                  {day.weekday}
                </span>
                <span
                  className={cn(
                    "grid size-7 place-items-center rounded-full border",
                    day.active
                      ? "border-marigold bg-marigold text-white"
                      : "border-white/15 text-white/25",
                    day.today && !day.active && "border-white/45",
                  )}
                >
                  {day.active ? (
                    <Flame className="size-3.5 fill-current" aria-hidden />
                  ) : (
                    <span className="size-1 rounded-full bg-current" />
                  )}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3 text-xs text-white/50">
            <span>
              Best:{" "}
              <b className="font-semibold text-white/80">
                {streak.longest} {streak.longest === 1 ? "day" : "days"}
              </b>
            </span>
            <span>
              {earned.length} of {BADGES.length} badges
            </span>
          </div>
        </div>

        {/* Badges */}
        <div className="rounded-card border border-line bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-bold tracking-tight">Badges</h3>
            <span className="text-xs font-semibold text-ink-faint">
              {earned.length === 0
                ? "None yet"
                : `${earned.length} earned`}
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-ink-faint">
            Milestones for problems, topics and daily consistency.
          </p>

          <ul className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5">
            {BADGES.map((badge) => {
              const has = earnedIds.has(badge.id);
              const value = Math.min(badge.value(stats), badge.target);
              const percent = badge.target > 0 ? (value / badge.target) * 100 : 0;
              return (
                <li
                  key={badge.id}
                  title={badge.description}
                  className={cn(
                    "rounded-xl border p-3",
                    has
                      ? "border-line bg-white"
                      : "border-dashed border-line bg-paper/40",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-9 place-items-center rounded-lg",
                      has ? BADGE_TONE_CLASS[badge.tone] : "bg-paper-deep text-ink-faint",
                    )}
                  >
                    {has ? (
                      <BadgeIcon icon={badge.icon} />
                    ) : (
                      <Lock className="size-3.5" aria-hidden />
                    )}
                  </span>
                  <p
                    className={cn(
                      "mt-2 text-[12px] font-bold leading-tight",
                      has ? "text-ink" : "text-ink-faint",
                    )}
                  >
                    {badge.name}
                  </p>
                  {has ? (
                    <p className="mt-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                      Earned
                    </p>
                  ) : (
                    <div className="mt-2">
                      <div className="h-1 overflow-hidden rounded-full bg-paper-deep">
                        <div
                          className="h-full rounded-full bg-marigold"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <p className="mt-1 text-[10px] font-medium tabular-nums text-ink-faint">
                        {value} / {badge.target}
                      </p>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          <p className="mt-4 flex items-center gap-1.5 text-[11px] text-ink-faint">
            <Lock className="size-3" aria-hidden />
            Earned badges are kept forever, even if you revisit a problem.
          </p>
        </div>
      </div>
    </section>
  );
}
