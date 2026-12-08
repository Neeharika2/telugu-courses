import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { CourseForm } from "@/components/admin/course-form";
import { createCourseAction } from "@/lib/actions/courses";
import { listCategories } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "New course" };

export default async function NewCoursePage() {
  const categories = listCategories().filter((c) => c !== "All");

  return (
    <div className="max-w-4xl">
      <Link
        href="/admin/courses"
        className="inline-flex items-center gap-1.5 text-sm text-ink-faint transition hover:text-ink"
      >
        <ArrowLeft className="size-4" /> Courses
      </Link>
      <h1 className="mt-3 font-display text-3xl tracking-tight">
        Create a course
      </h1>
      <p className="mt-1 text-sm text-ink-soft">
        Start with the basics. You can add modules and lessons after saving.
      </p>

      <div className="mt-6 rounded-card border border-line bg-white/70 p-6">
        <CourseForm
          action={createCourseAction}
          categories={categories}
          submitLabel="Create course"
        />
      </div>
    </div>
  );
}
