import type { DurationBand, ISODate, MonthKey, Programme, Slot } from "@/types/domain";
import { DEFAULT_PROGRAMME, DURATION_BANDS, isProgramme } from "@/lib/data/config";
import { isMonthKey, monthOf } from "@/lib/format";
import type { OpportunitySummary } from "@/lib/summary";

export type SortKey = "soonest" | "closing" | "title";

export interface Filters {
  /** Global Talent or Global Teacher. Always set: the two are never listed together. */
  programme: Programme;
  q: string;
  /** Start months, YYYY-MM. */
  months: MonthKey[];
  /** Work field slugs. */
  fields: string[];
  durations: DurationBand[];
  /** Entity slugs. */
  entities: string[];
  sort: SortKey;
}

export const DEFAULT_FILTERS: Filters = { programme: DEFAULT_PROGRAMME, q: "", months: [], fields: [], durations: [], entities: [], sort: "soonest" };

export const SORTS: { value: SortKey; label: string }[] = [
  { value: "soonest", label: "Starts soonest" },
  { value: "closing", label: "Apply soonest" },
  { value: "title", label: "Name (A–Z)" },
];

const BANDS = DURATION_BANDS.map((b) => b.key);

type ParamSource = URLSearchParams | Record<string, string | string[] | undefined>;

function values(source: ParamSource, key: string): string[] {
  const raw = source instanceof URLSearchParams ? source.getAll(key) : ([] as string[]).concat(source[key] ?? []);
  return [...new Set(raw.flatMap((v) => v.split(",")).map((v) => v.trim()).filter(Boolean))];
}

export function parseFilters(source: ParamSource): Filters {
  const sort = values(source, "sort")[0] as SortKey;
  const programme = values(source, "programme")[0]?.toLowerCase();
  return {
    programme: isProgramme(programme) ? programme : DEFAULT_PROGRAMME,
    q: (values(source, "q")[0] ?? "").slice(0, 120),
    months: values(source, "month").filter(isMonthKey).sort(),
    fields: values(source, "field").map((v) => v.toLowerCase()),
    durations: values(source, "duration").filter((d): d is DurationBand => (BANDS as string[]).includes(d)),
    entities: values(source, "entity").map((v) => v.toLowerCase()),
    sort: SORTS.some((s) => s.value === sort) ? sort : "soonest",
  };
}

export function toSearchParams(filters: Filters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.programme !== DEFAULT_PROGRAMME) params.set("programme", filters.programme);
  if (filters.q.trim()) params.set("q", filters.q.trim());
  if (filters.months.length) params.set("month", filters.months.join(","));
  if (filters.fields.length) params.set("field", filters.fields.join(","));
  if (filters.durations.length) params.set("duration", filters.durations.join(","));
  if (filters.entities.length) params.set("entity", filters.entities.join(","));
  if (filters.sort !== "soonest") params.set("sort", filters.sort);
  return params;
}

export function searchHref(patch: Partial<Filters> = {}): string {
  const params = toSearchParams({ ...DEFAULT_FILTERS, ...patch }).toString();
  return `/opportunities${params ? `?${params}` : ""}`;
}

/** Filters the user has chosen; the Talent / Teacher switch is not counted (it is always set). */
export function countActiveFilters(filters: Filters): number {
  return (filters.q.trim() ? 1 : 0) + filters.months.length + filters.fields.length + filters.durations.length + filters.entities.length;
}

type SlotCriteria = Pick<Filters, "months" | "durations">;

export const hasSlotCriteria = (f: SlotCriteria) => f.months.length > 0 || f.durations.length > 0;

/** A slot matches when it starts in a chosen month and has a chosen length (each only if chosen). */
export function slotMatches(slot: Slot, f: SlotCriteria): boolean {
  return (!f.months.length || f.months.includes(monthOf(slot.start))) && (!f.durations.length || f.durations.includes(slot.band));
}

/** The slots worth showing on a card: the ones that match, or every upcoming one when no date filter is set. */
export function matchingSlots(o: Pick<OpportunitySummary, "slots">, f: SlotCriteria): Slot[] {
  return hasSlotCriteria(f) ? o.slots.filter((s) => slotMatches(s, f)) : o.slots;
}

export function searchText(o: OpportunitySummary): string {
  return [o.title, o.workField.name, o.companyName, o.entity?.name, o.entity?.code, o.location, o.keywords]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

export function matchesQuery(o: OpportunitySummary, q: string): boolean {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const haystack = searchText(o);
  return words.every((word) => haystack.includes(word));
}

type Facet = "months" | "fields" | "durations" | "entities";

function passes(o: OpportunitySummary, f: Filters, skip?: Facet): boolean {
  if (o.programme !== f.programme) return false;
  if (!matchesQuery(o, f.q)) return false;
  if (skip !== "fields" && f.fields.length && !f.fields.includes(o.workField.slug)) return false;
  if (skip !== "entities" && f.entities.length && !(o.entity && f.entities.includes(o.entity.slug))) return false;
  const slotCriteria = {
    months: skip === "months" ? [] : f.months,
    durations: skip === "durations" ? [] : f.durations,
  };
  if (hasSlotCriteria(slotCriteria) && !o.slots.some((s) => slotMatches(s, slotCriteria))) return false;
  return true;
}

export function applyFilters<T extends OpportunitySummary>(list: T[], f: Filters): T[] {
  return sortOpportunities(
    list.filter((o) => passes(o, f)),
    f,
  );
}

export interface FacetCounts {
  months: Map<MonthKey, number>;
  fields: Map<string, number>;
  durations: Map<DurationBand, number>;
  entities: Map<string, number>;
}

/** How many opportunities each option would show, given every other active filter. */
export function facetCounts(list: OpportunitySummary[], f: Filters): FacetCounts {
  const counts: FacetCounts = { months: new Map(), fields: new Map(), durations: new Map(), entities: new Map() };
  const bump = <K>(map: Map<K, number>, key: K) => map.set(key, (map.get(key) ?? 0) + 1);
  for (const o of list) {
    if (passes(o, f, "fields")) bump(counts.fields, o.workField.slug);
    if (passes(o, f, "entities") && o.entity) bump(counts.entities, o.entity.slug);
    if (passes(o, f, "months")) {
      const months = o.slots.filter((s) => slotMatches(s, { months: [], durations: f.durations })).map((s) => monthOf(s.start));
      for (const m of new Set(months)) bump(counts.months, m);
    }
    if (passes(o, f, "durations")) {
      const bands = o.slots.filter((s) => slotMatches(s, { months: f.months, durations: [] })).map((s) => s.band);
      for (const b of new Set(bands)) bump(counts.durations, b);
    }
  }
  return counts;
}

/** Earliest deadline among the slots that matter, or the opportunity's own deadline. */
export function nextDeadline(o: OpportunitySummary, f: SlotCriteria): ISODate | null {
  const dates = matchingSlots(o, f)
    .map((s) => s.applyBefore)
    .filter((d): d is ISODate => d !== null)
    .sort();
  return dates[0] ?? o.applicationsClose;
}

export function sortOpportunities<T extends OpportunitySummary>(list: T[], f: Filters): T[] {
  const byTitle = (a: T, b: T) => a.title.localeCompare(b.title);
  const key = (value: string | null | undefined) => value ?? "9999-12-31";
  const sorted = [...list];
  switch (f.sort) {
    case "title":
      return sorted.sort(byTitle);
    case "closing":
      return sorted.sort((a, b) => key(nextDeadline(a, f)).localeCompare(key(nextDeadline(b, f))) || byTitle(a, b));
    default:
      return sorted.sort((a, b) => key(matchingSlots(a, f)[0]?.start).localeCompare(key(matchingSlots(b, f)[0]?.start)) || byTitle(a, b));
  }
}
