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

/** Talent / Teacher switch: iGT lists Global Talent (iGTa) and Global Teacher (iGTe) one at a time. */
export function ProgrammeSwitch({ value, counts, className, hrefs, onChange }: ProgrammeSwitchProps) {
  return (
    <div role="group" aria-label="Programme" className={cn("inline-flex rounded-full border border-border bg-card/85 p-1 shadow-sm backdrop-blur", className)}>
      {PROGRAMME_KEYS.map((key) => {
        const active = key === value;
        const info = PROGRAMMES[key];
        const classes = cn(
          "inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors sm:px-5",
          active ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-ink",
        );
        const content = (
          <>
            {info.name}
            {counts && (
              <span
                className={cn(
                  "rounded-full px-1.5 text-xs leading-5 tabular-nums",
                  active ? "bg-primary-foreground/20 text-primary-foreground" : "bg-muted text-muted-foreground",
                )}
              >
                {counts[key]}
              </span>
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
