"use client";

import { useEffect, useState } from "react";

/**
 * Steps through `total` frames. Starts playing the first time the element is
 * mostly on screen (unless the reader prefers reduced motion), stops at the
 * last frame, and can be driven with play/pause/next/prev/seek.
 */
export function usePlayer(total: number, intervalMs = 1700) {
  // A callback ref kept in state, so the observer starts once the node exists.
  const [node, attach] = useState<HTMLElement | null>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  // Once the reader (or autoplay) has started it, never autoplay again.
  const [started, setStarted] = useState(false);

  // Autoplay once, when the visual scrolls into view.
  useEffect(() => {
    if (started || !node || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setStarted(true);
          setPlaying(true);
        }
      },
      { threshold: 0.55 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [node, started]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (index >= total - 1) setPlaying(false);
      else setIndex(index + 1);
    }, intervalMs);
    return () => window.clearTimeout(timer);
  }, [playing, index, total, intervalMs]);

  const atEnd = index >= total - 1;
  return {
    attach,
    index,
    playing,
    atEnd,
    toggle: () => {
      setStarted(true);
      if (atEnd) {
        setIndex(0);
        setPlaying(true);
      } else setPlaying((value) => !value);
    },
    next: () => {
      setStarted(true);
      setPlaying(false);
      setIndex((value) => Math.min(total - 1, value + 1));
    },
    prev: () => {
      setStarted(true);
      setPlaying(false);
      setIndex((value) => Math.max(0, value - 1));
    },
    seek: (value: number) => {
      setStarted(true);
      setPlaying(false);
      setIndex(Math.max(0, Math.min(total - 1, value)));
    },
    restart: () => {
      setStarted(true);
      setIndex(0);
      setPlaying(true);
    },
  };
}
