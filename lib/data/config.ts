import type { DurationBand, PayFrequency, Programme } from "@/types/domain";

/** Every iGT opportunity is hosted by AIESEC in Sri Lanka. */
export const SOURCE_COUNTRY = "Sri Lanka";

export interface EntityInfo {
  /** Display code, e.g. "CC", "Kandy". */
  code: string;
  name: string;
  /** EXPA local committee id, used to match live data to the entity. */
  expaId: string;
  /** The entity's own AIESEC logo in /public/entities; null shows the name only. */
  logo: string | null;
  /** The logo has white lettering and needs a dark background. */
  logoOnDark?: boolean;
}

/**
 * The 7 entities that run iGT, keyed by upper-case code. Only these appear in
 * the entity filter, the home page shortcuts and the contacts page. Listings
 * from any other entity are left out. To change the list, edit it here.
 */
export const IGT_ENTITIES: Record<string, EntityInfo> = {
  CC: { code: "CC", name: "AIESEC in Colombo Central", expaId: "222", logo: "/entities/aiesec-cc.png" },
  CN: { code: "CN", name: "AIESEC in Colombo North", expaId: "872", logo: "/entities/aiesec-cn.png" },
  CS: { code: "CS", name: "AIESEC in Colombo South", expaId: "1340", logo: "/entities/aiesec-cs.jpg" },
  KANDY: { code: "Kandy", name: "AIESEC in Kandy", expaId: "2204", logo: "/entities/aiesec-kandy.png" },
  RUHUNA: { code: "Ruhuna", name: "AIESEC in Ruhuna", expaId: "2175", logo: "/entities/aiesec-ruhuna.png" },
  SLIIT: { code: "SLIIT", name: "AIESEC in SLIIT", expaId: "2188", logo: "/entities/aiesec-sliit-default.png" },
  USJ: { code: "USJ", name: "AIESEC in USJ", expaId: "221", logo: "/entities/aiesec-usj.png", logoOnDark: true },
};

export interface DurationBandInfo {
  key: DurationBand;
  label: string;
  /** Plain-language length shown next to the label. */
  range: string;
  /** Longest opportunity in this group, in weeks (inclusive). */
  maxWeeks: number;
}

/** Short / Mid / Long, by length in weeks. */
export const DURATION_BANDS: DurationBandInfo[] = [
  { key: "short", label: "Short", range: "up to 12 weeks", maxWeeks: 12 },
  { key: "mid", label: "Mid", range: "13 to 26 weeks", maxWeeks: 26 },
  { key: "long", label: "Long", range: "over 26 weeks", maxWeeks: Infinity },
];

export function bandFor(weeks: number): DurationBand {
  return (DURATION_BANDS.find((b) => weeks <= b.maxWeeks) ?? DURATION_BANDS[DURATION_BANDS.length - 1]).key;
}

export function bandInfo(band: DurationBand): DurationBandInfo {
  return DURATION_BANDS.find((b) => b.key === band)!;
}

export const PAY_FREQUENCY_LABEL: Record<PayFrequency, { per: string; label: string }> = {
  hourly: { per: "per hour", label: "Hourly" },
  daily: { per: "per day", label: "Daily" },
  weekly: { per: "per week", label: "Weekly" },
  monthly: { per: "per month", label: "Monthly" },
  yearly: { per: "per year", label: "Yearly" },
  once: { per: "one payment", label: "One payment" },
};

export interface ProgrammeInfo {
  key: Programme;
  /** EXPA programme id. */
  expaId: number;
  /** "Global Talent", "Global Teacher". */
  name: string;
  /** Label on the Talent / Teacher switch. */
  short: string;
  /** What one opportunity is called in running text. */
  noun: string;
  /** Path segment of the opportunity's page on aiesec.org. */
  aiesecPath: string;
  /** Work field used when EXPA gives none (Global Teacher positions never have one). */
  defaultField: string;
  /** The programme's own colour (AIESEC brand), used for its marker on the switch. The theme lives in app/globals.css. */
  colour: string;
}

/** iGT is split into Global Talent (iGTa) and Global Teacher (iGTe). Talent comes first and is the default. */
export const PROGRAMMES: Record<Programme, ProgrammeInfo> = {
  talent: {
    key: "talent",
    expaId: 8,
    name: "Global Talent",
    short: "Talent",
    noun: "internship",
    aiesecPath: "global-talent",
    defaultField: "Other",
    colour: "#0cb9c1",
  },
  teacher: {
    key: "teacher",
    expaId: 9,
    name: "Global Teacher",
    short: "Teacher",
    noun: "teaching role",
    aiesecPath: "global-teacher",
    defaultField: "Teaching",
    colour: "#f48924",
  },
};

export const PROGRAMME_KEYS = Object.keys(PROGRAMMES) as Programme[];
export const DEFAULT_PROGRAMME: Programme = "talent";

export const isProgramme = (value: unknown): value is Programme => typeof value === "string" && value in PROGRAMMES;

/** The programme for an EXPA programme id or short name (8 / "GTa", 9 / "GTe"). Talent when unknown. */
export function programmeFromExpa(id: unknown, shortName?: unknown): Programme {
  const byId = PROGRAMME_KEYS.find((k) => String(PROGRAMMES[k].expaId) === String(id ?? "").trim());
  if (byId) return byId;
  return /^gte$/i.test(String(shortName ?? "").trim()) ? "teacher" : DEFAULT_PROGRAMME;
}

/** aiesec.org page for a live opportunity. */
export const applicationUrlFor = (expaId: string, programme: Programme = DEFAULT_PROGRAMME) =>
  `https://aiesec.org/opportunity/${PROGRAMMES[programme].aiesecPath}/${expaId}`;
