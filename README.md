# AIESEC iGT Search Tool

A web app for finding AIESEC in Sri Lanka's incoming Global Talent (iGT) internships: browse by month, filter by work field, duration and entity, read the full role, pay, fees and logistics, and apply.

Built on the same stack as the [iGV Opportunity Finder](https://igv-searchtool.aiesec.lk/):

- Next.js 16 (App Router), React 19, TypeScript (strict)
- Tailwind CSS 4, shadcn/ui (Base UI), Lucide icons
- Zod for validating data, Vitest for tests

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / server |
| `npm test` | Unit tests (Vitest) |
| `npm run typecheck` | Generate route types and run `tsc` |
| `npm run lint` | ESLint |

## Project structure

```
app/                    routes
components/
  site/                 header, footer, breadcrumbs
  ui/                   shadcn/ui primitives
lib/
  brand.ts              product naming
  data/                 data source, normaliser, cache
content/                editable content (contacts, testimonials, sample data)
docs/                   how the data flows
public/brand/           AIESEC logos (from aiesec.lk); app/favicon.ico is the AIESEC human
public/entities/        each entity's own AIESEC logo
tests/                  unit tests
```
