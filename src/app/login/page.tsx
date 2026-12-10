import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Check } from "lucide-react";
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
      <aside className="relative hidden overflow-hidden bg-brand p-12 text-paper lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden
          className="absolute -right-24 -top-24 size-96 rounded-full border border-white/15"
        />
        <div
          aria-hidden
          className="absolute -bottom-32 -left-20 size-96 rounded-full border border-white/10"
        />
        <Link href="/" className="relative flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-paper/15 font-telugu text-lg leading-none">
            తె
          </span>
          <span className="font-display text-lg tracking-tight">
            TeluguCourses
          </span>
        </Link>

        <div className="relative max-w-md">
          <p className="font-telugu text-lg text-paper/70">
            తెలుగులో నేర్చుకోండి
          </p>
          <h2 className="mt-4 font-display text-4xl leading-tight tracking-tight">
            Small lessons. Real projects. Your language.
          </h2>
          <ul className="mt-8 space-y-3 text-sm text-paper/80">
            {[
              "Free enrolment on every course",
              "Progress saved across devices",
              "Learn in Telugu, work in English",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <span className="grid size-5 place-items-center rounded-full bg-paper/15">
                  <Check className="size-3" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-paper/50">
          © {new Date().getFullYear()} TeluguCourses · telugucourses.in
        </p>
      </aside>

      <main className="flex flex-col px-6 py-8 sm:px-10">
        <div className="flex items-center justify-between lg:hidden">
          <Link href="/" className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-brand font-telugu text-base leading-none text-paper">
              తె
            </span>
            <span className="font-display">TeluguCourses</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-ink-faint"
          >
            <ArrowLeft className="size-3.5" /> Home
          </Link>
        </div>

        <div className="m-auto w-full max-w-sm py-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
            Welcome back
          </p>
          <h1 className="mt-3 font-display text-3xl tracking-tight">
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
