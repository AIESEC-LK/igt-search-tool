import { BedDouble, BusFront, HeartPulse, Laptop, Stamp, UtensilsCrossed } from "lucide-react";
import { PAY_FREQUENCY_LABEL } from "@/lib/data/config";
import { formatMoney } from "@/lib/format";
import type { LogisticsKey, Salary } from "@/types/domain";

export const LOGISTICS_ICON: Record<LogisticsKey, typeof BedDouble> = {
  accommodation: BedDouble,
  meals: UtensilsCrossed,
  transport: BusFront,
  computer: Laptop,
  visa: Stamp,
  insurance: HeartPulse,
};

export const LOGISTICS_SHORT: Record<LogisticsKey, string> = {
  accommodation: "Accommodation",
  meals: "Meals",
  transport: "Transport",
  computer: "Laptop",
  visa: "Visa help",
  insurance: "Insurance",
};

/** "LKR 80,000 per month", or just the amount when the frequency isn't given. */
export function salaryText(salary: Salary): string {
  return salary.frequency ? `${formatMoney(salary)} ${PAY_FREQUENCY_LABEL[salary.frequency].per}` : formatMoney(salary);
}
