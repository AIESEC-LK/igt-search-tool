import Link from "next/link";
import { Building2, CalendarDays, Check, MapPin } from "lucide-react";
import { LOGISTICS_SHORT, salaryText } from "@/components/opportunities/labels";
import { bandInfo } from "@/lib/data/config";
import { type Filters, matchingSlots } from "@/lib/filters";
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
  const href = `/opportunities/${o.id}${returnTo ? `?back=${encodeURIComponent(returnTo)}` : ""}`;

  return (
    <article className="surface surface-link group relative flex flex-col rounded-lg p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">
            <span className="text-primary">{o.workField.name}</span>
            {o.entity && <> · {o.entity.name}</>}
          </p>
          <Heading className="mt-1 text-lg leading-snug font-semibold text-ink group-hover:text-primary">
            <Link
              href={href}
              className="outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring"
            >
              {o.title}
            </Link>
          </Heading>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="size-4" aria-hidden />
              {o.companyName}
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4" aria-hidden />
              {o.location}
            </span>
          </p>
        </div>

        <div className="text-right">
          <p className="text-sm font-semibold text-ink">
            {o.salary ? salaryText(o.salary) : <span className="font-medium text-subtle">Salary not listed</span>}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {first ? `${bandInfo(first.band).label} · ${weeksLabel(first.weeks)}` : bands.map((b) => bandInfo(b).label).join(" / ")}
          </p>
          {first && (
            <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
              <CalendarDays className="size-3.5" aria-hidden />
              {formatDate(first.start)}
              {openings > 0 && ` · ${plural(openings, "opening")}`}
            </p>
          )}
        </div>
      </div>

      {o.logistics.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-border pt-3 text-xs text-muted-foreground" aria-label="Provided">
          {o.logistics.map((key) => (
            <li key={key} className="inline-flex items-center gap-1">
              <Check className="size-3.5 text-included" aria-hidden />
              {LOGISTICS_SHORT[key]}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
