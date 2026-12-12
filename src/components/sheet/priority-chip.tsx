import { cn } from "@/lib/utils";

const STYLE: Record<number, { label: string; className: string }> = {
  3: { label: "Must do", className: "bg-marigold-soft text-marigold-ink" },
  2: { label: "Important", className: "bg-brand-soft text-brand" },
  1: { label: "Practice", className: "bg-paper-deep text-ink-soft" },
};

/** Must do / Important / Practice tag. */
export function PriorityChip({ priority, className }: { priority: number; className?: string }) {
  const style = STYLE[priority] ?? STYLE[2];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-md px-1.5 py-0.5 text-[11px] font-semibold",
        style.className,
        className,
      )}
    >
      {style.label}
    </span>
  );
}
