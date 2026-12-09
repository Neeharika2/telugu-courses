import Link from "next/link";
import type { Metadata } from "next";
import { Search, SlidersHorizontal } from "lucide-react";
import { CourseCard } from "@/components/course-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { listCategories, listCourses } from "@/lib/data";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Courses",
  description:
    "Browse video courses taught in Telugu. Free to enrol.",
};

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const category = params.category ?? "All";
  const categories = await listCategories();
  const courses = await listCourses({ q: query, category });

  return (
    <div className="min-h-screen">
      <SiteHeader />

      <main>
        <section className="border-b border-line bg-white/40">
          <div className="container-page py-14">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
              Catalog
            </p>
            <h1 className="mt-3 max-w-2xl font-display text-4xl tracking-tight sm:text-5xl">
              Courses worth finishing.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-soft">
              Every course is free while we are in beta. Read the curriculum,
              pick a starting point, and begin today.
            </p>

            <form
              action="/courses"
              method="get"
              className="mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row"
            >
              {category !== "All" ? (
                <input type="hidden" name="category" value={category} />
              ) : null}
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-faint" />
                <input
                  type="search"
                  name="q"
                  defaultValue={query}
                  placeholder="Search courses, topics or levels…"
                  className="h-12 w-full rounded-full border border-line bg-white pl-11 pr-4 text-sm shadow-sm outline-none transition focus:border-brand/50 focus:ring-4 focus:ring-brand/10"
                />
              </div>
              <button
                type="submit"
                className={cn(buttonVariants({ size: "lg" }), "shrink-0")}
              >
                Search
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="mr-1 inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-ink-faint">
                <SlidersHorizontal className="size-3.5" />
                Filter
              </span>
              {categories.map((item) => {
                const active = item === category;
                const href = `/courses?${new URLSearchParams({
                  ...(query ? { q: query } : {}),
                  ...(item !== "All" ? { category: item } : {}),
                }).toString()}`;
                return (
                  <Link
                    key={item}
                    href={href}
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-sm transition",
                      active
                        ? "border-brand bg-brand text-paper"
                        : "border-line bg-white/70 text-ink-soft hover:border-line-strong hover:text-ink",
                    )}
                  >
                    {item}
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        <section className="container-page py-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-soft">
              <span className="font-medium text-ink">{courses.length}</span>{" "}
              {courses.length === 1 ? "course" : "courses"}
              {query ? (
                <>
                  {" "}
                  matching “<span className="font-medium text-ink">{query}</span>”
                </>
              ) : null}
            </p>
            <Badge variant="amber">Free to enrol</Badge>
          </div>

          {courses.length === 0 ? (
            <div className="mt-10 rounded-card border border-dashed border-line-strong bg-white/50 p-14 text-center">
              {query || category !== "All" ? (
                <>
                  <h2 className="font-display text-2xl">No courses found</h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-ink-soft">
                    Try a different search term, or clear the filters to see the
                    full catalog.
                  </p>
                  <Link
                    href="/courses"
                    className={cn(buttonVariants({ variant: "outline" }), "mt-6")}
                  >
                    Clear filters
                  </Link>
                </>
              ) : (
                <>
                  <h2 className="font-display text-2xl">Courses are on the way</h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-ink-soft">
                    The first courses are being recorded. Create a free account
                    and they&apos;ll be waiting in the catalog.
                  </p>
                </>
              )}
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
