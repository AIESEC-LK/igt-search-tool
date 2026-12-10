# AIESEC iGT Search Tool

A web app for finding AIESEC in Sri Lanka's incoming Global Talent and Global Teacher (iGTa / iGTe) opportunities: switch between Talent and Teacher, browse by month, filter by work field, duration and entity, read the role, salary, fee, slots and logistics, and apply. Light and dark mode.

Built on the same stack as the [iGV Opportunity Finder](https://igv-searchtool.aiesec.lk/):

- Next.js 16 (App Router), React 19, TypeScript (strict)
- Tailwind CSS 4, shadcn/ui (Base UI), Lucide icons
- Zod for validating data, Vitest for tests

> **Live data:** set `DATA_SOURCE=expa` and `EXPA_TOKEN` to read open iGTa and iGTe opportunities from EXPA. Without them the site shows sample opportunities and says so on every page with listings. See [docs/data-source.md](docs/data-source.md).

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

No environment variables are needed for the sample data. See `.env.example` for the cache settings.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / server |
| `npm test` | Unit tests (Vitest) |
| `npm run typecheck` | Generate route types and run `tsc` |
| `npm run lint` | ESLint |

## Pages

| Route | What it shows |
| --- | --- |
| `/` | Talent / Teacher switch (`?programme=teacher`); headline and search bar (keyword, month, work field, duration, entity); a card per month with opportunities, slots, a Short / Mid / Long split and opportunities per work field; shortcuts to the 7 entities; testimonials when there are any |
| `/opportunities` | Talent / Teacher switch and filters for start month, work field, duration and entity. Filters are kept in the URL (`?programme=teacher&month=2027-01&field=teaching&duration=short&entity=cc`) so searches can be shared; Global Talent is the default and is left out of the URL |
| `/opportunities/[id]` | Role (description, responsibilities with Show more, working hours), salary, fee with Fee details, slots, logistics, requirements (languages, nationalities), company, the entity's LCVP iGT contact and the Apply button |
| `/contact` | MCVP iGT (name, email, WhatsApp, Telegram) and the LCVP iGT of each entity (name, entity, email, WhatsApp) |

Compared with the iGV tool, SDG browsing and filters, the "Starting soon" section, projects and the old Apps Script extras (planning documents, booklets, date picker) are gone.

## Editing content (no code changes)

**Contacts and testimonials** live in [`content/people.json`](content/people.json). Edit the file on GitHub and redeploy:

```json
{
  "mcvp": { "role": "MCVP iGT", "name": "…", "email": "…@aiesec.net", "whatsapp": "+94 77 123 4567", "telegram": "@username" },
  "lcvps": [{ "entity": "CC", "name": "…", "email": "…", "whatsapp": "+94 …" }],
  "testimonials": [{ "name": "…", "country": "Germany", "entity": "CC", "company": "…", "quote": "…" }]
}
```

- Use `null` for anything not known yet. Contacts show "Email not added yet" and so on; the testimonials section is hidden while the list is empty.
- `entity` is one of `CC`, `CN`, `CS`, `Kandy`, `Ruhuna`, `SLIIT`, `USJ`. A testimonial can give an entity, a company or both.
- The file is checked against a schema (`lib/people.ts`) when the site builds and in `npm test`, so a typo fails the build instead of breaking a page.

**The 7 iGT entities** are listed in `IGT_ENTITIES` in [`lib/data/config.ts`](lib/data/config.ts) with their EXPA ids and logos. Only these appear in filters, on the home page and on the contacts page; listings from other entities are left out.

**Duration groups** (Short ≤ 12 weeks, Mid 13–26, Long > 26) are `DURATION_BANDS` in the same file.

## How the data flows

```
source (lib/data/sources/*)  ->  raw records in EXPA's shape (lib/data/raw.ts)
  ->  normalise (lib/data/normalize.ts, lib/data/logistics.ts)
  ->  in-memory cache (lib/data/source.ts)  ->  pages
```

- Slots are kept only when they start today or later, have open places and are still open for applications.
- Logistics show only the items that exist for an opportunity, and only the details that are filled in.
- Nothing missing is guessed: no salary shows "Not listed", no fee says so, empty sections are hidden.

Details, the record shape and how to connect the live pull: [docs/data-source.md](docs/data-source.md).

## Project structure

```
app/                    routes: /, /opportunities, /opportunities/[opportunityId], /contact
components/
  home/                 hero search, month cards, testimonials
  opportunities/        search page, filter panel, result cards
  opportunity/          details page parts: show-more list, fee card, slots table, logistics
  contact/ entities/ site/ states/ ui/
content/
  people.json           contacts and testimonials (edit freely)
  sample/               sample opportunities and testimonials, used when DATA_SOURCE isn't expa
lib/
  data/                 config, raw record schema, normaliser, logistics, sources, cache
  filters/              filtering, facet counts, sorting, URL parameters
  people.ts             contacts and testimonials loader
  views.ts summary.ts   month cards, entity counts, card models
types/domain.ts         the data model
tests/                  unit tests
docs/data-source.md     data flow and how to connect the live pull
```

## Branding

Follows aiesec.lk and the iGV tool: Poppins, the AIESEC logo and "Sincerely Sri Lankan" mark in the header, the AIESEC human as favicon and the same footer. The accent is Global Talent teal (`#0CB9C1`, with `#067A80` for buttons and links so white text meets WCAG AA). Entity logos are in `public/entities/`.
