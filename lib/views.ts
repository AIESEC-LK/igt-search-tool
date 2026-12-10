import type { Dataset, DurationBand, Entity, ISODate, MonthKey, Opportunity, Programme, Slot, WorkField } from "@/types/domain";
import { addMonths, monthOf } from "@/lib/format";

export interface MonthSummary {
  month: MonthKey;
  /** Opportunities with at least one slot starting this month. */
  opportunities: number;
  /** Slots (intakes) starting this month. */
  slots: number;
  /** Open places across those slots. */
  openings: number;
  /** Slots per length group. */
  bands: Record<DurationBand, number>;
  /** Work fields with opportunities starting this month; count = opportunities, most first. */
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
      if (!entry.opps.has(o.id)) {
        entry.opps.add(o.id);
        const field = entry.fields.get(o.workField.slug) ?? { ...o.workField, count: 0 };
        field.count++;
        entry.fields.set(o.workField.slug, field);
      }
      entry.slots++;
      entry.openings += slot.openings;
      entry.bands[slot.band]++;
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

/** Start months and work fields found in these opportunities; every iGT entity. */
export function optionsFor(list: { slots: Slot[]; workField: WorkField }[], entities: Entity[]): FilterOptions {
  const months = new Set(list.flatMap((o) => o.slots.map((s) => monthOf(s.start))));
  const fields = new Map(list.map((o) => [o.workField.slug, o.workField]));
  return {
    months: [...months].sort(),
    fields: [...fields.values()].sort((a, b) => a.name.localeCompare(b.name)),
    entities,
  };
}

export function filterOptions(dataset: Dataset): FilterOptions {
  return optionsFor(dataset.opportunities, dataset.entities);
}

/** The dataset narrowed to one programme (Global Talent or Global Teacher). */
export function forProgramme(dataset: Dataset, programme: Programme): Dataset {
  const opportunities = dataset.opportunities.filter((o) => o.programme === programme);
  return { ...dataset, opportunities, workFields: optionsFor(opportunities, dataset.entities).fields };
}

/** How many opportunities each programme has, for the Talent / Teacher switch. */
export function programmeCounts(dataset: Dataset): Record<Programme, number> {
  const counts: Record<Programme, number> = { talent: 0, teacher: 0 };
  for (const o of dataset.opportunities) counts[o.programme]++;
  return counts;
}

export const findOpportunity = (dataset: Dataset, id: string): Opportunity | undefined =>
  dataset.opportunities.find((o) => o.id === id);
