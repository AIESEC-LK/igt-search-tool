import { describe, expect, it } from "vitest";
import sample from "@/content/sample/opportunities.json";
import { normalize } from "@/lib/data/normalize";
import { entitySummaries, filterOptions, monthSummaries } from "@/lib/views";

const TODAY = "2026-11-26";
const { dataset } = normalize(sample.opportunities, { source: "sample", today: TODAY, buildApplyLinks: false });

describe("monthSummaries", () => {
  const months = monthSummaries(dataset, TODAY);

  it("lists months with slots from this month on, in order, within the horizon", () => {
    expect(months.map((m) => m.month)).toEqual([...months.map((m) => m.month)].sort());
    expect(months[0].month >= "2026-11").toBe(true);
    expect(months.at(-1)!.month <= "2027-10").toBe(true);
  });

  it("adds up slots, openings and the Short / Mid / Long split", () => {
    for (const m of months) {
      expect(m.bands.short + m.bands.mid + m.bands.long).toBe(m.slots);
      expect(m.fields.reduce((sum, f) => sum + f.count, 0)).toBe(m.slots);
      expect(m.openings).toBeGreaterThanOrEqual(m.slots);
      expect(m.opportunities).toBeLessThanOrEqual(m.slots);
    }
    const january = months.find((m) => m.month === "2027-01")!;
    const expected = dataset.opportunities.flatMap((o) => o.slots).filter((s) => s.start.startsWith("2027-01"));
    expect(january.slots).toBe(expected.length);
  });
});

describe("entitySummaries and filterOptions", () => {
  it("covers the 7 iGT entities and every internship", () => {
    const entities = entitySummaries(dataset);
    expect(entities).toHaveLength(7);
    expect(entities.reduce((sum, e) => sum + e.opportunities, 0)).toBe(dataset.opportunities.length);
    expect(filterOptions(dataset).entities).toHaveLength(7);
  });
});
