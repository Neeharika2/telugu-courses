"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Film,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { saveProgressAction } from "@/lib/actions/progress";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * The lesson's video (if any) with the lesson heading and the
 * previous / complete / next controls under it. Progress is saved while
 * watching; a lesson without a video can still be marked complete.
 */
export function LessonPlayer({
  lessonId,
  videoSrc,
  showVideoArea,
  trackProgress,
  initialPosition,
  initialCompleted,
  prevHref,
  nextHref,
  nextTitle,
  finishHref,
  children,
}: {
  lessonId: string;
  /** null when there is no video for this lesson (yet). */
  videoSrc: string | null;
  /** False for a notes-only lesson: no "video coming soon" box. */
  showVideoArea: boolean;
  /** Progress is saved only for enrolled students. */
  trackProgress: boolean;
  initialPosition: number;
  initialCompleted: boolean;
  prevHref: string | null;
  nextHref: string | null;
  nextTitle: string | null;
  /** Shown instead of "Next" on the last lesson. */
  finishHref: string | null;
  /** The lesson heading, shown between the video and the controls. */
  children: React.ReactNode;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastSavedRef = useRef(0);
  const [completed, setCompleted] = useState(initialCompleted);
  const [ended, setEnded] = useState(false);
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [, startTransition] = useTransition();
  const router = useRouter();

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const onLoaded = () => {
      if (
        initialPosition > 5 &&
        Number.isFinite(video.duration) &&
        initialPosition < video.duration - 3
      ) {
        video.currentTime = initialPosition;
      }
    };
    video.addEventListener("loadedmetadata", onLoaded);
    return () => video.removeEventListener("loadedmetadata", onLoaded);
  }, [initialPosition]);

  const persist = (position: number, done?: boolean) => {
    if (!trackProgress) return;
    setStatus("saving");
    startTransition(async () => {
      await saveProgressAction({ lessonId, positionSec: position, completed: done });
      // Completion changes the contents panel and progress ring.
      if (typeof done === "boolean") router.refresh();
      setStatus("saved");
      window.setTimeout(() => setStatus("idle"), 1600);
    });
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    if (Math.abs(video.currentTime - lastSavedRef.current) >= 15) {
      lastSavedRef.current = video.currentTime;
      persist(video.currentTime);
    }
  };

  const handleEnded = () => {
    setEnded(true);
    if (!completed) {
      setCompleted(true);
      persist(videoRef.current?.duration ?? 0, true);
    }
  };

  const toggleComplete = () => {
    const next = !completed;
    setCompleted(next);
    persist(videoRef.current?.currentTime ?? 0, next);
  };

  const replay = () => {
    setEnded(false);
    const video = videoRef.current;
    if (video) {
      video.currentTime = 0;
      void video.play();
    }
  };

  return (
    <div>
      {showVideoArea ? (
        <div className="relative overflow-hidden bg-black sm:rounded-2xl">
          {videoSrc ? (
            <video
              key={videoSrc}
              ref={videoRef}
              src={videoSrc}
              controls
              playsInline
              preload="metadata"
              controlsList="nodownload"
              onContextMenu={(event) => event.preventDefault()}
              onTimeUpdate={handleTimeUpdate}
              onPlay={() => setEnded(false)}
              onPause={() => persist(videoRef.current?.currentTime ?? 0)}
              onEnded={handleEnded}
              className="aspect-video w-full bg-black"
            />
          ) : (
            <div className="grid aspect-video w-full place-items-center bg-[#1f1b16] text-center text-paper/80">
              <div>
                <Film className="mx-auto size-8 text-paper/40" />
                <p className="mt-3 text-sm">The video for this lesson is coming soon.</p>
              </div>
            </div>
          )}

          {ended ? (
            <div className="absolute inset-0 grid place-items-center bg-[#1f1b16]/90 p-6 text-center text-paper">
              <div className="max-w-sm">
                <span className="mx-auto grid size-11 place-items-center rounded-full bg-paper/10">
                  <Check className="size-5" />
                </span>
                <p className="mt-3 text-sm text-paper/70">
                  {trackProgress ? "Lesson complete" : "End of lesson"}
                </p>
                {nextHref && nextTitle ? (
                  <>
                    <p className="mt-4 text-xs uppercase tracking-[0.18em] text-paper/50">
                      Up next
                    </p>
                    <p className="mt-1 font-display text-xl leading-snug">{nextTitle}</p>
                  </>
                ) : null}
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {nextHref ? (
                    <Link href={nextHref} className={buttonVariants({ size: "sm" })}>
                      Next lesson <ArrowRight className="size-4" />
                    </Link>
                  ) : finishHref ? (
                    <Link href={finishHref} className={buttonVariants({ size: "sm" })}>
                      Finish course <ArrowRight className="size-4" />
                    </Link>
                  ) : null}
                  <button
                    type="button"
                    onClick={replay}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-paper/25 px-4 text-sm text-paper transition hover:bg-paper/10"
                  >
                    <RotateCcw className="size-3.5" /> Watch again
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      <div
        className={cn(
          "flex flex-col gap-5 px-4 sm:px-0 lg:flex-row lg:items-end lg:justify-between",
          showVideoArea ? "mt-6" : "mt-2",
        )}
      >
        <div className="min-w-0">{children}</div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {prevHref ? (
            <Link
              href={prevHref}
              aria-label="Previous lesson"
              title="Previous lesson"
              className={buttonVariants({ variant: "outline", size: "icon" })}
            >
              <ArrowLeft className="size-4" />
            </Link>
          ) : null}

          {trackProgress ? (
            <button
              type="button"
              onClick={toggleComplete}
              aria-pressed={completed}
              className={cn(
                "inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition",
                completed
                  ? "border-brand/30 bg-brand-soft text-brand-dark hover:bg-brand-soft/70"
                  : "border-line-strong bg-white/70 text-ink hover:bg-white",
              )}
            >
              {completed ? (
                <>
                  <CheckCircle2 className="size-4" /> Completed
                </>
              ) : (
                <>
                  <Check className="size-4" /> Mark complete
                </>
              )}
            </button>
          ) : null}

          {nextHref ? (
            <Link href={nextHref} className={cn(buttonVariants({ size: "sm" }), "h-10")}>
              Next <ArrowRight className="size-4" />
            </Link>
          ) : finishHref ? (
            <Link href={finishHref} className={cn(buttonVariants({ size: "sm" }), "h-10")}>
              Finish course <ArrowRight className="size-4" />
            </Link>
          ) : null}
        </div>
      </div>

      <p className="mt-3 flex h-4 items-center gap-1.5 px-4 text-xs text-ink-faint sm:px-0 lg:justify-end">
        {!trackProgress ? (
          "Preview: progress isn't saved"
        ) : status === "saving" ? (
          <>
            <Loader2 className="size-3 animate-spin" /> Saving progress…
          </>
        ) : status === "saved" ? (
          <>
            <Check className="size-3 text-brand" /> Progress saved
          </>
        ) : null}
      </p>
    </div>
  );
}
