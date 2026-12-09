import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import {
  getCourseBySlug,
  getFirstLessonId,
  getUserCourseProgress,
  isEnrolled,
} from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function StartCoursePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await requireUser(`/learn/${slug}`);
  const data = await getCourseBySlug(slug);
  if (!data) notFound();

  const isAdmin = user.role === "admin";
  if (data.course.status !== "published" && !isAdmin) notFound();

  const enrolled = await isEnrolled(user.id, data.course.id);
  if (!enrolled && !isAdmin) redirect(`/courses/${slug}`);

  const lessonId = enrolled
    ? (await getUserCourseProgress(user.id, data.course.id)).nextLessonId
    : await getFirstLessonId(data.course.id);

  if (!lessonId) redirect(`/courses/${slug}`);
  redirect(`/learn/${slug}/${lessonId}`);
}
