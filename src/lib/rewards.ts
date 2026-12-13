import "server-only";
import {
  BADGES,
  earnedBadgeIds,
  type BadgeId,
  type BadgeStats,
  type EarnedBadge,
  type Rewards,
} from "./badges";
import { db } from "./db";
import { buildStreak, dayKey, type StreakSummary } from "./streak";

/**
 * Reading and awarding DSA streaks, badges and activity days.
 *
 * All awarding is idempotent: the catalogue decides what should be earned from
 * the learner's current counts, `user_badges` records what has been earned, and
 * badges are never removed when a problem is un-ticked.
 */

export interface RewardsSync {
  rewards: Rewards;
  /** Badges inserted by this call, for the "badge unlocked" toast. */
  newlyEarned: BadgeId[];
}

/** Counts the badge catalogue needs, in as few queries as possible. */
async function readStats(userId: string) {
  const sql = db();
  const [counts] = await sql<
    { solved: number; revise: number; topicsDone: number; stepsDone: number }[]
  >`
    select
      (select count(*)::int from sheet_progress
        where user_id = ${userId} and done) as solved,
      (select count(*)::int from sheet_progress
        where user_id = ${userId} and revise) as revise,
      -- A topic counts once it has problems and none of them are left undone.
      (select count(*)::int from sheet_topics t
        where exists (select 1 from sheet_problems p where p.topic_id = t.id)
          and not exists (
            select 1
            from sheet_problems p
            left join sheet_progress sp
              on sp.problem_id = p.id and sp.user_id = ${userId}
            where p.topic_id = t.id and coalesce(sp.done, false) = false
          )) as topics_done,
      (select count(*)::int from sheet_steps s
        where exists (
            select 1 from sheet_topics t
            join sheet_problems p on p.topic_id = t.id
            where t.step_id = s.id
          )
          and not exists (
            select 1
            from sheet_topics t
            join sheet_problems p on p.topic_id = t.id
            left join sheet_progress sp
              on sp.problem_id = p.id and sp.user_id = ${userId}
            where t.step_id = s.id and coalesce(sp.done, false) = false
          )) as steps_done`;
  return {
    solved: counts?.solved ?? 0,
    revise: counts?.revise ?? 0,
    topicsDone: counts?.topicsDone ?? 0,
    stepsDone: counts?.stepsDone ?? 0,
  };
}

async function readDays(userId: string) {
  const rows = await db()<{ day: string }[]>`
    select to_char(day, 'YYYY-MM-DD') as day
    from study_activity
    where user_id = ${userId}
    order by day desc
    limit 800`;
  return rows.map((row) => row.day);
}

/** Inserts any badges the learner has just qualified for. */
async function award(userId: string, stats: BadgeStats): Promise<BadgeId[]> {
  const qualified = earnedBadgeIds(stats);
  if (qualified.length === 0) return [];
  const sql = db();
  const rows = await sql<{ badgeId: string }[]>`
    insert into user_badges (user_id, badge_id)
    select ${userId}, badge_id
    from unnest(${sql.array(qualified)}::text[]) as badge_id
    on conflict (user_id, badge_id) do nothing
    returning badge_id`;
  return rows.map((row) => row.badgeId as BadgeId);
}

async function readEarned(userId: string): Promise<EarnedBadge[]> {
  const rows = await db()<{ badgeId: string; earnedAt: string }[]>`
    select badge_id, earned_at from user_badges
    where user_id = ${userId}
    order by earned_at`;
  return rows
    .filter((row) => BADGES.some((badge) => badge.id === row.badgeId))
    .map((row) => ({ id: row.badgeId as BadgeId, earnedAt: row.earnedAt }));
}

/** The full rewards state for a learner, awarding anything newly earned. */
export async function syncRewards(userId: string): Promise<RewardsSync> {
  const [counts, days] = await Promise.all([readStats(userId), readDays(userId)]);
  const streak: StreakSummary = buildStreak(days);
  const stats: BadgeStats = { ...counts, longestStreak: streak.longest };
  const newlyEarned = await award(userId, stats);
  const earned = await readEarned(userId);
  return { rewards: { streak, stats, earned }, newlyEarned };
}

/** For pages: the rewards state, ignoring any badge just unlocked. */
export async function getRewards(userId: string): Promise<Rewards> {
  return (await syncRewards(userId)).rewards;
}

/**
 * Records that the learner studied today. Called when a problem goes from not
 * done to done; the daily bar is one problem, so the streak stays easy to keep.
 */
export async function recordStudyDay(userId: string) {
  const today = dayKey();
  await db()`
    insert into study_activity (user_id, day, solved)
    values (${userId}, ${today}::date, 1)
    on conflict (user_id, day) do update set
      solved = study_activity.solved + 1`;
}
