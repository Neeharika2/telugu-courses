"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export async function setUserRoleAction(formData: FormData) {
  const admin = await requireAdmin();
  const userId = String(formData.get("userId") ?? "");
  const role = formData.get("role") === "admin" ? "admin" : "student";

  // An admin can't demote themselves, so there is always at least one admin.
  if (userId === admin.id) return;

  await db()`update users set role = ${role} where id = ${userId}`;
  revalidatePath("/admin/students");
}

export async function removeEnrollmentAction(formData: FormData) {
  await requireAdmin();
  const enrollmentId = String(formData.get("enrollmentId") ?? "");

  // Removing access also clears that student's progress in the course.
  await db()`
    with removed as (
      delete from enrollments where id = ${enrollmentId}
      returning user_id, course_id
    )
    delete from progress p using removed r
    where p.user_id = r.user_id and p.course_id = r.course_id`;
  revalidatePath("/admin", "layout");
  revalidatePath("/dashboard");
}
