import { z } from "zod";
import { db, toDateColumn, type Write } from "@/lib/db";
import { balances } from "@/lib/db/ledger";
import type { AccountType, Currency, FinancialAccount as AccountColumns } from "@/generated/prisma/client";
import { bogotaDate } from "@/lib/core/dates";
import { Refusal } from "@/lib/core/errors";
import { pageSize, readCursor, writeCursor, type Page } from "@/lib/core/paging";
import { storable } from "@/lib/core/text";

// An account as lib/db hands it out: its UVR balance as exact text (AD-13), and its balance from
// the ledger's balance query, never a column (AD-9).
export type FinancialAccount = Omit<AccountColumns, "uvr_balance"> & { uvr_balance: string | null; balance_centavos: bigint };

const fromColumns = (row: AccountColumns, balanceOf: Map<string, bigint>): FinancialAccount => ({
  ...row,
  uvr_balance: row.uvr_balance?.toFixed() ?? null,
  balance_centavos: balanceOf.get(row.id) ?? 0n,
});

// AD-12: the accounts list's keyset, in the old screens' order: institution, name, then id.
const listCursor = z.strictObject({ institution: z.string(), name: z.string(), id: z.string() });

// FR-4, FR-9: the owner's live accounts, a bounded page at a time.
export async function listAccounts(ownerId: string, page: { limit?: unknown; cursor?: string | null } = {}): Promise<Page<FinancialAccount>> {
  const size = pageSize(page.limit);
  const from = page.cursor ? readCursor(page.cursor, listCursor) : null;
  const after = from && [
    { institution: { gt: from.institution } },
    { institution: from.institution, name: { gt: from.name } },
    { institution: from.institution, name: from.name, id: { gt: from.id } },
  ];
  const [rows, total, rest, balanceOf] = await Promise.all([
    db.financialAccount.findMany({
      where: { owner_id: ownerId, voided_at: null, OR: after ?? undefined },
      orderBy: [{ institution: "asc" }, { name: "asc" }, { id: "asc" }],
      take: size + 1,
    }),
    db.financialAccount.count({ where: { owner_id: ownerId, voided_at: null } }),
    after && db.financialAccount.count({ where: { owner_id: ownerId, voided_at: null, OR: after } }),
    balances(ownerId),
  ]);
  const items = rows.slice(0, size);
  const last = items.at(-1);
  return {
    items: items.map((row) => fromColumns(row, balanceOf)),
    nextCursor: rows.length > size && last ? writeCursor({ institution: last.institution, name: last.name, id: last.id }) : null,
    position: rest === null ? 0 : total - rest,
    total,
  };
}

// FR-4: a missing account, another owner's, a voided one and an id the database cannot store are one
// and the same not_found.
export async function findAccount(id: string, ownerId: string): Promise<FinancialAccount> {
  const row = storable(id) ? await db.financialAccount.findFirst({ where: { id, owner_id: ownerId, voided_at: null } }) : null;
  if (!row) throw new Refusal("not_found");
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
