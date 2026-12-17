import "server-only";
import { isFreeCourse } from "./config";
import type { User } from "./db/types";
import { db } from "./db";
import { SHEET_COURSE_SLUG, sheetItemHref, topicNumber } from "./sheet-paths";

/**
 * The DSA sheet: steps (phases) -> topics -> problems. Topics and problems
 * both carry optional notes (Markdown) and an optional video.
 * Topic ids start with "st_", problem ids with "sp_".
 */

export type SheetPriority = 1 | 2 | 3;

/** Interview problems are easy / medium / hard; the basics have none (""). */
export type SheetDifficulty = "" | "easy" | "medium" | "hard";

export const PRIORITY_LABEL: Record<SheetPriority, string> = {
  3: "Must do",
  2: "Important",
  1: "Practice",
};

export interface SheetProblem {
  id: string;
  topicId: string;
  slug: string;
  title: string;
  practises: string;
  source: string;
  priority: SheetPriority;
  difficulty: SheetDifficulty;
  practiceUrl: string;
  position: number;
  hasNotes: boolean;
  hasVideo: boolean;
  videoDurationSec: number;
}

export interface SheetTopic {
  id: string;
  stepId: string;
  slug: string;
  title: string;
  summary: string;
  priority: SheetPriority;
  position: number;
  hasNotes: boolean;
  hasVideo: boolean;
  videoDurationSec: number;
  hasQuiz: boolean;
  problems: SheetProblem[];
}

export interface SheetStep {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  position: number;
  topics: SheetTopic[];
}

/** Fields an admin edits; notes included. */
export interface SheetItemDetail {
  kind: "topic" | "problem";
  id: string;
  slug: string;
  title: string;
  /** Topic: summary. Problem: what it practises. */
  summary: string;
  source: string;
  priority: SheetPriority;
  difficulty: SheetDifficulty;
  practiceUrl: string;
  notes: string;
  notesUpdatedAt: string | null;
  videoName: string | null;
  videoSize: number | null;
  videoDurationSec: number;
  videoUploadedAt: string | null;
  hasVideo: boolean;
  topicSlug: string;
  topicTitle: string;
  stepTitle: string;
}

export function sheetItemKind(id: string): "topic" | "problem" | null {
  if (id.startsWith("st_")) return "topic";
  if (id.startsWith("sp_")) return "problem";
  return null;
}

/** The whole sheet in order, without notes text. */
export async function getSheet(): Promise<SheetStep[]> {
  const sql = db();
  const [steps, topics, problems] = await Promise.all([
    sql<Omit<SheetStep, "topics">[]>`
      select id, slug, title, subtitle, position from sheet_steps
      order by position, title`,
    sql<Omit<SheetTopic, "problems">[]>`
      select id, step_id, slug, title, summary, priority, position,
        notes ~* '(^|[[:space:]])(\`{3,}|~{3,})[[:blank:]]*quiz[[:space:]]' as has_quiz,
        notes <> '' as has_notes, video_key is not null as has_video,
        video_duration_sec
      from sheet_topics order by position, title`,
    sql<SheetProblem[]>`
      select id, topic_id, slug, title, practises, source, priority, difficulty, practice_url,
        position, notes <> '' as has_notes, video_key is not null as has_video,
        video_duration_sec
      from sheet_problems order by position, title`,
  ]);

  const byTopic = new Map<string, SheetProblem[]>();
  for (const problem of problems) {
    const list = byTopic.get(problem.topicId) ?? [];
    list.push(problem);
    byTopic.set(problem.topicId, list);
  }
  const byStep = new Map<string, SheetTopic[]>();
  for (const topic of topics) {
    const list = byStep.get(topic.stepId) ?? [];
    list.push({ ...topic, problems: byTopic.get(topic.id) ?? [] });
    byStep.set(topic.stepId, list);
  }
  return steps.map((step) => ({ ...step, topics: byStep.get(step.id) ?? [] }));
}

export type SheetProgressMap = Record<string, { done: boolean; revise: boolean }>;

export async function getSheetProgress(userId: string): Promise<SheetProgressMap> {
  const rows = await db()<{ problemId: string; done: boolean; revise: boolean }[]>`
    select problem_id, done, revise from sheet_progress where user_id = ${userId}`;
  return Object.fromEntries(
    rows.map((row) => [row.problemId, { done: row.done, revise: row.revise }]),
  );
}

/**
 * Where a learner goes next: the first topic for a newcomer, then the first
 * problem they haven't ticked.
 */
export function nextSheetHref(steps: SheetStep[], progress: SheetProgressMap): string | null {
  const topics = steps.flatMap((step) => step.topics);
  if (topics.length === 0) return null;
  if (Object.values(progress).some((p) => p.done)) {
    for (const topic of topics) {
      const problem = topic.problems.find((p) => !progress[p.id]?.done);
      if (problem) return sheetItemHref(topic.slug, problem.slug);
    }
  }
  return sheetItemHref(topics[0].slug);
}

/** Rounded down, so 100% always means every problem is done. */
export function sheetPercent(done: number, total: number) {
  return total === 0 ? 0 : Math.floor((done / total) * 100);
}

/** A learner's progress through the whole sheet, for the dashboard. */
export async function getSheetSummary(userId: string) {
  const [steps, progress, [last]] = await Promise.all([
    getSheet(),
    getSheetProgress(userId),
    db()<{ at: string | null }[]>`
      select max(updated_at) as at from sheet_progress where user_id = ${userId}`,
  ]);
  const problems = steps.flatMap((step) => step.topics.flatMap((topic) => topic.problems));
  const done = problems.filter((problem) => progress[problem.id]?.done).length;
  return {
    total: problems.length,
    done,
    percent: sheetPercent(done, problems.length),
    nextHref: nextSheetHref(steps, progress),
    lastUpdated: last?.at ?? null,
  };
}

/** Flattened order of the sheet, for previous/next links. */
function flatten(steps: SheetStep[]) {
  const topics = steps.flatMap((step) =>
    step.topics.map((topic) => ({ ...topic, step })),
  );
  const problems = topics.flatMap((topic) =>
    topic.problems.map((problem) => ({ ...problem, topic })),
  );
  return { topics, problems };
}

export async function getTopicPage(topicSlug: string) {
  const steps = await getSheet();
  const { topics } = flatten(steps);
  const index = topics.findIndex((topic) => topic.slug === topicSlug);
  if (index === -1) return null;
  const topic = topics[index];
  const [row] = await db()<{ notes: string; notesUpdatedAt: string | null }[]>`
    select notes, notes_updated_at from sheet_topics where id = ${topic.id}`;
  return {
    topic,
    step: topic.step,
    notes: row?.notes ?? "",
    notesUpdatedAt: row?.notesUpdatedAt ?? null,
    topicNumber: topicNumber(topic.step.position, topic.position, topic.step.topics.length),
    prev: topics[index - 1] ?? null,
    next: topics[index + 1] ?? null,
  };
}

export async function getProblemPage(topicSlug: string, problemSlug: string) {
  const steps = await getSheet();
  const { problems } = flatten(steps);
  const index = problems.findIndex(
    (problem) => problem.topic.slug === topicSlug && problem.slug === problemSlug,
  );
  if (index === -1) return null;
  const problem = problems[index];
  const [row] = await db()<{ notes: string; notesUpdatedAt: string | null }[]>`
    select notes, notes_updated_at from sheet_problems where id = ${problem.id}`;
  return {
    problem,
    topic: problem.topic,
    step: problem.topic.step,
    notes: row?.notes ?? "",
    notesUpdatedAt: row?.notesUpdatedAt ?? null,
    prev: problems[index - 1] ?? null,
    next: problems[index + 1] ?? null,
  };
}

export async function getSheetItem(id: string): Promise<SheetItemDetail | null> {
  const kind = sheetItemKind(id);
  if (!kind) return null;
  const sql = db();
  const rows =
    kind === "topic"
      ? await sql<SheetItemDetail[]>`
          select 'topic' as kind, t.id, t.slug, t.title, t.summary, '' as source,
            t.priority, '' as difficulty, '' as practice_url, t.notes, t.notes_updated_at,
            t.video_name, t.video_size, t.video_duration_sec, t.video_uploaded_at,
            t.video_key is not null as has_video,
            t.slug as topic_slug, t.title as topic_title, s.title as step_title
          from sheet_topics t join sheet_steps s on s.id = t.step_id
          where t.id = ${id}`
      : await sql<SheetItemDetail[]>`
          select 'problem' as kind, p.id, p.slug, p.title, p.practises as summary,
            p.source, p.priority, p.difficulty, p.practice_url, p.notes, p.notes_updated_at,
            p.video_name, p.video_size, p.video_duration_sec, p.video_uploaded_at,
            p.video_key is not null as has_video,
            t.slug as topic_slug, t.title as topic_title, s.title as step_title
          from sheet_problems p
          join sheet_topics t on t.id = p.topic_id
          join sheet_steps s on s.id = t.step_id
          where p.id = ${id}`;
  return rows[0] ?? null;
}

export { SHEET_COURSE_SLUG, SHEET_HOME, sheetItemHref } from "./sheet-paths";

/** The stored video key of a topic or problem, or null. */
export async function sheetVideoKey(id: string): Promise<string | null> {
  const kind = sheetItemKind(id);
  if (!kind) return null;
  const rows =
    kind === "topic"
      ? await db()<{ videoKey: string | null }[]>`select video_key from sheet_topics where id = ${id}`
      : await db()<{ videoKey: string | null }[]>`select video_key from sheet_problems where id = ${id}`;
  return rows[0]?.videoKey ?? null;
}

/**
 * The course that hosts the sheet, when `slug` is that course and the viewer
 * may see it. Paid sheets require enrollment. Admins may also preview drafts.
 */
export async function getSheetCourse(slug: string, user: Pick<User, "id" | "role"> | null) {
  if (slug !== SHEET_COURSE_SLUG) return null;
  const [course] = await db()<{ id: string; title: string; status: string; priceInr: number; enrolled: boolean }[]>`
    select c.id, c.title, c.status, c.price_inr,
      exists (select 1 from enrollments e where e.course_id = c.id and e.user_id = ${user?.id ?? null}) as enrolled
    from courses c where c.slug = ${slug}`;
  if (!course) return null;
  if (user?.role === "admin") return course;
  if (course.status !== "published" || (!isFreeCourse(course.priceInr) && !course.enrolled)) return null;
  return course;
}
