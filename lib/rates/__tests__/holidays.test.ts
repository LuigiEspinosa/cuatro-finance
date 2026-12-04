import { describe, expect, it } from "vitest";
import { colombianHolidays } from "@/lib/rates/holidays";

// Colombia's public holidays by law, computed outside the code (NFR-10).
// 2026: the Ministerio de Hacienda's official list,
// https://sedeelectronica.minhacienda.gov.co/SedeElectronica/info/inicio.do?formAction=btDiasInhabiles&target=print
// (read 2026-12-03).
// 2027, with no official list yet: Ley 51 de 1983 art. 1
// (https://apps.procuraduria.gov.co/normograma/compilacion/docs/ley_0051_1983.htm) fixes 1 Jan,
// 1 May, 20 Jul, 7 Aug, 8 Dec, 25 Dec, Holy Thursday and Good Friday and moves the rest to the
// following Monday; Ley 2578 de 2026 art. 6 (Diario Oficial 53.510,
// https://sidn.ramajudicial.gov.co/SIDN/NORMATIVA/TEXTOS_COMPLETOS/7_LEYES/LEYES%202026/Ley%202578%20de%202026.pdf)
// adds 9 July under that rule; Good Friday, Easter and Ascension from
// https://aa.usno.navy.mil/api/observances/christian?year=2027; Corpus Christi and Sagrado
// Corazón at their 2026 distance from Easter (64 and 71 days to the Monday). The same
// derivation reproduces the official 2026 list exactly.
const law = {
  2026: [
    "2026-01-01", "2026-01-12", "2026-03-23", "2026-04-02", "2026-04-03", "2026-05-01", "2026-05-18", "2026-06-08",
    "2026-06-15", "2026-06-29", "2026-07-13", "2026-07-20", "2026-08-07", "2026-08-17", "2026-10-12", "2026-11-02",
    "2026-11-16", "2026-12-08", "2026-12-25",
  ],
  2027: [
    "2027-01-01", "2027-01-11", "2027-03-22", "2027-03-25", "2027-03-26", "2027-05-01", "2027-05-10", "2027-05-31",
    "2027-06-07", "2027-07-05", "2027-07-12", "2027-07-20", "2027-08-07", "2027-08-16", "2027-10-18", "2027-11-01",
    "2027-11-15", "2027-12-08", "2027-12-25",
  ],
};
// date-holidays lists Easter Sunday as public, the one date beyond the law's list; it is a Sunday,
// so no business day moves for it.
const easter = { 2026: "2026-04-05", 2027: "2027-03-28" };

describe("colombianHolidays", () => {
  const holidays = [...colombianHolidays(2026)];
  const of = (year: number) => holidays.filter((date) => date.startsWith(`${year}-`)).sort();

  it.each([2026, 2027] as const)("holds the law's %i list plus Easter Sunday", (year) => {
    expect(of(year)).toEqual([...law[year], easter[year]].sort());
  });

  it("spans the year before and the year after, and no other year", () => {
    expect(of(2025)).toContain("2025-12-25");
    expect(holidays.length).toBe(of(2025).length + of(2026).length + of(2027).length);
  });
});
