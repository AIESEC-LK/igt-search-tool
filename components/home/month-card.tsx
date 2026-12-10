import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DURATION_BANDS } from "@/lib/data/config";
import { searchHref } from "@/lib/filters";
import { formatMonth, plural } from "@/lib/format";
import type { MonthSummary } from "@/lib/views";
import type { Programme } from "@/types/domain";

// Light to dark shades of the programme colour (set in app/globals.css).
const BAND_COLOUR = { short: "bg-band-short", mid: "bg-band-mid", long: "bg-band-long" } as const;
const MAX_FIELDS = 5;

/** One month: opportunities and slots starting then, split by length and by work field. */
export function MonthCard({ summary, programme }: { summary: MonthSummary; programme: Programme }) {
  const { month, bands, fields } = summary;
  const shown = fields.slice(0, MAX_FIELDS);
  const hidden = fields.slice(MAX_FIELDS);
  const hiddenCount = hidden.reduce((sum, f) => sum + f.count, 0);

  return (
    <article className="surface surface-link group relative flex h-full flex-col rounded-lg p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold text-ink">
          <Link
            href={searchHref({ programme, months: [month] })}
            className="outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring"
          >
            {formatMonth(month)}
          </Link>
        </h3>
        <ArrowRight className="mt-1 size-4 shrink-0 text-subtle group-hover:text-primary" aria-hidden />
      </div>

      <dl className="mt-3 flex gap-8">
        <div>
          <dt className="text-xs text-muted-foreground">Opportunities</dt>
          <dd className="text-2xl font-semibold text-ink tabular-nums">{summary.opportunities}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Slots</dt>
          <dd className="text-2xl font-semibold text-ink tabular-nums">{summary.slots}</dd>
        </div>
      </dl>

      <div className="mt-4">
        <div className="flex h-1.5 gap-px overflow-hidden rounded-sm bg-muted" aria-hidden>
          {DURATION_BANDS.map((b) =>
            bands[b.key] ? <span key={b.key} className={BAND_COLOUR[b.key]} style={{ width: `${(bands[b.key] / summary.slots) * 100}%` }} /> : null,
          )}
        </div>
        <ul className="relative z-10 mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-sm" aria-label="Slots by length">
          {DURATION_BANDS.map((b) => (
            <li key={b.key} className="inline-flex items-center gap-1.5">
              <span aria-hidden className={`size-2 rounded-sm ${BAND_COLOUR[b.key]}`} />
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
        <p id={`fields-${month}`} className="border-t border-border pt-3 text-xs text-muted-foreground">
          Opportunities by work field
        </p>
        <ul className="relative z-10 mt-1 text-sm" aria-labelledby={`fields-${month}`}>
          {shown.map((f) => (
            <li key={f.slug}>
              <Link
                href={searchHref({ programme, months: [month], fields: [f.slug] })}
                className="-mx-1.5 flex items-center justify-between gap-3 rounded-sm px-1.5 py-1 text-ink hover:bg-muted hover:text-primary"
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
