import { describe, expect, it } from "vitest";
import people from "@/content/people.json";
import { ENTITY_CONTACTS, peopleSchema, telegramHref, testimonials, whatsappHref } from "@/lib/people";

describe("content/people.json", () => {
  it("is valid and lists the 7 iGT entities", () => {
    expect(() => peopleSchema.parse(people)).not.toThrow();
    expect(ENTITY_CONTACTS).toHaveLength(7);
  });

  it("rejects unknown entity codes", () => {
    const bad = { ...people, lcvps: [{ entity: "Ruhuna", name: "X" }] };
    expect(peopleSchema.safeParse(bad).success).toBe(false);
  });

  it("only adds sample testimonials in sample mode", () => {
    expect(testimonials(true).length).toBeGreaterThan(testimonials(false).length);
    expect(testimonials(true).find((t) => t.entity)?.entity?.name).toMatch(/^AIESEC in /);
  });
});

describe("contact links", () => {
  it("builds WhatsApp and Telegram links", () => {
    expect(whatsappHref("+94 77 123 4567")).toBe("https://wa.me/94771234567");
    expect(whatsappHref("12")).toBeNull();
    expect(telegramHref("@igt_lanka")).toBe("https://t.me/igt_lanka");
    expect(telegramHref("https://t.me/igt_lanka")).toBe("https://t.me/igt_lanka");
    expect(telegramHref("no spaces allowed")).toBeNull();
  });
});
