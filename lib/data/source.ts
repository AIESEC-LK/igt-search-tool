import type { Dataset } from "@/types/domain";
import { todayISO } from "@/lib/format";
import { normalize } from "./normalize";
import { dataSettings, dataSource, type DataSettings } from "./settings";
import { SourceUnavailableError } from "./source-error";
import { SOURCES } from "./sources";

/**
 * Fetches internships from the source chosen by DATA_SOURCE and keeps the
 * normalised dataset in memory:
 *
 * - Fresh for DATA_CACHE_SECONDS (default 10 minutes). Filtering runs on the
 *   loaded data, so changing filters never fetches again.
 * - After that, the cached copy is served while one background refresh runs.
 * - A failed refresh keeps the last good copy for up to DATA_MAX_STALE_SECONDS.
 * - With no good copy the error is thrown so the page can say so. There is no
 *   fallback data.
 *
 * The cache is per server process; on serverless hosting each instance keeps
 * its own copy.
 */

export async function fetchDataset(settings: DataSettings = dataSettings()): Promise<Dataset> {
  const name = dataSource();
  const adapter = SOURCES[name];
  let records: unknown[];
  try {
    records = await adapter.fetch(settings);
  } catch (error) {
    if (error instanceof SourceUnavailableError) throw error;
    throw new SourceUnavailableError("The internship source could not be read.", String(error));
  }
  if (!Array.isArray(records)) throw new SourceUnavailableError("The internship source returned something that isn't a list.");

  const { dataset, skipped } = normalize(records, { source: name, today: todayISO(), buildApplyLinks: adapter.buildApplyLinks });
  if (skipped.length) {
    console.warn(`[igt-search-tool] ${skipped.length} record(s) left out:`, skipped.map((s) => `${s.id}: ${s.reason}`).join("; "));
  }
  if (records.length > 0 && dataset.opportunities.length === 0) {
    throw new SourceUnavailableError("None of the internship records could be read.", skipped[0]?.reason);
  }
  return dataset;
}

interface CacheState {
  dataset?: Dataset;
  loadedAt?: number;
  /** The Sri Lanka date the copy was normalised on; slots are re-checked when it changes. */
  day?: string;
  inflight?: Promise<Dataset>;
}

const globalCache = globalThis as typeof globalThis & { __igtDatasetCache?: CacheState };
const cache: CacheState = (globalCache.__igtDatasetCache ??= {});

function refresh(settings: DataSettings): Promise<Dataset> {
  cache.inflight ??= fetchDataset(settings)
    .then((dataset) => {
      cache.dataset = dataset;
      cache.loadedAt = Date.now();
      cache.day = todayISO();
      return dataset;
    })
    .finally(() => {
      cache.inflight = undefined;
    });
  return cache.inflight;
}

export async function getDataset(): Promise<Dataset> {
  const settings = dataSettings();
  const age = cache.loadedAt ? (Date.now() - cache.loadedAt) / 1000 : Infinity;
  const sameDay = cache.day === todayISO();

  if (cache.dataset && age < settings.ttlSeconds + settings.maxStaleSeconds) {
    if (sameDay && age < settings.ttlSeconds) return cache.dataset;
    if (sameDay) {
      refresh(settings).catch((error: unknown) => console.error("[igt-search-tool] background refresh failed:", error));
      return cache.dataset;
    }
    // A new day: wait for fresh data so passed slots drop off, but keep the old copy if the source is down.
    try {
      return await refresh(settings);
    } catch (error) {
      console.error("[igt-search-tool] refresh failed, serving the last good copy:", error);
      return cache.dataset;
    }
  }
  return refresh(settings);
}
