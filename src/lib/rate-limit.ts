import "server-only";
import { headers } from "next/headers";
import { db } from "./db";

/** Wrong passwords allowed per email before sign-in pauses. */
const MAX_FAILURES_PER_EMAIL = 5;
/** Wrong passwords allowed per IP address (across all emails). */
const MAX_FAILURES_PER_IP = 30;
export const LOCK_MINUTES = 15;

/**
 * The visitor's IP address. On Vercel, x-forwarded-for is set by the
 * platform (not passed through from the client).
 */
export async function clientIp() {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || h.get("x-real-ip") || null;
}

/** True if sign-in is paused for this email or IP address. */
export async function loginLocked(email: string, ip: string | null) {
  const [row] = await db()<{ locked: boolean }[]>`
    select
      (select count(*) from login_failures
       where email = ${email}
         and created_at > now() - make_interval(mins => ${LOCK_MINUTES}))
        >= ${MAX_FAILURES_PER_EMAIL}
      or
      (${ip}::text is not null and
       (select count(*) from login_failures
        where ip = ${ip}
          and created_at > now() - make_interval(mins => ${LOCK_MINUTES}))
        >= ${MAX_FAILURES_PER_IP})
      as locked`;
  return row.locked;
}

export async function recordLoginFailure(email: string, ip: string | null) {
  const sql = db();
  await sql`insert into login_failures (email, ip) values (${email}, ${ip})`;
  await sql`delete from login_failures where created_at < now() - interval '1 day'`;
}

export async function clearLoginFailures(email: string) {
  await db()`delete from login_failures where email = ${email}`;
}
