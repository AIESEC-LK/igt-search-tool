import Link from "next/link";
import { ArrowRight } from "lucide-react";

/** Placeholder landing page; the search, month cards and entity shortcuts come next. */
export default function HomePage() {
  return (
    <section className="container-page py-16 sm:py-24">
      <h1 className="max-w-3xl text-[2.4rem] leading-[1.08] font-semibold text-ink sm:text-5xl lg:text-[3.5rem]">
        Find your internship in Sri Lanka.
      </h1>
      <p className="mt-6 max-w-md text-lg text-muted-foreground">Professional internships with AIESEC Global Talent.</p>
      <Link
        href="/opportunities"
        className="mt-9 inline-flex h-12 items-center gap-2 rounded-xl bg-primary px-6 font-semibold text-white hover:bg-primary-strong"
      >
        Search internships
        <ArrowRight className="size-4" aria-hidden />
      </Link>
    </section>
  );
}
