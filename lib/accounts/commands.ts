import { z } from "zod";
import { runWrite, type Actor, type Command } from "@/lib/db";
import { editAccount, insertAccount, loadAccount } from "@/lib/db/accounts";
import { Refusal } from "@/lib/core/errors";
import { hasTransactions } from "@/lib/ledger/queries";
import { fromCentavos, withinBound } from "@/lib/money";

// The fields an account's version covers. One left out of an edit keeps its value (FR-12).
const details = z.strictObject({
  name: z.string().min(1).max(100),
  institution: z.string().min(1).max(100),
  type: z.enum(["SAVINGS", "CHECKING", "CREDIT_CARD", "LOAN", "MORTGAGE", "AFC", "INVESTMENT", "CRYPTO"]),
  is_afc: z.boolean(),
  is_uvr_mortgage: z.boolean(),
  // NUMERIC(20,6), kept exactly or refused.
  uvr_balance: z.string().regex(/^\d{1,14}(?:\.\d{1,6})?$/, "Must be a decimal without a sign, with at most 14 whole digits and 6 decimals"),
});
// The record and the version the screen read (A6). An id is a cuid of 25 characters (FR-10).
const target = { id: z.string().max(25), version: z.int32().positive() };

const createInput = details.partial({ is_afc: true, is_uvr_mortgage: true, uvr_balance: true }).extend({
  currency: z.enum(["COP", "USD", "EUR", "BTC", "ETH", "USDT", "UVR"]),
  // Signed: a liability's starting debt is negative. JSON holds no bigint, so centavos travel as text,
  // at most A-14's 13 digits (FR-10).
  balance_centavos: z
    .string()
    .regex(/^-?\d{1,13}$/, "Must be an integer string of at most 13 digits (centavos)")
    .transform((text) => BigInt(text))
    .refine((amount) => withinBound(fromCentavos(amount), "COP"), "Must be at most 99.999.999.999,99"),
});
const create: Command<typeof createInput> = {
  name: "create_account",
  actors: ["session"],
  input: createInput,
  async run(write, { balance_centavos, ...data }) {
    await insertAccount(write, data, balance_centavos);
  },
};

const updateInput = details
  .partial()
  .extend(target)
  .refine((edit) => Object.entries(edit).some(([name, value]) => !(name in target) && value !== undefined), "Must change at least one field");
const update: Command<typeof updateInput> = {
  name: "update_account",
  actors: ["session"],
  input: updateInput,
  async run(write, { id, version, ...data }) {
    const account = await loadAccount(write, id);
    // FR-5: an account with transactions, voided ones included, keeps its type.
    if (data.type !== undefined && data.type !== account.type && (await hasTransactions(write, id))) throw new Refusal("refused");
    await editAccount(write, account, version, data);
  },
};

const removeInput = z.strictObject(target);
const remove: Command<typeof removeInput> = {
  name: "delete_account",
  actors: ["session"],
  input: removeInput,
  async run(write, { id, version }) {
    const account = await loadAccount(write, id);
    // FR-12: only an account without transactions, voided ones included, is deleted.
    if (await hasTransactions(write, id)) throw new Refusal("refused");
    await editAccount(write, account, version, { voided_at: write.at });
  },
};

export const createAccount = (actor: Actor, input: unknown, key?: string) => runWrite(actor, create, input, key);
export const updateAccount = (actor: Actor, input: unknown, key?: string) => runWrite(actor, update, input, key);
export const deleteAccount = (actor: Actor, input: unknown, key?: string) => runWrite(actor, remove, input, key);
