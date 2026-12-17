import Link from "next/link";
import type { Metadata } from "next";
import { Search } from "lucide-react";
import { CourseCard } from "@/components/course-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { BILLING_ENABLED } from "@/lib/config";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { listCategories, listCourses } from "@/lib/data";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Courses",
  description:
    "Browse video courses taught in Telugu.",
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
        <section className="border-b border-line bg-white">
          <div className="container-page pb-8 pt-12">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-sm font-semibold text-marigold-ink">All courses</p>
                <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">
                  What will you learn next?
                </h1>
                <p className="mt-3 max-w-xl text-base leading-relaxed text-ink-soft">
                  {!BILLING_ENABLED && "Every course is free to join while we’re in beta. "}Read the
                  curriculum, watch a preview, and start today.
                </p>
              </div>

              <form action="/courses" method="get" className="flex w-full gap-2 lg:max-w-md">
                {category !== "All" ? (
                  <input type="hidden" name="category" value={category} />
                ) : null}
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-faint" />
                  <input
                    type="search"
                    name="q"
                    defaultValue={query}
                    placeholder="Search courses"
                    aria-label="Search courses"
                    className="h-11 w-full rounded-xl border border-line-strong/80 bg-white pl-10 pr-3 text-sm shadow-[0_1px_2px_rgba(16,24,40,0.05)] outline-none transition placeholder:text-ink-faint focus:border-brand/50 focus:ring-4 focus:ring-brand/10"
                  />
                </div>
                <button type="submit" className={cn(buttonVariants(), "h-11 shrink-0")}>
                  Search
                </button>
              </form>
            </div>

            <div className="-mx-1 mt-8 flex gap-1 overflow-x-auto pb-1">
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
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "shrink-0 rounded-lg px-3.5 py-2 text-sm font-semibold transition",
                      active
                        ? "bg-ink text-white"
                        : "text-ink-soft hover:bg-paper hover:text-ink",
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
            {!BILLING_ENABLED && <Badge variant="amber">Free to join</Badge>}
          </div>

          {courses.length === 0 ? (
            <div className="mt-8 rounded-card border border-dashed border-line-strong bg-white p-14 text-center">
              {query || category !== "All" ? (
                <>
                  <h2 className="text-2xl font-bold">No courses found</h2>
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
                  <h2 className="text-2xl font-bold">Courses are on the way</h2>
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
