import { bandInfo } from "@/lib/data/config";
import { formatDate, plural, weeksLabel } from "@/lib/format";
import type { Slot } from "@/types/domain";

/** Every upcoming intake: dates, length, open places and the last day to apply. */
export function SlotsTable({ slots }: { slots: Slot[] }) {
  return (
    <>
      <ul className="space-y-3 sm:hidden">
        {slots.map((s) => (
          <li key={s.id} className="rounded-2xl border border-border bg-card p-4 text-sm">
            <p className="font-semibold text-ink">
              {formatDate(s.start)} – {formatDate(s.end)}
            </p>
            <p className="mt-1 text-muted-foreground">
              {weeksLabel(s.weeks)} ({bandInfo(s.band).label}) · {plural(s.openings, "opening")}
            </p>
            {s.applyBefore && <p className="mt-1 text-ink">Apply before {formatDate(s.applyBefore)}</p>}
          </li>
        ))}
      </ul>
      <div className="hidden overflow-hidden rounded-2xl border border-border sm:block">
        <table className="w-full text-sm">
          <caption className="sr-only">Upcoming slots</caption>
          <thead className="bg-paper text-left text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">Start</th>
              <th scope="col" className="px-4 py-3 font-medium">End</th>
              <th scope="col" className="px-4 py-3 font-medium">Length</th>
              <th scope="col" className="px-4 py-3 text-right font-medium">Openings</th>
              <th scope="col" className="px-4 py-3 font-medium">Apply before</th>
            </tr>
          </thead>
          <tbody>
            {slots.map((s) => (
              <tr key={s.id} className="border-t border-border bg-card">
                <td className="px-4 py-3 font-semibold text-ink">{formatDate(s.start)}</td>
                <td className="px-4 py-3 text-ink">{formatDate(s.end)}</td>
                <td className="px-4 py-3 text-ink">
                  {weeksLabel(s.weeks)} <span className="text-muted-foreground">· {bandInfo(s.band).label}</span>
                </td>
                <td className="px-4 py-3 text-right text-ink tabular-nums">{s.openings}</td>
                <td className="px-4 py-3 text-ink">{s.applyBefore ? formatDate(s.applyBefore) : <span className="text-muted-foreground">Not listed</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
