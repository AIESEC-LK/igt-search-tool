import type { Entity, ISODate, LogisticsKey, Opportunity, Programme, Salary, Slot, WorkField } from "@/types/domain";

/** The slim card model sent to the browser for searching; full details stay on the server. */
export interface OpportunitySummary {
  id: string;
  programme: Programme;
  title: string;
  workField: WorkField;
  companyName: string;
  entity: Entity | null;
  location: string | null;
  salary: Salary | null;
  slots: Slot[];
  applicationsClose: ISODate | null;
  logistics: LogisticsKey[];
  /** Extra words the keyword search looks at. */
  keywords: string;
}

export function toSummary(o: Opportunity): OpportunitySummary {
  return {
    id: o.id,
    programme: o.programme,
    title: o.title,
    workField: o.workField,
    companyName: o.company.name,
    entity: o.entity,
    location: o.location,
    salary: o.salary,
    slots: o.slots,
    applicationsClose: o.applicationsClose,
    logistics: o.logistics.map((l) => l.key),
    keywords: [o.company.industry, ...o.skills.map((s) => s.name), ...o.backgrounds.map((b) => b.name), ...o.languages.map((l) => l.name)]
      .filter(Boolean)
      .join(" "),
  };
}
