/**
 * Badge catalogue for the DSA sheet.
 *
 * Pure data and small functions: imported by the server (to award badges) and
 * by client components (to draw the shelf), so nothing here may import the db
 * or "server-only". Badge ids are stored in `user_badges.badge_id`; renaming
 * one would lose earned badges, so add new ids instead.
 *
 * The bar is deliberately low: one problem a day keeps a streak, and badges
 * are milestones rather than a second progress bar for every problem.
 */

import type { StreakSummary } from "./streak";

export type BadgeId =
  | "first-step"
  | "ten-problems"
  | "twenty-five"
  | "fifty"
  | "streak-3"
  | "streak-7"
  | "streak-30"
  | "topic-first"
  | "topic-five"
  | "phase-complete";

export type BadgeIconName =
  | "flag"
  | "sparkles"
  | "check-check"
  | "trophy"
  | "flame"
  | "calendar-check"
  | "zap"
  | "book-check"
  | "layers"
  | "medal";

export type BadgeTone = "brand" | "marigold" | "emerald" | "night";

export interface BadgeStats {
  /** Problems currently marked done. */
  solved: number;
  /** Topics where every problem is done. */
  topicsDone: number;
  /** Phases where every problem is done. */
  stepsDone: number;
  /** Problems currently marked for revision. */
  revise: number;
  /** The learner's best streak, in days. */
  longestStreak: number;
}

export interface BadgeDef {
  id: BadgeId;
  name: string;
  description: string;
  icon: BadgeIconName;
  tone: BadgeTone;
  /** What has to be reached for the badge to unlock. */
  target: number;
  /** The learner's current count for this badge (not clamped). */
  value: (stats: BadgeStats) => number;
}

export const BADGES: readonly BadgeDef[] = [
  {
    id: "first-step",
    name: "First step",
    description: "Solve your first problem.",
    icon: "flag",
    tone: "brand",
    target: 1,
    value: (stats) => stats.solved,
  },
  {
    id: "ten-problems",
    name: "Warming up",
    description: "Solve 10 problems.",
    icon: "sparkles",
    tone: "emerald",
    target: 10,
    value: (stats) => stats.solved,
  },
  {
    id: "twenty-five",
    name: "Problem solver",
    description: "Solve 25 problems.",
    icon: "check-check",
    tone: "brand",
    target: 25,
    value: (stats) => stats.solved,
  },
  {
    id: "fifty",
    name: "Half century",
    description: "Solve 50 problems.",
    icon: "trophy",
    tone: "marigold",
    target: 50,
    value: (stats) => stats.solved,
  },
  {
    id: "topic-first",
    name: "Topic cleared",
    description: "Finish every problem in a topic.",
    icon: "book-check",
    tone: "emerald",
    target: 1,
    value: (stats) => stats.topicsDone,
  },
  {
    id: "topic-five",
    name: "Five topics",
    description: "Finish every problem in 5 topics.",
    icon: "layers",
    tone: "brand",
    target: 5,
    value: (stats) => stats.topicsDone,
  },
  {
    id: "streak-3",
    name: "On a roll",
    description: "Study 3 days in a row.",
    icon: "flame",
    tone: "marigold",
    target: 3,
    value: (stats) => stats.longestStreak,
  },
  {
    id: "streak-7",
    name: "Week warrior",
    description: "Study 7 days in a row.",
    icon: "calendar-check",
    tone: "marigold",
    target: 7,
    value: (stats) => stats.longestStreak,
  },
  {
    id: "streak-30",
    name: "Unstoppable",
    description: "Study 30 days in a row.",
    icon: "zap",
    tone: "marigold",
    target: 30,
    value: (stats) => stats.longestStreak,
  },
  {
    id: "phase-complete",
    name: "Section complete",
    description: "Finish every problem in a section of the sheet.",
    icon: "medal",
    tone: "night",
    target: 1,
    value: (stats) => stats.stepsDone,
  },
];

export const BADGE_BY_ID = new Map<BadgeId, BadgeDef>(
  BADGES.map((badge) => [badge.id, badge]),
);

/** Badges whose target has been reached. */
export function earnedBadgeIds(stats: BadgeStats): BadgeId[] {
  return BADGES.filter((badge) => badge.value(stats) >= badge.target).map(
    (badge) => badge.id,
  );
}

export interface EarnedBadge {
  id: BadgeId;
  /** ISO timestamp. */
  earnedAt: string;
}

/** Everything the rewards UI needs, shared by server and client components. */
export interface Rewards {
  streak: StreakSummary;
  stats: BadgeStats;
  earned: EarnedBadge[];
}
