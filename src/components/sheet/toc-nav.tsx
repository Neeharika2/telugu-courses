"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * "On this page" links that follow the section being read. The current
 * section is the last heading that has scrolled past `offset` pixels from the
 * top (the sticky header and tab bar), so it stays right between headings.
 */
export function TocNav({ items, offset = 96 }: { items: { id: string; text: string }[]; offset?: number }) {
  const [active, setActive] = useState(items[0]?.id ?? "");
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (headings.length === 0) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = headings[0];
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top - offset - 8 <= 0) current = heading;
        else break;
      }
      // At the very bottom, the last short sections can never reach the top.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = headings[headings.length - 1];
      }
      setActive(current.id);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items, offset]);

  // Keep the current link visible when the list is taller than the sidebar.
  useEffect(() => {
    const link = list.current?.querySelector<HTMLElement>(`[data-toc="${CSS.escape(active)}"]`);
    const box = list.current?.closest<HTMLElement>(".overflow-y-auto");
    if (!link || !box) return;
    const linkBox = link.getBoundingClientRect();
    const outer = box.getBoundingClientRect();
    if (linkBox.top < outer.top + 8) box.scrollTop -= outer.top + 8 - linkBox.top;
    else if (linkBox.bottom > outer.bottom - 8) box.scrollTop += linkBox.bottom - outer.bottom + 8;
  }, [active]);

  if (items.length === 0) return null;
  return (
    <nav aria-label="On this page">
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-faint">On this page</p>
      <ul ref={list} className="space-y-0.5 border-l border-line">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              data-toc={item.id}
              aria-current={active === item.id ? "location" : undefined}
              onClick={() => setActive(item.id)}
              className={cn(
                "-ml-px block border-l-2 py-1.5 pl-3 text-[13px] leading-snug transition",
                active === item.id
                  ? "border-marigold font-semibold text-ink"
                  : "border-transparent text-ink-soft hover:text-ink",
              )}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
