import "server-only";
import { readDb } from "./db/store";
import type {
  Coupon,
  Course,
  Db,
  Lead,
  Lesson,
  Section,
} from "./db/types";

export type CourseSummary = Course & {
  instructorName: string;
  lessonCount: number;
  totalSeconds: number;
  studentCount: number;
};

export type SectionWithLessons = Section & { lessons: Lesson[] };

function summarize(db: Db, course: Course): CourseSummary {
  const lessons = db.lessons.filter((l) => l.courseId === course.id);
  const instructor = db.instructors.find(
    (i) => i.id === course.instructorId,
  );
  return {
    ...course,
    instructorName: instructor?.name ?? "TeluguCourses",
    lessonCount: lessons.length,
    totalSeconds: lessons.reduce((sum, l) => sum + l.durationSec, 0),
    studentCount: new Set(
      db.enrollments
        .filter((e) => e.courseId === course.id)
        .map((e) => e.userId),
    ).size,
  };
}

export function listCourses(options?: {
  q?: string;
  category?: string;
  includeDrafts?: boolean;
}): CourseSummary[] {
  return readDb((db) => {
    const query = options?.q?.trim().toLowerCase();
    const courses = db.courses
      .filter((course) =>
        options?.includeDrafts ? true : course.status === "published",
      )
      .filter((course) =>
        options?.category && options.category !== "All"
          ? course.category === options.category
          : true,
      )
      .filter((course) => {
        if (!query) return true;
        return [course.title, course.subtitle, course.category, course.level]
          .join(" ")
          .toLowerCase()
          .includes(query);
      });

    return courses.map((course) => summarize(db, course));
  });
}

export function listCategories(): string[] {
  return readDb((db) => {
    const categories = new Set(
      db.courses
        .filter((c) => c.status === "published")
        .map((c) => c.category),
    );
    return ["All", ...Array.from(categories).sort()];
  });
}

export function getCourseBySlug(slug: string) {
  return readDb((db) => {
    const course = db.courses.find((c) => c.slug === slug);
    if (!course) return null;
    const instructor = db.instructors.find((i) => i.id === course.instructorId);
    const sections = db.sections
      .filter((s) => s.courseId === course.id)
      .sort((a, b) => a.position - b.position)
      .map<SectionWithLessons>((section) => ({
        ...section,
        lessons: db.lessons
          .filter((l) => l.sectionId === section.id)
          .sort((a, b) => a.position - b.position),
      }));
    return {
      course: summarize(db, course),
      instructor,
      sections,
    };
  });
}

export function getCourseById(id: string) {
  return readDb((db) => {
    const course = db.courses.find((c) => c.id === id);
    if (!course) return null;
    const instructor = db.instructors.find((i) => i.id === course.instructorId);
    const sections = db.sections
      .filter((s) => s.courseId === course.id)
      .sort((a, b) => a.position - b.position)
      .map<SectionWithLessons>((section) => ({
        ...section,
        lessons: db.lessons
          .filter((l) => l.sectionId === section.id)
          .sort((a, b) => a.position - b.position),
      }));
    return { course: summarize(db, course), instructor, sections };
  });
}

export function isEnrolled(userId: string, courseId: string) {
  return readDb((db) =>
    db.enrollments.some(
      (e) => e.userId === userId && e.courseId === courseId,
    ),
  );
}

export function getUserCourseProgress(userId: string, courseId: string) {
  return readDb((db) => {
    const lessons = db.lessons.filter((l) => l.courseId === courseId);
    const rows = db.progress.filter(
      (p) => p.userId === userId && p.courseId === courseId,
    );
    const completedIds = new Set(
      rows.filter((r) => r.completed).map((r) => r.lessonId),
    );
    const last = [...rows].sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    )[0];
    const nextLesson = lessons.find((l) => !completedIds.has(l.id)) ?? lessons[0];
    return {
      total: lessons.length,
      completed: completedIds.size,
      percent:
        lessons.length === 0
          ? 0
          : Math.round((completedIds.size / lessons.length) * 100),
      lastLessonId: last?.lessonId ?? null,
      nextLessonId: nextLesson?.id ?? null,
      lastUpdated: last?.updatedAt ?? null,
    };
  });
}

export function listUserCourses(userId: string) {
  return readDb((db) => {
    const enrollments = db.enrollments
      .filter((e) => e.userId === userId)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );

    return enrollments
      .map((enrollment) => {
        const course = db.courses.find((c) => c.id === enrollment.courseId);
        if (!course) return null;
        const lessons = db.lessons.filter((l) => l.courseId === course.id);
        const rows = db.progress.filter(
          (p) => p.userId === userId && p.courseId === course.id,
        );
        const completedIds = new Set(
          rows.filter((r) => r.completed).map((r) => r.lessonId),
        );
        const nextLesson =
          lessons.find((l) => !completedIds.has(l.id)) ?? lessons[0];
        const last = [...rows].sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        )[0];
        return {
          enrollment,
          course,
          instructorName:
            db.instructors.find((i) => i.id === course.instructorId)?.name ??
            "TeluguCourses",
          totalLessons: lessons.length,
          completedLessons: completedIds.size,
          percent:
            lessons.length === 0
              ? 0
              : Math.round((completedIds.size / lessons.length) * 100),
          nextLessonId: nextLesson?.id ?? null,
          lastUpdated: last?.updatedAt ?? enrollment.createdAt,
        };
      })
      .filter((row): row is NonNullable<typeof row> => row !== null);
  });
}

export function getLessonContext(courseId: string, lessonId: string) {
  return readDb((db) => {
    const lessons = db.lessons
      .filter((l) => l.courseId === courseId)
      .sort((a, b) => {
        const sectionA = db.sections.find((s) => s.id === a.sectionId);
        const sectionB = db.sections.find((s) => s.id === b.sectionId);
        return (
          (sectionA?.position ?? 0) - (sectionB?.position ?? 0) ||
          a.position - b.position
        );
      });
    const index = lessons.findIndex((l) => l.id === lessonId);
    if (index === -1) return null;
    const lesson = lessons[index];
    const section = db.sections.find((s) => s.id === lesson.sectionId);
    const progress = db.progress.find((p) => p.lessonId === lessonId);
    return {
      lesson,
      section,
      index,
      total: lessons.length,
      prev: lessons[index - 1] ?? null,
      next: lessons[index + 1] ?? null,
      progress: progress ?? null,
    };
  });
}

export function getCompletedLessonIds(userId: string, courseId: string) {
  return readDb(
    (db) =>
      new Set(
        db.progress
          .filter(
            (p) =>
              p.userId === userId &&
              p.courseId === courseId &&
              p.completed,
          )
          .map((p) => p.lessonId),
      ),
  );
}

export function getCourseLessons(courseId: string) {
  return readDb((db) => {
    const sections = db.sections
      .filter((s) => s.courseId === courseId)
      .sort((a, b) => a.position - b.position);
    return sections.map<SectionWithLessons>((section) => ({
      ...section,
      lessons: db.lessons
        .filter((l) => l.sectionId === section.id)
        .sort((a, b) => a.position - b.position),
    }));
  });
}

export function getAdminOverview() {
  return readDb((db) => {
    const students = db.users.filter((u) => u.role === "student");
    const published = db.courses.filter((c) => c.status === "published");
    const completedRows = db.progress.filter((p) => p.completed);

    const totalPossible = db.enrollments.reduce((sum, enrollment) => {
      const lessonCount = db.lessons.filter(
        (l) => l.courseId === enrollment.courseId,
      ).length;
      return sum + lessonCount;
    }, 0);

    const courseRows = db.courses.map((course) => {
      const enrollments = db.enrollments.filter(
        (e) => e.courseId === course.id,
      );
      const lessonCount = db.lessons.filter(
        (l) => l.courseId === course.id,
      ).length;
      const completed = db.progress.filter(
        (p) => p.courseId === course.id && p.completed,
      ).length;
      const possible = enrollments.length * lessonCount;
      return {
        course,
        enrollments: enrollments.length,
        lessons: lessonCount,
        avgPercent:
          possible === 0 ? 0 : Math.round((completed / possible) * 100),
      };
    });

    const recentEnrollments = [...db.enrollments]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, 6)
      .map((enrollment) => ({
        ...enrollment,
        userName:
          db.users.find((u) => u.id === enrollment.userId)?.name ?? "Unknown",
        courseTitle:
          db.courses.find((c) => c.id === enrollment.courseId)?.title ??
          "Unknown course",
        courseSlug:
          db.courses.find((c) => c.id === enrollment.courseId)?.slug ?? "",
      }));

    return {
      totalStudents: students.length,
      totalEnrollments: db.enrollments.length,
      publishedCourses: published.length,
      totalLessons: db.lessons.length,
      completionRate:
        totalPossible === 0
          ? 0
          : Math.round((completedRows.length / totalPossible) * 100),
      activeLeads: db.leads.filter((l) => l.stage !== "converted").length,
      convertedLeads: db.leads.filter((l) => l.stage === "converted").length,
      revenue: db.orders
        .filter((o) => o.status === "paid")
        .reduce((sum, o) => sum + o.amountInr, 0),
      courseRows,
      recentEnrollments,
      leadsByStage: {
        new: db.leads.filter((l) => l.stage === "new").length,
        contacted: db.leads.filter((l) => l.stage === "contacted").length,
        interested: db.leads.filter((l) => l.stage === "interested").length,
        payment_pending: db.leads.filter(
          (l) => l.stage === "payment_pending",
        ).length,
        converted: db.leads.filter((l) => l.stage === "converted").length,
      },
    };
  });
}

export function listStudents() {
  return readDb((db) =>
    db.users
      .filter((u) => u.role === "student")
      .map((user) => {
        const enrollments = db.enrollments.filter(
          (e) => e.userId === user.id,
        );
        return {
          ...user,
          enrollmentCount: enrollments.length,
          lastActive:
            db.progress
              .filter((p) => p.userId === user.id)
              .sort(
                (a, b) =>
                  new Date(b.updatedAt).getTime() -
                  new Date(a.updatedAt).getTime(),
              )[0]?.updatedAt ?? null,
        };
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
  );
}

export function listLeads(): Lead[] {
  return readDb((db) =>
    [...db.leads].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    ),
  );
}

export function listCoupons(): Coupon[] {
  return readDb((db) => db.coupons);
}

export function listOrders() {
  return readDb((db) =>
    [...db.orders]
      .sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .map((order) => ({
        ...order,
        userName:
          db.users.find((u) => u.id === order.userId)?.name ?? "Unknown",
        courseTitle:
          db.courses.find((c) => c.id === order.courseId)?.title ?? "Unknown",
      })),
  );
}

export function listAllEnrollments() {
  return readDb((db) =>
    [...db.enrollments]
      .sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .map((enrollment) => ({
        ...enrollment,
        userName:
          db.users.find((u) => u.id === enrollment.userId)?.name ?? "Unknown",
        userEmail:
          db.users.find((u) => u.id === enrollment.userId)?.email ?? "",
        courseTitle:
          db.courses.find((c) => c.id === enrollment.courseId)?.title ??
          "Unknown course",
      })),
  );
}

export function getInstructorProfile() {
  return readDb((db) => db.instructors[0] ?? null);
}

export function countStudents() {
  return readDb((db) => db.users.filter((u) => u.role === "student").length);
}

export function getUserStats(userId: string) {
  return readDb((db) => {
    const courseIds = new Set(
      db.enrollments
        .filter((e) => e.userId === userId)
        .map((e) => e.courseId),
    );
    const completed = db.progress.filter(
      (p) => p.userId === userId && p.completed,
    );
    const seconds = completed.reduce(
      (sum, row) =>
        sum +
        (db.lessons.find((lesson) => lesson.id === row.lessonId)
          ?.durationSec ?? 0),
      0,
    );
    return {
      courses: courseIds.size,
      lessonsCompleted: completed.length,
      seconds,
    };
  });
}
