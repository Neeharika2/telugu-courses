"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import type { Course } from "@/lib/db/types";
import { createFreeEnrollment } from "@/lib/enroll";
import { SHEET_COURSE_SLUG } from "@/lib/sheet-paths";

/**
 * Free enrolment. While billing is off every published course can be joined
 * in one click. When Razorpay is added, paid courses go through checkout and
 * the payment webhook calls the same "create enrollment" step instead.
 */
export async function enrollAction(formData: FormData) {
  const courseId = String(formData.get("courseId") ?? "");

  const [course] = await db()<Pick<Course, "id" | "slug" | "status">[]>`
    select id, slug, status from courses where id = ${courseId}`;
  if (!course) redirect("/courses");

  const user = await getCurrentUser();
  if (!user) {
    redirect(`/signup?next=${encodeURIComponent(`/courses/${course.slug}`)}`);
  }

  if (course.status !== "published" && user.role !== "admin") {
    redirect("/courses");
  }

  await createFreeEnrollment(user.id, course.id);

  revalidatePath("/dashboard");
  revalidatePath(`/courses/${course.slug}`);
  revalidatePath("/admin", "layout");
  // The DSA course is learned on its own page, from the sheet.
  redirect(course.slug === SHEET_COURSE_SLUG ? `/courses/${course.slug}` : `/learn/${course.slug}`);
}
