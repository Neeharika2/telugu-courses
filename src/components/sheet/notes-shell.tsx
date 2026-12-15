import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, FileText } from "lucide-react";
import { NotesMarkdown } from "@/components/learn/notes-markdown";
import { splitQuizzes } from "@/lib/notes-quiz";
import { extractToc } from "@/lib/notes-toc";
import { NotesBody, type NotesTab } from "./notes-body";

type Crumb = { href: string; label: string };
type Nav = { href: string; label: string; hint: string } | null;

/** Frame shared by topic and problem notes pages. */
export function NotesShell({
  crumbs,
  eyebrow,
  title,
  meta,
  actions,
  video,
  notes: source,
  emptyNotes,
  aside,
  prev,
  next,
  tab,
}: {
  crumbs: Crumb[];
  eyebrow: React.ReactNode;
  title: string;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  video?: React.ReactNode;
  notes: string;
  /** Shown when there are no notes yet. */
  emptyNotes?: React.ReactNode;
  aside?: React.ReactNode;
  prev: Nav;
  next: Nav;
  /** `?tab=` from the URL. */
  tab?: string | string[];
}) {
  const { notes, quizzes } = splitQuizzes(source);
  const toc = extractToc(notes);
  const initialTab: NotesTab = tab === "quiz" && quizzes.length > 0 ? "quiz" : "notes";

  return (
    <main>
      <section className="border-b border-line bg-white">
        <div className="container-page pb-6 pt-5 sm:pb-8 sm:pt-8">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1 text-[13px] text-ink-soft">
              {crumbs.map((crumb, index) => (
                <li key={`${index}-${crumb.label}`} className="inline-flex items-center gap-1">
                  {index > 0 ? <ChevronRight aria-hidden className="size-3.5 text-ink-faint" /> : null}
                  <Link href={crumb.href} className="py-1 hover:text-ink">
                    {crumb.label}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
          <div className="mt-4 sm:mt-5">{eyebrow}</div>
          <h1 className="mt-2 max-w-3xl text-[1.75rem] font-extrabold leading-tight tracking-tight sm:text-4xl">{title}</h1>
          {meta ? <div className="mt-3">{meta}</div> : null}
          {actions ? <div className="mt-5 sm:mt-6">{actions}</div> : null}
        </div>
      </section>

      <NotesBody
        toc={toc}
        quizzes={quizzes}
        initialTab={initialTab}
        next={next}
        aside={aside}
        notes={
          <>
            {video}
            {notes ? (
              <article className="-mx-5 border-y border-line bg-white px-5 py-6 sm:mx-0 sm:rounded-card sm:border sm:px-9 sm:py-9">
                <NotesMarkdown source={notes} wide />
              </article>
            ) : (
              <div className="flex items-start gap-3 rounded-card border border-line bg-white p-4 sm:p-5">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-paper-deep text-ink-soft">
                  <FileText aria-hidden className="size-4" />
                </span>
                <div className="text-sm leading-relaxed text-ink-soft">
                  <p className="font-semibold text-ink">Written notes for this page are on the way.</p>
                  {emptyNotes ? <div className="mt-1">{emptyNotes}</div> : null}
                </div>
              </div>
            )}
          </>
        }
        pager={<Pager prev={prev} next={next} />}
      />
    </main>
  );
}

function Pager({ prev, next }: { prev: Nav; next: Nav }) {
  if (!prev && !next) return null;
  return (
    <nav className="grid gap-3 border-t border-line pt-6 sm:grid-cols-2" aria-label="Previous and next">
      {prev ? (
        <Link
          href={prev.href}
          rel="prev"
          className="group flex items-center gap-3 rounded-card border border-line bg-white p-4 transition hover:border-brand/40 hover:shadow-sm"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-paper-deep text-ink-soft transition group-hover:bg-brand group-hover:text-white">
            <ArrowLeft aria-hidden className="size-4" />
          </span>
          <span className="min-w-0">
            <span className="block text-xs font-semibold text-ink-soft">{prev.hint}</span>
            <span className="mt-0.5 line-clamp-2 block font-semibold leading-snug text-ink">{prev.label}</span>
          </span>
        </Link>
      ) : (
        <span className="hidden sm:block" />
      )}
      {next ? (
        <Link
          href={next.href}
          rel="next"
          className="group order-first flex items-center justify-end gap-3 rounded-card border border-brand/25 bg-brand-soft/60 p-4 text-right transition hover:border-brand/50 hover:shadow-sm sm:order-none"
        >
          <span className="min-w-0">
            <span className="block text-xs font-semibold text-brand">{next.hint}</span>
            <span className="mt-0.5 line-clamp-2 block font-semibold leading-snug text-ink">{next.label}</span>
          </span>
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand text-white transition group-hover:translate-x-0.5">
            <ArrowRight aria-hidden className="size-4" />
          </span>
        </Link>
      ) : null}
    </nav>
  );
}
