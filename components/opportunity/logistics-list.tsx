import { ExternalLink } from "lucide-react";
import { LOGISTICS_ICON } from "@/components/opportunities/labels";
import { cn } from "@/lib/utils";
import type { Coverage, LogisticsItem } from "@/types/domain";

const COVERAGE: Record<Coverage, { label: string; className: string }> = {
  covered: { label: "Paid by the company", className: "bg-included-soft text-included" },
  partly_covered: { label: "Partly paid by the company", className: "bg-accent text-accent-foreground" },
  not_covered: { label: "Arranged for you, you pay", className: "bg-muted text-ink" },
};

/** The logistics that exist for this internship. Only filled-in lines are shown. */
export function LogisticsList({ items }: { items: LogisticsItem[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((item) => {
        const Icon = LOGISTICS_ICON[item.key];
        const coverage = item.coverage ? COVERAGE[item.coverage] : null;
        return (
          <li key={item.key} className="flex flex-col gap-3 rounded-2xl border border-included/20 bg-card p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-included-soft text-included">
                <Icon className="size-5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-sans text-base font-semibold text-ink">{item.label}</h3>
                {coverage && <span className={cn("mt-1 inline-flex rounded-md px-2 py-0.5 text-xs font-semibold", coverage.className)}>{coverage.label}</span>}
              </div>
            </div>
            {item.details.length > 0 && (
              <ul className="space-y-1 text-sm leading-relaxed text-muted-foreground">
                {item.details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            )}
            {item.link && (
              <a href={item.link.url} target="_blank" rel="noopener noreferrer" className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
                {item.link.label}
                <ExternalLink className="size-3.5" aria-hidden />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}
