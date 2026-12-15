import { Languages } from "lucide-react";

/** Says plainly what a notes page offers today: English notes, and Telugu videos that are still being made. */
export function LanguageNote({ hasVideo }: { hasVideo: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Languages aria-hidden className="size-3.5" />
      Notes in English
      <span aria-hidden>·</span>
      {hasVideo ? "With a video lesson" : "Telugu videos coming soon"}
    </span>
  );
}
