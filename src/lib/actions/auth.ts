"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  createSession,
  destroySession,
  getCurrentUser,
  hashPassword,
  verifyPassword,
} from "@/lib/auth";
import { mutateDb, newId, readDb } from "@/lib/db/store";

function nextPath(value: FormDataEntryValue | null, fallback = "/dashboard") {
  if (typeof value === "string" && value.startsWith("/")) return value;
  return fallback;
}

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = nextPath(formData.get("next"));

  const user = readDb((db) =>
    db.users.find((u) => u.email.toLowerCase() === email),
  );

  if (!user || !verifyPassword(password, user.passwordHash)) {
    redirect(
      `/login?error=invalid&next=${encodeURIComponent(next)}`,
    );
  }

  await createSession(user.id);
  revalidatePath("/", "layout");
  redirect(
    next === "/dashboard" && user.role === "admin" ? "/admin" : next,
  );
}

export async function signupAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = nextPath(formData.get("next"));

  if (name.length < 2) {
    redirect(`/signup?error=name&next=${encodeURIComponent(next)}`);
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    redirect(`/signup?error=email&next=${encodeURIComponent(next)}`);
  }
  if (password.length < 6) {
    redirect(`/signup?error=password&next=${encodeURIComponent(next)}`);
  }

  const existing = readDb((db) =>
    db.users.find((u) => u.email.toLowerCase() === email),
  );
  if (existing) {
    redirect(`/signup?error=exists&next=${encodeURIComponent(next)}`);
  }

  const userId = newId("u");
  mutateDb((db) => {
    db.users.push({
      id: userId,
      name,
      email,
      passwordHash: hashPassword(password),
      role: "student",
      createdAt: new Date().toISOString(),
    });
  });

  await createSession(userId);
  revalidatePath("/", "layout");
  redirect(next);
}

export async function logoutAction() {
  await destroySession();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function updateProfileAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");

  const name = String(formData.get("name") ?? "").trim();
  if (name.length >= 2) {
    mutateDb((db) => {
      const record = db.users.find((u) => u.id === user.id);
      if (record) record.name = name;
    });
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/settings");
  redirect("/dashboard/settings?saved=1");
}
