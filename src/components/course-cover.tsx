import { cn } from "@/lib/utils";

/**
 * Flat, calm cover art. The ids are stored on courses, so they stay the
 * same; ACCENT_LABELS gives the names admins see.
 */
const PALETTES: Record<string, { bg: string; mid: string; light: string }> = {
  teal: { bg: "#1f4d43", mid: "#2b6658", light: "#a7cfc0" },
  indigo: { bg: "#1b3a6b", mid: "#284f8c", light: "#b4c8e8" },
  rose: { bg: "#b1502d", mid: "#c96844", light: "#f6c9b4" },
  amber: { bg: "#b97a14", mid: "#cf942e", light: "#f5dca6" },
  sky: { bg: "#3a4658", mid: "#505f75", light: "#c2cbd8" },
  emerald: { bg: "#56704f", mid: "#6d8a65", light: "#d2e0cb" },
};

export const ACCENT_LABELS: Record<string, string> = {
  indigo: "Navy",
  rose: "Terracotta",
  teal: "Pine",
  amber: "Turmeric",
  sky: "Slate",
  emerald: "Sage",
};

export function accentColor(accent?: string) {
  return (PALETTES[accent ?? "indigo"] ?? PALETTES.indigo).bg;
}

function codeFromTitle(title: string) {
  return title
    .split(/\s+/)
    .filter((word) => /^[A-Za-z]/.test(word) && !/^(and|of|in|the|for|to|with)$/i.test(word))
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

function hash(text: string) {
  let h = 0;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

/** One of a few quiet geometric compositions, picked from the title. */
function Shapes({ seed, mid, light }: { seed: number; mid: string; light: string }) {
  switch (seed % 4) {
    case 0:
      return (
        <>
          <circle cx="330" cy="200" r="150" fill={mid} />
          <circle cx="330" cy="200" r="88" fill="none" stroke={light} strokeOpacity=".55" strokeWidth="2" />
          <circle cx="250" cy="62" r="14" fill={light} fillOpacity=".9" />
        </>
      );
    case 1:
      return (
        <>
          {[0, 1, 2, 3, 4].map((i) => (
            <circle
              key={i}
              cx="400"
              cy="0"
              r={70 + i * 46}
              fill="none"
              stroke={light}
              strokeOpacity={0.5 - i * 0.07}
              strokeWidth="2"
            />
          ))}
          <rect x="246" y="150" width="56" height="56" rx="12" fill={mid} />
        </>
      );
    case 2:
      return (
        <>
          <path d="M240 240 A160 160 0 0 1 400 80 L400 240 Z" fill={mid} />
          <path d="M310 240 A90 90 0 0 1 400 150 L400 240 Z" fill={light} fillOpacity=".55" />
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3].map((c) => (
              <circle key={`${r}-${c}`} cx={262 + c * 22} cy={38 + r * 22} r="3.2" fill={light} fillOpacity=".75" />
            )),
          )}
        </>
      );
    default:
      return (
        <>
          <rect x="230" y="-40" width="150" height="150" rx="34" fill={mid} transform="rotate(18 305 35)" />
          <rect x="290" y="120" width="120" height="120" rx="60" fill="none" stroke={light} strokeOpacity=".55" strokeWidth="2" />
          <path d="M240 200 h40" stroke={light} strokeWidth="3" strokeLinecap="round" strokeOpacity=".8" />
        </>
      );
  }
}

export function CourseCover({
  title,
  category,
  accent = "indigo",
  className,
  badge,
  showCode = true,
}: {
  title: string;
  category: string;
  accent?: string;
  className?: string;
  badge?: React.ReactNode;
  showCode?: boolean;
}) {
  const palette = PALETTES[accent] ?? PALETTES.indigo;
  const code = codeFromTitle(title) || "TC";

  return (
    <div
      className={cn("relative isolate overflow-hidden text-white", className)}
      style={{ backgroundColor: palette.bg }}
    >
      <svg
        aria-hidden
        viewBox="0 0 400 240"
        preserveAspectRatio="xMaxYMid slice"
        className="absolute inset-0 -z-10 size-full"
      >
        <Shapes seed={hash(title)} mid={palette.mid} light={palette.light} />
      </svg>
      <div className="flex h-full flex-col justify-between p-4">
        <div className="flex items-start justify-between gap-2">
          <span className="rounded-md bg-white/15 px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
            {category}
          </span>
          {badge}
        </div>
        {showCode ? (
          <span aria-hidden className="select-none text-4xl font-extrabold leading-none tracking-tight text-white/90">
            {code}
          </span>
        ) : null}
      </div>
    </div>
  );
}
