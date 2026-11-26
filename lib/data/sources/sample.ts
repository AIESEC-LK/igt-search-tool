import sample from "@/content/sample/opportunities.json";

/**
 * Made-up internships in the live data's shape, so every page can be built
 * and checked before the real-time pull is connected. The site shows a
 * "sample listings" notice whenever this source is active.
 */
export async function fetchSample(): Promise<unknown[]> {
  return sample.opportunities;
}
