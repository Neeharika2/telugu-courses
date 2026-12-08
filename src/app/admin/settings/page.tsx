import type { Metadata } from "next";
import {
  Cloud,
  CreditCard,
  Database,
  Globe,
  Mail,
  RotateCcw,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SubmitButton } from "@/components/ui/submit-button";
import { resetDemoDataAction } from "@/lib/actions/admin";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Admin · Settings" };

const integrations = [
  {
    name: "Supabase",
    role: "Postgres, auth and row-level security",
    icon: Database,
    note: "Schema and RLS policies are ready in supabase/migrations.",
  },
  {
    name: "Cloudflare R2",
    role: "Private video storage",
    icon: Cloud,
    note: "Playback worker scaffold is in workers/playback.",
  },
  {
    name: "Zoho ZeptoMail",
    role: "Transactional email",
    icon: Mail,
    note: "Receipts, enrolment and password resets.",
  },
  {
    name: "Razorpay",
    role: "Payments and refunds",
    icon: CreditCard,
    note: "Enabled with BILLING_ENABLED once KYC clears.",
  },
];

export default function AdminSettingsPage() {
  return (
    <div className="max-w-4xl">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
        Platform
      </p>
      <h1 className="mt-2 font-display text-3xl tracking-tight">Settings</h1>
      <p className="mt-1 text-sm text-ink-soft">
        Workspace configuration and integration status.
      </p>

      <section className="mt-6 rounded-card border border-line bg-white/70 p-6">
        <h2 className="font-display text-xl">Workspace</h2>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          {[
            { label: "Brand", value: "TeluguCourses" },
            { label: "Domain", value: "telugucourses.in" },
            { label: "Currency", value: "INR (₹)" },
            { label: "Timezone", value: "Asia/Kolkata" },
            { label: "Language", value: "Telugu + English" },
            { label: "Support inbox", value: "support@telugucourses.in" },
          ].map((row) => (
            <div key={row.label}>
              <dt className="text-xs uppercase tracking-widest text-ink-faint">
                {row.label}
              </dt>
              <dd className="mt-1">{row.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-6 rounded-card border border-line bg-white/70 p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl">Billing</h2>
          <Badge variant="amber">Off — free enrolment</Badge>
        </div>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
          Courses are free while the platform is in beta. The order, payment and
          webhook tables are already modelled, so enabling billing later does not
          change the student experience.
        </p>
        <div className="mt-4 rounded-xl border border-line bg-paper/60 p-4 font-mono text-xs text-ink-soft">
          BILLING_ENABLED=false
        </div>
      </section>

      <section className="mt-6 rounded-card border border-line bg-white/70 p-6">
        <h2 className="font-display text-xl">Integrations</h2>
        <div className="mt-4 divide-y divide-line">
          {integrations.map((integration) => (
            <div
              key={integration.name}
              className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
            >
              <div className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-paper-deep text-ink-soft">
                  <integration.icon className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-medium">{integration.name}</p>
                  <p className="text-xs text-ink-faint">{integration.role}</p>
                  <p className="mt-0.5 text-xs text-ink-faint">
                    {integration.note}
                  </p>
                </div>
              </div>
              <Badge variant="neutral">Not connected</Badge>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6 rounded-card border border-line bg-white/70 p-6">
        <h2 className="font-display text-xl">Domain</h2>
        <p className="mt-2 flex items-center gap-2 text-sm text-ink-soft">
          <Globe className="size-4 text-brand" /> telugucourses.in
        </p>
        <p className="mt-2 text-xs text-ink-faint">
          DNS currently points at a parked Hostinger page. The migration plan is
          documented in courseflow/PLAN.md, appendix A.
        </p>
      </section>

      <section className="mt-6 rounded-card border border-danger/20 bg-danger-soft/30 p-6">
        <h2 className="font-display text-xl">Demo data</h2>
        <p className="mt-2 max-w-2xl text-sm text-ink-soft">
          The app is running on a seeded local database at{" "}
          <code className="rounded bg-white/70 px-1 py-0.5 text-xs">
            .data/db.json
          </code>
          . Resetting restores the original courses, students and leads.
        </p>
        <form action={resetDemoDataAction} className="mt-4">
          <SubmitButton variant="danger" size="sm" pendingLabel="Resetting…">
            <RotateCcw className="size-3.5" /> Reset demo data
          </SubmitButton>
        </form>
      </section>
    </div>
  );
}
