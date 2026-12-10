import { PROGRAMMES } from "../config";
import type { DataSettings } from "../settings";
import { SourceUnavailableError } from "../source-error";

export interface ExpaConfig {
  endpoint: string;
  token: string;
  committee: number;
  /** EXPA programme ids: 8 = Global Talent, 9 = Global Teacher. */
  programmes: number[];
  timeoutMs: number;
}

const QUERY = `query Opportunities($page: Int, $perPage: Int, $filters: OpportunityFilter) {
  opportunities(page: $page, per_page: $perPage, filters: $filters) {
    data {
      id
      title
      programme { id short_name_display }
      description
      location
      applications_close_date
      sub_product { name }
      organisation { name website summary }
      host_lc { id name }
      role_info { learning_points_list }
      specifics_info {
        salary
        salary_currency { alphabetic_code }
        salary_periodicity
        expected_work_schedule
      }
      logistics_info {
        accommodation_provided
        accommodation_covered
        food_provided
        food_covered
        no_of_meals
        transportation_provided
        transportation_covered
        computer_provided
      }
      available_slots {
        id
        start_date
        end_date
        openings
        available_openings
        status
        applications_close_date
      }
      languages { constant_name level option }
      nationalities { constant_name }
      skills { constant_name level option }
      backgrounds { constant_name level option }
    }
    paging { total_pages current_page }
  }
}`;

const PER_PAGE = 100;

export function expaConfig(timeoutMs: number): ExpaConfig {
  return {
    endpoint: process.env.EXPA_GRAPHQL_URL?.trim() || "https://gis-api.aiesec.org/graphql",
    token: process.env.EXPA_TOKEN?.trim() ?? "",
    committee: Number(process.env.EXPA_COMMITTEE_ID ?? 1623),
    programmes: programmeIds(process.env.EXPA_PROGRAMME_IDS),
    timeoutMs,
  };
}

/** "8,9" -> [8, 9]. Defaults to both iGT programmes. */
export function programmeIds(raw: string | undefined): number[] {
  const ids = (raw ?? "")
    .split(",")
    .map((v) => Number(v.trim()))
    .filter((n) => Number.isInteger(n) && n > 0);
  return ids.length ? [...new Set(ids)] : Object.values(PROGRAMMES).map((p) => p.expaId);
}

type Page<T> = { data: T[]; paging: { total_pages: number } };

/** Fetches every open Global Talent and Global Teacher opportunity hosted by the configured committee from EXPA. */
export async function fetchExpa(settings: DataSettings, config = expaConfig(settings.timeoutMs)): Promise<unknown[]> {
  if (!config.token) {
    throw new SourceUnavailableError("EXPA is selected as the data source but EXPA_TOKEN is not set.");
  }

  const all: unknown[] = [];
  for (let page = 1; ; page++) {
    let response: Response;
    try {
      response = await fetch(config.endpoint, {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json", Authorization: config.token },
        body: JSON.stringify({
          query: QUERY,
          variables: {
            page,
            perPage: PER_PAGE,
            filters: { committee: config.committee, programmes: config.programmes, status: "open" },
          },
        }),
        signal: AbortSignal.timeout(config.timeoutMs),
      });
    } catch (error) {
      throw new SourceUnavailableError("EXPA could not be reached.", String(error));
    }

    if (response.status === 401 || response.status === 403) {
      throw new SourceUnavailableError(
        "EXPA rejected the access token.",
        "The public token may have changed; update EXPA_TOKEN.",
      );
    }
    if (!response.ok) {
      throw new SourceUnavailableError(`EXPA responded with HTTP ${response.status}.`);
    }

    const body = (await response.json()) as {
      data?: { opportunities: Page<unknown> };
      errors?: { message: string }[];
    };
    if (body.errors?.length || !body.data) {
      const detail = body.errors?.map((e) => e.message).join("; ");
      if (detail && /authori[sz]/i.test(detail)) {
        throw new SourceUnavailableError("EXPA rejected the access token.", detail);
      }
      throw new SourceUnavailableError("EXPA returned an error.", detail);
    }

    all.push(...body.data.opportunities.data);
    if (page >= body.data.opportunities.paging.total_pages) break;
  }

  return all;
}
