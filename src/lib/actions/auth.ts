"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  MIN_PASSWORD_LENGTH,
  SESSION_COOKIE,
  createSession,
  destroySession,
  getCurrentUser,
  hashPassword,
  needsSetup,
  verifyPassword,
} from "@/lib/auth";
import { db, isUniqueViolation, newId, transaction } from "@/lib/db";
import {
  checkCode,
  clearChallengeCookie,
  resendCode,
  startChallenge,
  type CodePurpose,
} from "@/lib/email-codes";
import type { Role, User } from "@/lib/db/types";
import {
  clearLoginFailures,
  clientIp,
  loginLocked,
  recordLoginFailure,
} from "@/lib/rate-limit";

function nextPath(value: FormDataEntryValue | null, fallback = "/dashboard") {
  // Only same-site relative paths; "//evil.com" would be protocol-relative.
  if (
    typeof value === "string" &&
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.startsWith("/\\")
  ) {
    return value;
  }
  return fallback;
}

type AccountInput =
  | { ok: true; name: string; email: string; password: string }
  | { ok: false; error: "name" | "email" | "password" | "exists" };

async function emailTaken(email: string) {
  const rows = await db()`select 1 from users where lower(email) = ${email}`;
  return rows.length > 0;
}

async function readAccountForm(formData: FormData): Promise<AccountInput> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (name.length < 2) return { ok: false, error: "name" };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return { ok: false, error: "email" };
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return { ok: false, error: "password" };
  }
  if (await emailTaken(email)) return { ok: false, error: "exists" };
  return { ok: true, name, email, password };
}

/** Inserts a user. Returns null if the email was taken in the meantime. */
async function createUser(
  input: { name: string; email: string; passwordHash: string },
  role: Role,
) {
  const userId = newId("u");
  try {
    await db()`
      insert into users (id, name, email, password_hash, role)
      values (${userId}, ${input.name}, ${input.email},
              ${input.passwordHash}, ${role})`;
  } catch (error) {
    if (isUniqueViolation(error)) return null;
    throw error;
  }
  return userId;
}

/** Checked when the email has no account, so both cases take as long. */
let dummyHash: string | undefined;

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = nextPath(formData.get("next"));
  const ip = await clientIp();

  // Checked before the password, so guesses made while paused learn nothing.
  if (await loginLocked(email, ip)) {
    redirect(`/login?error=locked&next=${encodeURIComponent(next)}`);
  }

  const [user] = await db()<User[]>`
    select * from users where lower(email) = ${email}`;
  dummyHash ??= hashPassword(crypto.randomUUID());
  const passwordOk = verifyPassword(password, user?.passwordHash ?? dummyHash);

  if (!user || !passwordOk) {
    await recordLoginFailure(email, ip);
    redirect(`/login?error=invalid&next=${encodeURIComponent(next)}`);
  }

  await clearLoginFailures(email);
  await createSession(user.id);
  revalidatePath("/", "layout");
  redirect(next === "/dashboard" && user.role === "admin" ? "/admin" : next);
}

export async function signupAction(formData: FormData) {
  const next = nextPath(formData.get("next"));
  if (await needsSetup()) redirect("/setup");

  const input = await readAccountForm(formData);
  if (!input.ok) {
    redirect(`/signup?error=${input.error}&next=${encodeURIComponent(next)}`);
  }

  // The account is created only after the emailed code is confirmed. Until
  // then the details wait with the code (password already hashed).
  const result = await startChallenge({
    email: input.email,
    purpose: "signup",
    makePayload: () => ({
      name: input.name,
      hash: hashPassword(input.password),
      next,
    }),
  });
  if (result !== "sent") {
    redirect(`/signup?error=${result}&next=${encodeURIComponent(next)}`);
  }
  redirect("/verify-email");
}

function readCode(formData: FormData) {
  return String(formData.get("code") ?? "").replace(/\D/g, "").slice(0, 6);
}

function codeErrorQuery(result: { error: string; attemptsLeft?: number }) {
  return result.error === "invalid"
    ? `error=invalid&left=${result.attemptsLeft ?? 0}`
    : `error=${result.error}`;
}

export async function verifyEmailAction(formData: FormData) {
  const code = readCode(formData);
  if (code.length !== 6) redirect("/verify-email?error=format");

  const result = await checkCode("signup", code);
  if (!result.ok) {
    if (result.error === "missing") redirect("/signup");
    redirect(`/verify-email?${codeErrorQuery(result)}`);
  }

  const { name, hash, next } = result.payload ?? {};
  await clearChallengeCookie();
  if (!name || !hash) redirect("/signup");
  // Public sign-up always creates a student. Admins are created via /setup
  // (first account) or promoted by another admin.
  const userId = await createUser(
    { name, email: result.email, passwordHash: hash },
    "student",
  );
  if (!userId) redirect("/login?notice=exists");

  await createSession(userId);
  revalidatePath("/", "layout");
  redirect(nextPath(next ?? null));
}

async function resend(purpose: CodePurpose, page: string, fallback: string) {
  const result = await resendCode(purpose);
  if (result === "missing") redirect(fallback);
  redirect(result === "sent" ? `${page}?sent=1` : `${page}?error=${result}`);
}

export async function resendSignupCodeAction() {
  await resend("signup", "/verify-email", "/signup");
}

export async function forgotPasswordAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    redirect("/forgot-password?error=email");
  }

  // Behave the same whether or not the account exists, so the form can't be
  // used to find out who has an account. Unknown addresses get no email.
  const exists = await emailTaken(email);
  const result = await startChallenge({
    email,
    purpose: "reset",
    makePayload: () => ({ exists: exists ? "1" : "0" }),
    send: exists,
  });
  if (result !== "sent") redirect(`/forgot-password?error=${result}`);
  redirect("/reset-password");
}

export async function resendResetCodeAction() {
  await resend("reset", "/reset-password", "/forgot-password");
}

export async function resetPasswordAction(formData: FormData) {
  const code = readCode(formData);
  const password = String(formData.get("password") ?? "");
  if (code.length !== 6) redirect("/reset-password?error=format");
  if (password.length < MIN_PASSWORD_LENGTH) {
    redirect("/reset-password?error=password");
  }

  const result = await checkCode("reset", code);
  if (!result.ok) {
    if (result.error === "missing") redirect("/forgot-password");
    redirect(`/reset-password?${codeErrorQuery(result)}`);
  }
  await clearChallengeCookie();

  const user = await transaction(async (tx) => {
    const [row] = await tx<{ id: string; role: Role }[]>`
      update users set password_hash = ${hashPassword(password)}
      where lower(email) = ${result.email}
      returning id, role`;
    // Sign out everywhere: whoever knew the old password loses access.
    if (row) await tx`delete from sessions where user_id = ${row.id}`;
    return row;
  });
  if (!user) redirect("/forgot-password");

  // Whoever reset the password proved they own the email: lift any pause.
  await clearLoginFailures(result.email);
  await createSession(user.id);
  revalidatePath("/", "layout");
  redirect(user.role === "admin" ? "/admin" : "/dashboard");
}

/** Creates the very first admin. Refuses once any admin exists. */
export async function setupAdminAction(formData: FormData) {
  if (!(await needsSetup())) redirect("/login");

  const input = await readAccountForm(formData);
  if (!input.ok) redirect(`/setup?error=${input.error}`);

  // Re-check inside a locked transaction so two simultaneous submissions
  // can't both create an admin.
  const userId = newId("u");
  const created = await transaction(async (tx) => {
    await tx`lock table users in share row exclusive mode`;
    const admins = await tx`select 1 from users where role = 'admin' limit 1`;
    if (admins.length > 0) return "taken" as const;
    const emails = await tx`select 1 from users where lower(email) = ${input.email}`;
    if (emails.length > 0) return "exists" as const;
    await tx`
      insert into users (id, name, email, password_hash, role)
      values (${userId}, ${input.name}, ${input.email},
              ${hashPassword(input.password)}, 'admin')`;
    return "created" as const;
  });
  if (created === "exists") redirect("/setup?error=exists");
  if (created !== "created") redirect("/login");

  await createSession(userId);
  revalidatePath("/", "layout");
  redirect("/admin/courses/new");
}

export async function logoutAction() {
  await destroySession();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function updateProfileAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/settings");

  const name = String(formData.get("name") ?? "").trim();
  if (name.length >= 2) {
    await db()`update users set name = ${name} where id = ${user.id}`;
  }

  revalidatePath("/", "layout");
  redirect("/dashboard/settings?saved=1");
}

export async function changePasswordAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/settings");

  const current = String(formData.get("currentPassword") ?? "");
  const next = String(formData.get("newPassword") ?? "");

  if (!verifyPassword(current, user.passwordHash)) {
    redirect("/dashboard/settings?error=current");
  }
  if (next.length < MIN_PASSWORD_LENGTH) {
    redirect("/dashboard/settings?error=password");
  }

  const currentSession = (await cookies()).get(SESSION_COOKIE)?.value;
  await transaction(async (tx) => {
    await tx`
      update users set password_hash = ${hashPassword(next)} where id = ${user.id}`;
    // Sign out every other device.
    await tx`
      delete from sessions
      where user_id = ${user.id} and id <> ${currentSession ?? ""}`;
  });

  redirect("/dashboard/settings?saved=password");
}
