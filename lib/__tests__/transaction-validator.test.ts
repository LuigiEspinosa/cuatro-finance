import { describe, expect, it } from "vitest";
import { CreateTransactionSchema } from "@/lib/validators/transactions";

// A fictional entry. The old API answers 400 whenever this schema refuses its body.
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
});
