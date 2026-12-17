import Link from "next/link";
import { BookOpen } from "lucide-react";

export function ProblemNotesLink({ href, title }: { href: string; title: string }) {
  return (
    <Link
      href={href + "/notes"}
      prefetch={false}
      aria-label={`Notes for ${title}`}
      className="relative z-10 inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-semibold text-brand hover:bg-brand-soft focus-visible:bg-brand-soft"
    >
      <BookOpen aria-hidden size={15} />
      Notes
    </Link>
  );
}
