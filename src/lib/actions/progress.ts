"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { mutateDb, newId } from "@/lib/db/store";

export async function saveProgressAction(input: {
  courseId: string;
  lessonId: string;
  positionSec: number;
  completed?: boolean;
}) {
  const user = await getCurrentUser();
  if (!user) return { ok: false as const };

  const position = Math.max(0, Math.round(input.positionSec || 0));
  const now = new Date().toISOString();

  mutateDb((db) => {
    const existing = db.progress.find(
      (p) => p.userId === user.id && p.lessonId === input.lessonId,
    );
    if (existing) {
      existing.positionSec = position;
      existing.updatedAt = now;
      if (typeof input.completed === "boolean") {
        existing.completed = input.completed;
      }
    } else {
      db.progress.push({
        id: newId("prg"),
        userId: user.id,
        courseId: input.courseId,
        lessonId: input.lessonId,
        positionSec: position,
        completed: input.completed ?? false,
        updatedAt: now,
      });
    }
  });

  revalidatePath("/dashboard");
  return { ok: true as const };
}
