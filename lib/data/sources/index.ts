import type { DataSourceName } from "@/types/domain";
import type { DataSettings } from "../settings";
import { fetchExpa } from "./expa";
import { fetchSample } from "./sample";

/**
 * A data source returns raw internship records in the shape described in
 * lib/data/raw.ts (EXPA's field names). The normaliser does the rest.
 *
 * To connect the live pull: add a file here that fetches the records, add it
 * to SOURCES, add its name to DataSourceName in types/domain.ts and set
 * DATA_SOURCE. See docs/data-source.md.
 */
export interface SourceAdapter {
  fetch: (settings: DataSettings) => Promise<unknown[]>;
  /** Whether aiesec.org apply links can be built from the record ids. */
  buildApplyLinks: boolean;
}

export const SOURCES: Record<DataSourceName, SourceAdapter> = {
  sample: { fetch: fetchSample, buildApplyLinks: false },
  expa: { fetch: fetchExpa, buildApplyLinks: true },
};
