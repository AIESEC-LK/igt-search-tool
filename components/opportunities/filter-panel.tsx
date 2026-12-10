"use client";

import { useId, useState } from "react";
import { EntityMark } from "@/components/entities/entity-logo";
import { DURATION_BANDS } from "@/lib/data/config";
import type { FacetCounts, Filters } from "@/lib/filters";
import { formatMonth } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { FilterOptions } from "@/lib/views";

interface FilterPanelProps {
  filters: Filters;
  options: FilterOptions;
  counts: FacetCounts;
  onChange: (patch: Partial<Filters>) => void;
}

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  const id = useId();
  return (
    <fieldset className="border-t border-border pt-5 first:border-t-0 first:pt-0" aria-describedby={hint ? id : undefined}>
      <legend className="text-sm font-semibold text-ink">{title}</legend>
      {hint && (
        <p id={id} className="mt-0.5 text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      <div className="mt-3 space-y-1">{children}</div>
    </fieldset>
  );
}

function Option({ checked, onChange, count, children }: { checked: boolean; onChange: () => void; count: number | undefined; children: React.ReactNode }) {
  const disabled = !checked && !count;
  return (
    <label
      className={cn(
        "flex min-h-10 cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-sm text-ink transition-colors hover:bg-muted",
        disabled && "cursor-default text-subtle hover:bg-transparent",
      )}
    >
      <input type="checkbox" className="size-4 shrink-0 accent-[var(--primary)]" checked={checked} onChange={onChange} disabled={disabled} />
      <span className="flex min-w-0 flex-1 items-center gap-2">{children}</span>
      <span className="text-xs text-muted-foreground tabular-nums">{count ?? 0}</span>
    </label>
  );
}

function LongList<T>({ items, render, initial = 6 }: { items: T[]; render: (item: T) => React.ReactNode; initial?: number }) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? items : items.slice(0, initial);
  return (
    <>
      {shown.map(render)}
      {items.length > initial && (
        <button type="button" onClick={() => setExpanded(!expanded)} className="mt-1 ml-2 text-sm font-semibold text-primary hover:underline" aria-expanded={expanded}>
          {expanded ? "Show fewer" : `Show all ${items.length}`}
        </button>
      )}
    </>
  );
}

export function FilterPanel({ filters, options, counts, onChange }: FilterPanelProps) {
  return (
    <div className="glass-card space-y-5 rounded-3xl p-5">
      <Section title="Start month">
        <LongList
          items={options.months}
          render={(month) => (
            <Option
              key={month}
              checked={filters.months.includes(month)}
              onChange={() => onChange({ months: toggle(filters.months, month).sort() })}
              count={counts.months.get(month)}
            >
              {formatMonth(month)}
            </Option>
          )}
        />
      </Section>

      <Section title="Work field">
        <LongList
          items={options.fields}
          render={(field) => (
            <Option
              key={field.slug}
              checked={filters.fields.includes(field.slug)}
              onChange={() => onChange({ fields: toggle(filters.fields, field.slug) })}
              count={counts.fields.get(field.slug)}
            >
              <span className="leading-snug">{field.name}</span>
            </Option>
          )}
          initial={8}
        />
      </Section>

      <Section title="Duration">
        {DURATION_BANDS.map((band) => (
          <Option
            key={band.key}
            checked={filters.durations.includes(band.key)}
            onChange={() => onChange({ durations: DURATION_BANDS.map((b) => b.key).filter((k) => toggle(filters.durations, band.key).includes(k)) })}
            count={counts.durations.get(band.key)}
          >
            <span className="leading-snug">
              {band.label} <span className="text-muted-foreground">· {band.range}</span>
            </span>
          </Option>
        ))}
      </Section>

      <Section title="Entity">
        {options.entities.map((entity) => (
          <Option
            key={entity.slug}
            checked={filters.entities.includes(entity.slug)}
            onChange={() => onChange({ entities: toggle(filters.entities, entity.slug) })}
            count={counts.entities.get(entity.slug)}
          >
            <EntityMark team={entity} size={22} className="rounded-md" />
            <span className="leading-snug">{entity.name.replace(/^AIESEC in /, "")}</span>
          </Option>
        ))}
      </Section>
    </div>
  );
}
