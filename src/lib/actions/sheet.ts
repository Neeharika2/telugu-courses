"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser, requireAdmin } from "@/lib/auth";
import { db, newId, transaction } from "@/lib/db";
import { enrollInSheetCourse } from "@/lib/enroll";
import { recordStudyDay, syncRewards } from "@/lib/rewards";
import { getSheetCourse, SHEET_COURSE_SLUG, sheetItemKind } from "@/lib/sheet";
import { deleteObject } from "@/lib/storage";
import { slugify } from "@/lib/utils";
import { SHEET_HOME } from "@/lib/sheet-paths";

const MAX_NOTES = 200_000;

function text(formData: FormData, key: string, max = 5000) {
  return String(formData.get(key) ?? "").trim().slice(0, max);
}

function priority(value: FormDataEntryValue | null) {
  const n = Number(value);
  return n === 1 || n === 2 || n === 3 ? n : 2;
}

function difficulty(value: FormDataEntryValue | null) {
  const v = String(value ?? "");
  return v === "easy" || v === "medium" || v === "hard" ? v : "";
}

/** Only web links are kept for "practice" buttons. */
function practiceUrl(value: string) {
  return /^https:\/\/[^\s]+$/i.test(value) ? value.slice(0, 500) : "";
}

function revalidateSheet() {
  revalidatePath(SHEET_HOME, "layout");
  revalidatePath("/admin/sheet", "layout");
}

/* ------------------------------------------------------------------ */
/* Learner progress                                                    */
/* ------------------------------------------------------------------ */

export async function setSheetProgressAction(input: {
  problemId: string;
  done?: boolean;
  revise?: boolean;
}) {
  const user = await getCurrentUser();
  if (!user) return { ok: false as const, reason: "signin" as const };

  if (!(await getSheetCourse(SHEET_COURSE_SLUG, user))) {
    return { ok: false as const, reason: "missing" as const };
  }

  const done = typeof input.done === "boolean" ? input.done : null;
  const revise = typeof input.revise === "boolean" ? input.revise : null;
  const sql = db();
  const [before] = await sql<{ done: boolean }[]>`
    select done from sheet_progress
    where user_id = ${user.id} and problem_id = ${String(input.problemId)}`;
  const saved = await sql`
    insert into sheet_progress (user_id, problem_id, done, revise)
    select ${user.id}, p.id, coalesce(${done}::boolean, false), coalesce(${revise}::boolean, false)
    from sheet_problems p where p.id = ${String(input.problemId)}
    on conflict (user_id, problem_id) do update set
      done = coalesce(${done}::boolean, sheet_progress.done),
      revise = coalesce(${revise}::boolean, sheet_progress.revise),
      updated_at = now()
    returning problem_id`;
  if (saved.length === 0) return { ok: false as const, reason: "missing" as const };

  // A day counts towards the streak when a problem moves from not done to
  // done; editing a tick backwards or marking revision does not add a day.
  const newlyDone = done === true && !before?.done;
  if (newlyDone) await recordStudyDay(user.id);
  const enrolled = newlyDone ? await enrollInSheetCourse(user.id) : false;
  const { rewards, newlyEarned } = await syncRewards(user.id);

  return {
    ok: true as const,
    streak: rewards.streak,
    earned: newlyEarned,
    /** True when this tick also added the course to the learner's dashboard. */
    enrolled,
  };
}

/* ------------------------------------------------------------------ */
/* Admin: edit topics and problems                                     */
/* ------------------------------------------------------------------ */

async function uniqueTopicSlug(base: string, exceptId?: string) {
  const root = base || "topic";
  for (let i = 0; ; i++) {
    const slug = i === 0 ? root : `${root}-${i + 1}`;
    const rows = await db()`
      select 1 from sheet_topics where slug = ${slug} and id <> ${exceptId ?? ""}`;
    if (rows.length === 0) return slug;
  }
}

async function uniqueProblemSlug(topicId: string, base: string, exceptId?: string) {
  const root = base || "problem";
  for (let i = 0; ; i++) {
    const slug = i === 0 ? root : `${root}-${i + 1}`;
    const rows = await db()`
      select 1 from sheet_problems
      where topic_id = ${topicId} and slug = ${slug} and id <> ${exceptId ?? ""}`;
    if (rows.length === 0) return slug;
  }
}

export async function saveSheetItemAction(formData: FormData) {
  await requireAdmin();
  const id = text(formData, "id", 64);
  const kind = sheetItemKind(id);
  if (!kind) redirect("/admin/sheet");

  const title = text(formData, "title", 200);
  if (!title) redirect(`/admin/sheet/${id}?error=title`);
  const notes = String(formData.get("notes") ?? "").replace(/\r\n/g, "\n").slice(0, MAX_NOTES);
  const summary = text(formData, "summary", 400);
  const wantedSlug = slugify(text(formData, "slug", 120) || title);

  if (kind === "topic") {
    const slug = await uniqueTopicSlug(wantedSlug, id);
    await db()`
      update sheet_topics set
        title = ${title},
        slug = ${slug},
        summary = ${summary},
        priority = ${priority(formData.get("priority"))},
        notes_updated_at = case when notes is distinct from ${notes} then now() else notes_updated_at end,
        notes = ${notes}
      where id = ${id}`;
  } else {
    const [row] = await db()<{ topicId: string }[]>`select topic_id from sheet_problems where id = ${id}`;
    if (!row) redirect("/admin/sheet");
    const slug = await uniqueProblemSlug(row.topicId, wantedSlug, id);
    await db()`
      update sheet_problems set
        title = ${title},
        slug = ${slug},
        practises = ${summary},
        source = ${text(formData, "source", 60)},
        priority = ${priority(formData.get("priority"))},
        difficulty = ${difficulty(formData.get("difficulty"))},
        practice_url = ${practiceUrl(text(formData, "practiceUrl", 500))},
        notes_updated_at = case when notes is distinct from ${notes} then now() else notes_updated_at end,
        notes = ${notes}
      where id = ${id}`;
  }

  revalidateSheet();
  redirect(`/admin/sheet/${id}?saved=1`);
}

export async function createSheetStepAction(formData: FormData) {
  await requireAdmin();
  const title = text(formData, "title", 200);
  if (!title) redirect("/admin/sheet");
  const sql = db();
  const [{ next }] = await sql<{ next: number }[]>`
    select coalesce(max(position), 0) + 1 as next from sheet_steps`;
  let slug = slugify(title) || "phase";
  const taken = await sql`select 1 from sheet_steps where slug = ${slug}`;
  if (taken.length) slug = `${slug}-${next}`;
  await sql`
    insert into sheet_steps (id, slug, title, subtitle, position)
    values (${newId("ss")}, ${slug}, ${title}, ${text(formData, "subtitle", 300)}, ${next})`;
  revalidateSheet();
  redirect("/admin/sheet");
}

export async function createSheetTopicAction(formData: FormData) {
  await requireAdmin();
  const stepId = text(formData, "stepId", 64);
  const title = text(formData, "title", 200);
  if (!stepId || !title) redirect("/admin/sheet");
  const sql = db();
  const [{ next }] = await sql<{ next: number }[]>`
    select coalesce(max(position), 0) + 1 as next from sheet_topics where step_id = ${stepId}`;
  const id = newId("st");
  await sql`
    insert into sheet_topics (id, step_id, slug, title, position)
    values (${id}, ${stepId}, ${await uniqueTopicSlug(slugify(title))}, ${title}, ${next})`;
  revalidateSheet();
  redirect(`/admin/sheet/${id}`);
}

export async function createSheetProblemAction(formData: FormData) {
  await requireAdmin();
  const topicId = text(formData, "topicId", 64);
  const title = text(formData, "title", 200);
  if (!topicId || !title) redirect("/admin/sheet");
  const sql = db();
  const [{ next }] = await sql<{ next: number }[]>`
    select coalesce(max(position), 0) + 1 as next from sheet_problems where topic_id = ${topicId}`;
  const id = newId("sp");
  await sql`
    insert into sheet_problems (id, topic_id, slug, title, position)
    values (${id}, ${topicId}, ${await uniqueProblemSlug(topicId, slugify(title))}, ${title}, ${next})`;
  revalidateSheet();
  redirect(`/admin/sheet/${id}`);
}

/** Moves a topic or problem one place up or down within its parent. */
export async function moveSheetItemAction(formData: FormData) {
  await requireAdmin();
  const id = text(formData, "id", 64);
  const kind = sheetItemKind(id);
  const up = formData.get("direction") === "up";
  if (!kind) return;

  await transaction(async (tx) => {
    const siblings =
      kind === "topic"
        ? await tx<{ id: string; position: number }[]>`
            select id, position from sheet_topics
            where step_id = (select step_id from sheet_topics where id = ${id})
            order by position, title for update`
        : await tx<{ id: string; position: number }[]>`
            select id, position from sheet_problems
            where topic_id = (select topic_id from sheet_problems where id = ${id})
            order by position, title for update`;
    const index = siblings.findIndex((row) => row.id === id);
    const other = siblings[up ? index - 1 : index + 1];
    if (index === -1 || !other) return;
    // Renumber so positions are distinct, then swap the two.
    const order = siblings.map((row) => row.id);
    [order[index], order[up ? index - 1 : index + 1]] = [other.id, id];
    for (const [position, rowId] of order.entries()) {
      if (kind === "topic") {
        await tx`update sheet_topics set position = ${position + 1} where id = ${rowId}`;
      } else {
        await tx`update sheet_problems set position = ${position + 1} where id = ${rowId}`;
      }
    }
  });
  revalidateSheet();
}

export async function deleteSheetItemAction(formData: FormData) {
  await requireAdmin();
  const id = text(formData, "id", 64);
  const kind = sheetItemKind(id);
  if (!kind) redirect("/admin/sheet");

  // Collect video keys first so the files can be removed from storage too.
  const keys =
    kind === "topic"
      ? await db()<{ videoKey: string }[]>`
          select video_key from sheet_topics where id = ${id} and video_key is not null
          union all
          select video_key from sheet_problems where topic_id = ${id} and video_key is not null`
      : await db()<{ videoKey: string }[]>`
          select video_key from sheet_problems where id = ${id} and video_key is not null`;

  if (kind === "topic") await db()`delete from sheet_topics where id = ${id}`;
  else await db()`delete from sheet_problems where id = ${id}`;
  await Promise.all(keys.map((row) => deleteObject(row.videoKey)));

  revalidateSheet();
  redirect("/admin/sheet?deleted=1");
}

export async function removeSheetVideoAction(formData: FormData) {
  await requireAdmin();
  const id = text(formData, "id", 64);
  const kind = sheetItemKind(id);
  if (!kind) return;
  const rows =
    kind === "topic"
      ? await db()<{ videoKey: string | null }[]>`
          update sheet_topics t set video_key = null, video_name = null, video_type = null,
            video_size = null, video_duration_sec = 0, video_uploaded_at = null
          from (select video_key from sheet_topics where id = ${id}) old
          where t.id = ${id} returning old.video_key`
      : await db()<{ videoKey: string | null }[]>`
          update sheet_problems p set video_key = null, video_name = null, video_type = null,
            video_size = null, video_duration_sec = 0, video_uploaded_at = null
          from (select video_key from sheet_problems where id = ${id}) old
          where p.id = ${id} returning old.video_key`;
  await deleteObject(rows[0]?.videoKey);
  revalidateSheet();
}
