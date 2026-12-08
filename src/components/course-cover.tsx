import { cn } from "@/lib/utils";

const ACCENTS: Record<string, string> = {
  teal: "from-[#0b4f44] via-[#0e5c4f] to-[#177a67]",
  indigo: "from-[#252a63] via-[#333a86] to-[#4b52a8]",
  rose: "from-[#6e2639] via-[#8c3048] to-[#b34a63]",
  amber: "from-[#7c4a12] via-[#9c5f1b] to-[#c98a3a]",
  sky: "from-[#17435c] via-[#1d5371] to-[#3b7fa3]",
  emerald: "from-[#124d34] via-[#176242] to-[#2f8a63]",
};

function codeFromTitle(title: string) {
  return title
    .split(" ")
    .filter((word) => /^[A-Za-z]/.test(word))
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

export function accentGradient(accent?: string) {
  return ACCENTS[accent ?? "teal"] ?? ACCENTS.teal;
}

export function CourseCover({
  title,
  category,
  accent = "teal",
  className,
  badge,
}: {
  title: string;
  category: string;
  accent?: string;
  className?: string;
  badge?: React.ReactNode;
}) {
  const gradient = ACCENTS[accent] ?? ACCENTS.teal;
  const code = codeFromTitle(title) || "TC";

  return (
    <div
      className={cn(
        "relative isolate overflow-hidden bg-gradient-to-br text-paper",
        gradient,
        className,
      )}
    >
      <div
        aria-hidden
        className="absolute -right-10 -top-16 size-56 rounded-full border border-white/15"
      />
      <div
        aria-hidden
        className="absolute -bottom-24 -left-12 size-64 rounded-full border border-white/10"
      />
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.5) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          maskImage:
            "radial-gradient(circle at 70% 30%, black, transparent 72%)",
        }}
      />
      <span
        aria-hidden
        className="absolute -bottom-6 right-2 select-none font-display text-[6.5rem] font-semibold leading-none text-white/10"
      >
        {code}
      </span>
      <div className="relative flex h-full flex-col justify-between p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-white/90 backdrop-blur">
            {category}
          </span>
          {badge}
        </div>
      </div>
    </div>
  );
}
