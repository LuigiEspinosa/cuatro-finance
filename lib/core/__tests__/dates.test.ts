import { afterEach, describe, expect, it, vi } from "vitest";
import { bogotaDate, formatDate, groupByDate, isBusinessDate, parseDate, type BusinessDate, type DateFormat } from "@/lib/core/dates";

// Fictional values only. Each instant is written in UTC with its Bogotá wall time beside it.
const day = (text: string) => {
  if (!isBusinessDate(text)) throw new Error(`not a business date: ${text}`);
  return text;
};
const row = (id: string, transaction_date: string) => ({ id, transaction_date: day(transaction_date) });

describe("isBusinessDate", () => {
  it.each(["2026-03-10", "2028-02-29", "2026-12-31", "2027-01-01"])("accepts %s", (text) => {
    expect(isBusinessDate(text)).toBe(true);
  });

  it.each(["2026-02-29", "2026-04-31", "2026-3-10", "2026-03-1", "2026-13-01", "2026-00-10", "2026-03-00", "2026-03-32", "10-03-2026", "2026-03-10T00:00:00Z", " 2026-03-10", "", "0000-01-01"])(
    "refuses %j",
    (text) => {
      expect(isBusinessDate(text)).toBe(false);
    },
  );

  it("is a brand that a plain string or a JavaScript Date cannot fill", () => {
    const take = (date: BusinessDate) => date;
    // @ts-expect-error a plain string is not a BusinessDate
    expect(take("2026-03-10")).toBe("2026-03-10");
    // @ts-expect-error a JavaScript Date is not a BusinessDate
    expect(take(new Date(0))).toEqual(new Date(0));
  });
});

describe("bogotaDate", () => {
  it.each([
    ["2026-03-11T00:30:00.000Z", "2026-03-10"], // 19:30 in Bogotá
    ["2026-03-11T02:00:00.000Z", "2026-03-10"], // 21:00 in Bogotá
    ["2026-03-11T04:59:59.999Z", "2026-03-10"], // 23:59:59.999 in Bogotá
    ["2026-03-11T05:00:00.000Z", "2026-03-11"], // midnight in Bogotá
    ["2026-03-10T05:00:00.000Z", "2026-03-10"],
    ["2027-01-01T04:59:59.999Z", "2026-12-31"], // across New Year
    ["2028-03-01T04:00:00.000Z", "2028-02-29"], // across a leap day
  ])("gives %s the Bogotá date %s", (instant, expected) => {
    expect(bogotaDate(new Date(instant))).toBe(expected);
  });
});

describe("formatDate", () => {
  it("writes the es-CO long date of the calendar day", () => {
    expect(formatDate(day("2026-01-15"))).toBe("15 de enero de 2026");
    expect(formatDate(day("2026-12-31"))).toBe("31 de diciembre de 2026");
    expect(formatDate(day("2027-01-01"))).toBe("1 de enero de 2027");
  });
});

describe("groupByDate", () => {
  const today = day("2026-03-10");

  it("returns no group for no rows", () => {
    expect(groupByDate([], today)).toEqual([]);
  });

  it("groups rows on one date under one label", () => {
    const groups = groupByDate([row("a", "2026-01-15"), row("b", "2026-01-15")], today);
    expect(groups).toEqual([{ label: "15 de enero de 2026", items: [row("a", "2026-01-15"), row("b", "2026-01-15")] }]);
  });

  it("labels today Hoy, the day before Ayer and older dates by their long date, newest first", () => {
    const groups = groupByDate([row("a", "2026-03-08"), row("b", "2026-03-10"), row("c", "2026-03-09"), row("d", "2026-03-10")], today);
    expect(groups.map(({ label, items }) => [label, items.map(({ id }) => id)])).toEqual([
      ["Hoy", ["b", "d"]],
      ["Ayer", ["c"]],
      ["8 de marzo de 2026", ["a"]],
    ]);
  });

  it("finds Ayer across a month and a year", () => {
    expect(groupByDate([row("a", "2026-02-28")], day("2026-03-01"))[0]?.label).toBe("Ayer");
    expect(groupByDate([row("a", "2026-12-31")], day("2027-01-01"))[0]?.label).toBe("Ayer");
  });

  it("labels a date after today by its long date", () => {
    expect(groupByDate([row("a", "2026-03-11")], today)[0]?.label).toBe("11 de marzo de 2026");
  });
});

describe("parseDate", () => {
  const today = day("2026-11-26");
  const read = (text: string, format: DateFormat, on = today) => {
    const parsed = parseDate(text, format, on);
    return parsed.ok ? parsed.value : parsed.reason;
  };

  it.each<[string, DateFormat, string]>([
    ["2026-11-26", "yyyy-mm-dd", "2026-11-26"],
    ["2028-02-29", "yyyy-mm-dd", "2028-02-29"],
    ["2026-02-30", "yyyy-mm-dd", "no_such_date"],
    ["1999-12-31", "yyyy-mm-dd", "year_out_of_range"],
    ["2000-01-01", "yyyy-mm-dd", "2000-01-01"],
    ["2099-12-31", "yyyy-mm-dd", "2099-12-31"],
    ["2100-01-01", "yyyy-mm-dd", "year_out_of_range"],
    ["2026-1-26", "yyyy-mm-dd", "not_a_date"],
    [" 2026-11-26", "yyyy-mm-dd", "2026-11-26"],
    ["26/11/2026", "yyyy-mm-dd", "not_a_date"],
    ["31/12/2026", "dd/mm/yyyy", "2026-12-31"],
    ["26/11/2026 ", "dd/mm/yyyy", "2026-11-26"],
    ["30/02/2026", "dd/mm/yyyy", "no_such_date"],
    ["31/12/1999", "dd/mm/yyyy", "year_out_of_range"],
    ["1/2/2026", "dd/mm/yyyy", "not_a_date"],
    ["2026-12-31", "dd/mm/yyyy", "not_a_date"],
  ])("reads %j as %s: %s", (text, format, expected) => {
    expect(read(text, format)).toBe(expected);
  });

  it.each([
    ["today", "2026-11-26"],
    ["Hoy", "2026-11-26"],
    [" hoy ", "2026-11-26"],
    ["yesterday", "2026-11-25"],
    ["AYER", "2026-11-25"],
    ["mañana", "not_a_date"],
    ["", "not_a_date"],
  ])("reads the word %j with today 2026-11-26 as %s", (text, expected) => {
    expect(read(text, "relative")).toBe(expected);
  });

  it("finds the day before across a month and a year, and bounds it too", () => {
    expect(read("ayer", "relative", day("2026-03-01"))).toBe("2026-02-28");
    expect(read("ayer", "relative", day("2027-01-01"))).toBe("2026-12-31");
    expect(read("ayer", "relative", day("2000-01-01"))).toBe("year_out_of_range");
  });

  // Each instant with its Bogotá wall time beside it.
  it.each([
    ["2026-11-26 03:00 UTC", "2026-11-25"], // 22:00 the day before
    ["2026-11-26 03:00UTC", "not_a_date"],
    ["2026-11-26T04:59:59Z", "2026-11-25"], // 23:59:59
    ["2026-11-26T04:59:59.999999Z", "2026-11-25"], // 23:59:59.999999
    ["2026-11-26T05:00Z", "2026-11-26"], // midnight
    ["2026-11-26T00:30:00+01:00", "2026-11-25"], // 18:30 the day before
    ["2026-11-26T03:00:00-05:00", "2026-11-26"], // 03:00
    ["2026-11-25T23:30-03:00", "2026-11-25"], // 21:30, though 2026-11-26 in UTC
    ["2100-01-01T04:59:59Z", "2099-12-31"], // 23:59:59 on the last day of the range
    ["2000-01-01T04:59:59Z", "year_out_of_range"], // 23:59:59 on 1999-12-31
    ["2026-11-26 03:00", "no_zone"],
    ["2026-11-26T03:00:00", "no_zone"],
    ["2026-11-26 03:00 COT", "not_a_date"],
    ["2026-11-26 03:00 America/Bogota", "not_a_date"],
    ["2026-11-26T03:00 Z", "not_a_date"],
    ["2026-11-26T24:00Z", "not_a_date"],
    ["2026-11-26T03:60Z", "not_a_date"],
    ["2026-11-26T03:00+5:00", "not_a_date"],
    ["2026-11-26", "not_a_date"],
    ["2026-02-30T03:00Z", "no_such_date"],
  ])("reads the timestamp %j as %s", (text, expected) => {
    expect(read(text, "timestamp")).toBe(expected);
  });
});

describe("in a Bogotá process zone", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("formats and labels the calendar day, never the day before", async () => {
    vi.stubEnv("TZ", "America/Bogota");
    // A fresh evaluation, so the module's formatter is built in this zone.
    vi.resetModules();
    const zoned = await import("@/lib/core/dates");
    expect(new Date(0).getTimezoneOffset()).toBe(300);
    expect(zoned.formatDate(day("2026-01-15"))).toBe("15 de enero de 2026");
    expect(zoned.groupByDate([row("a", "2026-03-08")], day("2026-03-10"))[0]?.label).toBe("8 de marzo de 2026");
  });
});
