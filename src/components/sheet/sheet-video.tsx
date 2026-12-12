import Link from "next/link";
import { Lock, PlayCircle, Video } from "lucide-react";
import { formatClock } from "@/lib/utils";

/** The video of a topic or problem: player, a sign-in prompt, or "coming soon". */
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
  if (!hasVideo) {
    return (
      <div id="video" className="flex scroll-mt-24 items-center gap-3 rounded-card border border-dashed border-line-strong bg-white/70 px-4 py-3.5 text-sm text-ink-soft">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-paper-deep text-ink-faint">
          <Video className="size-4" />
        </span>
        <span>
          <b className="font-semibold text-ink">Video lesson coming soon.</b> The notes below cover
          everything you need for now.
        </span>
      </div>
    );
  }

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
