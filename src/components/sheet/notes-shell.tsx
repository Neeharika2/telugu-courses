import { StudyArt } from "./study-art";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, FileText } from "lucide-react";
import { NotesMarkdown } from "@/components/learn/notes-markdown";
import { splitQuizzes } from "@/lib/notes-quiz";
import { splitSections, sampleInput } from "@/lib/notes-toc";
import { NotesBody, type NotesTab } from "./notes-body";

type Crumb = { href: string; label: string };
type Nav = { href: string; label: string; hint: string } | null;

/** Frame shared by topic and problem notes pages. */
export function NotesShell({
  problem = false,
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
  problem?: boolean;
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
  const toc = splitSections(notes);
  const prompt = toc.find(({ text }) => /^(the problem|understand the problem)$/i.test(text)) ?? toc[0];
  const initialTab: NotesTab = tab === "quiz" && quizzes.length ? "quiz" : "notes";

  return (
    <main>
      <section className="border-b border-line bg-white">
        <div className="container-page py-2">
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
          <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 flex-1 basis-[min(100%,26rem)] items-center gap-3 [&>span]:size-14">
              <StudyArt kind={problem ? "problem" : "concept"} />
              <div>
                {eyebrow}
                <h1 className="mt-1 max-w-3xl text-lg font-bold leading-tight tracking-tight sm:text-xl">
                  {title}
                </h1>
                {meta ? <div className="mt-1">{meta}</div> : null}
              </div>
            </div>
            {actions ? <div>{actions}</div> : null}
          </div>
        </div>
      </section>

      <NotesBody
        key={title}
        problem={problem}
        sample={problem ? sampleInput(notes) : ""}
        sections={(problem ? [prompt] : toc).map(({ id, text, source }) => ({
          id,
          text,
          content: <NotesMarkdown source={source.replace(/^##[ \t]+.*(?:\n|$)/, "")} wide />,
        }))}
        quizzes={quizzes}
        initialTab={initialTab}
        aside={aside}
        video={video}
        empty={
          !notes && (
            <div className="text-sm text-ink-soft">
              <FileText className="mb-2 size-5" />
              Written notes are on the way.{emptyNotes}
            </div>
          )
        }
        pager={<Pager prev={prev} next={next} />}
      />
    </main>
  );
}

function Pager({ prev, next }: { prev: Nav; next: Nav }) {
  if (!prev && !next) return null;
  return (
    <nav
      className="flex justify-between gap-3 px-1 text-[13px] font-semibold text-ink-soft"
      aria-label="Browse lessons"
    >
      {prev && (
        <Link href={prev.href} rel="prev" className="flex min-w-0 items-center gap-2 hover:text-brand">
          <ArrowLeft className="size-4 shrink-0" />
          <span className="truncate">{prev.label}</span>
        </Link>
      )}
      {next && (
        <Link href={next.href} rel="next" className="ml-auto flex min-w-0 items-center gap-2 hover:text-brand">
          <span className="truncate">{next.label}</span>
          <ArrowRight className="size-4 shrink-0" />
        </Link>
      )}
    </nav>
  );
}
