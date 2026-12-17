import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Code2 } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { NotesMarkdown } from "@/components/learn/notes-markdown";
import { ReferenceReader } from "@/components/sheet/reference-reader";
import { StudyArt } from "@/components/sheet/study-art";
import { getCurrentUser } from "@/lib/auth";
import { getProblemPage, getSheetCourse, SHEET_HOME, sheetItemHref } from "@/lib/sheet";
import { splitQuizzes } from "@/lib/notes-quiz";
import { splitSections, sampleInput } from "@/lib/notes-toc";

export const dynamic = "force-dynamic";

export default async function ProblemReference({ params }: PageProps<"/courses/[slug]/[topic]/[problem]/notes">) {
  const { slug, topic, problem } = await params;
  const user = await getCurrentUser();
  const course = await getSheetCourse(slug, user);
  if (!course) notFound();
  const page = await getProblemPage(topic, problem);
  if (!page) notFound();
  const practice = sheetItemHref(topic, problem);
  const { notes, quizzes } = splitQuizzes(page.notes);
  const sections = splitSections(notes);
  return (
    <>
      <SiteHeader />
      <main className="container-page pb-4">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 py-3 text-[13px] text-ink-soft">
          <Link href={`${SHEET_HOME}?topic=${topic}`} className="hover:text-brand">
            {course.title}
          </Link>
          <ChevronRight size={14} />
          <Link href={sheetItemHref(topic)} className="hover:text-brand">
            {page.topic.title}
          </Link>
          <ChevronRight size={14} />
          Problem notes
        </nav>
        <div className="mb-4 flex items-center gap-3 [&>span]:size-14">
          <StudyArt kind="concept" />
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">{page.problem.title}</h1>
        </div>
        {notes ? (
          <ReferenceReader
            key={page.problem.id}
            items={sections.map(({ id, text }) => ({ id, text }))}
            practice={practice}
            sample={sampleInput(notes)}
            hasQuiz={quizzes.length > 0}
          >
            {sections.map(({ id, text, source }) => (
              <section
                id={id}
                key={id}
                className="study-step scroll-mt-36 border-b border-line py-5 first:pt-0 last:border-none last:pb-0 lg:scroll-mt-20"
              >
                <h2 className="mb-3 text-lg font-bold tracking-tight">{text}</h2>
                <NotesMarkdown source={source.replace(/^##[ \t]+.*(?:\n|$)/, "")} wide />
              </section>
            ))}
          </ReferenceReader>
        ) : (
          <div className="space-y-4">
            <p>Notes for this problem are still being written.</p>
            <Link href={practice} className="inline-flex items-center gap-2 font-semibold text-brand">
              <Code2 size={16} />
              Practice
            </Link>
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
