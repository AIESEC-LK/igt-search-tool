import type { Metadata } from "next";
import { OpportunityExplorer } from "@/components/opportunities/opportunity-explorer";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { SampleNotice } from "@/components/states/sample-notice";
import { SourceUnavailable } from "@/components/states/source-unavailable";
import { loadDataset } from "@/lib/data/load";
import { parseFilters } from "@/lib/filters";
import { toSummary } from "@/lib/summary";
import { programmeCounts } from "@/lib/views";

export const metadata: Metadata = {
  title: "Search opportunities",
  description: "Search Global Talent internships and Global Teacher roles in Sri Lanka by start month, work field, duration and entity.",
};

export default async function OpportunitiesPage({ searchParams }: PageProps<"/opportunities">) {
  const [result, params] = await Promise.all([loadDataset(), searchParams]);
  if (!result.ok) return <SourceUnavailable />;
  const { dataset } = result;

  return (
    <>
      {dataset.isSample && <SampleNotice />}
      <div className="container-page py-8 sm:py-10">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Opportunities" }]} />
        <h1 className="mt-6 mb-8 text-4xl font-semibold text-ink">Search opportunities</h1>
        <OpportunityExplorer
          opportunities={dataset.opportunities.map(toSummary)}
          entities={dataset.entities}
          programmeCounts={programmeCounts(dataset)}
          initialFilters={parseFilters(params)}
        />
      </div>
    </>
  );
}
