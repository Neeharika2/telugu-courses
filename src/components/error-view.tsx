"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

/** Friendly fallback for unexpected errors (used by error.tsx and global-error.tsx). */
export function ErrorView({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const digest =
    error instanceof Error && "digest" in error
      ? String((error as Error & { digest?: string }).digest ?? "")
      : "";

  return (
    <div className="flex min-h-screen flex-col px-6 py-8 sm:px-10">
      <Link href="/" className="flex items-center gap-2">
        <span lang="te" className="grid size-8 place-items-center rounded-lg bg-brand font-telugu text-base leading-none text-paper">
          తె
        </span>
        <span className="font-display">TeluguCourses</span>
      </Link>
      <main className="m-auto max-w-md py-16 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
          Something went wrong
        </p>
        <h1 className="mt-3 font-display text-3xl tracking-tight">
          We couldn&apos;t load this page.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          This is usually a brief hiccup on our side. Please try again in a
          moment. If it keeps happening, email support@telugucourses.in
          {digest ? " and mention the code below" : ""}.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => retry()} className={buttonVariants()}>
            <RotateCcw className="size-4" /> Try again
          </button>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Back home
          </Link>
        </div>
        {digest ? (
          <p className="mt-6 font-mono text-xs text-ink-faint">Error code: {digest}</p>
        ) : null}
      </main>
    </div>
  );
}
