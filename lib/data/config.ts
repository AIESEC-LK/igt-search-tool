import type { DurationBand, PayFrequency } from "@/types/domain";

/** Every iGT internship is hosted by AIESEC in Sri Lanka. */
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
  NSBM: { code: "NSBM", name: "AIESEC in NSBM", expaId: "2186", logo: "/entities/aiesec-nsbm.png" },
  SLIIT: { code: "SLIIT", name: "AIESEC in SLIIT", expaId: "2188", logo: "/entities/aiesec-sliit-default.png" },
  USJ: { code: "USJ", name: "AIESEC in USJ", expaId: "221", logo: "/entities/aiesec-usj.png", logoOnDark: true },
};

export interface DurationBandInfo {
  key: DurationBand;
  label: string;
  /** Plain-language length shown next to the label. */
  range: string;
  /** Longest internship in this group, in weeks (inclusive). */
  maxWeeks: number;
}

/** Short / Mid / Long, by internship length in weeks. */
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

/** aiesec.org page for a live opportunity. */
export const applicationUrlFor = (expaId: string) => `https://aiesec.org/opportunity/global-talent/${expaId}`;
