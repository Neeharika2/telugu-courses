import { cn } from "@/lib/utils";

/**
 * Calm, earthy cover colours. The ids are stored on courses, so they stay
 * the same; ACCENT_LABELS gives the names admins see.
 */
const ACCENTS: Record<string, string> = {
  teal: "from-[#0b4f44] via-[#0e5c4f] to-[#1d6f5f]",
  indigo: "from-[#2a2f38] via-[#363c47] to-[#4a5260]",
  rose: "from-[#6b2e22] via-[#86402e] to-[#a2593f]",
  amber: "from-[#6f4513] via-[#8d5a1c] to-[#b07a34]",
  sky: "from-[#2b3f47] via-[#36505a] to-[#4d6a74]",
  emerald: "from-[#33401f] via-[#45552a] to-[#5e7038]",
};

export const ACCENT_LABELS: Record<string, string> = {
  teal: "Forest green",
  indigo: "Slate",
  rose: "Clay",
  amber: "Ochre",
  sky: "Dusk",
  emerald: "Moss",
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
