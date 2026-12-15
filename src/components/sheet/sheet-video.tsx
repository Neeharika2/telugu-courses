import Link from "next/link";
import { Lock, PlayCircle } from "lucide-react";
import { formatClock } from "@/lib/utils";

/** The video of a topic or problem: the player, a sign-in prompt, or nothing when there is no video yet. */
export function SheetVideo({
  itemId,
  hasVideo,
  durationSec,
  signedIn,
  returnTo,
  title,
}: {
  itemId: string;
  hasVideo: boolean;
  durationSec: number;
  signedIn: boolean;
  returnTo: string;
  title: string;
}) {
  // No empty "coming soon" box: the page header already says videos are on the way.
  if (!hasVideo) return null;

  if (!signedIn) {
    return (
      <div id="video" className="relative scroll-mt-24 overflow-hidden rounded-card bg-night px-6 py-10 text-center text-white">
        <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-8 -top-8 size-40 rounded-full border border-white/10" />
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-white/10">
          <PlayCircle className="size-7" />
        </span>
        <p className="mt-4 text-lg font-bold">Watch the video explanation</p>
        <p className="mt-1 text-sm text-white/65">
          {durationSec > 0 ? `${formatClock(durationSec)} · ` : ""}Free with a TeluguCourses account
        </p>
        <Link
          href={`/login?next=${encodeURIComponent(returnTo)}`}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-marigold px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#c4552d]"
        >
          <Lock className="size-4" />
          Sign in to watch
        </Link>
      </div>
    );
  }

  return (
    <div id="video" className="scroll-mt-24 overflow-hidden rounded-card bg-night shadow-[0_10px_40px_-20px_rgba(12,24,48,0.6)]">
      <video
        controls
        preload="metadata"
        playsInline
        controlsList="nodownload"
        className="aspect-video w-full bg-black"
        src={`/api/sheet-videos/${itemId}`}
        aria-label={`Video: ${title}`}
      />
    </div>
  );
}
