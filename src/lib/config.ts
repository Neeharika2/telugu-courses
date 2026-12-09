/**
 * Billing switch. While false, every published course is free to join and
 * prices are only informational. Turn on once Razorpay checkout is wired up.
 */
export const BILLING_ENABLED = process.env.BILLING_ENABLED === "true";

export function priceLabel(priceInr: number) {
  if (!BILLING_ENABLED || priceInr <= 0) return "Free";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(priceInr);
}
