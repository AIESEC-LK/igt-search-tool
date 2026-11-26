import type { Coverage, LogisticsItem } from "@/types/domain";
import type { RawLogistics } from "./raw";
import { clean, constant, positiveNumber } from "./text";

/**
 * Turns EXPA's logistics_info into the items that actually exist for one
 * internship. An item is created only when the source says it is provided or
 * gives details for it; items marked "not provided" or left empty are skipped,
 * and so is every empty detail line, so nothing blank reaches the page.
 */

const YES = new Set(["provided", "yes", "true", "available", "included"]);
const NO = new Set(["not_provided", "no", "false", "not_available", "not_included"]);

export function coverageOf(value: unknown): Coverage | null {
  const v = constant(value);
  if (v === "covered" || v === "fully_covered") return "covered";
  if (v === "partially_covered" || v === "partly_covered" || v === "partial") return "partly_covered";
  if (v === "not_covered") return "not_covered";
  return null;
}

export function safeUrl(value: unknown): string | null {
  const raw = clean(value);
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

interface ItemInput {
  key: LogisticsItem["key"];
  label: string;
  provided: unknown;
  coverage?: unknown;
  details: (string | null | undefined | false)[];
  link?: LogisticsItem["link"];
}

function item({ key, label, provided, coverage, details, link = null }: ItemInput): LogisticsItem | null {
  const status = constant(provided);
  if (NO.has(status)) return null;
  const lines = details.map((d) => clean(d)).filter(Boolean);
  const cover = coverageOf(coverage);
  const exists = YES.has(status) || cover === "covered" || cover === "partly_covered" || lines.length > 0 || link !== null;
  if (!exists) return null;
  return { key, label, details: lines, coverage: cover, link };
}

export function logisticsFrom(info: RawLogistics | null | undefined): LogisticsItem[] {
  if (!info) return [];
  const meals = positiveNumber(info.no_of_meals);
  const visaLink = safeUrl(info.visa_link);

  const items = [
    item({
      key: "accommodation",
      label: "Accommodation",
      provided: info.accommodation_provided,
      coverage: info.accommodation_covered,
      details: [info.accommodation_details],
    }),
    item({
      key: "meals",
      label: "Meals",
      provided: info.food_provided,
      coverage: info.food_covered,
      details: [meals ? `${meals} ${meals === 1 ? "meal" : "meals"} per day` : null, info.food_details],
    }),
    item({
      key: "transport",
      label: "Transport",
      provided: info.transportation_provided,
      coverage: info.transportation_covered,
      details: [info.transportation_details],
    }),
    item({
      key: "computer",
      label: "Laptop or computer",
      provided: info.computer_provided,
      details: [],
    }),
    item({
      key: "visa",
      label: "Visa",
      provided: null,
      details: [info.visa_type && `Type: ${clean(info.visa_type)}`, info.visa_duration && `Valid for: ${clean(info.visa_duration)}`],
      link: visaLink ? { label: "Visa information", url: visaLink } : null,
    }),
    item({
      key: "insurance",
      label: "Health insurance",
      provided: null,
      details: [info.health_insurance_info],
    }),
  ];
  return items.filter((i): i is LogisticsItem => i !== null);
}
