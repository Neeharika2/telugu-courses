import "server-only";
import { db, type Sql, type Tx } from "./db";
import type {
  Course,
  Enrollment,
  Lead,
  LeadStage,
  Lesson,
  LessonFile,
  Progress,
  Section,
  User,
} from "./db/types";
import { getSheetSummary, SHEET_COURSE_SLUG } from "./sheet";

export type CourseSummary = Course & {
  lessonCount: number;
  videoCount: number;
  totalSeconds: number;
  studentCount: number;
};

/**
 * Lesson as listed on pages: storage details stay on the server, and the
 * notes text is left out (it is loaded only for the lesson being opened).
 */
export type PublicLesson = Omit<Lesson, "video" | "notes"> & {
  hasVideo: boolean;
  videoName: string | null;
  videoSize: number | null;
  hasNotes: boolean;
  fileCount: number;
};

export type SectionWithLessons = Section & { lessons: PublicLesson[] };

/** A row of the lessons table, as postgres returns it (camelCased). */
export type LessonRow = Omit<Lesson, "video"> & {
  hasNotes: boolean;
  fileCount: number;
  videoKey: string | null;
  videoName: string | null;
  videoType: string | null;
  videoSize: number | null;
  videoUploadedAt: string | null;
};

export function toLesson(row: LessonRow): Lesson {
  const {
    videoKey,
    videoName,
    videoType,
    videoSize,
    videoUploadedAt,
    hasNotes: _hasNotes,
    fileCount: _fileCount,
    ...rest
  } = row;
  void _hasNotes;
  void _fileCount;
  return {
    ...rest,
    video: videoKey
      ? {
          key: videoKey,
          originalName: videoName ?? "video",
          contentType: videoType ?? "video/mp4",
          sizeBytes: videoSize ?? 0,
          uploadedAt: videoUploadedAt ?? "",
        }
      : null,
  };
}

export function toPublicLesson(row: LessonRow): PublicLesson {
  const {
    videoKey,
    videoName,
    videoType: _type,
    videoSize,
    videoUploadedAt: _uploaded,
    notes: _notes,
    ...rest
  } = row;
  void _type;
  void _uploaded;
  void _notes;
  return {
    ...rest,
    hasVideo: Boolean(videoKey),
    videoName: videoKey ? videoName : null,
    videoSize: videoKey ? videoSize : null,
  };
}

/* ------------------------------------------------------------------ */
/* Courses                                                             */
/* ------------------------------------------------------------------ */

function courseSummaries(sql: Sql) {
  return sql`
    select c.*,
      (select count(*)::int from lessons l where l.course_id = c.id) as lesson_count,
      (select count(*)::int from lessons l
        where l.course_id = c.id and l.video_key is not null) as video_count,
      (select coalesce(sum(l.duration_sec), 0)::int from lessons l
        where l.course_id = c.id) as total_seconds,
      (select count(*)::int from enrollments e where e.course_id = c.id) as student_count
    from courses c`;
}

export async function listCourses(options?: {
  q?: string;
  category?: string;
  includeDrafts?: boolean;
}): Promise<CourseSummary[]> {
  const sql = db();
  const query = options?.q?.trim().toLowerCase() || null;
  const category =
    options?.category && options.category !== "All" ? options.category : null;
  return sql<CourseSummary[]>`
    select * from (${courseSummaries(sql)}) c
    where (${options?.includeDrafts ?? false}::boolean or c.status = 'published')
      and (${category}::text is null or c.category = ${category})
      and (${query}::text is null or position(${query}::text in
            lower(concat_ws(' ', c.title, c.subtitle, c.category, c.level))) > 0)
    order by c.created_at desc`;
}

export async function listCategories(options?: {
  includeDrafts?: boolean;
}): Promise<string[]> {
  const rows = await db()<{ category: string }[]>`
    select distinct category from courses
    where ${options?.includeDrafts ?? false}::boolean or status = 'published'
    order by category`;
  return ["All", ...rows.map((r) => r.category)];
}

/** Lessons of a course in curriculum order (module position, then lesson position). */
async function orderedLessons(sql: Sql | Tx, courseId: string) {
  return sql<LessonRow[]>`
    select l.*, l.notes <> '' as has_notes,
      (select count(*)::int from lesson_attachments a
        where a.lesson_id = l.id) as file_count
    from lessons l
    join sections s on s.id = l.section_id
    where l.course_id = ${courseId}
    order by s.position, s.id, l.position, l.id`;
}

async function courseWithSections(where: { id?: string; slug?: string }) {
  const sql = db();
  const [course] = await sql<CourseSummary[]>`
    select * from (${courseSummaries(sql)}) c
    where ${where.id ? sql`c.id = ${where.id}` : sql`c.slug = ${where.slug ?? ""}`}`;
  if (!course) return null;

  const [sections, lessons] = await Promise.all([
    sql<Section[]>`
      select * from sections where course_id = ${course.id}
      order by position, id`,
    orderedLessons(sql, course.id),
  ]);
  const bySection = new Map<string, PublicLesson[]>();
  for (const lesson of lessons) {
    const list = bySection.get(lesson.sectionId) ?? [];
    list.push(toPublicLesson(lesson));
    bySection.set(lesson.sectionId, list);
  }
  return {
    course,
    sections: sections.map(
      (section): SectionWithLessons => ({
        ...section,
        lessons: bySection.get(section.id) ?? [],
      }),
    ),
  };
}

export function getCourseBySlug(slug: string) {
  return courseWithSections({ slug });
}

export function getCourseById(id: string) {
  return courseWithSections({ id });
}

export async function isEnrolled(userId: string, courseId: string) {
  const rows = await db()`
    select 1 from enrollments where user_id = ${userId} and course_id = ${courseId}`;
  return rows.length > 0;
}

/* ------------------------------------------------------------------ */
/* Progress                                                            */
/* ------------------------------------------------------------------ */

async function progressFor(userId: string, courseId: string) {
  const sql = db();
  const [lessons, rows] = await Promise.all([
    orderedLessons(sql, courseId),
    sql<Progress[]>`
      select * from progress where user_id = ${userId} and course_id = ${courseId}`,
  ]);
  const lessonIds = new Set(lessons.map((l) => l.id));
  const relevant = rows.filter((r) => lessonIds.has(r.lessonId));
  const completedIds = new Set(
    relevant.filter((r) => r.completed).map((r) => r.lessonId),
  );
  const last = [...relevant].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  )[0];
  const nextLesson = lessons.find((l) => !completedIds.has(l.id)) ?? lessons[0];
  return {
    total: lessons.length,
    completed: completedIds.size,
    completedIds,
    percent:
      lessons.length === 0
        ? 0
        : Math.round((completedIds.size / lessons.length) * 100),
    nextLessonId: nextLesson?.id ?? null,
    lastUpdated: last?.updatedAt ?? null,
  };
}

export function getUserCourseProgress(userId: string, courseId: string) {
  return progressFor(userId, courseId);
}

/**
 * The courses a learner joined, with their progress. The DSA course is measured
 * in sheet problems, every other course in video lessons.
 */
export async function listUserCourses(userId: string) {
  const sql = db();
  // A course taken offline (unpublished) disappears from students' lists.
  const rows = await sql<
    (Course & {
      enrollmentId: string;
      enrollmentSource: string;
      enrolledAt: string;
    })[]
  >`
    select c.*, e.id as enrollment_id, e.source as enrollment_source,
      e.created_at as enrolled_at
    from enrollments e
    join courses c on c.id = e.course_id
    where e.user_id = ${userId} and c.status = 'published'`;

  const result = await Promise.all(
    rows.map(async ({ enrollmentId, enrollmentSource, enrolledAt, ...course }) => {
      const enrollment: Enrollment = {
        id: enrollmentId,
        userId,
        courseId: course.id,
        source: enrollmentSource,
        createdAt: enrolledAt,
      };
      const sheet = course.slug === SHEET_COURSE_SLUG ? await getSheetSummary(userId) : null;
      if (sheet && sheet.total > 0) {
        return {
          enrollment,
          course,
          unit: "problem" as const,
          total: sheet.total,
          completed: sheet.done,
          percent: sheet.percent,
          continueHref: sheet.nextHref ?? `/courses/${course.slug}`,
          lastUpdated: sheet.lastUpdated ?? enrollment.createdAt,
        };
      }
      const progress = await progressFor(userId, course.id);
      return {
        enrollment,
        course,
        unit: "lesson" as const,
        total: progress.total,
        completed: progress.completed,
        percent: progress.percent,
        continueHref: progress.nextLessonId
          ? `/learn/${course.slug}/${progress.nextLessonId}`
          : `/courses/${course.slug}`,
        lastUpdated: progress.lastUpdated ?? enrollment.createdAt,
      };
    }),
  );
  return result.sort(
    (a, b) =>
      new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime(),
  );
}

export async function getLessonContext(
  courseId: string,
  lessonId: string,
  userId: string | null,
) {
  const sql = db();
  const lessons = await orderedLessons(sql, courseId);
  const index = lessons.findIndex((l) => l.id === lessonId);
  if (index === -1) return null;
  const lesson = lessons[index];

  const [[section], [progress]] = await Promise.all([
    sql<Section[]>`select * from sections where id = ${lesson.sectionId}`,
    userId
      ? sql<Progress[]>`
          select * from progress where user_id = ${userId} and lesson_id = ${lessonId}`
      : Promise.resolve([] as Progress[]),
  ]);

  const files = await sql<LessonFile[]>`
    select id, lesson_id, name, content_type, size_bytes from lesson_attachments
    where lesson_id = ${lessonId} order by position, created_at`;

  return {
    lesson: toPublicLesson(lesson),
    notes: lesson.notes,
    files,
    section: section ?? null,
    index,
    total: lessons.length,
    prev: lessons[index - 1] ? toPublicLesson(lessons[index - 1]) : null,
    next: lessons[index + 1] ? toPublicLesson(lessons[index + 1]) : null,
    progress: progress ?? null,
  };
}

/** Notes text and files of every lesson of a course, for the admin editor. */
export async function getLessonExtras(courseId: string) {
  const sql = db();
  const [notes, files] = await Promise.all([
    sql<{ id: string; notes: string }[]>`
      select id, notes from lessons where course_id = ${courseId}`,
    sql<LessonFile[]>`
      select a.id, a.lesson_id, a.name, a.content_type, a.size_bytes
      from lesson_attachments a join lessons l on l.id = a.lesson_id
      where l.course_id = ${courseId}
      order by a.position, a.created_at`,
  ]);
  const filesByLesson = new Map<string, LessonFile[]>();
  for (const file of files) {
    const list = filesByLesson.get(file.lessonId) ?? [];
    list.push(file);
    filesByLesson.set(file.lessonId, list);
  }
  return {
    notes: new Map(notes.map((row) => [row.id, row.notes])),
    files: filesByLesson,
  };
}

export async function getFirstLessonId(courseId: string) {
  const lessons = await orderedLessons(db(), courseId);
  return lessons[0]?.id ?? null;
}

/* ------------------------------------------------------------------ */
/* Admin                                                               */
/* ------------------------------------------------------------------ */

export async function getAdminOverview() {
  const sql = db();
  const [[totals], courseRows, recentEnrollments, stageRows] = await Promise.all([
    sql<
      {
        totalStudents: number;
        totalEnrollments: number;
        totalCourses: number;
        publishedCourses: number;
        totalLessons: number;
        lessonsWithVideo: number;
        activeLeads: number;
      }[]
    >`
      select
        (select count(*)::int from users where role = 'student') as total_students,
        (select count(*)::int from enrollments) as total_enrollments,
        (select count(*)::int from courses) as total_courses,
        (select count(*)::int from courses where status = 'published') as published_courses,
        (select count(*)::int from lessons) as total_lessons,
        (select count(*)::int from lessons where video_key is not null) as lessons_with_video,
        (select count(*)::int from leads where stage <> 'converted') as active_leads`,
    sql<
      (Pick<Course, "id" | "slug" | "title" | "category" | "status"> & {
        enrollments: number;
        lessons: number;
        missingVideos: number;
        completed: number;
      })[]
    >`
      select c.id, c.slug, c.title, c.category, c.status,
        (select count(*)::int from enrollments e where e.course_id = c.id) as enrollments,
        (select count(*)::int from lessons l where l.course_id = c.id) as lessons,
        (select count(*)::int from lessons l
          where l.course_id = c.id and l.video_key is null) as missing_videos,
        (select count(*)::int from progress p
          where p.course_id = c.id and p.completed) as completed
      from courses c
      order by c.created_at desc`,
    sql<(Enrollment & { userName: string; courseTitle: string })[]>`
      select e.*, coalesce(u.name, 'Unknown') as user_name,
        coalesce(c.title, 'Unknown course') as course_title
      from enrollments e
      left join users u on u.id = e.user_id
      left join courses c on c.id = e.course_id
      order by e.created_at desc
      limit 6`,
    sql<{ stage: LeadStage; count: number }[]>`
      select stage, count(*)::int as count from leads group by stage`,
  ]);

  const rows = courseRows.map(
    ({ enrollments, lessons, missingVideos, completed, ...course }) => {
      const possible = enrollments * lessons;
      return {
        course,
        enrollments,
        lessons,
        missingVideos,
        completed,
        avgPercent:
          possible === 0 ? 0 : Math.round((completed / possible) * 100),
      };
    },
  );

  const totalPossible = rows.reduce(
    (sum, row) => sum + row.enrollments * row.lessons,
    0,
  );
  const totalCompleted = rows.reduce((sum, row) => sum + row.completed, 0);
  const count = (stage: LeadStage) =>
    stageRows.find((r) => r.stage === stage)?.count ?? 0;

  return {
    ...totals,
    completionRate:
      totalPossible === 0
        ? 0
        : Math.round((totalCompleted / totalPossible) * 100),
    courseRows: rows,
    recentEnrollments,
    leadsByStage: {
      new: count("new"),
      contacted: count("contacted"),
      interested: count("interested"),
      payment_pending: count("payment_pending"),
      converted: count("converted"),
    },
  };
}

export async function listUsers() {
  return db()<
    (Omit<User, "passwordHash"> & {
      enrollmentCount: number;
      lastActive: string | null;
    })[]
  >`
    select u.id, u.name, u.email, u.role, u.created_at,
      (select count(*)::int from enrollments e where e.user_id = u.id) as enrollment_count,
      (select max(p.updated_at) from progress p where p.user_id = u.id) as last_active
    from users u
    order by u.created_at desc`;
}

export async function listLeads(): Promise<Lead[]> {
  return db()<Lead[]>`select * from leads order by created_at desc`;
}

export async function listAllEnrollments() {
  const rows = await db()<
    (Enrollment & {
      userName: string;
      userEmail: string;
      courseTitle: string;
      total: number;
      completed: number;
      lastActive: string | null;
    })[]
  >`
    select e.*,
      coalesce(u.name, 'Deleted user') as user_name,
      coalesce(u.email, '') as user_email,
      coalesce(c.title, 'Deleted course') as course_title,
      case when c.slug = ${SHEET_COURSE_SLUG}
        then (select count(*)::int from sheet_problems)
        else (select count(*)::int from lessons l where l.course_id = e.course_id)
      end as total,
      case when c.slug = ${SHEET_COURSE_SLUG}
        then (select count(*)::int from sheet_progress sp where sp.user_id = e.user_id and sp.done)
        else (select count(*)::int from progress p
          where p.user_id = e.user_id and p.course_id = e.course_id and p.completed)
      end as completed,
      case when c.slug = ${SHEET_COURSE_SLUG}
        then (select max(sp.updated_at) from sheet_progress sp where sp.user_id = e.user_id)
        else (select max(p.updated_at) from progress p
          where p.user_id = e.user_id and p.course_id = e.course_id)
      end as last_active
    from enrollments e
    left join users u on u.id = e.user_id
    left join courses c on c.id = e.course_id
    order by e.created_at desc`;

  return rows.map(({ total, completed, ...row }) => ({
    ...row,
    percent: total === 0 ? 0 : Math.floor((completed / total) * 100),
  }));
}

export async function getUserStats(userId: string) {
  const [stats] = await db()<
    { courses: number; lessonsCompleted: number; seconds: number }[]
  >`
    select
      (select count(*)::int from enrollments where user_id = ${userId}) as courses,
      (select count(*)::int from progress where user_id = ${userId} and completed)
        as lessons_completed,
      (select coalesce(sum(l.duration_sec), 0)::int
        from progress p join lessons l on l.id = p.lesson_id
        where p.user_id = ${userId} and p.completed) as seconds`;
  return stats;
}
