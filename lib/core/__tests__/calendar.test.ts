import { describe, expect, it } from "vitest";
import { scheduledDate } from "@/lib/core/calendar";
import { isBusinessDate, type BusinessDate } from "@/lib/core/dates";

// Colombia's public holidays by law, 2026 and 2027, as cited in
// lib/rates/__tests__/holidays.test.ts, and 1 January 2029, fixed by Ley 51 de 1983 art. 1.
const law = [
  "2026-01-01", "2026-01-12", "2026-03-23", "2026-04-02", "2026-04-03", "2026-05-01", "2026-05-18", "2026-06-08",
  "2026-06-15", "2026-06-29", "2026-07-13", "2026-07-20", "2026-08-07", "2026-08-17", "2026-10-12", "2026-11-02",
  "2026-11-16", "2026-12-08", "2026-12-25",
  "2027-01-01", "2027-01-11", "2027-03-22", "2027-03-25", "2027-03-26", "2027-05-01", "2027-05-10", "2027-05-31",
  "2027-06-07", "2027-07-05", "2027-07-12", "2027-07-20", "2027-08-07", "2027-08-16", "2027-10-18", "2027-11-01",
  "2027-11-15", "2027-12-08", "2027-12-25",
  "2029-01-01",
];
const holidays: ReadonlySet<BusinessDate> = new Set(law.filter(isBusinessDate));

describe("scheduledDate", () => {
  it("holds every fixture date", () => {
    expect(holidays.size).toBe(law.length);
  });

  it.each([
    // year, month, day, previous business day, next business day
    [2026, 2, 31, "2026-02-27", "2026-03-02"], // clamped to Sat 28 Feb
    [2028, 2, 31, "2028-02-29", "2028-02-29"], // clamped to Tue 29 Feb, a leap day
    [2026, 4, 31, "2026-04-30", "2026-04-30"], // clamped to Thu 30 Apr
    [2026, 5, 31, "2026-05-29", "2026-06-01"], // Sun 31 May
    [2026, 1, 12, "2026-01-09", "2026-01-13"], // Mon 12 Jan, Reyes
    [2026, 4, 3, "2026-04-01", "2026-04-06"], // Good Friday after Holy Thursday
    [2026, 3, 1, "2026-02-27", "2026-03-02"], // Sun 1 Mar, a non-business 1st
    [2027, 1, 1, "2026-12-31", "2027-01-04"], // Fri 1 Jan, a holiday
    [2028, 12, 31, "2028-12-29", "2029-01-02"], // Sun 31 Dec, then Mon 1 Jan 2029
    [2026, 3, 10, "2026-03-10", "2026-03-10"], // a business day stays
  ])("places %i-%i-%i on %s, or %s when shifted next", (year, month, anchor, previous, next) => {
    expect(scheduledDate(year, month, anchor, holidays)).toBe(previous);
    expect(scheduledDate(year, month, anchor, holidays, "previous")).toBe(previous);
    expect(scheduledDate(year, month, anchor, holidays, "next")).toBe(next);
  });

  it("shifts only off weekends with no holidays", () => {
    expect(scheduledDate(2026, 1, 12, new Set())).toBe("2026-01-12");
    expect(scheduledDate(2026, 1, 10, new Set())).toBe("2026-01-09");
  });

  it.each([
    [2026, 3, 0],
    [2026, 3, 32],
    [2026, 3, 1.5],
    [2026, 3, Number.NaN],
    [2026, 0, 10],
    [2026, 13, 10],
    [2026, 2.5, 10],
  ])("refuses %i-%s-%s with a RangeError", (year, month, anchor) => {
    expect(() => scheduledDate(year, month, anchor, holidays)).toThrow(RangeError);
  });
});
