import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="container-narrow py-24 text-center">
        <p className="font-display text-7xl text-brand">404</p>
        <h1 className="mt-4 font-display text-3xl tracking-tight">
          This page went off-syllabus.
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
          The link may be broken, or the page may have moved. Try the catalog —
          that is where everything useful lives.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/courses" className={buttonVariants()}>
            Browse courses
          </Link>
          <Link
            href="/"
            className={buttonVariants({ variant: "outline" })}
          >
            Back home
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
