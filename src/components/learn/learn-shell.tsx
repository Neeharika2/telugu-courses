"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowLeft, ListVideo, PanelRightClose, PanelRightOpen, X } from "lucide-react";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "tc-learn-sidebar";

function ProgressRing({ percent }: { percent: number }) {
  const r = 15;
  const c = 2 * Math.PI * r;
  return (
    <span className="relative grid size-9 place-items-center" title={`${percent}% complete`}>
      <svg viewBox="0 0 36 36" className="size-9 -rotate-90" aria-hidden>
        <circle cx="18" cy="18" r={r} fill="none" strokeWidth="3" className="stroke-line" />
        <circle
          cx="18"
          cy="18"
          r={r}
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (c * percent) / 100}
          className="stroke-brand transition-[stroke-dashoffset] duration-500"
        />
      </svg>
      <span className="absolute text-[10px] font-semibold text-ink">{percent}%</span>
    </span>
  );
}

/**
 * Focused layout for watching a lesson: a slim top bar, the lesson, and the
 * course contents in a side panel that can be hidden (desktop) or opened as
 * a drawer (mobile).
 */
export function LearnShell({
  courseTitle,
  subtitle,
  backHref,
  backLabel,
  progressPercent,
  sidebar,
  children,
}: {
  courseTitle: string;
  subtitle: string;
  backHref: string;
  backLabel: string;
  progressPercent: number | null;
  sidebar: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const pathname = usePathname();

  // Remember whether the panel was hidden.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read once after hydration
    if (window.localStorage.getItem(STORAGE_KEY) === "closed") setOpen(false);
  }, []);

  // Close the mobile drawer after choosing a lesson.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- route changed
    setDrawer(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawer) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setDrawer(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [drawer]);

  const togglePanel = () => {
    setOpen((value) => {
      window.localStorage.setItem(STORAGE_KEY, value ? "closed" : "open");
      return !value;
    });
  };

  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur">
        <div className="flex h-14 items-center gap-3 px-4 sm:px-6">
          <Link
            href={backHref}
            aria-label={backLabel}
            title={backLabel}
            className="grid size-9 shrink-0 place-items-center rounded-full text-ink-soft transition hover:bg-paper-deep hover:text-ink"
          >
            <ArrowLeft className="size-4.5" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">{courseTitle}</p>
            <p className="truncate text-xs text-ink-faint">{subtitle}</p>
          </div>
          {progressPercent !== null ? <ProgressRing percent={progressPercent} /> : null}
          <button
            type="button"
            onClick={() => setDrawer(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-white/70 px-3 text-xs font-medium text-ink transition hover:bg-white lg:hidden"
          >
            <ListVideo className="size-4" /> Contents
          </button>
          <button
            type="button"
            onClick={togglePanel}
            aria-pressed={!open}
            className="hidden h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-ink-soft transition hover:bg-paper-deep hover:text-ink lg:inline-flex"
          >
            {open ? (
              <>
                <PanelRightClose className="size-4" /> Focus mode
              </>
            ) : (
              <>
                <PanelRightOpen className="size-4" /> Show contents
              </>
            )}
          </button>
        </div>
      </header>

      <div className="flex">
        <main className="min-w-0 flex-1">{children}</main>

        <aside
          aria-label="Course contents"
          className={cn(
            "sticky top-14 hidden h-[calc(100vh-3.5rem)] w-[360px] shrink-0 overflow-y-auto border-l border-line bg-white/60",
            open && "lg:block",
          )}
        >
          {sidebar}
        </aside>
      </div>

      {/* Mobile drawer */}
      <div
        className={cn(
          "fixed inset-0 z-50 transition-[visibility] duration-200 lg:hidden",
          drawer ? "pointer-events-auto visible" : "pointer-events-none invisible",
        )}
        aria-hidden={!drawer}
      >
        <div
          onClick={() => setDrawer(false)}
          className={cn(
            "absolute inset-0 bg-ink/30 transition-opacity",
            drawer ? "opacity-100" : "opacity-0",
          )}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Course contents"
          className={cn(
            "absolute inset-y-0 right-0 flex w-[min(380px,92vw)] flex-col bg-paper shadow-2xl transition-transform duration-200",
            drawer ? "translate-x-0" : "translate-x-full",
          )}
        >
          <div className="flex h-14 items-center justify-between border-b border-line px-4">
            <p className="text-sm font-semibold">Course contents</p>
            <button
              type="button"
              onClick={() => setDrawer(false)}
              aria-label="Close"
              className="grid size-9 place-items-center rounded-full text-ink-soft hover:bg-paper-deep"
            >
              <X className="size-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">{drawer ? sidebar : null}</div>
        </div>
      </div>
    </div>
  );
}
