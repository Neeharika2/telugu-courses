"use client";

import { useEffect, useRef } from "react";

/**
 * A thin bar at the top of the window showing how far through `target` the
 * reader has scrolled. Decorative, so hidden from screen readers.
 */
export function ReadingProgress({
  target,
  active = true,
}: {
  target: React.RefObject<HTMLElement | null>;
  active?: boolean;
}) {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = target.current;
    const fill = bar.current;
    if (!el || !fill || !active) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const box = el.getBoundingClientRect();
      const start = box.top + window.scrollY - 64;
      const end = box.bottom + window.scrollY - window.innerHeight;
      // Nothing to scroll through (no notes yet): leave the bar empty.
      const ratio = end <= start ? 0 : (window.scrollY - start) / (end - start);
      fill.style.transform = `scaleX(${Math.min(1, Math.max(0, ratio))})`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // Visuals and images change the notes' height after load.
    const observer = new ResizeObserver(schedule);
    observer.observe(el);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [target, active]);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px]"
      style={{ visibility: active ? "visible" : "hidden" }}
    >
      <div
        ref={bar}
        className="h-full origin-left bg-marigold transition-transform duration-150 ease-out motion-reduce:transition-none"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}
