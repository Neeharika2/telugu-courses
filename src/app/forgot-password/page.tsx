import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { AuthShell, Notice, codeError } from "@/components/auth-shell";
import { Field, Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { forgotPasswordAction } from "@/lib/actions/auth";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Forgot password" };

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard/settings");

  const params = await searchParams;
  const error =
    params.error === "email"
      ? "Please enter a valid email address."
      : codeError(params.error, undefined);

  return (
    <AuthShell
      eyebrow="Forgot password"
      title="Reset your password"
      intro="Enter the email you signed up with and we'll send you a code to set a new password."
    >
      {error ? <Notice tone="error">{error}</Notice> : null}
      <form action={forgotPasswordAction} className="mt-6 space-y-4">
        <Field label="Email" htmlFor="email">
          <Input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
          />
        </Field>
        <SubmitButton size="lg" className="w-full" pendingLabel="Sending…">
          Send code
        </SubmitButton>
      </form>
      <p className="mt-6 text-center text-sm text-ink-soft">
        Remembered it?{" "}
        <Link href="/login" className="font-medium text-brand hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
