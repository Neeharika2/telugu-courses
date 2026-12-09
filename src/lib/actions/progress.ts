"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { db, newId } from "@/lib/db";

export async function saveProgressAction(input: {
  lessonId: string;
  positionSec: number;
  completed?: boolean;
}) {
  const user = await getCurrentUser();
  if (!user) return { ok: false as const };

  // Only record progress for lessons the user can actually watch.
  const position = Math.min(
    2_000_000_000,
    Math.max(0, Math.round(Number(input.positionSec) || 0)),
  );
  const completed =
    typeof input.completed === "boolean" ? input.completed : null;

  // Only enrolled students get progress; the insert selects nothing otherwise.
  const saved = await db()`
    insert into progress (id, user_id, course_id, lesson_id, position_sec, completed)
    select ${newId("prg")}, e.user_id, l.course_id, l.id, ${position},
      coalesce(${completed}::boolean, false)
    from lessons l
    join enrollments e on e.course_id = l.course_id and e.user_id = ${user.id}
    where l.id = ${String(input.lessonId)}
    on conflict (user_id, lesson_id) do update set
      position_sec = excluded.position_sec,
      completed = coalesce(${completed}::boolean, progress.completed),
      updated_at = now()
    returning id`;
  if (saved.length === 0) return { ok: false as const };

  if (typeof input.completed === "boolean") revalidatePath("/dashboard");
  return { ok: true as const };
}
