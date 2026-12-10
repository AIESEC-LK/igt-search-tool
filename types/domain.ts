/** A calendar date with no time or timezone, formatted YYYY-MM-DD. */
export type ISODate = string;

/** A calendar month, formatted YYYY-MM. */
export type MonthKey = string;

/** iGT's two programmes: Global Talent (iGTa) and Global Teacher (iGTe). */
export type Programme = "talent" | "teacher";

/** Opportunity length group. The week limits live in lib/data/config.ts. */
export type DurationBand = "short" | "mid" | "long";

export interface Entity {
  /** Display code, e.g. "CC", "Kandy". */
  code: string;
  /** Readable name, e.g. "AIESEC in Colombo Central". */
  name: string;
  slug: string;
}

export interface WorkField {
  slug: string;
  name: string;
}

/** One intake: a start and end date with a number of places. */
export interface Slot {
  id: string;
  start: ISODate;
  end: ISODate;
  /** Rounded length in weeks. */
  weeks: number;
  band: DurationBand;
  /** Open places in this intake. */
  openings: number;
  /** Last day to apply for this intake, when the source gives one. */
  applyBefore: ISODate | null;
}

export interface Money {
  amount: number;
  /** ISO 4217 code, e.g. "LKR". */
  currency: string;
}

export type PayFrequency = "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "once";

export interface Salary extends Money {
  /** How often it is paid; null when the source doesn't say. */
  frequency: PayFrequency | null;
}

export interface FeeItem {
  label: string;
  amount: number;
}

export interface Fee extends Money {
  /** What the fee is made of. Empty when the source only gives a total. */
  breakdown: FeeItem[];
  note: string | null;
}

export interface WorkingHours {
  hoursPerWeek: number | null;
  daysPerWeek: number | null;
  /** Daily schedule, e.g. "09:00 – 17:00". */
  schedule: string | null;
  note: string | null;
}

export interface Requirement {
  name: string;
  /** e.g. "Fluent", "Intermediate". */
  level: string | null;
  required: boolean;
}

export type LogisticsKey = "accommodation" | "meals" | "transport" | "computer" | "visa" | "insurance";

/** Who pays for a logistics item, when the source says. */
export type Coverage = "covered" | "partly_covered" | "not_covered";

/** A logistics item that exists for this internship. Items the source leaves empty are never created. */
export interface LogisticsItem {
  key: LogisticsKey;
  label: string;
  /** Extra details, e.g. "3 meals per day". Only the lines the source fills in. */
  details: string[];
  coverage: Coverage | null;
  link: { label: string; url: string } | null;
}

export interface Company {
  name: string;
  website: string | null;
  about: string | null;
  industry: string | null;
  size: string | null;
}

export interface Opportunity {
  /** URL-safe id; the EXPA opportunity number once live data is connected. */
  id: string;
  programme: Programme;
  title: string;
  workField: WorkField;
  company: Company;
  entity: Entity | null;
  /** City or area, e.g. "Colombo, Sri Lanka". */
  location: string | null;
  description: string | null;
  responsibilities: string[];
  learningPoints: string[];
  workingHours: WorkingHours | null;
  salary: Salary | null;
  fee: Fee | null;
  /** Upcoming intakes with open places, soonest first. */
  slots: Slot[];
  /** Last day to apply for the opportunity as a whole. */
  applicationsClose: ISODate | null;
  languages: Requirement[];
  /** Empty means open to every nationality. */
  nationalities: string[];
  skills: Requirement[];
  backgrounds: Requirement[];
  logistics: LogisticsItem[];
  applicationUrl: string | null;
}

export type DataSourceName = "sample" | "expa";

export interface Dataset {
  opportunities: Opportunity[];
  entities: Entity[];
  workFields: WorkField[];
  source: DataSourceName;
  /** True while the site shows sample listings instead of live data. */
  isSample: boolean;
  fetchedAt: string;
}
