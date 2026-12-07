import type { Metadata } from "next";
import { PersonDetails } from "@/components/contact/person-details";
import { EntityLogoPanel } from "@/components/entities/entity-logo";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { ENTITY_CONTACTS, MCVP } from "@/lib/people";

export const metadata: Metadata = {
  title: "Contact",
  description: "Reach the national iGT team or the iGT team of each AIESEC entity in Sri Lanka.",
};

export default function ContactPage() {
  return (
    <div className="container-page py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />
      <h1 className="mt-6 text-4xl font-semibold text-ink">Contact</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
        Questions about an internship? Ask the national Global Talent team, or go straight to the entity that hosts it.
      </p>

      <section aria-labelledby="mcvp-heading" className="mt-10">
        <h2 id="mcvp-heading" className="text-2xl font-semibold text-ink">
          National team
        </h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">The Member Committee Vice President for incoming Global Talent.</p>
        <div className="glass-card mt-4 rounded-3xl p-7">
          <span className="mb-3 inline-block rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-[#067a80]">National</span>
          <PersonDetails person={MCVP} showTelegram />
        </div>
      </section>

      <section aria-labelledby="entities-heading" className="mt-14">
        <h2 id="entities-heading" className="text-2xl font-semibold text-ink">
          Entities
        </h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">The Local Committee Vice President for incoming Global Talent in each entity.</p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ENTITY_CONTACTS.map(({ entity, lcvp }) => (
            <li key={entity.slug} id={`entity-${entity.slug}`} className="glass-card flex scroll-mt-24 flex-col gap-4 rounded-3xl p-5">
              <EntityLogoPanel team={entity} />
              <div className="px-1">
                <h3 className="text-lg font-semibold text-ink">{entity.name.replace(/^AIESEC in /, "")}</h3>
                <p className="text-sm text-muted-foreground">{entity.name}</p>
              </div>
              <div className="border-t border-border px-1 pt-4">
                <PersonDetails person={lcvp} />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
