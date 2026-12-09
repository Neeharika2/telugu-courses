import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Check } from "lucide-react";
import { Field, Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { changePasswordAction, updateProfileAction } from "@/lib/actions/auth";
import { MIN_PASSWORD_LENGTH, requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Account settings" };

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const user = await requireUser("/dashboard/settings");
  const params = await searchParams;

  return (
    <div className="container-page max-w-3xl py-10">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm text-ink-faint transition hover:text-ink"
      >
        <ArrowLeft className="size-4" /> Back to dashboard
      </Link>

      <h1 className="mt-4 font-display text-3xl tracking-tight">
        Account settings
      </h1>
      <p className="mt-2 text-sm text-ink-soft">
        Your profile details and account information.
      </p>

      {params.saved ? (
        <div className="mt-6 flex items-center gap-2 rounded-xl border border-brand/20 bg-brand-soft px-4 py-3 text-sm text-brand-dark">
          <Check className="size-4" />
          {params.saved === "password"
            ? "Password changed. Other devices have been signed out."
            : "Profile updated."}
        </div>
      ) : null}
      {params.error ? (
        <div className="mt-6 rounded-xl border border-danger/20 bg-danger-soft px-4 py-3 text-sm text-danger">
          {params.error === "current"
            ? "Your current password is incorrect."
            : `New password must be at least ${MIN_PASSWORD_LENGTH} characters.`}
        </div>
      ) : null}

      <div className="mt-8 grid gap-6">
        <section className="rounded-card border border-line bg-white/70 p-6">
          <h2 className="font-display text-lg">Profile</h2>
          <form action={updateProfileAction} className="mt-4 space-y-4">
            <Field label="Full name" htmlFor="name">
              <Input
                id="name"
                name="name"
                defaultValue={user.name}
                required
                minLength={2}
              />
            </Field>
            <Field
              label="Email"
              htmlFor="email"
              hint="Contact support to change your email address."
            >
              <Input id="email" value={user.email} disabled />
            </Field>
            <SubmitButton pendingLabel="Saving…">Save changes</SubmitButton>
          </form>
        </section>

        <section className="rounded-card border border-line bg-white/70 p-6">
          <h2 className="font-display text-lg">Password</h2>
          <form action={changePasswordAction} className="mt-4 space-y-4">
            <Field label="Current password" htmlFor="currentPassword">
              <Input
                id="currentPassword"
                name="currentPassword"
                type="password"
                required
                autoComplete="current-password"
              />
            </Field>
            <Field
              label="New password"
              htmlFor="newPassword"
              hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
            >
              <Input
                id="newPassword"
                name="newPassword"
                type="password"
                required
                minLength={MIN_PASSWORD_LENGTH}
                autoComplete="new-password"
              />
            </Field>
            <SubmitButton pendingLabel="Saving…">Change password</SubmitButton>
          </form>
        </section>

        <section className="rounded-card border border-line bg-white/70 p-6">
          <h2 className="font-display text-lg">Account</h2>
          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-widest text-ink-faint">
                Role
              </dt>
              <dd className="mt-1 capitalize">{user.role}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-widest text-ink-faint">
                Member since
              </dt>
              <dd className="mt-1">{formatDate(user.createdAt)}</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
