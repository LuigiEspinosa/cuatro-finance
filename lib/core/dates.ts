// AD-8: a business date is a Bogotá calendar date carried as yyyy-mm-dd text; an instant is a
// UTC Date. Only lib/db turns a business date into a DATE column value. This module reads no
// clock: today and every instant arrive as parameters.
declare const brand: unique symbol;
export type BusinessDate = string & { readonly [brand]: "BusinessDate" };

const DAY_MS = 24 * 60 * 60 * 1000;
// America/Bogota is UTC minus 5 hours with no daylight saving.
const BOGOTA_OFFSET_MS = 5 * 60 * 60 * 1000;

const utcMidnight = (date: BusinessDate) => Date.parse(`${date}T00:00:00.000Z`);

export function isBusinessDate(value: string): value is BusinessDate {
  // Year 0000 parses here but no DATE column holds it.
  if (!/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(`${value}T00:00:00.000Z`);
  // Date.parse reads 31 April as 1 May, so only a real calendar date reads back as itself.
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(value);
}

// The Bogotá calendar date of an instant.
export const bogotaDate = (instant: Date): BusinessDate =>
  new Date(instant.getTime() - BOGOTA_OFFSET_MS).toISOString().slice(0, 10) as BusinessDate;

const longDate = new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

// es-CO long form, for example "15 de enero de 2026".
export const formatDate = (date: BusinessDate): string => longDate.format(utcMidnight(date));

export interface DateGroup<T> {
  label: string;
  items: T[];
}

// Rows grouped by business date, newest first, labelled Hoy, Ayer or the long date.
export function groupByDate<T extends { transaction_date: BusinessDate }>(rows: readonly T[], today: BusinessDate): DateGroup<T>[] {
  const yesterday = new Date(utcMidnight(today) - DAY_MS).toISOString().slice(0, 10);
  // The sort is stable, so rows of one date keep their input order.
  const newestFirst = [...rows].sort((a, b) => b.transaction_date.localeCompare(a.transaction_date));
  return Array.from(Map.groupBy(newestFirst, (row) => row.transaction_date), ([date, items]) => ({
    label: date === today ? "Hoy" : date === yesterday ? "Ayer" : formatDate(date),
    items,
  }));
}
