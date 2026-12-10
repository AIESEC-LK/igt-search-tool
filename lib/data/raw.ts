import { z } from "zod";

/**
 * The shape every data source hands to the normaliser: one record per
 * internship, using EXPA's field names. The sample file follows it today; the
 * live pull only has to return the same shape (see docs/data-source.md).
 *
 * Everything except id and title may be missing or null. Missing values are
 * never filled in: the site hides what the source leaves empty.
 */

const text = z.string().nullish();
const num = z.union([z.number(), z.string()]).nullish();
const named = z.object({ name: text, constant_name: text }).partial();

/** EXPA's "provided / not_provided" and "covered / partially_covered / not_covered" values. */
const flag = text;

export const rawRequirementSchema = z.object({
  constant_name: text,
  name: text,
  level: z.union([z.string(), z.number()]).nullish(),
  /** "required" or "preferred". */
  option: text,
});

export const rawSlotSchema = z.object({
  id: z.union([z.string(), z.number()]).nullish(),
  start_date: text,
  end_date: text,
  openings: num,
  available_openings: num,
  status: text,
  applications_close_date: text,
});

export const rawLogisticsSchema = z
  .object({
    accommodation_provided: flag,
    accommodation_covered: flag,
    accommodation_details: text,
    food_provided: flag,
    food_covered: flag,
    no_of_meals: num,
    food_details: text,
    transportation_provided: flag,
    transportation_covered: flag,
    transportation_details: text,
    computer_provided: flag,
    visa_type: text,
    visa_duration: text,
    visa_link: text,
    health_insurance_info: text,
  })
  .partial();

export const rawOpportunitySchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String),
  title: z.string().min(1),
  /** EXPA programme: id 8 / "GTa" is Global Talent, 9 / "GTe" is Global Teacher. Missing means Global Talent. */
  programme: z.object({ id: z.union([z.string(), z.number()]).nullish(), short_name_display: text }).partial().nullish(),
  description: text,
  /** Work field / category, e.g. "Marketing". */
  sub_product: named.nullish(),
  organisation: z
    .object({ name: text, website: text, summary: text, industry: text, size: text })
    .partial()
    .nullish(),
  host_lc: z.object({ id: z.union([z.string(), z.number()]).nullish(), name: text }).nullish(),
  location: text,
  role_info: z
    .object({
      responsibilities: z.union([z.array(z.string()), z.string()]).nullish(),
      learning_points_list: z.array(z.string()).nullish(),
    })
    .partial()
    .nullish(),
  specifics_info: z
    .object({
      salary: num,
      salary_currency: z.object({ alphabetic_code: text }).nullish(),
      /** "hourly", "daily", "weekly", "monthly", "yearly" or "once". */
      salary_periodicity: text,
      working_hours: num,
      working_days: num,
      expected_work_schedule: z.object({ from: text, to: text }).nullish(),
      work_schedule_note: text,
    })
    .partial()
    .nullish(),
  opportunity_fee: z
    .object({
      fee: num,
      currency: text,
      breakdown: z.array(z.object({ label: z.string(), amount: z.union([z.number(), z.string()]) })).nullish(),
      note: text,
    })
    .partial()
    .nullish(),
  logistics_info: rawLogisticsSchema.nullish(),
  available_slots: z.array(rawSlotSchema).nullish(),
  applications_close_date: text,
  languages: z.array(rawRequirementSchema).nullish(),
  nationalities: z.array(named).nullish(),
  skills: z.array(rawRequirementSchema).nullish(),
  backgrounds: z.array(rawRequirementSchema).nullish(),
  /** Overrides the aiesec.org link built from the id. */
  application_url: text,
});

export type RawOpportunity = z.input<typeof rawOpportunitySchema>;
export type ParsedRawOpportunity = z.output<typeof rawOpportunitySchema>;
export type RawLogistics = z.output<typeof rawLogisticsSchema>;
