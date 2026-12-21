import { expect, it } from "vitest";
import { storable } from "@/lib/core/text";

// Built from char codes, since an escape typed into a file can turn into the character itself.
const nul = String.fromCharCode(0);
const high = String.fromCharCode(0xd83d); // the first half of a surrogate pair
const low = String.fromCharCode(0xde00); // the second half

it("takes text with no NUL and no unpaired surrogate, a whole pair included (FR-10)", () => {
  for (const text of ["", "Mercado de prueba", "Cañón de prueba", high + low, `Café ${high}${low} de prueba`]) expect(storable(text), text).toBe(true);
});

it("refuses a NUL and each half of a pair alone, wherever it stands", () => {
  for (const text of [nul, `a${nul}b`, high, low, `${high}a`, `a${low}`, low + high, `${high}${low}${high}`]) expect(storable(text)).toBe(false);
});
