"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { Code2 } from "lucide-react";
import { OpenExample, type Example } from "@/components/practice/example";
import { TocNav } from "./toc-nav";

const Editor = dynamic(() => import("@/components/practice/editor"), {
  ssr: false,
  loading: () => <p className="p-5">Loading editor…</p>,
});

export function ReferenceReader({
  items,
  practice,
  sample,
  hasQuiz,
  children,
}: {
  items: { id: string; text: string }[];
  practice: string;
  sample: string;
  hasQuiz: boolean;
  children: ReactNode;
}) {
  const modal = useRef<HTMLDialogElement>(null);
  const [example, setExample] = useState<Example | null>(null);
  return (
    <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-[clamp(15rem,22vw,22rem)_minmax(0,1fr)] lg:gap-5">
      <aside className="sticky top-16 z-20 flex min-w-0 items-center gap-2 border-b border-line bg-paper py-2 lg:top-20 lg:block lg:max-h-[calc(100dvh-6rem)] lg:space-y-4 lg:overflow-y-auto lg:rounded-lg lg:border lg:bg-white lg:p-4">
        <div className="hidden lg:block">
          <TocNav items={items} offset={80} />
        </div>
        <select
          aria-label="Jump to section"
          value=""
          className="h-10 min-w-0 flex-1 rounded-md border border-line bg-white px-2 text-sm lg:hidden"
          onChange={(event) => {
            window.location.hash = event.target.value;
          }}
        >
          <option disabled value="">
            Sections
          </option>
          {items.map((item) => (
            <option key={item.id} value={item.id}>
              {item.text}
            </option>
          ))}
        </select>
        <div className="flex gap-2 text-sm font-semibold">
          <Link
            href={practice}
            className="flex flex-1 items-center justify-center gap-2 rounded-md bg-brand px-3 py-2.5 text-white hover:bg-brand-dark"
          >
            <Code2 size={16} />
            Practice
          </Link>
          {hasQuiz && (
            <Link
              href={practice + "?tab=quiz"}
              className="rounded-md border border-line bg-white px-3 py-2.5 hover:bg-paper"
            >
              Quiz
            </Link>
          )}
        </div>
      </aside>
      <OpenExample.Provider
        value={(value) => {
          setExample(value);
          modal.current?.showModal();
        }}
      >
        <article className="min-w-0 rounded-lg border border-line bg-white p-4 sm:p-6">{children}</article>
      </OpenExample.Provider>
      <dialog
        ref={modal}
        aria-label="Run example"
        className="m-auto w-[min(95vw,52rem)] rounded-lg backdrop:bg-night/40"
        onClose={() => setExample(null)}
      >
        {example && (
          <Editor
            sample={sample}
            problem
            example={example}
            closeExample={() => modal.current?.close()}
            closeLabel="Close"
          />
        )}
      </dialog>
    </div>
  );
}
