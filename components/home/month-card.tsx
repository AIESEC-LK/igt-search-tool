import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DURATION_BANDS } from "@/lib/data/config";
import { searchHref } from "@/lib/filters";
import { formatMonth, plural } from "@/lib/format";
import type { MonthSummary } from "@/lib/views";

const BAND_COLOUR = { short: "bg-[#7fdde2]", mid: "bg-brand", long: "bg-primary-strong" } as const;
const MAX_FIELDS = 3;

/** One month: internships and slots starting then, split by length, and the work fields on offer. */
export function MonthCard({ summary }: { summary: MonthSummary }) {
  const { month, bands, fields } = summary;
  const extra = fields.length - MAX_FIELDS;
  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-border bg-card p-5 transition-[border-color,box-shadow] duration-200 hover:border-brand/40 hover:shadow-[0_10px_30px_-18px_rgba(6,122,128,0.45)]">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-xl font-semibold text-ink">
          <Link href={searchHref({ months: [month] })} className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring">
            {formatMonth(month)}
          </Link>
        </h3>
        <ArrowRight className="mt-1.5 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden />
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-accent px-3 py-2.5">
          <dt className="text-xs font-medium text-accent-foreground">Internships</dt>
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
                <Link href={searchHref({ months: [month], durations: [b.key] })} className="text-ink hover:text-primary hover:underline">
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
        <p className="sr-only">Work fields</p>
        <ul className="relative z-10 flex flex-wrap gap-1.5 border-t border-border pt-3 text-xs">
          {fields.slice(0, MAX_FIELDS).map((f) => (
            <li key={f.slug}>
              <Link
                href={searchHref({ months: [month], fields: [f.slug] })}
                className="inline-flex rounded-md bg-muted px-2 py-1 font-medium text-ink hover:bg-accent hover:text-accent-foreground"
              >
                {f.name}
              </Link>
            </li>
          ))}
          {extra > 0 && <li className="px-1 py-1 font-medium text-muted-foreground">+{plural(extra, "more field")}</li>}
        </ul>
      </div>
    </article>
  );
}
