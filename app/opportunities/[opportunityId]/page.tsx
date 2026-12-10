import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Building2, CalendarDays, Clock, ExternalLink, Globe, Hourglass, MapPin, Receipt, Users, Wallet } from "lucide-react";
import { PersonDetails } from "@/components/contact/person-details";
import { EntityMark } from "@/components/entities/entity-logo";
import { salaryText } from "@/components/opportunities/labels";
import { FeeCard } from "@/components/opportunity/fee-card";
import { LogisticsList } from "@/components/opportunity/logistics-list";
import { ShowMoreList } from "@/components/opportunity/show-more-list";
import { SlotsTable } from "@/components/opportunity/slots-table";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { SampleNotice } from "@/components/states/sample-notice";
import { SourceUnavailable } from "@/components/states/source-unavailable";
import { bandInfo, PAY_FREQUENCY_LABEL, PROGRAMMES } from "@/lib/data/config";
import { loadDataset } from "@/lib/data/load";
import { parseFilters, searchHref, toSearchParams } from "@/lib/filters";
import { formatDate, formatMoney, plural, weeksLabel } from "@/lib/format";
import { contactForEntity, hasDetails } from "@/lib/people";
import { findOpportunity } from "@/lib/views";
import type { Opportunity, Requirement } from "@/types/domain";

export async function generateMetadata({ params }: PageProps<"/opportunities/[opportunityId]">): Promise<Metadata> {
  const result = await loadDataset();
  const o = result.ok ? findOpportunity(result.dataset, (await params).opportunityId) : undefined;
  return o
    ? { title: o.title, description: `${PROGRAMMES[o.programme].name}: ${o.title} at ${o.company.name}, ${o.location}` }
    : { title: "Opportunity not found" };
}

function ApplyButton({ opportunity, isSample, className }: { opportunity: Opportunity; isSample: boolean; className?: string }) {
  const base = `inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 font-semibold ${className ?? ""}`;
  if (!opportunity.applicationUrl) {
    return (
      <span role="link" aria-disabled="true" className={`${base} cursor-not-allowed bg-muted text-muted-foreground`} title={isSample ? "Sample listing" : "No application link yet"}>
        Apply
      </span>
    );
  }
  return (
    <a href={opportunity.applicationUrl} target="_blank" rel="noopener noreferrer" className={`${base} bg-gradient-to-r from-[#0cb9c1] to-[#067a80] text-white shadow-md shadow-cyan-500/20 transition hover:scale-[1.01]`}>
      Apply now
      <ExternalLink className="size-4" aria-hidden />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="glass-card scroll-mt-28 rounded-3xl p-6 sm:p-7">
      <h2 id={id} className="mb-4 text-xl font-bold text-ink">
        {title}
      </h2>
      {children}
    </section>
  );
}

function SubHeading({ children }: { children: React.ReactNode }) {
  return <h3 className="mb-3 font-sans text-base font-semibold text-ink">{children}</h3>;
}

function RequirementList({ title, items }: { title: string; items: Requirement[] }) {
  if (!items.length) return null;
  return (
    <div>
      <SubHeading>{title}</SubHeading>
      <ul className="flex flex-wrap gap-2">
        {items.map((r) => (
          <li key={r.name} className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-sm text-ink">
            <span className="font-medium">{r.name}</span>
            {r.level && <span className="text-muted-foreground">· {r.level}</span>}
            <span className={r.required ? "text-xs font-semibold text-primary" : "text-xs text-muted-foreground"}>{r.required ? "Required" : "Preferred"}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Fact({ icon: Icon, label, children }: { icon: typeof MapPin; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
      <div className="min-w-0">
        <dt className="text-muted-foreground">{label}</dt>
        <dd className="font-semibold text-ink">{children}</dd>
      </div>
    </div>
  );
}

export default async function OpportunityPage({ params, searchParams }: PageProps<"/opportunities/[opportunityId]">) {
  const [{ opportunityId }, query, result] = await Promise.all([params, searchParams, loadDataset()]);
  if (!result.ok) return <SourceUnavailable />;
  const { dataset } = result;
  const o = findOpportunity(dataset, opportunityId);
  if (!o) notFound();

  const back = typeof query.back === "string" ? toSearchParams(parseFilters(new URLSearchParams(query.back))).toString() : null;
  // Back to the visitor's own search, or to this opportunity's programme when they came from elsewhere.
  const resultsHref = back !== null ? `/opportunities${back ? `?${back}` : ""}` : searchHref({ programme: o.programme });
  const contact = contactForEntity(o.entity?.slug);
  const openings = o.slots.reduce((sum, s) => sum + s.openings, 0);
  const weeks = o.slots.map((s) => s.weeks);
  const bands = [...new Set(o.slots.map((s) => s.band))];
  const deadlines = o.slots.map((s) => s.applyBefore).filter((d): d is string => d !== null).sort();
  const deadline = deadlines[0] ?? o.applicationsClose;
  const hours = o.workingHours;

  const nav = [
    { id: "role", label: "Role" },
    { id: "salary", label: "Salary" },
    { id: "fee", label: "Fee" },
    { id: "slots", label: "Slots" },
    ...(o.logistics.length ? [{ id: "logistics", label: "Logistics" }] : []),
    { id: "requirements", label: "Requirements" },
    { id: "company", label: "Company" },
  ];

  return (
    <div className="pb-24 lg:pb-0">
      {dataset.isSample && <SampleNotice />}
      <div className="border-b border-border bg-gradient-to-b from-accent/60 to-paper">
        <div className="container-page py-6 sm:py-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Opportunities", href: resultsHref }, { label: o.title }]} />
            {back !== null && (
              <Link href={resultsHref} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
                <ArrowLeft className="size-4" aria-hidden />
                Back to your results
              </Link>
            )}
          </div>
          <ul className="mt-6 flex flex-wrap gap-1.5 text-xs" aria-label="Programme, work field and length">
            <li className="rounded-md bg-primary px-2 py-1 font-semibold text-primary-foreground">{PROGRAMMES[o.programme].name}</li>
            <li className="rounded-md bg-card px-2 py-1 font-semibold text-accent-foreground ring-1 ring-brand/30">{o.workField.name}</li>
            {bands.map((b) => (
              <li key={b} className="rounded-md bg-card px-2 py-1 font-medium text-ink ring-1 ring-border">
                {bandInfo(b).label} · {bandInfo(b).range}
              </li>
            ))}
          </ul>
          <h1 className="mt-3 text-3xl leading-tight font-semibold text-ink sm:text-[2.6rem]">{o.title}</h1>
          <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="size-4" aria-hidden />
              <a href="#company" className="font-medium text-ink hover:text-primary hover:underline">
                {o.company.name}
              </a>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4" aria-hidden />
              {o.location}
            </span>
            {o.entity && (
              <span className="inline-flex items-center gap-2">
                <EntityMark team={o.entity} size={28} className="rounded-md" />
                {o.entity.name}
              </span>
            )}
          </p>
        </div>
      </div>

      <nav aria-label="On this page" className="sticky top-[5.25rem] z-30 border-b border-border/80 bg-card/90 backdrop-blur-xl">
        <ul className="container-page flex gap-1 overflow-x-auto py-2 text-sm font-medium">
          {nav.map((n) => (
            <li key={n.id}>
              <a href={`#${n.id}`} className="block rounded-full px-3 py-1.5 whitespace-nowrap text-muted-foreground hover:bg-muted hover:text-ink">
                {n.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="container-page grid gap-12 py-12 lg:grid-cols-[1fr_22rem] lg:gap-16">
        <div className="min-w-0 space-y-14">
          <Section id="role" title="Role">
            <div className="space-y-8">
              {o.description ? (
                <p className="text-[0.95rem] leading-relaxed whitespace-pre-line text-ink">{o.description}</p>
              ) : (
                <p className="text-muted-foreground">No description has been added yet.</p>
              )}
              {o.responsibilities.length > 0 && (
                <div>
                  <SubHeading>Responsibilities</SubHeading>
                  <ShowMoreList items={o.responsibilities} />
                </div>
              )}
              {o.learningPoints.length > 0 && (
                <div>
                  <SubHeading>What you&rsquo;ll learn</SubHeading>
                  <ShowMoreList items={o.learningPoints} />
                </div>
              )}
              {hours && (
                <div>
                  <SubHeading>Working hours</SubHeading>
                  <dl className="grid gap-3 sm:grid-cols-3">
                    {hours.hoursPerWeek && (
                      <div className="rounded-xl bg-muted/70 px-4 py-3">
                        <dt className="text-xs text-muted-foreground">Per week</dt>
                        <dd className="font-semibold text-ink">{plural(hours.hoursPerWeek, "hour")}</dd>
                      </div>
                    )}
                    {hours.daysPerWeek && (
                      <div className="rounded-xl bg-muted/70 px-4 py-3">
                        <dt className="text-xs text-muted-foreground">Days</dt>
                        <dd className="font-semibold text-ink">{plural(hours.daysPerWeek, "day")} a week</dd>
                      </div>
                    )}
                    {hours.schedule && (
                      <div className="rounded-xl bg-muted/70 px-4 py-3">
                        <dt className="text-xs text-muted-foreground">Daily hours</dt>
                        <dd className="font-semibold text-ink">{hours.schedule}</dd>
                      </div>
                    )}
                  </dl>
                  {hours.note && <p className="mt-3 text-sm text-muted-foreground">{hours.note}</p>}
                </div>
              )}
            </div>
          </Section>

          <Section id="salary" title="Salary">
            {o.salary ? (
              <div className="grid gap-3 rounded-2xl border border-border bg-card p-5 sm:grid-cols-3">
                <div>
                  <p className="text-sm text-muted-foreground">Amount</p>
                  <p className="mt-1 text-3xl font-semibold text-ink tabular-nums">{o.salary.amount.toLocaleString("en-GB")}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Currency</p>
                  <p className="mt-1 text-xl font-semibold text-ink">{o.salary.currency}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Paid</p>
                  <p className="mt-1 text-xl font-semibold text-ink">{o.salary.frequency ? PAY_FREQUENCY_LABEL[o.salary.frequency].label : "Not listed"}</p>
                </div>
              </div>
            ) : (
              <p className="flex gap-3 rounded-2xl border border-dashed border-input bg-card p-5 text-sm text-muted-foreground">
                <Wallet className="mt-0.5 size-5 shrink-0" aria-hidden />
                No salary is listed. Ask the entity what the allowance is.
              </p>
            )}
          </Section>

          <Section id="fee" title="Fee">
            <FeeCard fee={o.fee} />
          </Section>

          <Section id="slots" title="Slots">
            {o.slots.length ? (
              <SlotsTable slots={o.slots} />
            ) : (
              <p className="rounded-2xl border border-dashed border-input bg-card p-5 text-sm text-muted-foreground">No upcoming slots are listed. Contact the entity for dates.</p>
            )}
            {o.applicationsClose && (
              <p className="mt-3 text-sm text-muted-foreground">Applications for this opportunity close on {formatDate(o.applicationsClose)}.</p>
            )}
          </Section>

          {o.logistics.length > 0 && (
            <Section id="logistics" title="Logistics">
              <LogisticsList items={o.logistics} />
            </Section>
          )}

          <Section id="requirements" title="Requirements">
              <div className="space-y-6">
                <RequirementList title="Languages" items={o.languages} />
                <div>
                  <SubHeading>Nationalities</SubHeading>
                  {o.nationalities.length ? (
                    <ul className="flex flex-wrap gap-2">
                      {o.nationalities.map((n) => (
                        <li key={n} className="rounded-lg border border-border bg-card px-3 py-1.5 text-sm font-medium text-ink">
                          {n}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">No nationality requirement is listed.</p>
                  )}
                </div>
                <RequirementList title="Skills" items={o.skills} />
                <RequirementList title="Study background" items={o.backgrounds} />
              </div>
            </Section>

          <Section id="company" title="Company">
            <div className="space-y-4 rounded-2xl border border-border bg-card p-5">
              <div className="flex items-start gap-3">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <Building2 className="size-6" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-lg font-semibold text-ink">{o.company.name}</p>
                  {(o.company.industry || o.company.size) && (
                    <p className="text-sm text-muted-foreground">{[o.company.industry, o.company.size].filter(Boolean).join(" · ")}</p>
                  )}
                </div>
              </div>
              {o.company.about && <p className="text-sm leading-relaxed whitespace-pre-line text-ink">{o.company.about}</p>}
              {o.company.website && (
                <a href={o.company.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
                  <Globe className="size-4" aria-hidden />
                  Company website
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              )}
            </div>
          </Section>
        </div>

        <aside className="order-first lg:sticky lg:top-36 lg:order-none lg:self-start" aria-label="Summary">
          <div className="glass-panel space-y-5 rounded-3xl p-6">
            <dl className="space-y-4 text-sm">
              <Fact icon={Wallet} label="Salary">
                {o.salary ? salaryText(o.salary) : <span className="font-normal text-muted-foreground">Not listed</span>}
              </Fact>
              <Fact icon={Receipt} label="Participation fee">
                {o.fee ? formatMoney(o.fee) : <span className="font-normal text-muted-foreground">Not listed</span>}
              </Fact>
              {o.slots[0] && (
                <Fact icon={CalendarDays} label="Next start">
                  {formatDate(o.slots[0].start)}
                  {o.slots.length > 1 && (
                    <a href="#slots" className="ml-1.5 font-normal text-primary hover:underline">
                      +{plural(o.slots.length - 1, "more slot")}
                    </a>
                  )}
                </Fact>
              )}
              {weeks.length > 0 && (
                <Fact icon={Hourglass} label="Duration">
                  {Math.min(...weeks) === Math.max(...weeks) ? weeksLabel(weeks[0]) : `${Math.min(...weeks)}–${Math.max(...weeks)} weeks`}
                </Fact>
              )}
              {openings > 0 && (
                <Fact icon={Users} label="Openings">
                  {openings}
                </Fact>
              )}
              {deadline && (
                <Fact icon={Clock} label="Apply before">
                  {formatDate(deadline)}
                </Fact>
              )}
            </dl>

            <div className="space-y-2 border-t border-border pt-5">
              <ApplyButton opportunity={o} isSample={dataset.isSample} className="w-full" />
              {!o.applicationUrl && (
                <p className="text-center text-xs text-muted-foreground">
                  {dataset.isSample ? "Sample listing: the apply link appears once live data is connected." : "No application link yet. Contact the entity to apply."}
                </p>
              )}
            </div>

            {o.entity && (
              <div className="space-y-3 border-t border-border pt-5">
                <p className="text-sm font-semibold text-ink">Questions? Ask {o.entity.name}</p>
                {contact && hasDetails(contact.lcvp) ? (
                  <PersonDetails person={contact.lcvp} />
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Their iGT contact hasn&rsquo;t been added yet.{" "}
                    <Link href="/contact" className="font-semibold text-primary hover:underline">
                      See all contacts
                    </Link>
                  </p>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-paper/95 p-3 backdrop-blur lg:hidden">
        <div className="container-page flex items-center gap-3 px-0">
          <div className="min-w-0 flex-1 text-sm">
            <p className="truncate font-semibold text-ink">{o.title}</p>
            <p className="truncate text-muted-foreground">{o.salary ? salaryText(o.salary) : o.company.name}</p>
          </div>
          <ApplyButton opportunity={o} isSample={dataset.isSample} className="shrink-0 px-5" />
        </div>
      </div>
    </div>
  );
}
