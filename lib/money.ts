import Decimal from "decimal.js";

// NFR-1, NFR-2 and AD-13: the one money layer. A COP or USD amount is bigint centavos; a rate,
// a UVR value, a USD price or a crypto quantity is an Exact. No float holds any of them.

// Precision 80 holds the product of two NUMERIC(38,18) values exactly. A clone, so decimal.js's
// global configuration stays as it is.
export const Exact = Decimal.clone({ precision: 80, rounding: Decimal.ROUND_HALF_EVEN });
export type Exact = InstanceType<typeof Exact>;

// Each kind's decimals; trm covers TRM and locked rates. A crypto asset is { decimals }, a whole
// number from 0 to 18.
export const SCALE = { COP: 2, USD: 2, trm: 2, implied_rate: 6, uvr: 6, ea_rate: 4, usd_price: 18 } as const;
export type Currency = "COP" | "USD";
export type Unit = keyof typeof SCALE | { decimals: number };

export const fromCentavos = (centavos: bigint): Exact => new Exact(centavos.toString()).div(100);

// The one rounding of a stored COP or USD value: half-even to the centavo. new Exact() first, so a
// value built by another decimal.js constructor rounds at this precision and mode too.
export const toCentavos = (value: Exact): bigint => BigInt(new Exact(value).times(100).toFixed(0));

export const add = (a: bigint, b: bigint): bigint => a + b;
export const subtract = (a: bigint, b: bigint): bigint => a - b;
export const sum = (amounts: readonly bigint[]): bigint => amounts.reduce((total, next) => total + next, 0n);
// Never rounded: 80 digits hold the product of two NUMERIC(38,18) values.
export const multiply = (a: Exact, b: Exact): Exact => new Exact(a).times(b);

// Every part but the last is total / parts rounded half-even; the last takes the residue, so the
// parts sum to the total.
export function split(total: bigint, parts: number): bigint[] {
  if (!Number.isInteger(parts) || parts < 1) throw new RangeError(`parts must be a whole number of at least 1, not ${parts}`);
  const share = BigInt(new Exact(total.toString()).div(parts).toFixed(0));
  return [...Array<bigint>(parts - 1).fill(share), total - share * BigInt(parts - 1)];
}

// FR-19 and R-1: es-CO with the code on every amount, fed exact text so no float rounds it. An
// older CLDR groups four digits only with useGrouping "always"; minus zero prints as zero.
const currencyFormat = (currency: Currency, digits: number) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency,
    currencyDisplay: "code",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    useGrouping: "always",
    signDisplay: "negative",
  });
const copFormat = currencyFormat("COP", 0);
const usdFormat = currencyFormat("USD", 2);
const uvrFormat = new Intl.NumberFormat("es-CO", { minimumFractionDigits: 2, maximumFractionDigits: 6, useGrouping: "always", signDisplay: "negative" });

// A negative shows U+2212, never the formatter's hyphen-minus.
const show = (format: Intl.NumberFormat, text: string): string =>
  format
    .formatToParts(text as `${number}`)
    .map(({ type, value }) => (type === "minusSign" ? "\u2212" : value))
    .join("");

// toFixed(0) is the display's one half-even rounding to the peso.
export const formatCOP = (centavos: bigint): string => show(copFormat, fromCentavos(centavos).toFixed(0));
export const formatUSD = (centavos: bigint): string => show(usdFormat, fromCentavos(centavos).toFixed(2));
export const formatUVR = (units: string): string => `${show(uvrFormat, new Exact(units).toDecimalPlaces(6).toFixed())}\u00A0UVR`;

// R-13: each caller declares its field's sign (AD-13).
export type Sign = "positive" | "non_negative" | "signed";
// R-13's closed list. A refusal never throws and never rounds.
export type AmountRefusal =
  | "empty"
  | "apostrophe"
  | "currency_symbol"
  | "code_mismatch"
  | "bad_group"
  | "not_a_number"
  | "too_many_decimals"
  | "negative_not_allowed"
  | "zero_not_allowed"
  | "out_of_range";
export type Parsed<T> = { ok: true; value: T } | { ok: false; reason: AmountRefusal };

const refuse = (reason: AmountRefusal): Parsed<never> => ({ ok: false, reason });

function scaleOf(unit: Unit): number {
  if (typeof unit === "string") return SCALE[unit];
  if (!Number.isInteger(unit.decimals) || unit.decimals < 0 || unit.decimals > 18) {
    throw new RangeError(`a crypto asset's decimals must be a whole number from 0 to 18, not ${unit.decimals}`);
  }
  return unit.decimals;
}

// The parsers refuse what this refuses; a fetch job calls it and fails when it returns false.
export function withinBound(value: Exact, unit: Unit): boolean {
  if (!value.isFinite()) return false;
  // A-14 bounds an amount's size either way; AD-13 keeps a crypto quantity and a USD price below theirs.
  if (typeof unit === "object") {
    scaleOf(unit); // a crypto unit with bad decimals throws here as in the parsers
    return value.abs().lt("1e15");
  }
  switch (unit) {
    case "COP":
    case "USD":
      return value.abs().lte("99999999999.99");
    case "usd_price":
      return value.abs().lt("1e9");
    case "ea_rate":
      return value.gte(0) && value.lte(100); // A-14: 0 to 100 percent
    default:
      return true; // trm, implied_rate and uvr have no bound here
  }
}

// R-13's one reader for both parsers: trimmed text, an optional leading minus, for an amount its
// code as the formatters write it, then digits with "." grouping thousands in threes and ","
// before the decimals.
function read(text: string, unit: Unit, sign: Sign): Parsed<Exact> {
  const scale = scaleOf(unit);
  const trimmed = text.trim();
  if (trimmed === "") return refuse("empty");
  if (/['\u2019]/.test(trimmed)) return refuse("apostrophe");
  if (trimmed.includes("$")) return refuse("currency_symbol");
  const negative = /^[\u2212-]/.test(trimmed);
  let digits = negative ? trimmed.slice(1) : trimmed;
  const code = unit === "COP" || unit === "USD" ? /^([A-Z]{3})[ \u00A0]/.exec(digits) : null;
  if (code) {
    if (code[1] !== unit) return refuse("code_mismatch");
    digits = digits.slice(code[0].length);
  }
  const match = /^([1-9]\d{0,2}(?:\.\d{3})+|\d+)(?:,(\d+))?$/.exec(digits);
  if (!match) return refuse(/^[\d.]+(?:,\d+)?$/.test(digits) ? "bad_group" : "not_a_number");
  const [, whole, decimals = ""] = match;
  if (decimals.length > scale) return refuse("too_many_decimals");
  if (negative && sign !== "signed") return refuse("negative_not_allowed");
  const size = new Exact(`${whole!.replaceAll(".", "")}.${decimals || "0"}`);
  if (size.isZero() && sign === "positive") return refuse("zero_not_allowed");
  // Zero carries no sign.
  const value = negative && !size.isZero() ? size.neg() : size;
  return withinBound(value, unit) ? { ok: true, value } : refuse("out_of_range");
}

// R-13: an amount typed or pasted back, in centavos. A leading code must be the field's currency.
export function parseAmount(text: string, currency: Currency, sign: Sign): Parsed<bigint> {
  const parsed = read(text, currency, sign);
  return parsed.ok ? { ok: true, value: toCentavos(parsed.value) } : parsed;
}

// R-13: a rate, a UVR value, a USD price or a crypto quantity, exact at its unit's scale.
export const parseDecimal = (text: string, unit: Exclude<Unit, Currency>, sign: Sign): Parsed<Exact> => read(text, unit, sign);
