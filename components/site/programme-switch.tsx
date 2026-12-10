import Link from "next/link";
import { PROGRAMME_KEYS, PROGRAMMES } from "@/lib/data/config";
import { cn } from "@/lib/utils";
import type { Programme } from "@/types/domain";

type ProgrammeSwitchProps = {
  value: Programme;
  /** Opportunities per programme, shown next to each name. */
  counts?: Record<Programme, number>;
  className?: string;
} & (
  /** Links, for server-rendered pages: each programme has its own URL. */
  | { hrefs: Record<Programme, string>; onChange?: never }
  /** Buttons, for pages that filter in the browser. */
  | { onChange: (programme: Programme) => void; hrefs?: never }
);

/**
 * Talent / Teacher switch: iGT lists Global Talent (iGTa) and Global Teacher (iGTe) one at a time.
 * The chosen side is filled with the site's current programme colour; each side carries its own colour as a dot.
 */
export function ProgrammeSwitch({ value, counts, className, hrefs, onChange }: ProgrammeSwitchProps) {
  return (
    <div role="group" aria-label="Programme" className={cn("inline-flex rounded-lg border border-border bg-card p-1", className)}>
      {PROGRAMME_KEYS.map((key) => {
        const active = key === value;
        const info = PROGRAMMES[key];
        const classes = cn(
          "inline-flex h-9 items-center gap-2 rounded-md px-3.5 text-sm font-semibold transition-colors sm:px-4",
          active ? "bg-brand text-brand-foreground" : "text-muted-foreground hover:bg-muted hover:text-ink",
        );
        const content = (
          <>
            {!active && <span aria-hidden className="size-2 rounded-full" style={{ backgroundColor: info.colour }} />}
            {info.name}
            {counts && (
              <span className={cn("text-xs font-medium tabular-nums", active ? "text-brand-foreground/75" : "text-subtle")}>{counts[key]}</span>
            )}
          </>
        );
        return hrefs ? (
          <Link key={key} href={hrefs[key]} scroll={false} aria-current={active ? "true" : undefined} className={classes}>
            {content}
          </Link>
        ) : (
          <button key={key} type="button" onClick={() => onChange(key)} aria-pressed={active} className={classes}>
            {content}
          </button>
        );
      })}
    </div>
  );
}
