import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, FileText } from "lucide-react";
import { NotesMarkdown } from "@/components/learn/notes-markdown";
import { extractToc } from "@/lib/notes-toc";
import { TocNav } from "./toc-nav";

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
  notes,
  aside,
  prev,
  next,
}: {
  crumbs: Crumb[];
  eyebrow: React.ReactNode;
  title: string;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  video?: React.ReactNode;
  notes: string;
  aside?: React.ReactNode;
  prev: Nav;
  next: Nav;
}) {
  const toc = extractToc(notes);
  return (
    <main>
      <section className="border-b border-line bg-white">
        <div className="container-page pb-8 pt-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-[13px] text-ink-soft">
            {crumbs.map((crumb, index) => (
              <span key={`${index}-${crumb.label}`} className="inline-flex items-center gap-1">
                {index > 0 ? <ChevronRight className="size-3.5 text-ink-faint" /> : null}
                <Link href={crumb.href} className="hover:text-ink">
                  {crumb.label}
                </Link>
              </span>
            ))}
          </nav>
          <div className="mt-5">{eyebrow}</div>
          <h1 className="mt-2 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
          {meta ? <div className="mt-3">{meta}</div> : null}
          {actions ? <div className="mt-6">{actions}</div> : null}
        </div>
      </section>

      <div className="container-page grid gap-10 py-8 lg:grid-cols-[minmax(0,1fr)_15rem] lg:py-10">
        <div className="min-w-0 space-y-8">
          {video}
          {notes.trim() ? (
            <article className="rounded-card border border-line bg-white px-5 py-7 sm:px-9 sm:py-9">
              <NotesMarkdown source={notes} wide />
            </article>
          ) : (
            <div className="rounded-card border border-dashed border-line-strong bg-white p-10 text-center">
              <FileText className="mx-auto size-8 text-ink-faint" />
              <p className="mt-3 font-semibold text-ink">Notes are being written</p>
              <p className="mt-1 text-sm text-ink-soft">Check back soon.</p>
            </div>
          )}

          <nav className="grid gap-3 sm:grid-cols-2" aria-label="More notes">
            {prev ? (
              <Link href={prev.href} className="group rounded-card border border-line bg-white p-4 transition hover:border-brand/30">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-faint">
                  <ArrowLeft className="size-3.5 transition group-hover:-translate-x-0.5" /> {prev.hint}
                </span>
                <span className="mt-1 block font-semibold text-ink">{prev.label}</span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link href={next.href} className="group rounded-card border border-line bg-white p-4 text-right transition hover:border-brand/30">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-faint">
                  {next.hint} <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
                </span>
                <span className="mt-1 block font-semibold text-ink">{next.label}</span>
              </Link>
            ) : null}
          </nav>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-8">
            <TocNav items={toc} />
            {aside}
          </div>
        </aside>
      </div>
    </main>
  );
}
