import "server-only";

/**
 * Transactional email through Resend (https://resend.com).
 *
 * Env: RESEND_API_KEY, EMAIL_FROM (an address on a domain verified in
 * Resend, e.g. no-reply@telugucourses.in). Without RESEND_API_KEY, emails are
 * printed to the server log in development and refused in production.
 */

type Email = { to: string; subject: string; text: string; html: string };

function fromAddress() {
  const from = process.env.EMAIL_FROM || "no-reply@telugucourses.in";
  return from.includes("<") ? from : `TeluguCourses <${from}>`;
}

export async function sendEmail(email: Email) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Email is not configured. Set RESEND_API_KEY.");
    }
    console.info(`[email to ${email.to}] ${email.subject}\n${email.text}`);
    return;
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ ...email, from: fromAddress(), to: [email.to] }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) {
    throw new Error(`Resend refused the email: ${res.status} ${await res.text()}`);
  }
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

export function codeEmail(code: string, purpose: "signup" | "reset", minutes: number) {
  const action =
    purpose === "signup"
      ? "confirm your email and finish creating your account"
      : "reset your password";
  const subject =
    purpose === "signup"
      ? `${code} is your TeluguCourses verification code`
      : `${code} is your TeluguCourses password reset code`;
  const text = [
    `Use this code to ${action}:`,
    "",
    code,
    "",
    `It expires in ${minutes} minutes. If you didn't ask for it, you can ignore this email.`,
    "",
    "TeluguCourses · telugucourses.in",
  ].join("\n");
  const html = `<!doctype html>
<html><body style="margin:0;background:#fbf7f0;font-family:Arial,Helvetica,sans-serif;color:#1b1611">
  <div style="max-width:440px;margin:32px auto;padding:32px;background:#ffffff;border-radius:16px">
    <p style="margin:0 0 4px;font-size:18px;font-weight:bold">TeluguCourses</p>
    <p style="margin:16px 0 8px;font-size:15px;line-height:1.5">Use this code to ${escapeHtml(action)}:</p>
    <p style="margin:16px 0;font-size:34px;font-weight:bold;letter-spacing:8px;color:#0e5c4f">${escapeHtml(code)}</p>
    <p style="margin:0;font-size:13px;line-height:1.5;color:#6b6258">It expires in ${minutes} minutes. If you didn't ask for it, you can ignore this email.</p>
  </div>
  <p style="text-align:center;font-size:12px;color:#8a8178">telugucourses.in</p>
</body></html>`;
  return { subject, text, html };
}
