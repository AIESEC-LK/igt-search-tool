"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search, SearchX, SlidersHorizontal, X } from "lucide-react";
import { FilterPanel } from "@/components/opportunities/filter-panel";
import { OpportunityCard } from "@/components/opportunities/opportunity-card";
import { ProgrammeSwitch } from "@/components/site/programme-switch";
import { ProgrammeTheme } from "@/components/site/programme-theme";
import { Sheet, SheetClose, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { bandInfo, PROGRAMMES } from "@/lib/data/config";
import { applyFilters, countActiveFilters, DEFAULT_FILTERS, facetCounts, type Filters, SORTS, type SortKey, toSearchParams } from "@/lib/filters";
import { formatMonth, plural } from "@/lib/format";
import type { OpportunitySummary } from "@/lib/summary";
import { optionsFor } from "@/lib/views";
import type { Entity, Programme } from "@/types/domain";

const PAGE_SIZE = 24;

interface ExplorerProps {
  /** Every opportunity of both programmes; the Talent / Teacher switch picks which are listed. */
  opportunities: OpportunitySummary[];
  entities: Entity[];
  programmeCounts: Record<Programme, number>;
  initialFilters: Filters;
}

export function OpportunityExplorer({ opportunities, entities, programmeCounts, initialFilters }: ExplorerProps) {
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [query, setQuery] = useState(initialFilters.q);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [sortOpen, setSortOpen] = useState(false);
  const resultsRef = useRef<HTMLHeadingElement>(null);

  // Typing filters immediately; the URL catches up after a short pause.
  useEffect(() => {
    const handle = setTimeout(() => setFilters((f) => (f.q === query ? f : { ...f, q: query })), 200);
    return () => clearTimeout(handle);
  }, [query]);

  useEffect(() => {
    const params = toSearchParams(filters).toString();
    const next = `${window.location.pathname}${params ? `?${params}` : ""}${window.location.hash}`;
    if (next !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
      window.history.replaceState(window.history.state, "", next);
    }
  }, [filters]);

  const live = useMemo(() => ({ ...filters, q: query }), [filters, query]);
  // Months and work fields on offer in the chosen programme only.
  const options = useMemo(
    () => optionsFor(opportunities.filter((o) => o.programme === filters.programme), entities),
    [opportunities, entities, filters.programme],
  );
  const results = useMemo(() => applyFilters(opportunities, live), [opportunities, live]);
  const counts = useMemo(() => facetCounts(opportunities, live), [opportunities, live]);
  const activeCount = countActiveFilters(live);
  const returnTo = toSearchParams(live).toString();

  const update = (patch: Partial<Filters>) => {
    setFilters((f) => ({ ...f, ...patch }));
    setLimit(PAGE_SIZE);
  };
  const clearAll = () => {
    setQuery("");
    setFilters({ ...DEFAULT_FILTERS, programme: filters.programme, sort: filters.sort });
    setLimit(PAGE_SIZE);
  };
  // Work fields differ between the programmes, so a chosen field is dropped when switching.
  const switchProgramme = (programme: Programme) => update({ programme, fields: [] });

  const chips: { key: string; label: string; remove: () => void }[] = [];
  if (query.trim()) chips.push({ key: "q", label: `“${query.trim()}”`, remove: () => setQuery("") });
  for (const m of filters.months) chips.push({ key: `m${m}`, label: formatMonth(m), remove: () => update({ months: filters.months.filter((x) => x !== m) }) });
  for (const slug of filters.fields)
    chips.push({
      key: `f${slug}`,
      label: options.fields.find((f) => f.slug === slug)?.name ?? slug,
      remove: () => update({ fields: filters.fields.filter((x) => x !== slug) }),
    });
  for (const d of filters.durations)
    chips.push({ key: `d${d}`, label: `${bandInfo(d).label} (${bandInfo(d).range})`, remove: () => update({ durations: filters.durations.filter((x) => x !== d) }) });
  for (const slug of filters.entities)
    chips.push({
      key: `e${slug}`,
      label: options.entities.find((e) => e.slug === slug)?.name ?? slug,
      remove: () => update({ entities: filters.entities.filter((x) => x !== slug) }),
    });

  const panel = <FilterPanel filters={live} options={options} counts={counts} onChange={update} />;

  return (
    <div>
      <ProgrammeTheme programme={filters.programme} />
      <ProgrammeSwitch value={filters.programme} counts={programmeCounts} onChange={switchProgramme} className="mb-4" />
      <div id="search" className="surface scroll-mt-24 rounded-lg p-4 sm:p-5">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            setFilters((f) => ({ ...f, q: query }));
            resultsRef.current?.focus();
          }}
          className="flex gap-3"
        >
          <div className="min-w-0 flex-1">
            <label htmlFor="keyword" className="mb-1.5 block text-xs font-medium text-muted-foreground">
              What are you looking for?
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle" aria-hidden />
              <input
                id="keyword"
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setLimit(PAGE_SIZE);
                }}
                placeholder={filters.programme === "teacher" ? "Try “English”, “science”, a school or a city" : "Try “marketing”, “React”, a company or a city"}
                className="h-11 w-full rounded-md border border-input bg-card pr-3 pl-9 text-sm text-ink placeholder:text-subtle hover:border-subtle focus-visible:border-primary"
              />
            </div>
          </div>
          <button
            type="submit"
            className="hidden h-11 items-center justify-center gap-2 self-end rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary-strong sm:inline-flex"
          >
            Search
          </button>
        </form>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[18.5rem_1fr]">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto pr-2 pb-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-sans text-base font-semibold text-ink">Filters</h2>
              {activeCount > 0 && (
                <button type="button" onClick={clearAll} className="text-sm font-semibold text-primary hover:underline">
                  Clear all
                </button>
              )}
            </div>
            {panel}
          </div>
        </aside>

        <section aria-labelledby="results-heading" className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="results-heading" ref={resultsRef} tabIndex={-1} className="font-sans text-lg font-semibold text-ink outline-none" aria-live="polite">
                {plural(results.length, `${PROGRAMMES[filters.programme].name} opportunity`, `${PROGRAMMES[filters.programme].name} opportunities`)}
                {activeCount === 0 ? "" : " match"}
              </h2>
              {results.length > limit && <p className="text-sm text-muted-foreground">Showing the first {limit}</p>}
            </div>
            <div className="flex items-center gap-2">
              <Sheet>
                <SheetTrigger className="inline-flex h-10 items-center gap-2 rounded-md border border-input bg-card px-3.5 text-sm font-medium text-ink lg:hidden">
                  <SlidersHorizontal className="size-4" aria-hidden />
                  Filters
                  {activeCount > 0 && <span className="rounded-sm bg-primary px-1.5 text-xs leading-5 text-primary-foreground">{activeCount}</span>}
                </SheetTrigger>
                <SheetContent side="bottom" className="max-h-[88dvh] rounded-t-xl bg-card" showCloseButton>
                  <SheetHeader className="border-b border-border">
                    <SheetTitle className="font-heading text-lg">Filters</SheetTitle>
                  </SheetHeader>
                  <div className="overflow-y-auto px-4 pb-2">{panel}</div>
                  <SheetFooter className="flex-row border-t border-border">
                    <button type="button" onClick={clearAll} className="h-11 flex-1 rounded-md border border-input font-semibold text-ink">
                      Clear all
                    </button>
                    <SheetClose className="h-11 flex-[1.4] rounded-md bg-primary font-semibold text-primary-foreground">
                      Show {plural(results.length, "result")}
                    </SheetClose>
                  </SheetFooter>
                </SheetContent>
              </Sheet>
              <div className="relative mr-1">
                <button
                  id="sort"
                  type="button"
                  aria-haspopup="listbox"
                  aria-expanded={sortOpen}
                  onClick={() => setSortOpen((v) => !v)}
                  className="inline-flex h-10 items-center gap-2 rounded-md border border-input bg-card px-3.5 text-sm font-medium text-ink transition-colors hover:border-subtle"
                >
                  <span>Sort: {SORTS.find((s) => s.value === filters.sort)?.label}</span>
                  <ChevronDown className={`size-4 text-subtle transition-transform ${sortOpen ? "rotate-180" : ""}`} aria-hidden />
                </button>
                {sortOpen && (
                  <ul
                    role="listbox"
                    aria-labelledby="sort"
                    className="absolute right-0 z-30 mt-1 w-52 overflow-hidden rounded-md border border-border bg-popover p-1 shadow-lg"
                  >
                    {SORTS.map((s) => {
                      const active = filters.sort === s.value;
                      return (
                        <li key={s.value} role="option" aria-selected={active}>
                          <button
                            type="button"
                            onClick={() => {
                              update({ sort: s.value as SortKey });
                              setSortOpen(false);
                            }}
                            className={`flex w-full items-center rounded-sm px-2.5 py-2 text-left text-sm transition-colors ${
                              active
                                ? "bg-accent text-primary"
                                : "text-ink hover:bg-muted"
                            }`}
                          >
                            Sort: {s.label}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          </div>

          {chips.length > 0 && (
            <ul className="mt-4 flex flex-wrap items-center gap-2" aria-label="Active filters">
              {chips.map((chip) => (
                <li key={chip.key}>
                  <button
                    type="button"
                    onClick={chip.remove}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-card pr-2 pl-2.5 text-sm text-ink hover:border-subtle"
                    aria-label={`Remove filter: ${chip.label}`}
                  >
                    {chip.label}
                    <X className="size-3.5 text-muted-foreground" aria-hidden />
                  </button>
                </li>
              ))}
              <li>
                <button type="button" onClick={clearAll} className="h-8 px-2 text-sm font-semibold text-primary hover:underline">
                  Clear all
                </button>
              </li>
            </ul>
          )}

          {results.length === 0 ? (
            <div className="mt-6 rounded-lg border border-dashed border-input bg-card px-6 py-14 text-center">
              <SearchX className="mx-auto size-8 text-muted-foreground" aria-hidden />
              <p className="mt-3 font-heading text-xl font-semibold text-ink">No opportunities match all of that</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">Try another month, fewer filters or a different word.</p>
              <button type="button" onClick={clearAll} className="mt-5 h-10 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-strong">
                Clear all filters
              </button>
            </div>
          ) : (
            <>
              <ul className="mt-5 grid gap-3">
                {results.slice(0, limit).map((o) => (
                  <li key={o.id}>
                    <OpportunityCard opportunity={o} filters={live} returnTo={returnTo} />
                  </li>
                ))}
              </ul>
              {results.length > limit && (
                <div className="mt-8 flex flex-col items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setLimit((l) => l + PAGE_SIZE)}
                    className="h-11 rounded-md border border-input bg-card px-6 text-sm font-semibold text-ink hover:border-subtle"
                  >
                    Show {Math.min(PAGE_SIZE, results.length - limit)} more
                  </button>
                  <p className="text-sm text-muted-foreground">
                    {limit} of {results.length} shown
                  </p>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
