"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { saveProgressAction } from "@/lib/actions/progress";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function LessonPlayer({
  courseId,
  lessonId,
  videoUrl,
  initialPosition,
  initialCompleted,
  prevHref,
  nextHref,
  isLast,
}: {
  courseId: string;
  lessonId: string;
  videoUrl: string;
  initialPosition: number;
  initialCompleted: boolean;
  prevHref: string | null;
  nextHref: string | null;
  isLast: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastSavedRef = useRef(0);
  const positionRef = useRef(initialPosition);
  const [completed, setCompleted] = useState(initialCompleted);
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
    positionRef.current = position;
    setStatus("saving");
    startTransition(async () => {
      await saveProgressAction({
        courseId,
        lessonId,
        positionSec: position,
        completed: done,
      });
      setStatus("saved");
      window.setTimeout(() => setStatus("idle"), 1600);
    });
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    positionRef.current = video.currentTime;
    if (Math.abs(video.currentTime - lastSavedRef.current) >= 15) {
      lastSavedRef.current = video.currentTime;
      persist(video.currentTime);
    }
  };

  const handleEnded = () => {
    setCompleted(true);
    persist(videoRef.current?.duration ?? 0, true);
    router.refresh();
  };

  const markComplete = () => {
    const next = !completed;
    setCompleted(next);
    persist(videoRef.current?.currentTime ?? 0, next);
    router.refresh();
  };

  return (
    <div>
      <div className="relative overflow-hidden rounded-card border border-ink/20 bg-black shadow-[0_30px_80px_-50px_rgba(0,0,0,0.8)]">
        <video
          ref={videoRef}
          src={videoUrl}
          controls
          playsInline
          preload="metadata"
          onTimeUpdate={handleTimeUpdate}
          onPause={() => persist(videoRef.current?.currentTime ?? 0)}
          onEnded={handleEnded}
          className="aspect-video w-full bg-black"
        />
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {prevHref ? (
            <Link
              href={prevHref}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <ArrowLeft className="size-4" /> Previous
            </Link>
          ) : null}

          <button
            type="button"
            onClick={markComplete}
            className={cn(
              buttonVariants({
                variant: completed ? "secondary" : "primary",
                size: "sm",
              }),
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

          {completed ? (
            <button
              type="button"
              onClick={() => {
                setCompleted(false);
                persist(videoRef.current?.currentTime ?? 0, false);
                router.refresh();
              }}
              className="inline-flex items-center gap-1 text-xs text-ink-faint transition hover:text-ink"
            >
              <RotateCcw className="size-3" /> Undo
            </button>
          ) : null}
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs text-ink-faint">
            {status === "saving" ? (
              <>
                <Loader2 className="size-3 animate-spin" /> Saving progress…
              </>
            ) : status === "saved" ? (
              <>
                <Check className="size-3 text-brand" /> Progress saved
              </>
            ) : (
              "Progress saves automatically"
            )}
          </span>

          {nextHref ? (
            <Link href={nextHref} className={buttonVariants({ size: "sm" })}>
              Next lesson <ArrowRight className="size-4" />
            </Link>
          ) : isLast ? (
            <Link
              href="/dashboard"
              className={buttonVariants({ variant: "secondary", size: "sm" })}
            >
              Finish course <ArrowRight className="size-4" />
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}
