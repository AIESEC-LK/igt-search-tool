import { Quote } from "lucide-react";
import type { Testimonial } from "@/lib/people";

/** Quotes from past interns, from content/people.json. Hidden when there are none. */
export function Testimonials({ items }: { items: Testimonial[] }) {
  if (!items.length) return null;
  return (
    <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {items.map((t) => {
        const where = [t.company, t.entity?.name].filter(Boolean).join(" · ");
        return (
          <li key={`${t.name}-${t.quote.slice(0, 20)}`}>
            <figure className="flex h-full flex-col rounded-2xl border border-border bg-card p-6">
              <Quote className="size-7 text-brand" aria-hidden />
              <blockquote className="mt-3 flex-1 text-[0.95rem] leading-relaxed text-ink">“{t.quote}”</blockquote>
              <figcaption className="mt-5 flex items-center gap-3 border-t border-border pt-4">
                <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent font-semibold text-accent-foreground">
                  {t.name
                    .split(/\s+/)
                    .map((w) => w[0])
                    .slice(0, 2)
                    .join("")
                    .toUpperCase()}
                </span>
                <span className="min-w-0 text-sm">
                  <span className="block font-semibold text-ink">
                    {t.name}
                    {t.country && <span className="font-normal text-muted-foreground"> · {t.country}</span>}
                  </span>
                  {where && <span className="block text-muted-foreground">{where}</span>}
                </span>
              </figcaption>
            </figure>
          </li>
        );
      })}
    </ul>
  );
}
