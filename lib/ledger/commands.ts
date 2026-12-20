import { z } from "zod";
import { loadAccount } from "@/lib/accounts/queries";
import { isBusinessDate } from "@/lib/core/dates";
import { runWrite, type Actor, type Command } from "@/lib/db";
import { insertTransactions } from "@/lib/db/ledger";
import { fromCentavos, withinBound } from "@/lib/money";

// The account sets the currency, so the input names none (FR-20).
const createInput = z.strictObject({
  account_id: z.string(),
  // AD-13: a positive magnitude; the type carries the direction.
  amount_centavos: z
    .string()
    .regex(/^\d+$/, "Must be a whole number of centavos without a sign")
    .transform((text) => BigInt(text))
    .refine((amount) => amount > 0n && withinBound(fromCentavos(amount), "COP"), "Must be above zero and at most 99.999.999.999,99"),
  description: z.string().min(1).max(500),
  type: z.enum(["DEBIT", "CREDIT"]),
  transaction_date: z.string().refine(isBusinessDate, "Must be a calendar date as yyyy-mm-dd"),
  notes: z.string().max(1000).optional(),
});
const create: Command<typeof createInput> = {
  name: "create_transaction",
  actors: ["session"],
  input: createInput,
  async run(write, { account_id, type: direction, ...entry }) {
    await insertTransactions(write, await loadAccount(write, account_id), [{ ...entry, direction }]);
  },
};

export const createTransaction = (actor: Actor, input: unknown, key?: string) => runWrite(actor, create, input, key);
