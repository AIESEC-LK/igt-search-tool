import Link from "next/link";
import { Building2, CalendarDays, CheckCircle2, Clock, MapPin, Users } from "lucide-react";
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
    <article className="glass-card group relative flex flex-col rounded-3xl p-6 focus-within:border-primary/50">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="rounded-full bg-accent px-2.5 py-0.5 text-primary">{o.workField.name}</span>
            {o.entity && <span className="rounded-full bg-muted px-2.5 py-0.5 text-muted-foreground">{o.entity.code}</span>}
          </div>
          <Heading className="mt-2 text-lg leading-snug font-bold text-ink group-hover:text-primary">
            <Link
              href={href}
              className="outline-none after:absolute after:inset-0 after:rounded-3xl focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring"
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
          <p className="text-sm font-bold text-ink">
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
        <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
          {o.logistics.map((key) => (
            <span
              key={key}
              className="inline-flex items-center gap-1 rounded-lg bg-included-soft px-2.5 py-1 text-xs font-medium text-included"
            >
              <CheckCircle2 className="size-3.5" aria-hidden />
              {LOGISTICS_SHORT[key]}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}
