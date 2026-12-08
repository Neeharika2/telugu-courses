import { notFound, redirect } from "next/navigation";
import { getCourseBySlug, getUserCourseProgress, isEnrolled } from "@/lib/data";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function StartCoursePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await requireUser(`/learn/${slug}`);
  const data = getCourseBySlug(slug);
  if (!data) notFound();

  const enrolled =
    isEnrolled(user.id, data.course.id) || user.role === "admin";
  if (!enrolled) redirect(`/courses/${slug}`);

  const progress = getUserCourseProgress(user.id, data.course.id);
  const firstLessonId =
    progress.nextLessonId ??
    data.sections.flatMap((section) => section.lessons)[0]?.id;

  if (!firstLessonId) redirect(`/courses/${slug}`);
  redirect(`/learn/${slug}/${firstLessonId}`);
}
