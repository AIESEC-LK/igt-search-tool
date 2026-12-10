import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DURATION_BANDS } from "@/lib/data/config";
import { searchHref } from "@/lib/filters";
import { formatMonth, plural } from "@/lib/format";
import type { MonthSummary } from "@/lib/views";
import type { Programme } from "@/types/domain";

// Fixed teal shades (light to dark) so Short, Mid and Long read the same in light and dark mode.
const BAND_COLOUR = { short: "bg-[#7fdde2]", mid: "bg-[#0cb9c1]", long: "bg-[#067a80]" } as const;
const MAX_FIELDS = 5;

/** One month: opportunities and slots starting then, split by length and by work field. */
export function MonthCard({ summary, programme }: { summary: MonthSummary; programme: Programme }) {
  const { month, bands, fields } = summary;
  const shown = fields.slice(0, MAX_FIELDS);
  const hidden = fields.slice(MAX_FIELDS);
  const hiddenCount = hidden.reduce((sum, f) => sum + f.count, 0);
  return (
    <article className="glass-card group relative flex h-full flex-col rounded-3xl p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-xl font-semibold text-ink">
          <Link href={searchHref({ programme, months: [month] })} className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring">
            {formatMonth(month)}
          </Link>
        </h3>
        <ArrowRight className="mt-1.5 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden />
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-accent px-3 py-2.5">
          <dt className="text-xs font-medium text-accent-foreground">Opportunities</dt>
          <dd className="text-2xl font-semibold text-ink tabular-nums">{summary.opportunities}</dd>
        </div>
        <div className="rounded-xl bg-muted px-3 py-2.5">
          <dt className="text-xs font-medium text-muted-foreground">Slots</dt>
          <dd className="text-2xl font-semibold text-ink tabular-nums">{summary.slots}</dd>
        </div>
      </dl>

      <div className="mt-4">
        <div className="flex h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
          {DURATION_BANDS.map((b) =>
            bands[b.key] ? <span key={b.key} className={BAND_COLOUR[b.key]} style={{ width: `${(bands[b.key] / summary.slots) * 100}%` }} /> : null,
          )}
        </div>
        <ul className="relative z-10 mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-sm" aria-label="Slots by length">
          {DURATION_BANDS.map((b) => (
            <li key={b.key} className="inline-flex items-center gap-1.5">
              <span aria-hidden className={`size-2.5 rounded-full ${BAND_COLOUR[b.key]}`} />
              {bands[b.key] ? (
                <Link href={searchHref({ programme, months: [month], durations: [b.key] })} className="text-ink hover:text-primary hover:underline">
                  {b.label} <span className="font-semibold tabular-nums">{bands[b.key]}</span>
                </Link>
              ) : (
                <span className="text-subtle">
                  {b.label} <span className="tabular-nums">0</span>
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-auto pt-4">
        <p id={`fields-${month}`} className="border-t border-border pt-3 text-xs font-medium text-muted-foreground">
          Opportunities by work field
        </p>
        <ul className="relative z-10 mt-1.5 space-y-0.5 text-sm" aria-labelledby={`fields-${month}`}>
          {shown.map((f) => (
            <li key={f.slug}>
              <Link
                href={searchHref({ programme, months: [month], fields: [f.slug] })}
                className="-mx-2 flex items-center justify-between gap-3 rounded-md px-2 py-1 text-ink hover:bg-accent hover:text-accent-foreground"
              >
                <span className="truncate">{f.name}</span>
                <span className="font-semibold tabular-nums">{f.count}</span>
              </Link>
            </li>
          ))}
          {hidden.length > 0 && (
            <li className="flex items-center justify-between gap-3 py-1 text-muted-foreground">
              <span>+{plural(hidden.length, "more field")}</span>
              <span className="tabular-nums">{hiddenCount}</span>
            </li>
          )}
        </ul>
      </div>
    </article>
  );
}
