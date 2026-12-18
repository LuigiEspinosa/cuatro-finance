import { db, toDateColumn } from "@/lib/db";
import { balances } from "@/lib/db/ledger";
import type { AccountType, Currency, FinancialAccount as AccountColumns } from "@/generated/prisma/client";
import { bogotaDate } from "@/lib/core/dates";

// An account as lib/db hands it out: its UVR balance as exact text (AD-13), and its balance from
// the ledger's balance query, never a column (AD-9).
export type FinancialAccount = Omit<AccountColumns, "uvr_balance"> & { uvr_balance: string | null; balance_centavos: bigint };

// The old forms' input, structurally what lib/validators/accounts produces.
type CreateAccountInput = {
  name: string;
  institution: string;
  type: AccountType;
  currency: Currency;
  balance_centavos: bigint;
  is_afc?: boolean;
  is_uvr_mortgage?: boolean;
  uvr_balance?: string;
};
// An update takes neither a starting balance (FR-5) nor a currency (AD-13).
type UpdateAccountInput = Partial<Omit<CreateAccountInput, "balance_centavos" | "currency">>;

const fromColumns = (row: AccountColumns, balanceOf: Map<string, bigint>): FinancialAccount => ({
  ...row,
  uvr_balance: row.uvr_balance?.toFixed() ?? null,
  balance_centavos: balanceOf.get(row.id) ?? 0n,
});

export async function listAccounts(ownerId: string): Promise<FinancialAccount[]> {
  const rows = await db.financialAccount.findMany({
    where: { owner_id: ownerId },
    orderBy: [{ institution: "asc" }, { name: "asc" }],
  });
  const balanceOf = await balances(ownerId);
  return rows.map((row) => fromColumns(row, balanceOf));
}

// Route handlers must call this before any transaction repository function
export async function findAccount(id: string, ownerId: string): Promise<FinancialAccount> {
  const row = await db.financialAccount.findFirst({
    where: { id, owner_id: ownerId },
  });
  if (!row) throw new Error("NOT_FOUND");
  return fromColumns(row, await balances(ownerId));
}

// The starting balance becomes the account's opening value, written with it in one Prisma write.
export async function createAccount(ownerId: string, data: CreateAccountInput): Promise<FinancialAccount> {
  const row = await db.financialAccount.create({
    data: {
      owner_id: ownerId,
      name: data.name,
      institution: data.institution,
      type: data.type,
      currency: data.currency,
      is_afc: data.is_afc ?? false,
      is_uvr_mortgage: data.is_uvr_mortgage ?? false,
      uvr_balance: data.uvr_balance ?? null,
      opening_values: {
        create: {
          owner_id: ownerId,
          opening_date: toDateColumn(bogotaDate(new Date())),
          opening_balance_centavos: data.balance_centavos,
          source: "MANUAL",
          confirmation: "IN_FORCE",
        },
      },
    },
  });
  return fromColumns(row, await balances(ownerId));
}

export async function updateAccount(id: string, ownerId: string, data: UpdateAccountInput): Promise<FinancialAccount> {
  await findAccount(id, ownerId);
  // Prisma takes a Decimal column's value as text, so uvr_balance passes through.
  const row = await db.financialAccount.update({ where: { id }, data });
  return fromColumns(row, await balances(ownerId));
}

export async function deleteAccount(id: string, ownerId: string): Promise<void> {
  await findAccount(id, ownerId);
  await db.financialAccount.delete({ where: { id } });
}
