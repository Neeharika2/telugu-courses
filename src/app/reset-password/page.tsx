import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { AuthShell, Notice, codeError, maskEmail } from "@/components/auth-shell";
import { CodeInput } from "@/components/code-input";
import { Field, Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { resendResetCodeAction, resetPasswordAction } from "@/lib/actions/auth";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth";
import { currentChallenge } from "@/lib/email-codes";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Set a new password" };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; left?: string; sent?: string }>;
}) {
  const challenge = await currentChallenge("reset");
  if (!challenge) redirect("/forgot-password");

  const params = await searchParams;
  const error =
    params.error === "password"
      ? `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
      : (codeError(params.error, params.left) ??
        (challenge.expired ? codeError("expired", undefined) : null));

  return (
    <AuthShell
      eyebrow="Forgot password"
      title="Set a new password"
      intro={
        <>
          If an account exists for{" "}
          <span className="font-medium text-ink">{maskEmail(challenge.email)}</span>,
          we&apos;ve emailed it a 6-digit code. It may take a minute to arrive;
          check your spam folder too.
        </>
      }
    >
      {error ? <Notice tone="error">{error}</Notice> : null}
      {!error && params.sent ? (
        <Notice tone="success">We sent you a new code.</Notice>
      ) : null}

      <form action={resetPasswordAction} className="mt-6 space-y-4">
        <CodeInput />
        <Field
          label="New password"
          htmlFor="password"
          hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
        >
          <Input
            id="password"
            name="password"
            type="password"
            required
            minLength={MIN_PASSWORD_LENGTH}
            autoComplete="new-password"
            placeholder="••••••••"
          />
        </Field>
        <SubmitButton size="lg" className="w-full" pendingLabel="Saving…">
          Set new password
        </SubmitButton>
      </form>

      <div className="mt-6 flex items-center justify-between text-sm text-ink-soft">
        <form action={resendResetCodeAction}>
          <SubmitButton variant="link" pendingLabel="Sending…">
            Send a new code
          </SubmitButton>
        </form>
        <Link href="/forgot-password" className="hover:underline">
          Use a different email
        </Link>
      </div>
    </AuthShell>
  );
}
