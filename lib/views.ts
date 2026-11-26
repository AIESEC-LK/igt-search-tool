import type { Dataset, DurationBand, Entity, ISODate, MonthKey, Opportunity, WorkField } from "@/types/domain";
import { addMonths, monthOf } from "@/lib/format";

export interface MonthSummary {
  month: MonthKey;
  /** Internships with at least one slot starting this month. */
  opportunities: number;
  /** Slots (intakes) starting this month. */
  slots: number;
  /** Open places across those slots. */
  openings: number;
  /** Slots per length group. */
  bands: Record<DurationBand, number>;
  /** Work fields with slots this month, most slots first. */
  fields: (WorkField & { count: number })[];
}

/** One card per month that has slots, from this month up to `horizon` months ahead. */
export function monthSummaries(dataset: Dataset, today: ISODate, horizon = 12): MonthSummary[] {
  const first = monthOf(today);
  const last = addMonths(first, horizon - 1);
  const byMonth = new Map<MonthKey, { opps: Set<string>; slots: number; openings: number; bands: Record<DurationBand, number>; fields: Map<string, WorkField & { count: number }> }>();

  for (const o of dataset.opportunities) {
    for (const slot of o.slots) {
      const month = monthOf(slot.start);
      if (month < first || month > last) continue;
      let entry = byMonth.get(month);
      if (!entry) {
        entry = { opps: new Set(), slots: 0, openings: 0, bands: { short: 0, mid: 0, long: 0 }, fields: new Map() };
        byMonth.set(month, entry);
      }
      entry.opps.add(o.id);
      entry.slots++;
      entry.openings += slot.openings;
      entry.bands[slot.band]++;
      const field = entry.fields.get(o.workField.slug) ?? { ...o.workField, count: 0 };
      field.count++;
      entry.fields.set(o.workField.slug, field);
    }
  }

  return [...byMonth.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, e]) => ({
      month,
      opportunities: e.opps.size,
      slots: e.slots,
      openings: e.openings,
      bands: e.bands,
      fields: [...e.fields.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    }));
}

export interface EntitySummary {
  entity: Entity;
  opportunities: number;
  openings: number;
}

export function entitySummaries(dataset: Dataset): EntitySummary[] {
  return dataset.entities.map((entity) => {
    const own = dataset.opportunities.filter((o) => o.entity?.slug === entity.slug);
    return {
      entity,
      opportunities: own.length,
      openings: own.reduce((sum, o) => sum + o.slots.reduce((s, slot) => s + slot.openings, 0), 0),
    };
  });
}

export interface FilterOptions {
  months: MonthKey[];
  fields: WorkField[];
  entities: Entity[];
}

export function filterOptions(dataset: Dataset): FilterOptions {
  const months = new Set(dataset.opportunities.flatMap((o) => o.slots.map((s) => monthOf(s.start))));
  return {
    months: [...months].sort(),
    fields: dataset.workFields,
    entities: dataset.entities,
  };
}

export const findOpportunity = (dataset: Dataset, id: string): Opportunity | undefined =>
  dataset.opportunities.find((o) => o.id === id);
