import "server-only";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import type { User } from "./db/types";

export const SESSION_COOKIE = "tc_session";
const SESSION_DAYS = 30;

export const MIN_PASSWORD_LENGTH = 8;

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  const actual = scryptSync(password, salt, 64);
  return (
    expected.length === actual.length && timingSafeEqual(expected, actual)
  );
}

/** True until the first admin account has been created through /setup. */
export async function needsSetup() {
  const rows = await db()`select 1 from users where role = 'admin' limit 1`;
  return rows.length === 0;
}

export async function getUserBySessionId(
  sessionId: string | undefined,
): Promise<User | null> {
  if (!sessionId) return null;
  const [user] = await db()<User[]>`
    select u.* from sessions s
    join users u on u.id = s.user_id
    where s.id = ${sessionId} and s.expires_at > now()`;
  return user ?? null;
}

export async function getCurrentUser(): Promise<User | null> {
  const jar = await cookies();
  return getUserBySessionId(jar.get(SESSION_COOKIE)?.value);
}

export async function requireUser(nextPath: string) {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  return user;
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) {
    redirect((await needsSetup()) ? "/setup" : "/login?next=/admin");
  }
  if (user.role !== "admin") redirect("/dashboard");
  return user;
}

export async function createSession(userId: string) {
  const id = randomBytes(32).toString("hex");
  const sql = db();
  await sql`delete from sessions where expires_at < now()`;
  await sql`
    insert into sessions (id, user_id, expires_at)
    values (${id}, ${userId}, now() + make_interval(days => ${SESSION_DAYS}))`;

  const jar = await cookies();
  jar.set(SESSION_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86_400,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function destroySession() {
  const jar = await cookies();
  const sessionId = jar.get(SESSION_COOKIE)?.value;
  if (sessionId) {
    await db()`delete from sessions where id = ${sessionId}`;
  }
  jar.delete(SESSION_COOKIE);
}
