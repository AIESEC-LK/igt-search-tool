import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
import { EntityLogoPanel } from "@/components/entities/entity-logo";
import { HeroSearch } from "@/components/home/hero-search";
import { MonthCard } from "@/components/home/month-card";
import { Testimonials } from "@/components/home/testimonials";
import { SampleNotice } from "@/components/states/sample-notice";
import { SourceUnavailable } from "@/components/states/source-unavailable";
import { loadDataset } from "@/lib/data/load";
import { searchHref } from "@/lib/filters";
import { plural, todayISO } from "@/lib/format";
import { testimonials } from "@/lib/people";
import { entitySummaries, filterOptions, monthSummaries } from "@/lib/views";

export default async function HomePage() {
  const result = await loadDataset();
  if (!result.ok) return <SourceUnavailable />;
  const { dataset } = result;
  const months = monthSummaries(dataset, todayISO());
  const entities = entitySummaries(dataset);
  const quotes = testimonials(dataset.isSample);

  return (
    <>
      {dataset.isSample && <SampleNotice />}
      <section className="relative pt-10 pb-8 sm:pt-14 sm:pb-12">
        <div className="container-page">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-200/80 bg-white/80 px-4 py-1.5 text-xs font-semibold tracking-wide text-primary shadow-sm backdrop-blur">
              <span className="size-1.5 rounded-full bg-brand" aria-hidden />
              AIESEC Global Talent · Sri Lanka
            </span>
            <h1 className="mt-4 text-[2.4rem] leading-[1.08] font-semibold text-ink sm:text-5xl lg:text-[3.5rem]">
              Find your internship in{" "}
              <span className="bg-gradient-to-r from-[#0cb9c1] to-[#067a80] bg-clip-text text-transparent">
                Sri Lanka.
              </span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
              Paid professional internships with companies across the island. Pick a month, a field and how long you want to stay.
            </p>
          </div>
          <div className="mt-10">
            <HeroSearch options={filterOptions(dataset)} />
          </div>
        </div>
      </section>

      <Section
        id="months"
        title="Internships by month"
        intro="When each internship can start. Slots are the intakes; one internship can have several."
        action={
          <Link href="/opportunities" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
            See all {plural(dataset.opportunities.length, "internship")}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        }
      >
        {months.length > 0 ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {months.map((m) => (
              <li key={m.month}>
                <MonthCard summary={m} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="flex items-center gap-2.5 rounded-2xl border border-dashed border-input p-6 text-muted-foreground">
            <CalendarDays className="size-5" aria-hidden />
            No upcoming slots are listed right now. Check back soon.
          </p>
        )}
      </Section>

      <Section id="entities" title="Browse by entity" intro="The AIESEC entities in Sri Lanka that host Global Talent interns.">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {entities.map(({ entity, opportunities, openings }) => (
            <li key={entity.slug}>
              <Link
                href={searchHref({ entities: [entity.slug] })}
                className="glass-card group flex h-full flex-col gap-4 rounded-3xl p-3 pb-4"
              >
                <EntityLogoPanel team={entity} />
                <span className="flex items-end justify-between gap-2 px-1">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-ink group-hover:text-primary">{entity.name.replace(/^AIESEC in /, "")}</span>
                    <span className="block text-sm text-muted-foreground">
                      {plural(opportunities, "internship")}
                      {openings > 0 && ` · ${plural(openings, "opening")}`}
                    </span>
                  </span>
                  <ArrowRight className="mb-0.5 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {quotes.length > 0 && (
        <Section id="testimonials" title="From past interns" intro="What Global Talent interns say about their time in Sri Lanka.">
          <Testimonials items={quotes} />
        </Section>
      )}
    </>
  );
}

function Section({
  id,
  title,
  intro,
  tinted,
  action,
  children,
}: {
  id: string;
  title: string;
  intro?: string;
  tinted?: boolean;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={`scroll-mt-20 py-16 sm:py-20 ${tinted ? "border-y border-border bg-paper" : ""}`}>
      <div className="container-page">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id={`${id}-heading`} className="text-3xl font-semibold text-ink">
              {title}
            </h2>
            {intro && <p className="mt-2 max-w-2xl text-muted-foreground">{intro}</p>}
          </div>
          {action}
        </div>
        {children}
      </div>
    </section>
  );
}
