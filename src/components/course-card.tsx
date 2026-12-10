import Link from "next/link";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import { CourseCover } from "./course-cover";
import { priceLabel } from "@/lib/config";
import { formatDuration, pluralize } from "@/lib/utils";
import type { CourseSummary } from "@/lib/data";

export function CourseCard({ course }: { course: CourseSummary }) {
  const price = priceLabel(course.priceInr);
  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group flex flex-col rounded-card border border-line bg-white p-2 shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition duration-200 hover:border-line-strong hover:shadow-[0_16px_32px_-20px_rgba(16,24,40,0.28)]"
    >
      <CourseCover
        title={course.title}
        category={course.category}
        accent={course.accent}
        className="aspect-[16/9] rounded-[0.7rem]"
      />

      <div className="flex flex-1 flex-col px-3 pb-3 pt-4">
        <p className="text-xs font-medium text-ink-faint">
          {course.level} · {course.language}
        </p>
        <h3 className="mt-1.5 text-[1.05rem] font-bold leading-snug tracking-tight text-ink">
          {course.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-soft">
          {course.subtitle}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-faint">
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

        <div className="mt-auto flex items-center justify-between pt-5">
          <span
            className={
              course.priceInr > 0
                ? "text-sm font-bold text-ink"
                : "rounded-md bg-marigold-soft px-2 py-1 text-xs font-semibold text-marigold-ink"
            }
          >
            {price}
          </span>
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand">
            View course
            <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
