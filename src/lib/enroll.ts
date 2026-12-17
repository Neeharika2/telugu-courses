import "server-only";
import { BILLING_ENABLED, isFreeCourse } from "./config";
import { db, newId } from "./db";
import { SHEET_COURSE_SLUG } from "./sheet-paths";

/** Adds a course to the learner's dashboard. Joining twice changes nothing. */
export async function createFreeEnrollment(userId: string, courseId: string) {
  const rows = await db()`
    insert into enrollments (id, user_id, course_id, source)
    select ${newId("enr")}, ${userId}, id, 'free' from courses
    where id = ${courseId} and status = 'published'
      and (not ${BILLING_ENABLED}::boolean or price_inr = 0)
    on conflict (user_id, course_id) do nothing
    returning id`;
  return rows.length > 0;
}

/**
 * Enrols a learner in the DSA course when they tick a problem without having
 * pressed "Enroll", so the course and their progress show on the dashboard.
 * Returns true only when this call enrolled them.
 */
export async function enrollInSheetCourse(userId: string) {
  const [course] = await db()<{ id: string; priceInr: number }[]>`
    select id, price_inr from courses
    where slug = ${SHEET_COURSE_SLUG} and status = 'published'`;
  if (!course || !isFreeCourse(course.priceInr)) return false;
  return createFreeEnrollment(userId, course.id);
}
