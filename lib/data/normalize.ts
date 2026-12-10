import type {
  Dataset,
  DataSourceName,
  Entity,
  Fee,
  ISODate,
  Opportunity,
  PayFrequency,
  Requirement,
  Salary,
  Slot,
  WorkField,
  WorkingHours,
} from "@/types/domain";
import { daysBetween, toISODate } from "@/lib/format";
import { applicationUrlFor, bandFor, IGT_ENTITIES, PROGRAMMES, programmeFromExpa, SOURCE_COUNTRY } from "./config";
import { logisticsFrom, safeUrl } from "./logistics";
import { type ParsedRawOpportunity, rawOpportunitySchema } from "./raw";
import { clean, cleanMultiline, constant, humanize, orNull, positiveNumber, slugify } from "./text";

export interface NormalizeOptions {
  source: DataSourceName;
  /** Today in Sri Lanka; slots that start or close before it are dropped. */
  today: ISODate;
  /** Sample records have no real aiesec.org page, so no link is built for them. */
  buildApplyLinks: boolean;
  fetchedAt?: Date;
}

export interface NormalizeReport {
  dataset: Dataset;
  /** Records that were left out, and why. Logged by the loader, never shown to visitors. */
  skipped: { id: string; reason: string }[];
}

export function entityFromInfo(code: string): Entity {
  const info = IGT_ENTITIES[code.toUpperCase()];
  return { code: info.code, name: info.name, slug: slugify(info.code) };
}

/** The iGT entity for EXPA's host_lc, matched by EXPA id, code or name. Null for any other entity. */
export function matchEntity(lc: ParsedRawOpportunity["host_lc"]): Entity | null {
  if (!lc) return null;
  const id = clean(lc.id);
  const name = clean(lc.name).toLowerCase().replace(/^aiesec in /, "");
  for (const [key, info] of Object.entries(IGT_ENTITIES)) {
    const short = info.name.toLowerCase().replace(/^aiesec in /, "");
    if ((id && id === info.expaId) || name === info.code.toLowerCase() || name === short) return entityFromInfo(key);
  }
  return null;
}

const FREQUENCIES: Record<string, PayFrequency> = {
  hourly: "hourly",
  per_hour: "hourly",
  daily: "daily",
  per_day: "daily",
  weekly: "weekly",
  per_week: "weekly",
  monthly: "monthly",
  per_month: "monthly",
  yearly: "yearly",
  annually: "yearly",
  per_year: "yearly",
  once: "once",
  one_time: "once",
  lump_sum: "once",
};

function salaryOf(info: ParsedRawOpportunity["specifics_info"]): Salary | null {
  const amount = positiveNumber(info?.salary);
  const currency = clean(info?.salary_currency?.alphabetic_code).toUpperCase();
  if (!amount || !currency) return null;
  return { amount, currency, frequency: FREQUENCIES[constant(info?.salary_periodicity)] ?? null };
}

function feeOf(raw: ParsedRawOpportunity["opportunity_fee"]): Fee | null {
  const amount = positiveNumber(raw?.fee);
  const currency = clean(raw?.currency).toUpperCase();
  if (!amount || !currency) return null;
  const breakdown = (raw?.breakdown ?? [])
    .map((b) => ({ label: clean(b.label), amount: positiveNumber(b.amount) }))
    .filter((b): b is { label: string; amount: number } => Boolean(b.label) && b.amount !== null);
  return { amount, currency, breakdown, note: orNull(raw?.note) };
}

function hoursOf(info: ParsedRawOpportunity["specifics_info"]): WorkingHours | null {
  const from = clean(info?.expected_work_schedule?.from);
  const to = clean(info?.expected_work_schedule?.to);
  const hours: WorkingHours = {
    hoursPerWeek: positiveNumber(info?.working_hours),
    daysPerWeek: positiveNumber(info?.working_days),
    schedule: from && to ? `${from} – ${to}` : null,
    note: orNull(info?.work_schedule_note),
  };
  return Object.values(hours).some((v) => v !== null) ? hours : null;
}

/** Responsibilities arrive as a list or as text with one item per line or bullet. */
function listOf(value: string[] | string | null | undefined): string[] {
  const rawItems = Array.isArray(value) ? value : [value ?? ""];
  const items: string[] = [];
  for (const entry of rawItems) {
    if (/<li\b/i.test(entry)) {
      const matches = [...entry.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)];
      if (matches.length > 0) {
        items.push(...matches.map((m) => cleanMultiline(m[1])));
        continue;
      }
    }
    items.push(...cleanMultiline(entry).split(/\n|•/));
  }
  return items.map((item) => clean(item).replace(/^[-*•–]\s*/, "")).filter(Boolean);
}

function requirementsOf(list: ParsedRawOpportunity["languages"]): Requirement[] {
  const seen = new Set<string>();
  const out: Requirement[] = [];
  for (const r of list ?? []) {
    const name = humanize(clean(r.constant_name ?? r.name));
    if (!name || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    const level = r.level === null || r.level === undefined || r.level === "" ? null : typeof r.level === "number" ? `Level ${r.level}` : humanize(r.level);
    out.push({ name, level, required: constant(r.option) !== "preferred" });
  }
  return out;
}

function slotsOf(raw: ParsedRawOpportunity, today: ISODate, closeDate: ISODate | null): Slot[] {
  const slots: Slot[] = [];
  for (const [index, s] of (raw.available_slots ?? []).entries()) {
    const start = toISODate(s.start_date);
    const end = toISODate(s.end_date);
    if (!start || !end || start >= end || start < today) continue;
    if (s.status && !["open", "live", "available"].includes(constant(s.status))) continue;
    const openings = positiveNumber(s.available_openings ?? s.openings);
    if (!openings) continue;
    const applyBefore = toISODate(s.applications_close_date) ?? closeDate;
    if (applyBefore && applyBefore < today) continue;
    const weeks = Math.max(1, Math.round(daysBetween(start, end) / 7));
    slots.push({ id: clean(s.id) || `${raw.id}-${index + 1}`, start, end, weeks, band: bandFor(weeks), openings, applyBefore });
  }
  return slots.sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end));
}

const safeId = (id: string) => id.replace(/[^A-Za-z0-9_-]/g, "");

export function normalizeOpportunity(raw: ParsedRawOpportunity, options: NormalizeOptions): Opportunity | string {
  const id = safeId(raw.id);
  if (!id) return "no usable id";
  const entity = matchEntity(raw.host_lc);
  if (!entity) return `hosted by ${clean(raw.host_lc?.name) || "an unknown entity"}, which is not one of the iGT entities`;

  const programme = programmeFromExpa(raw.programme?.id, raw.programme?.short_name_display);
  const fieldName = clean(raw.sub_product?.name ?? raw.sub_product?.constant_name) || PROGRAMMES[programme].defaultField;
  const closeDate = toISODate(raw.applications_close_date);

  return {
    id,
    programme,
    title: clean(raw.title),
    workField: { slug: slugify(fieldName), name: fieldName },
    company: {
      name: clean(raw.organisation?.name) || "Company not named",
      website: safeUrl(raw.organisation?.website),
      about: cleanMultiline(raw.organisation?.summary) || null,
      industry: orNull(raw.organisation?.industry),
      size: orNull(raw.organisation?.size),
    },
    entity,
    location: orNull(raw.location) ?? SOURCE_COUNTRY,
    description: cleanMultiline(raw.description) || null,
    responsibilities: listOf(raw.role_info?.responsibilities),
    learningPoints: listOf(raw.role_info?.learning_points_list),
    workingHours: hoursOf(raw.specifics_info),
    salary: salaryOf(raw.specifics_info),
    fee: feeOf(raw.opportunity_fee),
    slots: slotsOf(raw, options.today, closeDate),
    applicationsClose: closeDate,
    languages: requirementsOf(raw.languages),
    nationalities: [...new Set((raw.nationalities ?? []).map((n) => humanize(clean(n.name ?? n.constant_name))).filter(Boolean))],
    skills: requirementsOf(raw.skills),
    backgrounds: requirementsOf(raw.backgrounds),
    logistics: logisticsFrom(raw.logistics_info),
    applicationUrl: safeUrl(raw.application_url) ?? (options.buildApplyLinks ? applicationUrlFor(id, programme) : null),
  };
}

export function normalize(records: unknown[], options: NormalizeOptions): NormalizeReport {
  const skipped: NormalizeReport["skipped"] = [];
  const byId = new Map<string, Opportunity>();

  for (const [index, record] of records.entries()) {
    const parsed = rawOpportunitySchema.safeParse(record);
    if (!parsed.success) {
      skipped.push({ id: `#${index + 1}`, reason: `unreadable record: ${parsed.error.issues[0]?.message ?? "invalid"}` });
      continue;
    }
    const result = normalizeOpportunity(parsed.data, options);
    if (typeof result === "string") skipped.push({ id: parsed.data.id, reason: result });
    else if (byId.has(result.id)) skipped.push({ id: result.id, reason: "duplicate id" });
    else byId.set(result.id, result);
  }

  const opportunities = [...byId.values()].sort(
    (a, b) => (a.slots[0]?.start ?? "9999").localeCompare(b.slots[0]?.start ?? "9999") || a.title.localeCompare(b.title),
  );
  const fields = new Map<string, WorkField>();
  for (const o of opportunities) fields.set(o.workField.slug, o.workField);

  return {
    dataset: {
      opportunities,
      entities: Object.keys(IGT_ENTITIES)
        .map(entityFromInfo)
        .sort((a, b) => a.name.localeCompare(b.name)),
      workFields: [...fields.values()].sort((a, b) => a.name.localeCompare(b.name)),
      source: options.source,
      isSample: options.source === "sample",
      fetchedAt: (options.fetchedAt ?? new Date()).toISOString(),
    },
    skipped,
  };
}
