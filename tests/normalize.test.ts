import { describe, expect, it } from "vitest";
import sample from "@/content/sample/opportunities.json";
import { matchEntity, normalize } from "@/lib/data/normalize";

const TODAY = "2026-11-26";
const options = { source: "sample" as const, today: TODAY, buildApplyLinks: true, fetchedAt: new Date("2026-11-26T00:00:00Z") };

const base = {
  id: 1234567,
  title: "  Marketing   Intern ",
  sub_product: { name: "Marketing" },
  organisation: { name: "Acme", website: "https://acme.example" },
  host_lc: { id: "222", name: "Colombo Central" },
};

describe("matchEntity", () => {
  it("matches the 7 iGT entities by EXPA id, code or name", () => {
    expect(matchEntity({ id: "222", name: null })?.code).toBe("CC");
    expect(matchEntity({ id: null, name: "AIESEC in Kandy" })?.code).toBe("Kandy");
    expect(matchEntity({ id: 999, name: "usj" })?.code).toBe("USJ");
    expect(matchEntity({ id: "2175", name: "RUHUNA" })?.code).toBe("Ruhuna");
  });
  it("leaves out entities that don't run iGT", () => {
    expect(matchEntity({ id: "2186", name: "NSBM" })).toBeNull();
    expect(matchEntity({ id: "5490", name: "RAJARATA" })).toBeNull();
    expect(matchEntity(null)).toBeNull();
  });
});

describe("normalize", () => {
  it("maps a record and builds the aiesec.org link from its id", () => {
    const { dataset, skipped } = normalize([base], options);
    expect(skipped).toEqual([]);
    const [o] = dataset.opportunities;
    expect(o).toMatchObject({
      id: "1234567",
      title: "Marketing Intern",
      workField: { slug: "marketing", name: "Marketing" },
      entity: { code: "CC", slug: "cc" },
      location: "Sri Lanka",
      salary: null,
      fee: null,
      workingHours: null,
      logistics: [],
      nationalities: [],
      applicationUrl: "https://aiesec.org/opportunity/global-talent/1234567",
    });
    expect(dataset.entities).toHaveLength(7);
  });

  it("keeps only upcoming slots with open places and works out the duration group", () => {
    const { dataset } = normalize(
      [
        {
          ...base,
          applications_close_date: "2027-01-31",
          available_slots: [
            { id: 1, start_date: "2026-11-01", end_date: "2027-01-01", available_openings: 2 },
            { id: 2, start_date: "2027-03-01T00:00:00Z", end_date: "2027-05-24", available_openings: 1 },
            { id: 3, start_date: "2027-02-01", end_date: "2027-07-26", available_openings: 0 },
            { id: 4, start_date: "2027-02-01", end_date: "2027-07-26", openings: 3, status: "closed" },
            { id: 5, start_date: "2027-01-04", end_date: "2027-12-27", openings: "2", applications_close_date: "2026-11-01" },
            { id: 6, start_date: "2027-01-04", end_date: "2027-06-28", openings: 1 },
          ],
        },
      ],
      options,
    );
    expect(dataset.opportunities[0].slots).toEqual([
      { id: "6", start: "2027-01-04", end: "2027-06-28", weeks: 25, band: "mid", openings: 1, applyBefore: "2027-01-31" },
      { id: "2", start: "2027-03-01", end: "2027-05-24", weeks: 12, band: "short", openings: 1, applyBefore: "2027-01-31" },
    ]);
  });

  it("reads salary, fee, working hours, responsibilities and requirements", () => {
    const { dataset } = normalize(
      [
        {
          ...base,
          role_info: { responsibilities: "- Plan posts\n\n• Report results" },
          specifics_info: {
            salary: "60,000",
            salary_currency: { alphabetic_code: "lkr" },
            salary_periodicity: "Monthly",
            working_hours: 40,
            expected_work_schedule: { from: "09:00", to: "17:00" },
          },
          opportunity_fee: { fee: 300, currency: "USD", breakdown: [{ label: "Programme fee", amount: "250" }, { label: "", amount: 50 }] },
          languages: [{ constant_name: "english", level: "fluent" }, { constant_name: "French", option: "preferred", level: 2 }],
          nationalities: [{ name: "Germany" }, { name: "Germany" }],
        },
      ],
      options,
    );
    const [o] = dataset.opportunities;
    expect(o.responsibilities).toEqual(["Plan posts", "Report results"]);
    expect(o.salary).toEqual({ amount: 60000, currency: "LKR", frequency: "monthly" });
    expect(o.fee).toEqual({ amount: 300, currency: "USD", breakdown: [{ label: "Programme fee", amount: 250 }], note: null });
    expect(o.workingHours).toEqual({ hoursPerWeek: 40, daysPerWeek: null, schedule: "09:00 – 17:00", note: null });
    expect(o.languages).toEqual([
      { name: "English", level: "Fluent", required: true },
      { name: "French", level: "Level 2", required: false },
    ]);
    expect(o.nationalities).toEqual(["Germany"]);
  });

  it("does not invent a pay frequency or link that the source doesn't give", () => {
    const { dataset } = normalize(
      [{ ...base, specifics_info: { salary: 100, salary_currency: { alphabetic_code: "USD" } } }],
      { ...options, buildApplyLinks: false },
    );
    expect(dataset.opportunities[0].salary?.frequency).toBeNull();
    expect(dataset.opportunities[0].applicationUrl).toBeNull();
  });

  it("tells Global Talent from Global Teacher and links each to its own aiesec.org page", () => {
    const { dataset } = normalize(
      [
        { ...base, id: 1, programme: { id: "8", short_name_display: "GTa" } },
        { ...base, id: 2, sub_product: null, programme: { id: 9, short_name_display: "GTe" } },
        { ...base, id: 3, sub_product: null, programme: { short_name_display: "GTe" } },
        { ...base, id: 4, sub_product: null },
      ],
      options,
    );
    const byId = Object.fromEntries(dataset.opportunities.map((o) => [o.id, o]));
    expect(byId["1"].programme).toBe("talent");
    expect(byId["1"].applicationUrl).toBe("https://aiesec.org/opportunity/global-talent/1");
    expect(byId["2"].programme).toBe("teacher");
    expect(byId["2"].workField.name).toBe("Teaching");
    expect(byId["2"].applicationUrl).toBe("https://aiesec.org/opportunity/global-teacher/2");
    expect(byId["3"].programme).toBe("teacher");
    expect(byId["4"].programme).toBe("talent");
    expect(byId["4"].workField.name).toBe("Other");
  });

  it("reports unreadable, duplicate and non-iGT records instead of showing them", () => {
    const { dataset, skipped } = normalize(
      [base, { ...base, title: "Copy" }, { title: "No id" }, { ...base, id: 2, host_lc: { id: "2186", name: "NSBM" } }],
      options,
    );
    expect(dataset.opportunities).toHaveLength(1);
    expect(skipped.map((s) => s.reason)).toEqual([
      "duplicate id",
      expect.stringContaining("unreadable record"),
      expect.stringContaining("not one of the iGT entities"),
    ]);
  });

  it("reads every sample record", () => {
    const { dataset, skipped } = normalize(sample.opportunities, { ...options, buildApplyLinks: false });
    expect(skipped).toEqual([]);
    expect(dataset.opportunities).toHaveLength(sample.opportunities.length);
    expect(dataset.isSample).toBe(true);
    expect(dataset.opportunities.every((o) => o.slots.length > 0 && o.applicationUrl === null)).toBe(true);
  });
});
