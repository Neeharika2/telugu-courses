"use client";

import "./globals.css";
import { ErrorView } from "@/components/error-view";

/** Shown if the root layout itself fails. Must render its own <html>. */
export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <html lang="en">
      <body className="font-sans text-ink antialiased">
        <title>Something went wrong · TeluguCourses</title>
        <ErrorView error={error} retry={retry} />
      </body>
    </html>
  );
}
