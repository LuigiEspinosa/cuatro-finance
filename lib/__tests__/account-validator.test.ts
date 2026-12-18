import { describe, expect, it } from "vitest";
import { UpdateAccountSchema } from "@/lib/validators/accounts";

// A fictional update. The old API passes this schema's output to updateAccount.
describe("UpdateAccountSchema", () => {
  it("leaves a posted starting balance and currency out of its output (FR-5, AD-13)", () => {
    const update = UpdateAccountSchema.parse({ name: "Ahorros de prueba", balance_centavos: "5000000", currency: "USD" });
    expect(update).toMatchObject({ name: "Ahorros de prueba" });
    expect(update).not.toHaveProperty("balance_centavos");
    expect(update).not.toHaveProperty("currency");
  });
});
