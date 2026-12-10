"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { DURATION_BANDS } from "@/lib/data/config";
import { searchHref } from "@/lib/filters";
import { formatMonth } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { FilterOptions } from "@/lib/views";
import type { DurationBand, Programme } from "@/types/domain";

interface SelectOption {
  value: string;
  label: string;
}

const FIELD = "h-11 w-full rounded-md border border-input bg-card text-sm text-ink transition-colors hover:border-subtle focus-visible:border-primary";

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
  const ref = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value)?.label;

  // Close on an outside click or Escape.
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative min-w-0">
      <span id={`${id}-label`} className="mb-1.5 block text-xs font-medium text-muted-foreground">
        {label}
      </span>
      <button
        id={id}
        type="button"
        aria-labelledby={`${id}-label ${id}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cn(FIELD, "flex items-center justify-between gap-2 px-3 text-left")}
      >
        <span className={cn("truncate", !selected && "text-muted-foreground")}>{selected ?? placeholder}</span>
        <ChevronDown className={cn("size-4 shrink-0 text-subtle transition-transform", open && "rotate-180")} aria-hidden />
      </button>
      {open && (
        <ul
          role="listbox"
          aria-labelledby={`${id}-label`}
          className="absolute left-0 z-30 mt-1 max-h-64 w-full min-w-[12rem] overflow-y-auto rounded-md border border-border bg-popover p-1 shadow-lg"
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
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-sm px-2.5 py-2 text-left text-sm transition-colors",
                    active ? "bg-accent font-medium text-accent-foreground" : "text-ink hover:bg-muted",
                  )}
                >
                  {opt.label}
                  {active && <Check className="size-4" aria-hidden />}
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
    <form
      role="search"
      aria-label="Find opportunities"
      onSubmit={submit}
      className="surface grid gap-3 rounded-lg p-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,1fr))_auto] lg:items-end"
    >
      <div className="sm:col-span-2 lg:col-span-1">
        <label htmlFor="hero-q" className="mb-1.5 block text-xs font-medium text-muted-foreground">
          Keyword
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle" aria-hidden />
          <input
            id="hero-q"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={programme === "teacher" ? "Subject, school or city" : "Role, skill, company or city"}
            className={cn(FIELD, "pr-3 pl-9 placeholder:text-subtle")}
          />
        </div>
      </div>
      <FilterSelect
        id="hero-month"
        label="Start month"
        placeholder="Any month"
        value={month}
        onChange={setMonth}
        options={options.months.map((m) => ({ value: m, label: formatMonth(m) }))}
      />
      <FilterSelect
        id="hero-field"
        label="Work field"
        placeholder="Any work field"
        value={field}
        onChange={setField}
        options={options.fields.map((f) => ({ value: f.slug, label: f.name }))}
      />
      <FilterSelect
        id="hero-duration"
        label="Duration"
        placeholder="Any duration"
        value={duration}
        onChange={setDuration}
        options={DURATION_BANDS.map((b) => ({ value: b.key, label: `${b.label} (${b.range})` }))}
      />
      <FilterSelect
        id="hero-entity"
        label="Entity"
        placeholder="Any entity"
        value={entity}
        onChange={setEntity}
        options={options.entities.map((e) => ({ value: e.slug, label: e.name.replace(/^AIESEC in /, "") }))}
      />
      <button
        type="submit"
        className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong sm:col-span-2 lg:col-span-1"
      >
        <Search className="size-4" aria-hidden />
        Search
      </button>
    </form>
  );
}
