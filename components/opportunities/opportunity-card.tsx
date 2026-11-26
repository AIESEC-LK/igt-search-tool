import Link from "next/link";
import { ArrowRight, CalendarDays, Clock, MapPin, Users, Wallet } from "lucide-react";
import { LOGISTICS_ICON, LOGISTICS_SHORT, salaryText } from "@/components/opportunities/labels";
import { bandInfo } from "@/lib/data/config";
import { type Filters, matchingSlots, nextDeadline } from "@/lib/filters";
import { formatDate, plural, weeksLabel } from "@/lib/format";
import type { OpportunitySummary } from "@/lib/summary";

interface OpportunityCardProps {
  opportunity: OpportunitySummary;
  filters?: Pick<Filters, "months" | "durations">;
  /** Query string to carry back from the detail page. */
  returnTo?: string;
  headingLevel?: "h2" | "h3";
}

export function OpportunityCard({ opportunity: o, filters, returnTo, headingLevel: Heading = "h3" }: OpportunityCardProps) {
  const criteria = filters ?? { months: [], durations: [] };
  const slots = matchingSlots(o, criteria);
  const first = slots[0];
  const openings = slots.reduce((sum, s) => sum + s.openings, 0);
  const bands = [...new Set(slots.map((s) => s.band))];
  const deadline = nextDeadline(o, criteria);
  const href = `/opportunities/${o.id}${returnTo ? `?back=${encodeURIComponent(returnTo)}` : ""}`;

  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-border bg-card p-5 transition-[box-shadow,border-color] duration-200 focus-within:border-primary/50 hover:border-brand/40 hover:shadow-[0_12px_32px_-16px_rgba(6,122,128,0.35)]">
      <span aria-hidden className="absolute inset-x-5 top-0 h-[3px] rounded-b-full bg-brand" />
      <ul className="flex flex-wrap gap-1.5 text-xs" aria-label="Category and length">
        <li className="rounded-md bg-accent px-2 py-1 font-semibold text-accent-foreground">{o.workField.name}</li>
        {bands.map((band) => (
          <li key={band} className="rounded-md bg-muted px-2 py-1 font-medium text-ink">
            {bandInfo(band).label}
          </li>
        ))}
      </ul>

      <Heading className="mt-3 text-lg leading-snug font-semibold text-ink">
        <Link
          href={href}
          className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring"
        >
          {o.title}
        </Link>
      </Heading>
      <p className="mt-0.5 text-sm text-muted-foreground">{o.companyName}</p>

      <div className="mt-4 space-y-2 text-sm">
        <p className="flex items-start gap-2 text-ink">
          <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
          <span>
            {o.location}
            {o.entity && <span className="text-muted-foreground"> · {o.entity.name}</span>}
          </span>
        </p>
        <p className="flex items-start gap-2 text-ink">
          <Wallet className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
          {o.salary ? <span className="font-semibold">{salaryText(o.salary)}</span> : <span className="text-muted-foreground">Salary not listed</span>}
        </p>
        {first ? (
          <p className="flex items-start gap-2 text-ink">
            <CalendarDays className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
            <span>
              <span className="text-muted-foreground">Starts </span>
              <span className="font-semibold">{formatDate(first.start)}</span>
              <span className="text-muted-foreground"> · {weeksLabel(first.weeks)}</span>
              {slots.length > 1 && <span className="text-muted-foreground"> · +{plural(slots.length - 1, "more slot")}</span>}
            </span>
          </p>
        ) : (
          <p className="flex items-start gap-2 text-muted-foreground">
            <CalendarDays className="mt-0.5 size-4 shrink-0" aria-hidden />
            Dates not listed
          </p>
        )}
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
          {openings > 0 && (
            <span className="inline-flex items-center gap-2">
              <Users className="size-4 shrink-0" aria-hidden />
              {plural(openings, "opening")}
            </span>
          )}
          {deadline && (
            <span className="inline-flex items-center gap-2">
              <Clock className="size-4 shrink-0" aria-hidden />
              Apply by {formatDate(deadline)}
            </span>
          )}
        </p>
      </div>

      {o.logistics.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-1.5 text-xs" aria-label="Logistics">
          {o.logistics.map((key) => {
            const Icon = LOGISTICS_ICON[key];
            return (
              <li key={key} className="inline-flex items-center gap-1 rounded-md bg-included-soft px-2 py-1 font-medium text-included">
                <Icon className="size-3.5" aria-hidden />
                {LOGISTICS_SHORT[key]}
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-auto flex items-center gap-1 pt-5 text-sm font-semibold text-primary" aria-hidden>
        View details
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
      </p>
    </article>
  );
}
