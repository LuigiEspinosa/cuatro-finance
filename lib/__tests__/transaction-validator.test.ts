import { describe, expect, it } from "vitest";
import { CreateTransactionSchema } from "@/lib/validators/transactions";

// A fictional entry, as the old form posts it. The old API answers 400 with the first issue's
// message whenever this schema refuses its body.
const entry = (transaction_date: unknown) => ({
  amount_centavos: "1250000",
  currency: "COP",
  description: "Almuerzo de prueba",
  type: "DEBIT",
  transaction_date,
});

describe("CreateTransactionSchema", () => {
  it("takes a yyyy-mm-dd calendar date as the transaction date", () => {
    expect(CreateTransactionSchema.parse(entry("2028-02-29")).transaction_date).toBe("2028-02-29");
  });

  it.each(["2026-02-29", "2026-04-31", "2026-3-10", "2026-03-10T00:00:00.000Z", "0000-01-01", 20260310])("refuses %j", (date) => {
    expect(CreateTransactionSchema.safeParse(entry(date)).success).toBe(false);
  });

  it("leaves the posted currency out, since the account sets it", () => {
    expect(CreateTransactionSchema.parse(entry("2026-03-10"))).toEqual({
      amount_centavos: 1_250_000n,
      description: "Almuerzo de prueba",
      type: "DEBIT",
      transaction_date: "2026-03-10",
    });
  });

  it("refuses an amount below zero with the schema's reason", () => {
    const refused = CreateTransactionSchema.safeParse({ ...entry("2026-03-10"), amount_centavos: "-1250000" });
    expect(refused.success).toBe(false);
    expect(refused.error?.issues[0]?.message).toBe("Must be a whole number of centavos without a sign");
  });

  it("refuses the TRANSFER type", () => {
    expect(CreateTransactionSchema.safeParse({ ...entry("2026-03-10"), type: "TRANSFER" }).success).toBe(false);
  });
});
