import { z } from "zod";
import people from "@/content/people.json";
import sampleTestimonials from "@/content/sample/testimonials.json";
import { IGT_ENTITIES } from "@/lib/data/config";
import { entityFromInfo } from "@/lib/data/normalize";
import type { Entity } from "@/types/domain";

/**
 * Contacts and testimonials, edited in content/people.json. The file is
 * checked when the site builds (and by the tests), so a typo fails loudly
 * instead of showing a broken page.
 */

const value = z
  .string()
  .nullish()
  .transform((v) => v?.trim() || null);
const entityCode = z
  .string()
  .nullish()
  .refine((code) => !code || code.toUpperCase() in IGT_ENTITIES, { message: "Unknown entity code; use one of the 7 iGT entities" });

/** Shown when the contacts file gives no position; the file normally uses the contact sheet's own wording. */
const LCVP_ROLE = "LCVP iGT";

const testimonialSchema = z.object({
  name: z.string().trim().min(1),
  country: value,
  entity: entityCode,
  company: value,
  quote: z.string().trim().min(1),
});

export const peopleSchema = z.object({
  mcvp: z.object({ role: z.string().default("MCVP iGT"), name: value, email: value, whatsapp: value, telegram: value }),
  lcvps: z.array(
    z.object({
      entity: z.string().refine((c) => c.toUpperCase() in IGT_ENTITIES, "Unknown entity code"),
      role: z.string().default(LCVP_ROLE),
      name: value,
      email: value,
      whatsapp: value,
    }),
  ),
  testimonials: z.array(testimonialSchema).default([]),
});

export interface Person {
  role: string;
  name: string | null;
  email: string | null;
  whatsapp: string | null;
  telegram?: string | null;
}

export interface EntityContact {
  entity: Entity;
  lcvp: Person;
}

export interface Testimonial {
  name: string;
  country: string | null;
  entity: Entity | null;
  company: string | null;
  quote: string;
}

const parsed = peopleSchema.parse(people);
const samples = z.array(testimonialSchema).parse(sampleTestimonials.testimonials);

export const MCVP: Person = parsed.mcvp;

/** One LCVP iGT contact per entity, by entity name; entities missing from the file get an empty entry. */
export const ENTITY_CONTACTS: EntityContact[] = Object.keys(IGT_ENTITIES)
  .map((key) => {
    const entity = entityFromInfo(key);
    const row = parsed.lcvps.find((r) => r.entity.toUpperCase() === key);
    return { entity, lcvp: { role: row?.role ?? LCVP_ROLE, name: row?.name ?? null, email: row?.email ?? null, whatsapp: row?.whatsapp ?? null } };
  })
  .sort((a, b) => a.entity.name.localeCompare(b.entity.name));

export function contactForEntity(slug: string | undefined): EntityContact | undefined {
  return ENTITY_CONTACTS.find((c) => c.entity.slug === slug);
}

export const hasDetails = (p: Person) => Boolean(p.name || p.email || p.whatsapp || p.telegram);

const toTestimonial = (t: z.output<typeof testimonialSchema>): Testimonial => ({
  ...t,
  entity: t.entity ? entityFromInfo(t.entity.toUpperCase()) : null,
});

/** Real testimonials; the sample ones are added only while the site shows sample opportunities. */
export function testimonials(includeSamples: boolean): Testimonial[] {
  return [...parsed.testimonials, ...(includeSamples ? samples : [])].map(toTestimonial);
}

export function whatsappHref(number: string): string | null {
  const digits = number.replace(/\D/g, "");
  return digits.length >= 7 ? `https://wa.me/${digits}` : null;
}

export function telegramHref(handle: string): string | null {
  const name = handle.trim().replace(/^https?:\/\/t\.me\//i, "").replace(/^@/, "");
  return /^[A-Za-z0-9_]{4,32}$/.test(name) ? `https://t.me/${name}` : null;
}
