import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { CourseForm } from "@/components/admin/course-form";
import { createCourseAction } from "@/lib/actions/courses";
import { requireAdmin } from "@/lib/auth";
import { listCategories } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "New course" };

export default async function NewCoursePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const admin = await requireAdmin();
  const { error } = await searchParams;
  const categories = (await listCategories({ includeDrafts: true })).filter(
    (c) => c !== "All",
  );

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
        Start with the basics. You can add modules, lessons and videos after
        saving.
      </p>

      {error === "title" ? (
        <div className="mt-5 rounded-xl border border-danger/20 bg-danger-soft px-4 py-3 text-sm text-danger">
          A title is required.
        </div>
      ) : null}

      <div className="mt-6 rounded-card border border-line bg-white/70 p-6">
        <CourseForm
          action={createCourseAction}
          categories={categories}
          submitLabel="Create course"
          defaultInstructor={admin.name}
        />
      </div>
    </div>
  );
}
