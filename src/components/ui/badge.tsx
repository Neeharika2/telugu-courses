import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium leading-none",
  {
    variants: {
      variant: {
        neutral: "border-line bg-white/70 text-ink-soft",
        brand: "border-brand/15 bg-brand-soft text-brand-dark",
        amber: "border-marigold/40 bg-marigold-soft text-[#7a4a12]",
        outline: "border-line-strong bg-transparent text-ink-soft",
        danger: "border-danger/20 bg-danger-soft text-danger",
        dark: "border-ink/10 bg-ink text-paper",
      },
    },
    defaultVariants: { variant: "neutral" },
  },
);

export function Badge({
  className,
  variant,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
