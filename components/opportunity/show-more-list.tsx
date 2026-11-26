"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";

/** A bulleted list that shows the first few items and a "Show more" button for the rest. */
export function ShowMoreList({ items, initial = 4 }: { items: string[]; initial?: number }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const hidden = items.length - initial;
  const shown = open || hidden <= 0 ? items : items.slice(0, initial);
  return (
    <div>
      <ul id={id} className="space-y-2.5">
        {shown.map((item, i) => (
          <li key={`${i}-${item}`} className="flex gap-3 text-[0.95rem] leading-relaxed text-ink">
            <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand" />
            {item}
          </li>
        ))}
      </ul>
      {hidden > 0 && (
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls={id}
          className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
        >
          {open ? "Show less" : `Show more (${hidden})`}
          <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
        </button>
      )}
    </div>
  );
}
