import { beforeEach, describe, expect, it, vi } from "vitest";
import type { z } from "zod";
import { runWrite, type Actor, type Command } from "@/lib/db";
import { insertTransactions } from "@/lib/db/ledger";
import { createTransaction } from "@/lib/ledger/commands";

// The ledger's command over mocked repositories. runWrite here only parses the input as lib/db does
// and runs the command, so a refused input rejects with zod's issues.
vi.mock("@/lib/db", () => ({
  runWrite: vi.fn(async (_actor: Actor, command: Command<z.ZodObject>, input: unknown) => command.run({} as never, command.input.strict().parse(input))),
}));
vi.mock("@/lib/db/accounts", () => ({ loadAccount: async (_write: unknown, id: string) => ({ id, currency: "USD" }) }));
vi.mock("@/lib/db/ledger", () => ({ insertTransactions: vi.fn() }));

const actor = { kind: "session", ownerId: "owner-prueba" } as const;
const entry = { account_id: "cuenta-prueba", amount_centavos: "1250000", description: "Almuerzo de prueba", type: "DEBIT", transaction_date: "2028-02-29" };
const create = (more: object = {}) => createTransaction(actor, { ...entry, ...more });

beforeEach(() => vi.clearAllMocks());

describe("create_transaction", () => {
  it("runs through runWrite for a session only, with its key", async () => {
    await createTransaction(actor, entry, "clave-prueba");
    expect(runWrite).toHaveBeenCalledWith(actor, expect.objectContaining({ name: "create_transaction", actors: ["session"] }), entry, "clave-prueba");
  });

  it("posts a yyyy-mm-dd calendar date and the type as the direction, on its account", async () => {
    await create({ notes: "Nota de prueba" });
    expect(insertTransactions).toHaveBeenCalledWith({}, { id: "cuenta-prueba", currency: "USD" }, [
      { amount_centavos: 1_250_000n, description: "Almuerzo de prueba", direction: "DEBIT", transaction_date: "2028-02-29", notes: "Nota de prueba" },
    ]);
  });

  it.each(["2026-02-29", "2026-04-31", "2026-3-10", "2026-03-10T00:00:00.000Z", "0000-01-01", 20260310])("refuses the date %j", async (transaction_date) => {
    await expect(create({ transaction_date })).rejects.toMatchObject({ issues: [expect.objectContaining({ path: ["transaction_date"] })] });
  });

  it("refuses a posted currency, since the account sets it (FR-20)", async () => {
    await expect(create({ currency: "COP" })).rejects.toMatchObject({ issues: [expect.objectContaining({ message: 'Unrecognized key: "currency"' })] });
  });

  it.each([
    ["-1250000", "Must be a whole number of centavos without a sign, of at most 13 digits"],
    ["10000000000000", "Must be a whole number of centavos without a sign, of at most 13 digits"],
    ["00000000000001", "Must be a whole number of centavos without a sign, of at most 13 digits"],
    ["", "Must be a whole number of centavos without a sign, of at most 13 digits"],
    ["0", "Must be above zero and at most 99.999.999.999,99"],
    ["0000000000000", "Must be above zero and at most 99.999.999.999,99"],
  ])("refuses the amount %j with the schema's reason (FR-10)", async (amount_centavos, message) => {
    await expect(create({ amount_centavos })).rejects.toMatchObject({ issues: [expect.objectContaining({ message })] });
  });

  it("takes an account id of at most a cuid's 25 characters (FR-10)", async () => {
    await create({ account_id: "c".repeat(25) });
    expect(insertTransactions).toHaveBeenCalledTimes(1);
    await expect(create({ account_id: "c".repeat(26) })).rejects.toMatchObject({ issues: [expect.objectContaining({ path: ["account_id"] })] });
  });

  it("takes a description of 1 to 500 characters and notes of at most 1000", async () => {
    await create({ description: "a".repeat(500), notes: "a".repeat(1000) });
    await create({ notes: "" });
    expect(insertTransactions).toHaveBeenCalledTimes(2);
    for (const [field, text] of [["description", ""], ["description", "a".repeat(501)], ["notes", "a".repeat(1001)]] as const) {
      await expect(create({ [field]: text })).rejects.toMatchObject({ issues: [expect.objectContaining({ path: [field] })] });
    }
  });

  it("takes one centavo and A-14's bound", async () => {
    await create({ amount_centavos: "1" });
    await create({ amount_centavos: "9999999999999" });
    expect(vi.mocked(insertTransactions).mock.calls.map(([, , entries]) => entries[0]?.amount_centavos)).toEqual([1n, 9_999_999_999_999n]);
  });

  it("refuses the TRANSFER type", async () => {
    await expect(create({ type: "TRANSFER" })).rejects.toMatchObject({ issues: [expect.objectContaining({ path: ["type"] })] });
  });
});
