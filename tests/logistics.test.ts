import { describe, expect, it } from "vitest";
import { coverageOf, logisticsFrom } from "@/lib/data/logistics";

describe("logisticsFrom", () => {
  it("returns nothing when the source has no logistics", () => {
    expect(logisticsFrom(null)).toEqual([]);
    expect(logisticsFrom({})).toEqual([]);
  });

  it("keeps only the items that exist and drops empty detail lines", () => {
    const items = logisticsFrom({
      accommodation_provided: "provided",
      accommodation_covered: "covered",
      accommodation_details: "  ",
      food_provided: "not_provided",
      no_of_meals: 3,
      transportation_provided: null,
      computer_provided: "",
    });
    expect(items).toEqual([{ key: "accommodation", label: "Accommodation", details: [], coverage: "covered", link: null }]);
  });

  it("describes meals with the meal count and details", () => {
    const [meals] = logisticsFrom({ food_provided: "Provided", food_covered: "partially_covered", no_of_meals: "1", food_details: "Lunch" });
    expect(meals).toMatchObject({ key: "meals", details: ["1 meal per day", "Lunch"], coverage: "partly_covered" });
  });

  it("treats details or coverage without a provided flag as existing", () => {
    expect(logisticsFrom({ transportation_details: "Office shuttle" })[0]).toMatchObject({ key: "transport", details: ["Office shuttle"] });
    expect(logisticsFrom({ accommodation_covered: "covered" })[0]).toMatchObject({ key: "accommodation", coverage: "covered" });
    expect(logisticsFrom({ accommodation_covered: "not_covered" })).toEqual([]);
  });

  it("builds visa and insurance items only from filled fields, with safe links", () => {
    const items = logisticsFrom({ visa_duration: "6 months", visa_link: "javascript:alert(1)", health_insurance_info: "Company plan" });
    expect(items).toEqual([
      { key: "visa", label: "Visa", details: ["Valid for: 6 months"], coverage: null, link: null },
      { key: "insurance", label: "Health insurance", details: ["Company plan"], coverage: null, link: null },
    ]);
    expect(logisticsFrom({ visa_link: "https://example.com/visa" })[0].link).toEqual({ label: "Visa information", url: "https://example.com/visa" });
  });
});

describe("coverageOf", () => {
  it("reads EXPA's coverage constants", () => {
    expect(coverageOf("covered")).toBe("covered");
    expect(coverageOf("Partially Covered")).toBe("partly_covered");
    expect(coverageOf("not_covered")).toBe("not_covered");
    expect(coverageOf("")).toBeNull();
  });
});
