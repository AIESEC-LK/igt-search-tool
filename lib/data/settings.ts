import type { DataSourceName } from "@/types/domain";
import { SOURCES } from "./sources";

function numberSetting(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw.trim() === "") return fallback;
  const value = Number(raw);
  return Number.isFinite(value) && value >= 0 ? value : fallback;
}

export interface DataSettings {
  /** Seconds a fetched copy is treated as fresh. */
  ttlSeconds: number;
  /** Extra seconds an older copy may be served while refreshing or after a failure. */
  maxStaleSeconds: number;
  /** Timeout for one fetch, in milliseconds. */
  timeoutMs: number;
}

export function dataSettings(): DataSettings {
  return {
    ttlSeconds: numberSetting("DATA_CACHE_SECONDS", 600),
    maxStaleSeconds: numberSetting("DATA_MAX_STALE_SECONDS", 86_400),
    timeoutMs: numberSetting("DATA_FETCH_TIMEOUT_MS", 20_000),
  };
}

/** DATA_SOURCE picks a source from lib/data/sources; "sample" until the live pull is connected. */
export function dataSource(): DataSourceName {
  const name = process.env.DATA_SOURCE?.trim().toLowerCase();
  return name && name in SOURCES ? (name as DataSourceName) : "sample";
}
