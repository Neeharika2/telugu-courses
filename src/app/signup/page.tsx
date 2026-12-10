import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { AuthAside, AuthTopBar } from "@/components/auth-shell";
import { Field, Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { signupAction } from "@/lib/actions/auth";
import { MIN_PASSWORD_LENGTH, getCurrentUser, needsSetup } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Create account" };

const errors: Record<string, string> = {
  name: "Please enter your full name.",
  email: "Please enter a valid email address.",
  password: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
  exists: "An account with this email already exists. Try signing in.",
  rate: "Too many codes were requested. Please try again in an hour.",
  failed: "We couldn't send the confirmation email just now. Please try again in a moment.",
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  if (await needsSetup()) redirect("/setup");
  const user = await getCurrentUser();
  if (user) redirect(user.role === "admin" ? "/admin" : "/dashboard");

  const params = await searchParams;
  const next = params.next ?? "/dashboard";
  const error = params.error ? errors[params.error] : null;

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      <main className="order-2 flex flex-col px-6 py-8 sm:px-10 lg:order-1">
        <AuthTopBar className="lg:hidden" />

        <div className="m-auto w-full max-w-sm py-12">
          <p className="text-sm font-semibold text-marigold-ink">
            Free to join
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-ink-soft">
            No card. No commitment. We&apos;ll email you a code to confirm
            your address.
          </p>

          {error ? (
            <div className="mt-5 rounded-xl border border-danger/20 bg-danger-soft px-4 py-3 text-sm text-danger">
              {error}
            </div>
          ) : null}

          <form action={signupAction} className="mt-6 space-y-4">
            <input type="hidden" name="next" value={next} />
            <Field label="Full name" htmlFor="name">
              <Input
                id="name"
                name="name"
                required
                autoComplete="name"
                placeholder="Anusha Reddy"
              />
            </Field>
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
            <Field
              label="Password"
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
            <SubmitButton
              size="lg"
              className="w-full"
              pendingLabel="Sending code…"
            >
              Continue
            </SubmitButton>
          </form>

          <p className="mt-6 text-center text-sm text-ink-soft">
            Already have an account?{" "}
            <Link
              href={`/login?next=${encodeURIComponent(next)}`}
              className="font-medium text-brand hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </main>

      <AuthAside
        title="Start learning in ten minutes."
        points={["Free to join, every course", "Video lessons with notes", "Pick up where you left off"]}
      />
    </div>
  );
}
