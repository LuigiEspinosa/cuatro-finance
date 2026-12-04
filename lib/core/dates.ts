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

const dayBefore = (date: BusinessDate) => new Date(utcMidnight(date) - DAY_MS).toISOString().slice(0, 10) as BusinessDate;

// R-13: the formats a date field declares, and why text is refused. YEARS bounds every result.
export type DateFormat = "yyyy-mm-dd" | "dd/mm/yyyy" | "relative" | "timestamp";
export type DateRefusal = "not_a_date" | "no_such_date" | "year_out_of_range" | "no_zone";
export const YEARS = { first: 2000, last: 2099 } as const;
type ParsedDate = { ok: true; value: BusinessDate } | { ok: false; reason: DateRefusal };

const refuse = (reason: DateRefusal): ParsedDate => ({ ok: false, reason });
const calendarDay = (text: string): ParsedDate => (isBusinessDate(text) ? { ok: true, value: text } : refuse("no_such_date"));

// A timestamp: yyyy-mm-dd, T or one space, hh:mm, optional :ss and fraction, then its zone.
const timestamp = /^(\d{4}-\d{2}-\d{2})[T ]((?:[01]\d|2[0-3]):[0-5]\d)(?:(:[0-5]\d)(?:\.\d+)?)?(.*)$/;

function readDate(text: string, format: DateFormat, today: BusinessDate): ParsedDate {
  switch (format) {
    case "yyyy-mm-dd":
      return /^\d{4}-\d{2}-\d{2}$/.test(text) ? calendarDay(text) : refuse("not_a_date");
    case "dd/mm/yyyy": {
      const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
      return match ? calendarDay(`${match[3]}-${match[2]}-${match[1]}`) : refuse("not_a_date");
    }
    case "relative": {
      const word = text.toLowerCase();
      if (word === "today" || word === "hoy") return { ok: true, value: today };
      if (word === "yesterday" || word === "ayer") return { ok: true, value: dayBefore(today) };
      return refuse("not_a_date");
    }
    case "timestamp": {
      const match = timestamp.exec(text);
      if (!match) return refuse("not_a_date");
      const [, day = "", time = "", seconds = ":00", zone = ""] = match;
      if (!isBusinessDate(day)) return refuse("no_such_date");
      if (zone === "") return refuse("no_zone");
      // Z, UTC after a space, or +hh:mm or -hh:mm; an abbreviation or an IANA name is not a zone.
      if (!/^(?:Z| UTC|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/.test(zone)) return refuse("not_a_date");
      // The fraction never moves an instant across a whole second, so it never changes the date.
      return { ok: true, value: bogotaDate(new Date(`${day}T${time}${seconds}${zone === " UTC" ? "Z" : zone}`)) };
    }
  }
}

// R-13: trimmed text in the field's declared format as a business date. Each format reads only its
// own pattern, with a two-digit day and month. today arrives as a parameter, since no clock is read here.
export function parseDate(text: string, format: DateFormat, today: BusinessDate): ParsedDate {
  const parsed = readDate(text.trim(), format, today);
  if (!parsed.ok) return parsed;
  const year = Number(parsed.value.slice(0, 4));
  return year < YEARS.first || year > YEARS.last ? refuse("year_out_of_range") : parsed;
}

const longDate = new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

// es-CO long form, for example "15 de enero de 2026".
export const formatDate = (date: BusinessDate): string => longDate.format(utcMidnight(date));

export interface DateGroup<T> {
  label: string;
  items: T[];
}

// Rows grouped by business date, newest first, labelled Hoy, Ayer or the long date.
export function groupByDate<T extends { transaction_date: BusinessDate }>(rows: readonly T[], today: BusinessDate): DateGroup<T>[] {
  const yesterday = dayBefore(today);
  // The sort is stable, so rows of one date keep their input order.
  const newestFirst = [...rows].sort((a, b) => b.transaction_date.localeCompare(a.transaction_date));
  return Array.from(Map.groupBy(newestFirst, (row) => row.transaction_date), ([date, items]) => ({
    label: date === today ? "Hoy" : date === yesterday ? "Ayer" : formatDate(date),
    items,
  }));
}
