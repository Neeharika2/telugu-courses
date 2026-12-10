import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Check } from "lucide-react";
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
  rate: "Too many codes were sent to this email. Please try again in an hour.",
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
            Free to join
          </p>
          <h1 className="mt-3 font-display text-3xl tracking-tight">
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

      <aside className="relative order-1 hidden overflow-hidden bg-ink p-12 text-paper lg:order-2 lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden
          className="absolute -right-24 -bottom-24 size-96 rounded-full border border-white/15"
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
          <p className="font-telugu text-lg text-paper/60">
            మీ ప్రయాణం ఇక్కడ మొదలవుతుంది
          </p>
          <h2 className="mt-4 font-display text-4xl leading-tight tracking-tight">
            Ten minutes a day is enough to start.
          </h2>
          <ul className="mt-8 space-y-3 text-sm text-paper/70">
            {[
              "Free enrolment on every course",
              "Video lessons taught in Telugu",
              "Progress that follows you",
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

        <p className="relative text-xs text-paper/40">
          © {new Date().getFullYear()} TeluguCourses · telugucourses.in
        </p>
      </aside>
    </div>
  );
}
