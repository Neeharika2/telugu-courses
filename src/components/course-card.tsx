import Link from "next/link";
import { ArrowUpRight, BookOpen, Clock } from "lucide-react";
import { CourseCover } from "./course-cover";
import { Badge } from "./ui/badge";
import { priceLabel } from "@/lib/config";
import { formatDuration, pluralize } from "@/lib/utils";
import type { CourseSummary } from "@/lib/data";

export function CourseCard({ course }: { course: CourseSummary }) {
  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group flex flex-col overflow-hidden rounded-card border border-line bg-white/80 shadow-[0_1px_2px_rgba(27,22,17,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-[0_18px_40px_-24px_rgba(27,22,17,0.35)]"
    >
      <CourseCover
        title={course.title}
        category={course.category}
        accent={course.accent}
        className="h-40"
        badge={
          <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-ink">
            {priceLabel(course.priceInr)}
          </span>
        }
      />

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2">
          <Badge variant="brand">{course.level}</Badge>
          <Badge variant="outline">{course.language}</Badge>
        </div>

        <h3 className="mt-3 font-display text-lg leading-snug tracking-tight transition group-hover:text-brand">
          {course.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-soft">
          {course.subtitle}
        </p>

        <div className="mt-4 flex items-center gap-4 text-xs text-ink-faint">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="size-3.5" />
            {pluralize(course.lessonCount, "lesson")}
          </span>
          {course.totalSeconds > 0 ? (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" />
              {formatDuration(course.totalSeconds)}
            </span>
          ) : null}
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-line/70 pt-4 text-xs text-ink-faint">
          <span className="truncate">
            {course.instructorName ? `By ${course.instructorName}` : course.category}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-brand opacity-0 transition group-hover:opacity-100">
            View <ArrowUpRight className="size-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
