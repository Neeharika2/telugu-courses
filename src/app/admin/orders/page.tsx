import Link from "next/link";
import type { Metadata } from "next";
import { Info, IndianRupee } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { listAllEnrollments, listOrders } from "@/lib/data";
import { formatDate, formatINR } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Admin · Orders" };

export default async function AdminOrdersPage() {
  const orders = listOrders();
  const enrollments = listAllEnrollments();

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
        Commerce
      </p>
      <h1 className="mt-2 font-display text-3xl tracking-tight">
        Orders & payments
      </h1>
      <p className="mt-1 text-sm text-ink-soft">
        Billing is currently disabled. Students enrol for free.
      </p>

      <div className="mt-6 flex items-start gap-3 rounded-card border border-marigold/40 bg-marigold-soft/50 p-5">
        <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-white/70 text-[#7a4a12]">
          <Info className="size-4" />
        </span>
        <div>
          <p className="font-medium">Free enrolment mode</p>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-soft">
            Razorpay orders, verified webhooks and receipts are built into the
            plan but switched off with <code className="rounded bg-white/70 px-1 py-0.5 text-xs">BILLING_ENABLED=false</code>.
            When your Razorpay KYC clears, paid courses can be enabled without
            changing the enrolment flow.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { label: "Paid orders", value: `${orders.length}` },
          { label: "Revenue", value: formatINR(0) },
          { label: "Free enrollments", value: `${enrollments.length}` },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-card border border-line bg-white/70 p-5"
          >
            <p className="text-xs uppercase tracking-widest text-ink-faint">
              {stat.label}
            </p>
            <p className="mt-2 font-display text-2xl">{stat.value}</p>
          </div>
        ))}
      </div>

      <section className="mt-6 overflow-hidden rounded-card border border-line bg-white/70">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-lg">Enrollments</h2>
          <Badge variant="outline">
            <IndianRupee className="size-3" /> ₹0 collected
          </Badge>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-widest text-ink-faint">
                <th className="px-5 py-3 font-medium">Student</th>
                <th className="px-5 py-3 font-medium">Course</th>
                <th className="px-5 py-3 font-medium">Source</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {enrollments.map((enrollment) => (
                <tr key={enrollment.id}>
                  <td className="px-5 py-3.5">
                    <p className="font-medium">{enrollment.userName}</p>
                    <p className="text-xs text-ink-faint">
                      {enrollment.userEmail}
                    </p>
                  </td>
                  <td className="max-w-64 truncate px-5 py-3.5 text-ink-soft">
                    {enrollment.courseTitle}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant="outline" className="capitalize">
                      {enrollment.source}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-ink-faint">
                    {formatDate(enrollment.createdAt)}
                  </td>
                  <td className="px-5 py-3.5 text-ink-soft">Free</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <p className="mt-4 text-xs text-ink-faint">
        Need the payment architecture?{" "}
        <Link href="/admin/settings" className="text-brand hover:underline">
          See integration status
        </Link>
        .
      </p>
    </div>
  );
}
