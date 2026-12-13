import {
  BookOpenCheck,
  CalendarCheck,
  CheckCheck,
  Flag,
  Flame,
  Layers,
  Medal,
  Sparkles,
  Trophy,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { BadgeIconName, BadgeTone } from "@/lib/badges";
import { cn } from "@/lib/utils";

const ICONS: Record<BadgeIconName, LucideIcon> = {
  flag: Flag,
  sparkles: Sparkles,
  "check-check": CheckCheck,
  trophy: Trophy,
  flame: Flame,
  "calendar-check": CalendarCheck,
  zap: Zap,
  "book-check": BookOpenCheck,
  layers: Layers,
  medal: Medal,
};

/** Warm, distinct colours for the badge chips. */
export const BADGE_TONE_CLASS: Record<BadgeTone, string> = {
  brand: "bg-brand-soft text-brand",
  marigold: "bg-marigold-soft text-marigold-ink",
  emerald: "bg-emerald-50 text-emerald-700",
  night: "bg-night text-white",
};

export function BadgeIcon({
  icon,
  className,
}: {
  icon: BadgeIconName;
  className?: string;
}) {
  const Icon = ICONS[icon] ?? Flag;
  return <Icon className={cn("size-4", className)} aria-hidden />;
}
