// Addresses of the DSA sheet pages. No server code here: the sheet board
// (a client component) imports this too.

/**
 * The sheet lives inside this course: its page shows the sheet as the
 * curriculum, and the notes pages sit under the course's address.
 * (Changing the course's slug in admin would unlink them: update this too.)
 */
export const SHEET_COURSE_SLUG = "data-structures-and-algorithms";

/** The course page that shows the sheet. */
export const SHEET_HOME = `/courses/${SHEET_COURSE_SLUG}`;

/** Public URL of a sheet item's notes page. */
export function sheetItemHref(topicSlug: string, problemSlug?: string | null) {
  return problemSlug ? `${SHEET_HOME}/${topicSlug}/${problemSlug}` : `${SHEET_HOME}/${topicSlug}`;
}

/**
 * A topic's number on the sheet: "1.3" inside a phase with several topics,
 * just "4" when the phase is a single pattern (its one topic is the phase).
 */
export function topicNumber(stepPosition: number, topicPosition: number, topicsInStep: number) {
  return topicsInStep === 1 ? String(stepPosition) : `${stepPosition}.${topicPosition}`;
}
