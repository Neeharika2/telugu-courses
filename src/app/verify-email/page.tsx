import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { AuthShell, Notice, codeError, maskEmail } from "@/components/auth-shell";
import { CodeInput } from "@/components/code-input";
import { SubmitButton } from "@/components/ui/submit-button";
import { resendSignupCodeAction, verifyEmailAction } from "@/lib/actions/auth";
import { getCurrentUser } from "@/lib/auth";
import { currentChallenge } from "@/lib/email-codes";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Confirm your email" };

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; left?: string; sent?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect(user.role === "admin" ? "/admin" : "/dashboard");
  const challenge = await currentChallenge("signup");
  if (!challenge) redirect("/signup");

  const params = await searchParams;
  const error =
    codeError(params.error, params.left) ??
    (challenge.expired ? codeError("expired", undefined) : null);

  return (
    <AuthShell
      eyebrow="One last step"
      title="Check your email"
      intro={
        <>
          We sent a 6-digit code to{" "}
          <span className="font-medium text-ink">{maskEmail(challenge.email)}</span>.
          Enter it below to create your account. It may take a minute to
          arrive; check your spam folder too.
        </>
      }
    >
      {error ? <Notice tone="error">{error}</Notice> : null}
      {!error && params.sent ? (
        <Notice tone="success">We sent you a new code.</Notice>
      ) : null}

      <form action={verifyEmailAction} className="mt-6 space-y-4">
        <CodeInput />
        <SubmitButton size="lg" className="w-full" pendingLabel="Checking…">
          Confirm and create account
        </SubmitButton>
      </form>

      <div className="mt-6 flex items-center justify-between text-sm text-ink-soft">
        <form action={resendSignupCodeAction}>
          <SubmitButton variant="link" pendingLabel="Sending…">
            Send a new code
          </SubmitButton>
        </form>
        <Link href="/signup" className="hover:underline">
          Use a different email
        </Link>
      </div>
    </AuthShell>
  );
}
