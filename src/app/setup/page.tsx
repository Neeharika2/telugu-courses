import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { Field, Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { setupAdminAction } from "@/lib/actions/auth";
import { MIN_PASSWORD_LENGTH, needsSetup } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Set up admin account" };

const errors: Record<string, string> = {
  name: "Please enter your full name.",
  email: "Please enter a valid email address.",
  password: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
  exists: "An account with this email already exists.",
};

export default async function SetupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  // Only available until the first admin exists.
  if (!(await needsSetup())) redirect("/login");

  const { error } = await searchParams;
  const message = error ? errors[error] : null;

  return (
    <main className="grid min-h-screen place-items-center px-6 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-brand font-telugu text-lg leading-none text-paper">
            తె
          </span>
          <span className="font-display text-lg tracking-tight">TeluguCourses</span>
        </Link>

        <div className="mt-8 rounded-card border border-line bg-white/80 p-7">
          <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand-dark">
            <ShieldCheck className="size-5" />
          </span>
          <h1 className="mt-4 font-display text-2xl tracking-tight">
            Create the admin account
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            This is a one-time step. The account you create here can add
            courses, upload videos and manage students. Everyone who signs up
            afterwards is a student.
          </p>

          {message ? (
            <div className="mt-5 rounded-xl border border-danger/20 bg-danger-soft px-4 py-3 text-sm text-danger">
              {message}
            </div>
          ) : null}

          <form action={setupAdminAction} className="mt-6 space-y-4">
            <Field label="Full name" htmlFor="name">
              <Input id="name" name="name" required autoComplete="name" />
            </Field>
            <Field label="Email" htmlFor="email">
              <Input id="email" name="email" type="email" required autoComplete="email" />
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
              />
            </Field>
            <SubmitButton size="lg" className="w-full" pendingLabel="Creating…">
              Create admin account
            </SubmitButton>
          </form>
        </div>
      </div>
    </main>
  );
}
