# Where the data comes from

## Today: sample data

Until the real-time pull is connected, the site reads `content/sample/opportunities.json` (`DATA_SOURCE=sample`, the default). These are made-up internships:

- Every company name ends in "(sample)".
- No apply links are built for them, so the Apply button is greyed out.
- Every page with listings shows a "Preview with sample internships" notice.
- The sample testimonials in `content/sample/testimonials.json` only show in this mode.

## Connecting the live pull

Everything after the fetch is already in place, so connecting a source is one file:

1. Add `lib/data/sources/<name>.ts` exporting a function that returns the raw records (an array):

   ```ts
   import type { DataSettings } from "../settings";
   import { SourceUnavailableError } from "../source-error";

   export async function fetchLive(settings: DataSettings): Promise<unknown[]> {
     const response = await fetch(process.env.LIVE_DATA_URL!, { cache: "no-store", signal: AbortSignal.timeout(settings.timeoutMs) });
     if (!response.ok) throw new SourceUnavailableError(`The live source responded with HTTP ${response.status}.`);
     return (await response.json()).opportunities;
   }
   ```

2. Register it in `lib/data/sources/index.ts`:

   ```ts
   live: { fetch: fetchLive, buildApplyLinks: true },
   ```

   `buildApplyLinks: true` makes the Apply button open `https://aiesec.org/opportunity/global-talent/<id>` when a record has no `application_url`.

3. Add the name to `DataSourceName` in `types/domain.ts` and set `DATA_SOURCE=live`.

Keep any keys on the server (no `NEXT_PUBLIC_` prefix). Sources are only called from `lib/data/source.ts`, which pages reach through the server-only loader.

If the source gives a different shape, either map it to the shape below inside the source file, or adjust `lib/data/raw.ts` and `lib/data/normalize.ts`. The tests in `tests/normalize.test.ts` and `tests/logistics.test.ts` show what each field turns into.

## The record shape

One record per internship, using EXPA's field names (`lib/data/raw.ts`). Only `id` and `title` are required. Anything missing or null is left empty on the site, never guessed.

| Field | Used for |
| --- | --- |
| `id`, `title`, `description` | The opportunity |
| `programme.id` / `programme.short_name_display` | Global Talent (8 / `GTa`) or Global Teacher (9 / `GTe`): the Talent / Teacher switch and the aiesec.org apply link. Missing means Global Talent |
| `sub_product.name` | Work field filter and the month cards' work-field breakdown. Empty becomes "Other" (Talent) or "Teaching" (Teacher; EXPA never sets it for Global Teacher) |
| `organisation.name`, `website`, `summary`, `industry`, `size` | Company section |
| `host_lc.id` / `host_lc.name` | Entity. Records from entities that aren't one of the 7 iGT entities are left out |
| `location` | City shown on cards (falls back to "Sri Lanka") |
| `role_info.responsibilities` (list or one per line), `role_info.learning_points_list` | Role section |
| `specifics_info.salary`, `salary_currency.alphabetic_code`, `salary_periodicity` | Salary: amount, currency, how often |
| `specifics_info.working_hours`, `working_days`, `expected_work_schedule.from/to`, `work_schedule_note` | Working hours |
| `opportunity_fee.fee`, `currency`, `breakdown[{label, amount}]`, `note` | Participation fee and Fee details |
| `available_slots[]`: `start_date`, `end_date`, `available_openings` (or `openings`), `status`, `applications_close_date` | Slots, month cards, month and duration filters |
| `applications_close_date` | Apply-before date when a slot has none |
| `logistics_info` (see below) | Logistics |
| `languages[]`, `skills[]`, `backgrounds[]`: `constant_name`, `level`, `option` (`required`/`preferred`) | Requirements |
| `nationalities[]`: `name` | Requirements |
| `application_url` | Overrides the aiesec.org apply link |

### Slots

A slot is shown when it starts today or later, has open places, isn't closed, and its apply-before date hasn't passed. Its length in weeks decides the duration group, set in `DURATION_BANDS` in `lib/data/config.ts`:

| Group | Length |
| --- | --- |
| Short | up to 12 weeks |
| Mid | 13 to 26 weeks |
| Long | over 26 weeks |

### Logistics

Built by `lib/data/logistics.ts`. An item appears only if it exists for that opportunity:

| Item | Shown when | Details shown (only if filled in) |
| --- | --- | --- |
| Accommodation | `accommodation_provided` is "provided", or it has coverage or details | `accommodation_details`, who pays (`accommodation_covered`) |
| Meals | `food_provided` is "provided", or it has coverage or details | `no_of_meals` per day, `food_details`, who pays |
| Transport | `transportation_provided` is "provided", or it has coverage or details | `transportation_details`, who pays |
| Laptop or computer | `computer_provided` is "provided" | |
| Visa | any of `visa_type`, `visa_duration`, `visa_link` | each of those |
| Health insurance | `health_insurance_info` | the text |

Items marked "not provided" are hidden, as are items with nothing filled in.

## Caching

`lib/data/source.ts` keeps the dataset in memory for `DATA_CACHE_SECONDS` (10 minutes by default), then serves the old copy while one background refresh runs. A failed refresh keeps the last good copy for up to `DATA_MAX_STALE_SECONDS`. With no good copy, pages say the list is temporarily unavailable. When the date changes in Sri Lanka the data is refreshed straight away, so slots that have passed drop off.
