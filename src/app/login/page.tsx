import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { AuthAside, AuthTopBar } from "@/components/auth-shell";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { loginAction } from "@/lib/actions/auth";
import { getCurrentUser, needsSetup } from "@/lib/auth";
import { LOCK_MINUTES } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Sign in" };

const errors: Record<string, string> = {
  invalid: "Email or password is incorrect.",
  locked: `Too many wrong passwords. Sign-in is paused for ${LOCK_MINUTES} minutes. You can reset your password with “Forgot password?” instead.`,
};

const notices: Record<string, string> = {
  exists:
    "This email already has an account. Sign in, or use “Forgot password?” to set a new password.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string; notice?: string }>;
}) {
  if (await needsSetup()) redirect("/setup");
  const user = await getCurrentUser();
  if (user) redirect(user.role === "admin" ? "/admin" : "/dashboard");

  const params = await searchParams;
  const next = params.next ?? "/dashboard";
  const error = params.error ? errors[params.error] : null;
  const notice = params.notice ? notices[params.notice] : null;

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <AuthAside
        title="Small lessons. Clear notes. Your language."
        points={["Free to join, every course", "Progress saved across devices", "Learn in Telugu, work in English"]}
      />

      <main className="flex flex-col px-6 py-8 sm:px-10">
        <AuthTopBar className="lg:hidden" />

        <div className="m-auto w-full max-w-sm py-12">
          <p className="text-sm font-semibold text-marigold-ink">
            Welcome back
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
            Sign in to continue
          </h1>
          <p className="mt-2 text-sm text-ink-soft">
            Your courses and progress are waiting.
          </p>

          {error ? (
            <div className="mt-5 rounded-xl border border-danger/20 bg-danger-soft px-4 py-3 text-sm text-danger">
              {error}
            </div>
          ) : null}
          {notice ? (
            <div className="mt-5 rounded-xl border border-brand/20 bg-brand-soft px-4 py-3 text-sm text-ink">
              {notice}
            </div>
          ) : null}

          <form action={loginAction} className="mt-6 space-y-4">
            <input type="hidden" name="next" value={next} />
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
            <Field label="Password" htmlFor="password">
              <Input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
              />
            </Field>
            <div className="-mt-1 text-right">
              <Link
                href="/forgot-password"
                className="text-sm text-brand hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <SubmitButton
              size="lg"
              className="w-full"
              pendingLabel="Signing in…"
            >
              Sign in
            </SubmitButton>
          </form>

          <p className="mt-6 text-center text-sm text-ink-soft">
            New here?{" "}
            <Link
              href={`/signup?next=${encodeURIComponent(next)}`}
              className="font-medium text-brand hover:underline"
            >
              Create a free account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
