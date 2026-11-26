"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { DURATION_BANDS } from "@/lib/data/config";
import { searchHref } from "@/lib/filters";
import { formatMonth } from "@/lib/format";
import type { DurationBand } from "@/types/domain";
import type { FilterOptions } from "@/lib/views";

function Select({
  id,
  label,
  value,
  onChange,
  children,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-12 w-full appearance-none truncate rounded-xl border border-input bg-card pr-9 pl-3.5 text-[0.95rem] text-ink shadow-xs focus-visible:border-primary"
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      </div>
    </div>
  );
}

/** Home page search: keyword plus the four filters, sent to the search page as URL parameters. */
export function HeroSearch({ options }: { options: FilterOptions }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [month, setMonth] = useState("");
  const [field, setField] = useState("");
  const [duration, setDuration] = useState("");
  const [entity, setEntity] = useState("");

  return (
    <form
      role="search"
      aria-label="Find internships"
      onSubmit={(e) => {
        e.preventDefault();
        router.push(
          searchHref({
            q,
            months: month ? [month] : [],
            fields: field ? [field] : [],
            durations: duration ? [duration as DurationBand] : [],
            entities: entity ? [entity] : [],
          }),
        );
      }}
      className="grid gap-3 rounded-3xl border border-border bg-card p-4 shadow-[0_18px_50px_-30px_rgba(27,36,48,0.45)] sm:grid-cols-2 sm:p-5 lg:grid-cols-4"
    >
      <div className="sm:col-span-2 lg:col-span-4">
        <label htmlFor="hero-q" className="mb-1.5 block text-sm font-semibold text-ink">
          Search internships
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            id="hero-q"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Role, skill or company…"
            className="h-12 w-full rounded-xl border border-input bg-card pr-3 pl-10 text-[0.95rem] shadow-xs placeholder:text-subtle focus-visible:border-primary"
          />
        </div>
      </div>
      <Select id="hero-month" label="Month" value={month} onChange={setMonth}>
        <option value="">Any month</option>
        {options.months.map((m) => (
          <option key={m} value={m}>
            {formatMonth(m)}
          </option>
        ))}
      </Select>
      <Select id="hero-field" label="Category" value={field} onChange={setField}>
        <option value="">Any category</option>
        {options.fields.map((f) => (
          <option key={f.slug} value={f.slug}>
            {f.name}
          </option>
        ))}
      </Select>
      <Select id="hero-duration" label="Duration" value={duration} onChange={setDuration}>
        <option value="">Any length</option>
        {DURATION_BANDS.map((b) => (
          <option key={b.key} value={b.key}>
            {b.label} ({b.range})
          </option>
        ))}
      </Select>
      <Select id="hero-entity" label="Entity" value={entity} onChange={setEntity}>
        <option value="">Any entity</option>
        {options.entities.map((e) => (
          <option key={e.slug} value={e.slug}>
            {e.name.replace(/^AIESEC in /, "")}
          </option>
        ))}
      </Select>
      <button
        type="submit"
        className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 font-semibold text-primary-foreground hover:bg-primary-strong sm:col-span-2 lg:col-span-4"
      >
        <Search className="size-4" aria-hidden />
        Search
      </button>
    </form>
  );
}
