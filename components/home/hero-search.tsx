"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, ChevronDown, Search } from "lucide-react";
import { DURATION_BANDS } from "@/lib/data/config";
import { searchHref } from "@/lib/filters";
import { formatMonth } from "@/lib/format";
import type { DurationBand, Programme } from "@/types/domain";
import type { FilterOptions } from "@/lib/views";

interface SelectOption {
  value: string;
  label: string;
}

function FilterSelect({
  id,
  label,
  placeholder,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value)?.label ?? placeholder;

  return (
    <div className="relative min-w-0">
      <button
        id={id}
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex h-11 w-full items-center justify-between gap-2 rounded-2xl border border-border bg-card/90 px-4 text-sm text-ink transition hover:border-brand focus-visible:border-primary"
      >
        <span className="truncate">{selected}</span>
        <ChevronDown className={`size-4 shrink-0 text-subtle transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
      {open && (
        <ul
          role="listbox"
          aria-labelledby={id}
          className="absolute left-0 z-30 mt-2 max-h-60 w-full min-w-[12rem] overflow-y-auto rounded-2xl border border-border bg-card p-1.5 shadow-xl"
        >
          {[{ value: "", label: placeholder }, ...options].map((opt) => {
            const active = value === opt.value;
            return (
              <li key={opt.value || "__all"} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center rounded-xl px-3 py-2 text-left text-sm font-medium transition ${
                    active ? "bg-accent text-primary" : "text-ink hover:bg-muted"
                  }`}
                >
                  {opt.label}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function HeroSearch({ options, programme }: { options: FilterOptions; programme: Programme }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [month, setMonth] = useState("");
  const [field, setField] = useState("");
  const [duration, setDuration] = useState("");
  const [entity, setEntity] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    router.push(
      searchHref({
        programme,
        q,
        months: month ? [month] : [],
        fields: field ? [field] : [],
        durations: duration ? [duration as DurationBand] : [],
        entities: entity ? [entity] : [],
      }),
    );
  }

  return (
    <form role="search" aria-label="Find opportunities" onSubmit={submit} className="glass-panel rounded-3xl p-3 sm:p-4">
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <label htmlFor="hero-q" className="sr-only">
            Search opportunities
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-subtle" aria-hidden />
          <input
            id="hero-q"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Role, skill, or company…"
            className="h-11 w-full rounded-2xl border border-border bg-card/90 pr-3 pl-10 text-sm text-ink placeholder:text-subtle focus-visible:border-primary"
          />
        </div>
        <FilterSelect
          id="hero-month"
          label="Month"
          placeholder="Any Month"
          value={month}
          onChange={setMonth}
          options={options.months.map((m) => ({ value: m, label: formatMonth(m) }))}
        />
        <FilterSelect
          id="hero-field"
          label="Work field"
          placeholder="Any Work Field"
          value={field}
          onChange={setField}
          options={options.fields.map((f) => ({ value: f.slug, label: f.name }))}
        />
        <FilterSelect
          id="hero-duration"
          label="Duration"
          placeholder="Any Duration"
          value={duration}
          onChange={setDuration}
          options={DURATION_BANDS.map((b) => ({ value: b.key, label: b.label }))}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by entity">
          <span className="text-xs font-medium text-muted-foreground">Entities:</span>
          {options.entities.map((e) => {
            const active = entity === e.slug;
            return (
              <button
                key={e.slug}
                type="button"
                onClick={() => setEntity(active ? "" : e.slug)}
                aria-pressed={active}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  active
                    ? "border-primary bg-primary text-white"
                    : "border-border bg-card/80 text-ink hover:border-brand hover:text-primary"
                }`}
              >
                {e.code}
              </button>
            );
          })}
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#0cb9c1] to-[#067a80] px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-cyan-500/20 transition hover:scale-[1.02] active:scale-[0.99]"
        >
          Search
          <ArrowRight className="size-4" aria-hidden />
        </button>
      </div>
    </form>
  );
}
