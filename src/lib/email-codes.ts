import "server-only";
import { createHash, randomInt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { db, newId, transaction } from "./db";
import { codeEmail, sendEmail } from "./email";
import { clientIp } from "./rate-limit";

/**
 * Six-digit codes sent by email, used to confirm a new account's address
 * and to reset a password. The browser holds only the challenge id (an
 * httpOnly cookie); the code itself must come from the email.
 */

export type CodePurpose = "signup" | "reset";

export const CODE_COOKIE = "tc_code";
const CODE_MINUTES = 10;
const MAX_ATTEMPTS = 5;
const RESEND_AFTER_SECONDS = 60;
/** Emails per address and purpose per hour, to stop the form being used to spam. */
const MAX_SENDS_PER_HOUR = 5;
/** Emails per IP address per hour, so a bot can't use up the sending quota. */
const MAX_SENDS_PER_IP_HOUR = 10;

export type Challenge = {
  id: string;
  email: string;
  purpose: CodePurpose;
  payload: Record<string, string> | null;
  attempts: number;
  sentAt: string;
  expiresAt: string;
  expired: boolean;
  canResendIn: number;
};

function newCode() {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

function hashCode(challengeId: string, code: string) {
  return createHash("sha256").update(`${challengeId}:${code}`).digest("hex");
}

async function setChallengeCookie(id: string) {
  (await cookies()).set(CODE_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function clearChallengeCookie() {
  (await cookies()).delete(CODE_COOKIE);
}

async function sendsFromIpLastHour(ip: string | null) {
  if (!ip) return 0;
  const [row] = await db()<{ total: number }[]>`
    select coalesce(sum(sends), 0)::int as total from email_codes
    where ip = ${ip} and created_at > now() - interval '1 hour'`;
  return row.total;
}

async function sendsLastHour(email: string, purpose: CodePurpose) {
  const [row] = await db()<{ total: number }[]>`
    select coalesce(sum(sends), 0)::int as total from email_codes
    where lower(email) = ${email} and purpose = ${purpose}
      and created_at > now() - interval '1 hour'`;
  return row.total;
}

/**
 * Starts a new challenge for `email`, replacing any earlier one for the same
 * purpose, and emails the code (unless `send` is false, used so the
 * password-reset form behaves the same whether or not the account exists).
 */
export async function startChallenge(input: {
  email: string;
  purpose: CodePurpose;
  makePayload: () => Record<string, string>;
  send?: boolean;
}): Promise<"sent" | "rate" | "failed"> {
  const { email, purpose } = input;
  const ip = await clientIp();
  if (
    (await sendsLastHour(email, purpose)) >= MAX_SENDS_PER_HOUR ||
    (await sendsFromIpLastHour(ip)) >= MAX_SENDS_PER_IP_HOUR
  ) {
    return "rate";
  }

  const payload = input.makePayload();
  const id = newId("ec");
  const code = newCode();
  await transaction(async (tx) => {
    await tx`
      delete from email_codes
      where (lower(email) = ${email} and purpose = ${purpose}
             and created_at <= now() - interval '1 hour')
         or expires_at < now() - interval '1 day'`;
    // Earlier codes for this address stop working, but their rows stay
    // (with an expired time) so the hourly send limit still counts them.
    await tx`
      update email_codes set expires_at = now()
      where lower(email) = ${email} and purpose = ${purpose} and expires_at > now()`;
    await tx`
      insert into email_codes (id, email, purpose, code_hash, payload, ip, expires_at)
      values (${id}, ${email}, ${purpose}, ${hashCode(id, code)},
              ${tx.json(payload)}, ${ip},
              now() + make_interval(mins => ${CODE_MINUTES}))`;
  });

  if (input.send !== false) {
    try {
      await sendEmail({ to: email, ...codeEmail(code, purpose, CODE_MINUTES) });
    } catch (error) {
      console.error("Sending the code email failed:", error);
      await db()`delete from email_codes where id = ${id}`;
      return "failed";
    }
  }
  await setChallengeCookie(id);
  return "sent";
}

/** The challenge named by the cookie, if it is for `purpose`. */
export async function currentChallenge(
  purpose: CodePurpose,
): Promise<Challenge | null> {
  const id = (await cookies()).get(CODE_COOKIE)?.value;
  if (!id) return null;
  const [row] = await db()<Challenge[]>`
    select id, email, purpose, payload, attempts, sent_at, expires_at,
           (expires_at <= now() or attempts >= ${MAX_ATTEMPTS}) as expired,
           greatest(0, ceil(extract(epoch from
             sent_at + make_interval(secs => ${RESEND_AFTER_SECONDS}) - now())))::int
             as can_resend_in
    from email_codes where id = ${id} and purpose = ${purpose}`;
  return row ?? null;
}

/** Sends a fresh code for the current challenge. */
export async function resendCode(
  purpose: CodePurpose,
): Promise<"sent" | "missing" | "wait" | "rate" | "failed"> {
  const challenge = await currentChallenge(purpose);
  if (!challenge) return "missing";
  if (challenge.canResendIn > 0) return "wait";
  if (
    (await sendsLastHour(challenge.email, purpose)) >= MAX_SENDS_PER_HOUR ||
    (await sendsFromIpLastHour(await clientIp())) >= MAX_SENDS_PER_IP_HOUR
  ) {
    return "rate";
  }

  const code = newCode();
  const [updated] = await db()`
    update email_codes
    set code_hash = ${hashCode(challenge.id, code)}, attempts = 0,
        sends = sends + 1, sent_at = now(),
        expires_at = now() + make_interval(mins => ${CODE_MINUTES})
    where id = ${challenge.id}
      and sent_at <= now() - make_interval(secs => ${RESEND_AFTER_SECONDS})
    returning id, payload`;
  if (!updated) return "wait";

  // A reset challenge for an unknown address is never emailed.
  if (purpose === "reset" && updated.payload?.exists !== "1") return "sent";
  try {
    await sendEmail({
      to: challenge.email,
      ...codeEmail(code, purpose, CODE_MINUTES),
    });
  } catch (error) {
    console.error("Sending the code email failed:", error);
    return "failed";
  }
  return "sent";
}

export type CheckResult =
  | { ok: true; email: string; payload: Record<string, string> | null }
  | { ok: false; error: "missing" | "expired" | "invalid"; attemptsLeft?: number };

/**
 * Checks `code` against the current challenge. Each try counts against the
 * limit; a correct code is used up, so it works only once.
 */
export async function checkCode(
  purpose: CodePurpose,
  code: string,
): Promise<CheckResult> {
  const id = (await cookies()).get(CODE_COOKIE)?.value;
  if (!id) return { ok: false, error: "missing" };

  const [row] = await db()<{ codeHash: string; attempts: number }[]>`
    update email_codes set attempts = attempts + 1
    where id = ${id} and purpose = ${purpose}
      and expires_at > now() and attempts < ${MAX_ATTEMPTS}
    returning code_hash, attempts`;
  if (!row) {
    const exists = await db()`select 1 from email_codes where id = ${id}`;
    return { ok: false, error: exists.length ? "expired" : "missing" };
  }

  const expected = Buffer.from(row.codeHash, "hex");
  const actual = Buffer.from(hashCode(id, code.replace(/\s/g, "")), "hex");
  if (!timingSafeEqual(expected, actual)) {
    const attemptsLeft = MAX_ATTEMPTS - row.attempts;
    return attemptsLeft > 0
      ? { ok: false, error: "invalid", attemptsLeft }
      : { ok: false, error: "expired" };
  }

  // Use the code up. Only one request can win this delete.
  const [used] = await db()<{ email: string; payload: Record<string, string> | null }[]>`
    delete from email_codes where id = ${id} returning email, payload`;
  if (!used) return { ok: false, error: "expired" };
  return { ok: true, email: used.email, payload: used.payload };
}
