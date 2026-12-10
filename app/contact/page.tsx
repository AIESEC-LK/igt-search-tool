import type { Metadata } from "next";
import { PersonDetails } from "@/components/contact/person-details";
import { EntityMark } from "@/components/entities/entity-logo";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { ENTITY_CONTACTS, MCVP } from "@/lib/people";

export const metadata: Metadata = {
  title: "Contact",
  description: "Reach the national iGT team or the iGT Marketing & International Relations contact of each AIESEC entity in Sri Lanka.",
};

export default function ContactPage() {
  return (
    <div className="container-page py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
      <h1 className="mt-6 text-3xl font-semibold text-ink sm:text-4xl">Contact</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
        Questions about a Global Talent or Global Teacher opportunity? Contact the entity that hosts it, or the national iGT team.
      </p>

      <section aria-labelledby="entities-heading" className="mt-10">
        <h2 id="entities-heading" className="text-xl font-semibold text-ink">
          Entities
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Each entity&rsquo;s Local Committee Vice President for incoming Global Talent, Marketing &amp; International Relations (LCVP iGT M&amp;IR).
        </p>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ENTITY_CONTACTS.map(({ entity, lcvp }) => (
            <li key={entity.slug} id={`entity-${entity.slug}`} className="surface flex scroll-mt-24 flex-col rounded-lg p-5">
              <div className="flex items-center gap-3 border-b border-border pb-4">
                <EntityMark team={entity} size={28} className="rounded-md" />
                <h3 className="font-semibold text-ink">{entity.name}</h3>
              </div>
              <PersonDetails person={lcvp} className="pt-4" />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="national-heading" className="mt-12">
        <h2 id="national-heading" className="text-xl font-semibold text-ink">
          National team
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">The Member Committee Vice President for incoming Global Talent (MCVP iGT), AIESEC in Sri Lanka.</p>
        <div className="surface mt-5 max-w-md rounded-lg p-5">
          <PersonDetails person={MCVP} showTelegram />
        </div>
      </section>
    </div>
  );
}
