import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium leading-none",
  {
    variants: {
      variant: {
        neutral: "border-line bg-white text-ink-soft",
        brand: "border-transparent bg-brand-soft text-brand",
        amber: "border-transparent bg-marigold-soft text-marigold-ink",
        outline: "border-line-strong bg-transparent text-ink-soft",
        danger: "border-danger/20 bg-danger-soft text-danger",
        dark: "border-transparent bg-ink text-white",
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
