"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { mutateDb, newId } from "@/lib/db/store";

export async function enrollAction(formData: FormData) {
  const courseId = String(formData.get("courseId") ?? "");
  const slug = String(formData.get("slug") ?? "");
  if (!courseId || !slug) redirect("/courses");

  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/courses/${slug}`)}`);
  }

  mutateDb((db) => {
    const already = db.enrollments.some(
      (e) => e.userId === user.id && e.courseId === courseId,
    );
    if (!already) {
      db.enrollments.push({
        id: newId("enr"),
        userId: user.id,
        courseId,
        source: "website",
        createdAt: new Date().toISOString(),
      });
    }
  });

  revalidatePath("/dashboard");
  revalidatePath(`/courses/${slug}`);
  revalidatePath("/admin");
  redirect(`/learn/${slug}`);
}
