/** Collapses whitespace and trims; null/undefined become "". */
export function clean(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value).replace(/\s+/g, " ").trim();
}

/** Like clean, but keeps line breaks (for descriptions). */
export function cleanMultiline(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** The value, or null when it is blank. */
export function orNull(value: unknown): string | null {
  return clean(value) || null;
}

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** A positive finite number, or null. Accepts numeric strings such as "60,000". */
export function positiveNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = typeof value === "number" ? value : Number(String(value).replace(/[,\s]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** EXPA constants arrive as "not_provided" or "Not Provided"; compare them in one form. */
export function constant(value: unknown): string {
  return clean(value).toLowerCase().replace(/[\s-]+/g, "_");
}

/** "computer_science" -> "Computer science". */
export function humanize(value: string): string {
  const spaced = clean(value.replace(/_/g, " "));
  return spaced ? spaced[0].toUpperCase() + spaced.slice(1) : spaced;
}
