import { db, toDateColumn, type Write } from "@/lib/db";
import { balances } from "@/lib/db/ledger";
import type { AccountType, Currency, FinancialAccount as AccountColumns } from "@/generated/prisma/client";
import { bogotaDate } from "@/lib/core/dates";
import { Refusal } from "@/lib/core/errors";

// An account as lib/db hands it out: its UVR balance as exact text (AD-13), and its balance from
// the ledger's balance query, never a column (AD-9).
export type FinancialAccount = Omit<AccountColumns, "uvr_balance"> & { uvr_balance: string | null; balance_centavos: bigint };

const fromColumns = (row: AccountColumns, balanceOf: Map<string, bigint>): FinancialAccount => ({
  ...row,
  uvr_balance: row.uvr_balance?.toFixed() ?? null,
  balance_centavos: balanceOf.get(row.id) ?? 0n,
});

export async function listAccounts(ownerId: string): Promise<FinancialAccount[]> {
  const rows = await db.financialAccount.findMany({
    where: { owner_id: ownerId, voided_at: null },
    orderBy: [{ institution: "asc" }, { name: "asc" }],
  });
  const balanceOf = await balances(ownerId);
  return rows.map((row) => fromColumns(row, balanceOf));
}

// Route handlers must call this before any transaction repository function
export async function findAccount(id: string, ownerId: string): Promise<FinancialAccount> {
  const row = await db.financialAccount.findFirst({
    where: { id, owner_id: ownerId, voided_at: null },
  });
  if (!row) throw new Error("NOT_FOUND");
  return fromColumns(row, await balances(ownerId));
}

// What an account's version covers, beside voided_at. Prisma takes uvr_balance as exact text.
type Details = { name: string; institution: string; type: AccountType; is_afc?: boolean; is_uvr_mortgage?: boolean; uvr_balance?: string };

// A command's account: the owner's, and live, since a deleted one is voided (FR-12).
export async function loadAccount(write: Write, id: string): Promise<AccountColumns> {
  const account = await write.load("financialAccount", id);
  if (account.voided_at) throw new Refusal("not_found");
  return account;
}

// The starting balance becomes the account's opening value, on the write call's Bogota date.
export async function insertAccount(write: Write, data: Details & { currency: Currency }, opening_balance_centavos: bigint): Promise<void> {
  const [account] = await write.create("financialAccount", [{ ...data, created_at: write.at, updated_at: write.at }]);
  await write.create("openingValue", [
    {
      account_id: account!.id,
      opening_date: toDateColumn(bogotaDate(write.at)),
      opening_balance_centavos,
      source: "MANUAL",
      confirmation: "IN_FORCE",
      created_at: write.at,
    },
  ]);
}

// A field left out, or undefined, keeps its value.
export async function editAccount(write: Write, account: AccountColumns, version: number, data: Partial<Details> & { voided_at?: Date }): Promise<void> {
  await write.update("financialAccount", account, version, { ...data, updated_at: write.at });
}
