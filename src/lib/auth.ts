import "server-only";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { mutateDb, readDb } from "./db/store";
import type { User } from "./db/types";

export const SESSION_COOKIE = "tc_session";
const SESSION_DAYS = 30;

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

export async function getCurrentUser(): Promise<User | null> {
  const jar = await cookies();
  const sessionId = jar.get(SESSION_COOKIE)?.value;
  if (!sessionId) return null;

  return readDb((db) => {
    const session = db.sessions.find((s) => s.id === sessionId);
    if (!session) return null;
    if (new Date(session.expiresAt).getTime() < Date.now()) return null;
    return db.users.find((u) => u.id === session.userId) ?? null;
  });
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
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "admin") redirect("/dashboard");
  return user;
}

export async function createSession(userId: string) {
  const id = randomBytes(32).toString("hex");
  mutateDb((db) => {
    db.sessions = db.sessions.filter(
      (s) => new Date(s.expiresAt).getTime() > Date.now(),
    );
    db.sessions.push({
      id,
      userId,
      expiresAt: new Date(
        Date.now() + SESSION_DAYS * 86_400_000,
      ).toISOString(),
    });
  });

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
    mutateDb((db) => {
      db.sessions = db.sessions.filter((s) => s.id !== sessionId);
    });
  }
  jar.delete(SESSION_COOKIE);
}
