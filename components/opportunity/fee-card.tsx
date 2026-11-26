import { ChevronDown, Receipt } from "lucide-react";
import { formatMoney } from "@/lib/format";
import type { Fee } from "@/types/domain";

/** Participation fee with an expandable "Fee details" breakdown. */
export function FeeCard({ fee }: { fee: Fee | null }) {
  if (!fee) {
    return (
      <div className="flex gap-3 rounded-2xl border border-dashed border-input bg-card p-5">
        <Receipt className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden />
        <p className="text-sm text-muted-foreground">No participation fee is listed. Check with the entity before you apply.</p>
      </div>
    );
  }
  const hasDetails = fee.breakdown.length > 0 || fee.note;
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <p className="text-sm text-muted-foreground">Participation fee</p>
      <p className="mt-1 text-3xl font-semibold text-ink tabular-nums">{formatMoney(fee)}</p>
      {hasDetails && (
        <details className="group mt-4 border-t border-border pt-4">
          <summary className="inline-flex cursor-pointer list-none items-center gap-1 text-sm font-semibold text-primary hover:underline [&::-webkit-details-marker]:hidden">
            Fee details
            <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          {fee.breakdown.length > 0 && (
            <table className="mt-3 w-full text-sm">
              <caption className="sr-only">What the participation fee covers</caption>
              <tbody>
                {fee.breakdown.map((item) => (
                  <tr key={item.label} className="border-b border-border">
                    <th scope="row" className="py-2 pr-4 text-left font-normal text-ink">
                      {item.label}
                    </th>
                    <td className="py-2 text-right text-ink tabular-nums">{formatMoney({ amount: item.amount, currency: fee.currency })}</td>
                  </tr>
                ))}
                <tr>
                  <th scope="row" className="pt-2 pr-4 text-left font-semibold text-ink">
                    Total
                  </th>
                  <td className="pt-2 text-right font-semibold text-ink tabular-nums">{formatMoney(fee)}</td>
                </tr>
              </tbody>
            </table>
          )}
          {fee.note && <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{fee.note}</p>}
        </details>
      )}
    </div>
  );
}
