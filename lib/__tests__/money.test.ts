import Decimal from "decimal.js";
import { describe, expect, it } from "vitest";
import {
  Exact,
  add,
  formatCOP,
  formatUSD,
  formatUVR,
  fromCentavos,
  multiply,
  parseAmount,
  parseDecimal,
  split,
  subtract,
  sum,
  toCentavos,
  withinBound,
  type Currency,
  type Parsed,
  type Sign,
  type Unit,
} from "@/lib/money";

// NFR-10: every expected value was computed outside this code with Python 3.14's decimal module,
// getcontext().prec = 80 and rounding ROUND_HALF_EVEN. Each case names its expression, with D for
// Decimal and q(x, e) for x.quantize(D(e)). Every amount is fictional. es-CO output puts U+00A0
// after the code and writes a minus as U+2212.

describe("Exact", () => {
  it("works at precision 80, half-even, and leaves decimal.js's own defaults alone", () => {
    expect([Exact.precision, Exact.rounding]).toEqual([80, Decimal.ROUND_HALF_EVEN]);
    expect([Decimal.precision, Decimal.rounding]).toEqual([20, Decimal.ROUND_HALF_UP]);
  });
});

describe("multiply", () => {
  // D("123456789.123456789012345678") * D("98765.432109876543210987"); precision 20 gives 12193263124676.116325.
  const product = "12193263124676.116324950383974350600962978931564186";

  it("keeps every digit of the product", () => {
    expect(multiply(new Exact("123456789.123456789012345678"), new Exact("98765.432109876543210987")).toFixed()).toBe(product);
  });

  it("keeps them when an operand comes from decimal.js's global constructor", () => {
    expect(multiply(new Decimal("123456789.123456789012345678"), new Exact("98765.432109876543210987")).toFixed()).toBe(product);
  });

  it("converts a USD lock of 12.345,67 at a TRM of 4.321,99 with the one rounding", () => {
    // D("12345.67") * D("4321.99") = 53357862.2833, and q(that * 100, "1") = 5335786228.
    const cop = multiply(fromCentavos(1234567n), new Exact("4321.99"));
    expect(cop.toFixed()).toBe("53357862.2833");
    expect(toCentavos(cop)).toBe(5335786228n);
  });
});

describe("toCentavos", () => {
  it.each([
    ["1.005", 100n], // q(D("1.005") * 100, "1")
    ["1.015", 102n], // q(D("1.015") * 100, "1")
    ["-1.005", -100n], // q(D("-1.005") * 100, "1")
    ["-1.015", -102n], // q(D("-1.015") * 100, "1")
    ["0.005", 0n], // q(D("0.005") * 100, "1")
  ])("rounds %s half-even to the centavo", (value, centavos) => {
    expect(toCentavos(new Exact(value))).toBe(centavos);
  });

  it.each([
    ["48000", 4800000n], // D("48000") * 100
    ["1500000.50", 150000050n], // D("1500000.50") * 100
    ["6.99", 699n], // D("6.99") * 100
    ["99999999999.99", 9999999999999n], // D("99999999999.99") * 100
    ["100000000000.00", 10000000000000n], // D("100000000000.00") * 100
  ])("converts %s exactly", (value, centavos) => {
    expect(toCentavos(new Exact(value))).toBe(centavos);
  });

  it("rounds half-even a value from decimal.js's global constructor, whose default rounds half up", () => {
    expect(toCentavos(new Decimal("0.005"))).toBe(0n); // q(D("0.005") * 100, "1")
  });
});

describe("fromCentavos", () => {
  it("gives the exact amount", () => {
    // D(123456) / 100, D(-40) / 100 and D(0) / 100
    expect([fromCentavos(123456n).toFixed(), fromCentavos(-40n).toFixed(), fromCentavos(0n).toFixed()]).toEqual(["1234.56", "-0.4", "0"]);
  });
});

describe("add, subtract and sum", () => {
  it("work on centavos exactly", () => {
    expect(add(9999999999999n, 1n)).toBe(10000000000000n); // D(9999999999999) + 1
    expect(subtract(-9999999999999n, 1n)).toBe(-10000000000000n); // D(-9999999999999) - 1
    expect(sum([])).toBe(0n);
  });

  it("sums 20.000 rows at the bound", () => {
    expect(sum(Array<bigint>(20_000).fill(9999999999999n))).toBe(199999999999980000n); // D(9999999999999) * 20000
  });
});

describe("split", () => {
  // share = q(D(total) / D(parts), "1") for every part but the last, and last = D(total) - share * (parts - 1).
  it.each([
    [100n, 3, [33n, 33n, 34n]],
    [10n, 4, [2n, 2n, 2n, 4n]],
    [14n, 4, [4n, 4n, 4n, 2n]],
    [-100n, 3, [-33n, -33n, -34n]],
    [0n, 3, [0n, 0n, 0n]],
    [1000n, 6, [...Array<bigint>(5).fill(167n), 165n]],
    [125000000n, 36, [...Array<bigint>(35).fill(3472222n), 3472230n]],
    [9999999999999n, 7, [...Array<bigint>(6).fill(1428571428571n), 1428571428573n]],
    [5n, 1, [5n]],
  ])("splits %s in %s, the parts summing to the total", (total, parts, expected) => {
    const shares = split(total, parts);
    expect(shares).toEqual(expected);
    expect(sum(shares)).toBe(total);
  });

  it.each([0, -1, 1.5, Number.NaN])("refuses %s parts", (parts) => {
    expect(() => split(100n, parts)).toThrow(RangeError);
  });
});

describe("formatCOP", () => {
  it.each([
    [123450n, "COP\u00A01.234"], // q(D(123450) / 100, "1") = 1234
    [123550n, "COP\u00A01.236"], // q(D(123550) / 100, "1") = 1236
    [150n, "COP\u00A02"], // q(D(150) / 100, "1") = 2
    [250n, "COP\u00A02"], // q(D(250) / 100, "1") = 2
    [-250n, "\u2212COP\u00A02"], // q(D(-250) / 100, "1") = -2
    [-123400n, "\u2212COP\u00A01.234"], // q(D(-123400) / 100, "1") = -1234
    [-40n, "COP\u00A00"], // q(D(-40) / 100, "1") = -0, shown without its sign
    [99n, "COP\u00A01"], // q(D(99) / 100, "1") = 1
    [0n, "COP\u00A00"],
    [9999999999999n, "COP\u00A0100.000.000.000"], // q(D(9999999999999) / 100, "1") = 100000000000
  ])("shows %s centavos as %j", (centavos, shown) => {
    expect(formatCOP(centavos)).toBe(shown);
  });

  it("rounds a total once: three rows of 150 centavos show COP 4, not the 6 their shown rows add to", () => {
    // q(D(450) / 100, "1") = 4, against 3 * q(D(150) / 100, "1") = 6
    expect(formatCOP(sum([150n, 150n, 150n]))).toBe("COP\u00A04");
  });
});

describe("formatUSD", () => {
  it.each([
    [123456n, "USD\u00A01.234,56"], // D(123456) / 100
    [-123456n, "\u2212USD\u00A01.234,56"], // D(-123456) / 100
    [0n, "USD\u00A00,00"],
  ])("shows %s centavos as %j", (centavos, shown) => {
    expect(formatUSD(centavos)).toBe(shown);
  });

  it("shows 20.000 rows at the bound plus one centavo to the centavo", () => {
    // (D(9999999999999) * 20000 + 1) / 100 = 1999999999999800.01; through a float, 1999999999999800.0
    expect(formatUSD(sum([...Array<bigint>(20_000).fill(9999999999999n), 1n]))).toBe("USD\u00A01.999.999.999.999.800,01");
  });
});

describe("formatUVR", () => {
  it.each([
    ["1234.5", "1.234,50\u00A0UVR"], // q(D("1234.5"), "0.000001")
    ["1234.5678905", "1.234,56789\u00A0UVR"], // q(D("1234.5678905"), "0.000001") = 1234.567890
    ["1234.5678915", "1.234,567892\u00A0UVR"], // q(D("1234.5678915"), "0.000001") = 1234.567892
    ["12345678901234.123456", "12.345.678.901.234,123456\u00A0UVR"], // a float keeps only 12345678901234.123
    ["-0.5", "\u22120,50\u00A0UVR"], // q(D("-0.5"), "0.000001")
  ])("shows %s units as %j", (units, shown) => {
    expect(formatUVR(units)).toBe(shown);
  });
});

describe("parseAmount", () => {
  const ok = (value: bigint): Parsed<bigint> => ({ ok: true, value });
  const refused = (reason: Extract<Parsed<bigint>, { ok: false }>["reason"]): Parsed<bigint> => ({ ok: false, reason });

  // Values as D(text with "." dropped and "," as ".") * 100.
  it.each<[string, Currency, Sign, Parsed<bigint>]>([
    ["48.000", "COP", "positive", ok(4800000n)],
    ["48000", "COP", "positive", ok(4800000n)],
    [" 48.000 ", "COP", "positive", ok(4800000n)],
    ["1.500.000,50", "COP", "positive", ok(150000050n)],
    ["6,99", "USD", "positive", ok(699n)],
    ["COP 48.000", "COP", "positive", ok(4800000n)],
    ["COP\u00A048.000", "COP", "positive", ok(4800000n)],
    ["\u2212COP 1.234", "COP", "signed", ok(-123400n)],
    ["-1.234", "COP", "signed", ok(-123400n)],
    ["-0", "COP", "signed", ok(0n)],
    ["0", "COP", "non_negative", ok(0n)],
    ["99.999.999.999,99", "COP", "positive", ok(9999999999999n)],
    ["\u221299.999.999.999,99", "COP", "signed", ok(-9999999999999n)],
    ["USD 99.999.999.999,99", "USD", "positive", ok(9999999999999n)],
    ["-99.999.999.999,99", "USD", "signed", ok(-9999999999999n)],
    ["0", "USD", "signed", ok(0n)],
    ["", "COP", "positive", refused("empty")],
    ["   ", "COP", "positive", refused("empty")],
    ["1'500.000", "COP", "positive", refused("apostrophe")],
    ["1\u2019500.000", "COP", "positive", refused("apostrophe")],
    ["$ 48.000", "COP", "positive", refused("currency_symbol")],
    ["USD 6,99", "COP", "positive", refused("code_mismatch")],
    ["COP 6,99", "USD", "positive", refused("code_mismatch")],
    ["1.50.000", "COP", "positive", refused("bad_group")],
    ["6.99", "USD", "positive", refused("bad_group")],
    ["0.500", "USD", "positive", refused("bad_group")],
    ["abc", "COP", "positive", refused("not_a_number")],
    ["1,000,000", "COP", "positive", refused("not_a_number")],
    ["48.000 COP", "COP", "positive", refused("not_a_number")],
    ["COP48.000", "COP", "positive", refused("not_a_number")], // the formatters always put a space after the code
    ["cop 48.000", "COP", "positive", refused("not_a_number")],
    ["+48", "COP", "positive", refused("not_a_number")],
    ["1.500.000,555", "COP", "positive", refused("too_many_decimals")],
    ["6,999", "USD", "positive", refused("too_many_decimals")],
    ["\u2212COP 1.234", "COP", "positive", refused("negative_not_allowed")],
    ["-5", "COP", "non_negative", refused("negative_not_allowed")],
    ["-0", "COP", "non_negative", refused("negative_not_allowed")],
    ["0", "COP", "positive", refused("zero_not_allowed")],
    ["0,00", "USD", "positive", refused("zero_not_allowed")],
    ["100.000.000.000,00", "COP", "positive", refused("out_of_range")],
    ["-100.000.000.000,00", "COP", "signed", refused("out_of_range")],
    ["USD 100.000.000.000,00", "USD", "positive", refused("out_of_range")],
    ["\u2212100.000.000.000,00", "USD", "signed", refused("out_of_range")],
  ])("reads %j as %s in a %s field", (text, currency, sign, expected) => {
    expect(parseAmount(text, currency, sign)).toEqual(expected);
  });

  it("reads back what formatCOP and formatUSD write", () => {
    expect(parseAmount(formatCOP(123400n), "COP", "positive")).toEqual(ok(123400n));
    expect(parseAmount(formatUSD(-123456n), "USD", "signed")).toEqual(ok(-123456n));
  });
});

describe("parseDecimal", () => {
  const read = (text: string, unit: Exclude<Unit, Currency>, sign: Sign) => {
    const parsed = parseDecimal(text, unit, sign);
    return parsed.ok ? parsed.value.toFixed() : parsed.reason;
  };

  it.each<[string, Exclude<Unit, Currency>, Sign, string]>([
    ["0,00012", { decimals: 8 }, "positive", "0.00012"],
    ["0,000000001", { decimals: 8 }, "positive", "too_many_decimals"],
    ["0.125", { decimals: 8 }, "positive", "bad_group"],
    ["5", { decimals: 0 }, "positive", "5"],
    ["4.321,99", "trm", "positive", "4321.99"],
    ["4.321,999", "trm", "positive", "too_many_decimals"],
    ["12,345678", "uvr", "positive", "12.345678"],
    ["12,3456789", "uvr", "positive", "too_many_decimals"],
    ["1,2345678", "implied_rate", "signed", "too_many_decimals"],
    ["0", "ea_rate", "non_negative", "0"],
    ["100", "ea_rate", "non_negative", "100"],
    ["100,0001", "ea_rate", "non_negative", "out_of_range"],
    ["1,00001", "ea_rate", "non_negative", "too_many_decimals"],
    ["-0,0001", "ea_rate", "signed", "out_of_range"],
    ["1.000.000.000.000.000", { decimals: 8 }, "positive", "out_of_range"], // D(10) ** 15
    ["999.999.999.999.999,99999999", { decimals: 8 }, "positive", "999999999999999.99999999"], // D(10) ** 15 - D("1e-8")
    ["1.000.000.000", "usd_price", "positive", "out_of_range"], // D(10) ** 9
    ["999.999.999,999999999999999999", "usd_price", "positive", "999999999.999999999999999999"], // D(10) ** 9 - D("1e-18")
    ["1,0000000000000000001", "usd_price", "positive", "too_many_decimals"],
    ["1.000.000.000.000.000.000,00", "trm", "positive", "1000000000000000000"],
    ["-12,5", "implied_rate", "signed", "-12.5"],
    ["USD 6,99", "trm", "positive", "not_a_number"],
  ])("reads %j as %j in a %s field", (text, unit, sign, expected) => {
    expect(read(text, unit, sign)).toBe(expected);
  });

  it("gives a signed zero no sign", () => {
    const parsed = parseDecimal("-0", "trm", "signed");
    if (!parsed.ok) throw new Error(parsed.reason);
    expect([parsed.value.toFixed(), parsed.value.isNeg()]).toEqual(["0", false]);
  });

  it.each([19, -1, 1.5])("refuses a crypto asset of %s decimals before reading its text", (decimals) => {
    expect(() => parseDecimal("abc", { decimals }, "positive")).toThrow(RangeError);
    expect(() => withinBound(new Exact(1), { decimals })).toThrow(RangeError);
  });
});

describe("withinBound", () => {
  it.each<[string, Unit, boolean]>([
    ["99999999999.99", "COP", true],
    ["-99999999999.99", "COP", true],
    ["0", "COP", true],
    ["100000000000", "COP", false],
    ["-100000000000", "COP", false],
    ["99999999999.99", "USD", true],
    ["-100000000000", "USD", false],
    ["1e15", { decimals: 8 }, false],
    ["-1e15", { decimals: 8 }, false],
    ["999999999999999.99999999", { decimals: 8 }, true], // D(10) ** 15 - D("1e-8")
    ["1e9", "usd_price", false],
    ["999999999.999999999999999999", "usd_price", true], // D(10) ** 9 - D("1e-18")
    ["0", "ea_rate", true],
    ["100", "ea_rate", true],
    ["100.0001", "ea_rate", false],
    ["-0.0001", "ea_rate", false],
    ["1e30", "trm", true],
    ["-1e30", "implied_rate", true],
    ["1e30", "uvr", true],
    ["NaN", "trm", false],
    ["Infinity", "uvr", false],
  ])("holds %s as %j: %s", (value, unit, within) => {
    expect(withinBound(new Exact(value), unit)).toBe(within);
  });
});
