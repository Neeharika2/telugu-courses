/**
 * Daily streaks for the DSA sheet.
 *
 * A day counts when a learner marks at least one problem done. Nothing here
 * imports the database or React, so it can be tested on its own and used by
 * both server and client code.
 *
 * Days are keyed in the site's time zone (the learners are mostly in India),
 * so "today" does not depend on where the server runs.
 */

export const STREAK_TIME_ZONE = "Asia/Kolkata";

export interface StreakDay {
  /** YYYY-MM-DD */
  key: string;
  /** Two letters, e.g. "Mo". */
  weekday: string;
  active: boolean;
  today: boolean;
}

export interface StreakSummary {
  /** Consecutive days up to today; still counts yesterday's streak until today ends. */
  current: number;
  /** The learner's best run ever. */
  longest: number;
  activeToday: boolean;
  /** Today's key, in STREAK_TIME_ZONE. */
  today: string;
  /** The last seven days, oldest first, for the little calendar strip. */
  days: StreakDay[];
}

/** The local calendar day for `date` in STREAK_TIME_ZONE, as YYYY-MM-DD. */
export function dayKey(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: STREAK_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** `key` moved by `delta` days. Works on the date parts, so no time zone drift. */
export function addDays(key: string, delta: number): string {
  const [year, month, day] = key.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + delta));
  return date.toISOString().slice(0, 10);
}

function weekdayLabel(key: string) {
  const label = new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "short",
  }).format(new Date(`${key}T12:00:00Z`));
  return label.slice(0, 2);
}

/**
 * Builds the summary from the days a learner studied. Duplicate and invalid
 * keys are ignored; order does not matter.
 */
export function buildStreak(days: Iterable<string>, today = dayKey()): StreakSummary {
  const studied = new Set(
    [...days].filter((day) => /^\d{4}-\d{2}-\d{2}$/.test(day)),
  );

  // Longest run: walk the sorted days and count adjacent ones.
  const sorted = [...studied].sort();
  let longest = 0;
  let run = 0;
  let previous: string | null = null;
  for (const day of sorted) {
    run = previous && addDays(previous, 1) === day ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = day;
  }

  // Current run: today if studied, otherwise yesterday (the day is not over,
  // so a streak is only broken once a whole day has passed).
  const yesterday = addDays(today, -1);
  let cursor: string | null = studied.has(today)
    ? today
    : studied.has(yesterday)
      ? yesterday
      : null;
  let current = 0;
  while (cursor && studied.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  const week: StreakDay[] = Array.from({ length: 7 }, (_, index) => {
    const key = addDays(today, index - 6);
    return {
      key,
      weekday: weekdayLabel(key),
      active: studied.has(key),
      today: key === today,
    };
  });

  return {
    current,
    longest,
    activeToday: studied.has(today),
    today,
    days: week,
  };
}

/** Encouraging, specific copy for the streak card. */
export function streakMessage(streak: StreakSummary): string {
  if (streak.activeToday) {
    if (streak.current === 1) return "Day one. Solve one problem tomorrow to keep it.";
    if (streak.current < 7) return "Today counts. Come back tomorrow to keep it alive.";
    return "Today is safe. See you tomorrow.";
  }
  if (streak.current > 0) {
    return `Solve one problem today to keep your ${streak.current}-day streak.`;
  }
  if (streak.longest > 0) {
    return `Start a fresh streak today. Your best run was ${streak.longest} days.`;
  }
  return "Solve one problem today to start a streak.";
}
