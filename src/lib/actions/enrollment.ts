"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isFreeCourse } from "@/lib/config";
import { db } from "@/lib/db";
import type { Course } from "@/lib/db/types";
import { createFreeEnrollment } from "@/lib/enroll";
import { SHEET_COURSE_SLUG } from "@/lib/sheet-paths";

/**
 * Free enrolment. While billing is off every published course can be joined
 * in one click. Paid checkout must grant access through a separate verified path.
 */
export async function enrollAction(formData: FormData) {
  const courseId = String(formData.get("courseId") ?? "");

  const [course] = await db()<Pick<Course, "id" | "slug" | "status" | "priceInr">[]>`
    select id, slug, status, price_inr from courses where id = ${courseId}`;
  if (!course || course.status !== "published") redirect("/courses");
  if (!isFreeCourse(course.priceInr)) redirect(`/courses/${course.slug}`);

  const user = await getCurrentUser();
  if (!user) {
    redirect(`/signup?next=${encodeURIComponent(`/courses/${course.slug}`)}`);
  }

  await createFreeEnrollment(user.id, course.id);

  revalidatePath("/dashboard");
  revalidatePath(`/courses/${course.slug}`);
  revalidatePath("/admin", "layout");
  // The DSA course is learned on its own page, from the sheet.
  redirect(course.slug === SHEET_COURSE_SLUG ? `/courses/${course.slug}` : `/learn/${course.slug}`);
}
