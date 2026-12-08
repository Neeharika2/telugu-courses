import type { Metadata } from "next";
import { Ticket } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { listCoupons } from "@/lib/data";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Admin · Coupons" };

export default async function AdminCouponsPage() {
  const coupons = listCoupons();

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
        Commerce
      </p>
      <h1 className="mt-2 font-display text-3xl tracking-tight">Coupons</h1>
      <p className="mt-1 text-sm text-ink-soft">
        Discount codes activate automatically when billing is turned on.
      </p>

      <div className="mt-6 flex items-start gap-3 rounded-card border border-line bg-white/70 p-5">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-dark">
          <Ticket className="size-4" />
        </span>
        <div>
          <p className="font-medium">Prepared for launch</p>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-soft">
            Coupon codes are stored and validated in the same flow that Razorpay
            will use. While courses are free, codes have no effect.
          </p>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-card border border-line bg-white/70">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs uppercase tracking-widest text-ink-faint">
              <th className="px-5 py-3 font-medium">Code</th>
              <th className="px-5 py-3 font-medium">Discount</th>
              <th className="px-5 py-3 font-medium">Redemptions</th>
              <th className="px-5 py-3 font-medium">Expires</th>
              <th className="px-5 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {coupons.map((coupon) => (
              <tr key={coupon.id}>
                <td className="px-5 py-3.5">
                  <span className="rounded-lg border border-line bg-paper px-2.5 py-1 font-mono text-xs font-medium">
                    {coupon.code}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-ink-soft">
                  {coupon.percentOff}% off
                </td>
                <td className="px-5 py-3.5 text-ink-soft">
                  {coupon.redemptions} / {coupon.maxRedemptions}
                </td>
                <td className="px-5 py-3.5 text-xs text-ink-faint">
                  {coupon.expiresAt ? formatDate(coupon.expiresAt) : "No expiry"}
                </td>
                <td className="px-5 py-3.5">
                  <Badge variant={coupon.active ? "brand" : "neutral"}>
                    {coupon.active ? "Active" : "Inactive"}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
