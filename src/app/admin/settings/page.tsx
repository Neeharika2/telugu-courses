import type { Metadata } from "next";
import { CreditCard, HardDrive, Mail } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { BILLING_ENABLED } from "@/lib/config";
import { MAX_VIDEO_BYTES, bucketName, storageConfigured } from "@/lib/storage";
import { formatBytes } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Admin · Settings" };

/** Host of DATABASE_URL, without the user name or password. */
function databaseLabel() {
  try {
    const url = new URL(process.env.DATABASE_URL ?? "");
    return `Postgres · ${url.hostname}${url.port ? `:${url.port}` : ""}`;
  } catch {
    return "Not configured (set DATABASE_URL)";
  }
}

export default function AdminSettingsPage() {
  return (
    <div className="max-w-4xl">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
        Platform
      </p>
      <h1 className="mt-2 font-display text-3xl tracking-tight">Settings</h1>
      <p className="mt-1 text-sm text-ink-soft">
        How this installation stores data and handles enrolment. Values come
        from environment variables (see <code className="text-xs">.env.example</code>).
      </p>

      <section className="mt-6 rounded-card border border-line bg-white/70 p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-display text-xl">
            <CreditCard className="size-5 text-brand" /> Enrolment
          </h2>
          <Badge variant={BILLING_ENABLED ? "brand" : "amber"}>
            {BILLING_ENABLED ? "Billing on" : "Free enrolment"}
          </Badge>
        </div>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
          {BILLING_ENABLED
            ? "BILLING_ENABLED is set, but payment checkout is not built yet. Keep it off until Razorpay is wired up."
            : "Students join any published course for free. Course prices are stored so paid checkout can be added later without changing courses."}
        </p>
        <div className="mt-4 rounded-xl border border-line bg-paper/60 p-4 font-mono text-xs text-ink-soft">
          BILLING_ENABLED={String(BILLING_ENABLED)}
        </div>
      </section>

      <section className="mt-6 rounded-card border border-line bg-white/70 p-6">
        <h2 className="flex items-center gap-2 font-display text-xl">
          <HardDrive className="size-5 text-brand" /> Storage
        </h2>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          {[
            { label: "Database", value: databaseLabel() },
            {
              label: "Video storage",
              value: storageConfigured()
                ? `Cloudflare R2 · ${bucketName()}`
                : "Not configured (set the R2_* variables)",
            },
            {
              label: "Email",
              value: process.env.RESEND_API_KEY
                ? `Resend · ${process.env.EMAIL_FROM || "no-reply@telugucourses.in"}`
                : "Not configured (set RESEND_API_KEY)",
            },
            { label: "Max upload per video", value: formatBytes(MAX_VIDEO_BYTES) },
            { label: "Accepted formats", value: "MP4 (H.264/AAC), WebM, Ogg" },
          ].map((row) => (
            <div key={row.label}>
              <dt className="text-xs uppercase tracking-widest text-ink-faint">
                {row.label}
              </dt>
              <dd className="mt-1 break-all font-mono text-xs">{row.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-xs leading-relaxed text-ink-faint">
          Videos sit in a private R2 bucket. A viewer only gets a temporary
          playback link after the app checks they are an admin, enrolled, or
          watching a free preview. The database is in Supabase. Sign-up and
          password-reset codes are emailed through Resend.
        </p>
      </section>

      <section className="mt-6 rounded-card border border-line bg-white/70 p-6">
        <h2 className="flex items-center gap-2 font-display text-xl">
          <Mail className="size-5 text-brand" /> Not connected yet
        </h2>
        <ul className="mt-3 space-y-1.5 text-sm text-ink-soft">
          <li>Payments (Razorpay): paid checkout for courses with a price.</li>
        </ul>
      </section>
    </div>
  );
}
