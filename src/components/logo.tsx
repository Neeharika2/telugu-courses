import Link from "next/link";
import { cn } from "@/lib/utils";

/** The TeluguCourses mark: a navy tile with "తె" and a small terracotta dot. */
export function LogoMark({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <span
      lang="te"
      className={cn(
        "relative grid size-9 shrink-0 place-items-center rounded-[10px] font-telugu text-[1.05rem] leading-none",
        inverted ? "bg-white text-brand" : "bg-brand text-white",
        className,
      )}
    >
      తె
      <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-[var(--logo-ring,#f5f6f8)] bg-marigold" />
    </span>
  );
}

export function Logo({
  href = "/",
  inverted = false,
  className,
}: {
  href?: string;
  inverted?: boolean;
  className?: string;
}) {
  return (
    <Link href={href} className={cn("flex shrink-0 items-center gap-2.5", className)}>
      <LogoMark inverted={inverted} />
      <span
        className={cn(
          "text-[1.05rem] font-bold tracking-tight",
          inverted ? "text-white" : "text-ink",
        )}
      >
        Telugu<span className={inverted ? "text-white/60" : "text-ink-faint"}>Courses</span>
      </span>
    </Link>
  );
}
