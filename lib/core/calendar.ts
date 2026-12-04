import type { BusinessDate } from "@/lib/core/dates";

// AD-8: the one business-day calendar. The holiday set arrives as input (lib/rates assembles it).
export type Shift = "previous" | "next";

const isoDate = (date: Date) => date.toISOString().slice(0, 10) as BusinessDate;

// The anchor day clamped to its month's last day, then moved one day at a time in the shift's
// direction while it falls on a Saturday, a Sunday or a holiday.
export function scheduledDate(
  year: number,
  month: number,
  day: number,
  holidays: ReadonlySet<BusinessDate>,
  shift: Shift = "previous",
): BusinessDate {
  if (!Number.isInteger(day) || day < 1 || day > 31) throw new RangeError(`day must be an integer from 1 to 31, not ${day}`);
  if (!Number.isInteger(month) || month < 1 || month > 12) throw new RangeError(`month must be an integer from 1 to 12, not ${month}`);
  const date = new Date(0);
  // Day 0 of the next month is this month's last day; setUTCFullYear, unlike Date.UTC, keeps
  // a year below 100 as written.
  date.setUTCFullYear(year, month, 0);
  date.setUTCDate(Math.min(day, date.getUTCDate()));
  const step = shift === "previous" ? -1 : 1;
  while (date.getUTCDay() === 0 || date.getUTCDay() === 6 || holidays.has(isoDate(date))) {
    date.setUTCDate(date.getUTCDate() + step);
  }
  return isoDate(date);
}
