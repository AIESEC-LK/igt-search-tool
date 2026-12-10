import { describe, expect, it } from "vitest";
import { applyFilters, DEFAULT_FILTERS, facetCounts, type Filters, parseFilters, toSearchParams } from "@/lib/filters";
import type { OpportunitySummary } from "@/lib/summary";
import type { Slot } from "@/types/domain";

const slot = (start: string, band: Slot["band"], applyBefore: string | null = null): Slot => ({
  id: start,
  start,
  end: "2028-01-01",
  weeks: band === "short" ? 10 : band === "mid" ? 20 : 40,
  band,
  openings: 1,
  applyBefore,
});

const opp = (id: string, field: string, entity: string, slots: Slot[], extra: Partial<OpportunitySummary> = {}): OpportunitySummary => ({
  id,
  programme: "talent",
  title: id,
  workField: { slug: field, name: field },
  companyName: `${id} company`,
  entity: { code: entity.toUpperCase(), name: `AIESEC in ${entity}`, slug: entity },
  location: "Colombo",
  salary: null,
  slots,
  applicationsClose: null,
  logistics: [],
  keywords: "",
  ...extra,
});

const list = [
  opp("a", "marketing", "cc", [slot("2027-01-04", "short"), slot("2027-03-01", "long")]),
  opp("b", "finance", "kandy", [slot("2027-01-18", "mid", "2026-12-15")], { keywords: "Excel" }),
  opp("c", "marketing", "usj", [slot("2027-03-08", "short", "2027-01-10")]),
];

const f = (patch: Partial<Filters>): Filters => ({ ...DEFAULT_FILTERS, ...patch });
const ids = (filters: Filters) => applyFilters(list, filters).map((o) => o.id);

describe("URL parameters", () => {
  it("round-trips and drops unknown values", () => {
    const parsed = parseFilters(new URLSearchParams("programme=Teacher&q=web&month=2027-03,2027-01,2027-13&field=Marketing&duration=short,huge&entity=cc&sort=closing"));
    expect(parsed).toEqual({ programme: "teacher", q: "web", months: ["2027-01", "2027-03"], fields: ["marketing"], durations: ["short"], entities: ["cc"], sort: "closing" });
    expect(toSearchParams(parsed).toString()).toBe("programme=teacher&q=web&month=2027-01%2C2027-03&field=marketing&duration=short&entity=cc&sort=closing");
    expect(parseFilters({})).toEqual(DEFAULT_FILTERS);
    expect(parseFilters({ programme: "volunteer" }).programme).toBe("talent");
    expect(toSearchParams(DEFAULT_FILTERS).toString()).toBe("");
  });
});

describe("applyFilters", () => {
  it("filters by category and entity", () => {
    expect(ids(f({ fields: ["marketing"] }))).toEqual(["a", "c"]);
    expect(ids(f({ entities: ["kandy", "usj"] }))).toEqual(["b", "c"]);
  });

  it("needs one slot that matches both the month and the duration", () => {
    expect(ids(f({ months: ["2027-03"] }))).toEqual(["a", "c"]);
    expect(ids(f({ months: ["2027-03"], durations: ["short"] }))).toEqual(["c"]);
    expect(ids(f({ months: ["2027-01"], durations: ["long"] }))).toEqual([]);
  });

  it("searches title, company, category and extra keywords", () => {
    expect(ids(f({ q: "excel" }))).toEqual(["b"]);
    expect(ids(f({ q: "FINANCE kandy" }))).toEqual(["b"]);
    expect(ids(f({ q: "usj" }))).toEqual(["c"]);
  });

  it("sorts by the first matching start date or the nearest deadline", () => {
    expect(ids(f({ months: ["2027-03"] }))).toEqual(["a", "c"]);
    expect(ids(f({ sort: "closing" }))).toEqual(["b", "c", "a"]);
    expect(ids(f({ sort: "title" }))).toEqual(["a", "b", "c"]);
  });
});

describe("programme", () => {
  it("lists one programme at a time", () => {
    const list = [opp("a", "marketing", "cc", []), opp("b", "teaching", "cc", [], { programme: "teacher" })];
    expect(applyFilters(list, DEFAULT_FILTERS).map((o) => o.id)).toEqual(["a"]);
    expect(applyFilters(list, { ...DEFAULT_FILTERS, programme: "teacher" }).map((o) => o.id)).toEqual(["b"]);
    expect(facetCounts(list, { ...DEFAULT_FILTERS, programme: "teacher" }).fields.get("marketing")).toBeUndefined();
  });
});

describe("facetCounts", () => {
  it("counts each option against the other active filters", () => {
    const counts = facetCounts(list, f({ fields: ["marketing"], durations: ["short"] }));
    expect(Object.fromEntries(counts.months)).toEqual({ "2027-01": 1, "2027-03": 1 });
    expect(Object.fromEntries(counts.fields)).toEqual({ marketing: 2 });
    expect(Object.fromEntries(counts.durations)).toEqual({ short: 2, long: 1 });
    expect(Object.fromEntries(counts.entities)).toEqual({ cc: 1, usj: 1 });
  });
});
