import type { ISODate, MonthKey, Money } from "@/types/domain";

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isISODate(value: unknown): value is ISODate {
  if (typeof value !== "string") return false;
  const match = ISO_DATE.exec(value);
  if (!match) return false;
  const [, y, m, d] = match.map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

export function isMonthKey(value: unknown): value is MonthKey {
  return typeof value === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

/** "2027-01-05T00:00:00Z" or "2027-01-05" -> "2027-01-05"; anything unreadable -> null. */
export function toISODate(value: unknown): ISODate | null {
  if (typeof value !== "string") return null;
  const head = value.trim().slice(0, 10);
  return isISODate(head) ? head : null;
}

/** Date-only values are always handled in UTC so no timezone shifts the day. */
export function isoToUTCDate(iso: ISODate): Date {
  return new Date(`${iso}T00:00:00Z`);
}

export function daysBetween(start: ISODate, end: ISODate): number {
  return Math.round((isoToUTCDate(end).getTime() - isoToUTCDate(start).getTime()) / 86_400_000);
}

/** Today's date in Sri Lanka, where every listed internship takes place. */
export function todayISO(now = new Date()): ISODate {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Colombo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export const monthOf = (iso: ISODate): MonthKey => iso.slice(0, 7);

/** The month key `count` months after `month`. */
export function addMonths(month: MonthKey, count: number): MonthKey {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + count, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

const fmt = (iso: ISODate, options: Intl.DateTimeFormatOptions) =>
  isoToUTCDate(iso).toLocaleDateString("en-GB", { timeZone: "UTC", ...options });

export function formatDate(iso: ISODate, withYear = true): string {
  return fmt(iso, { day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}) });
}

export function formatRange(start: ISODate, end: ISODate): string {
  return `${formatDate(start, start.slice(0, 4) !== end.slice(0, 4))} – ${formatDate(end)}`;
}

/** "2027-01" -> "January 2027" (or "Jan 2027" when short). */
export function formatMonth(month: MonthKey, short = false): string {
  return fmt(`${month}-01`, { month: short ? "short" : "long", year: "numeric" });
}

/** "LKR 60,000", "EUR 250.50". Whole amounts drop the decimals. */
export function formatMoney({ amount, currency }: Money): string {
  const whole = Number.isInteger(amount);
  const number = amount.toLocaleString("en-GB", {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  });
  return `${currency} ${number}`;
}

export function plural(count: number, singular: string, pluralForm = `${singular}s`): string {
  return `${count.toLocaleString("en-GB")} ${count === 1 ? singular : pluralForm}`;
}

/** "6 weeks", "1 week". */
export const weeksLabel = (weeks: number) => plural(weeks, "week");
