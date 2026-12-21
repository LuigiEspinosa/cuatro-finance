import { z } from "zod";
import { db, fromDateColumn, toDateColumn, type Write } from "@/lib/db";
import { Prisma, type Currency, type Direction, type Transaction as TransactionColumns } from "@/generated/prisma/client";
import { isBusinessDate, type BusinessDate } from "@/lib/core/dates";
import { Refusal } from "@/lib/core/errors";
import { pageSize, readCursor, writeCursor, type Page } from "@/lib/core/paging";
import { storable } from "@/lib/core/text";

// A transaction as lib/db hands it out: its business date is a BusinessDate (AD-8).
export type Transaction = Omit<TransactionColumns, "transaction_date"> & { transaction_date: BusinessDate };

const fromColumns = (row: TransactionColumns): Transaction => ({ ...row, transaction_date: fromDateColumn(row.transaction_date) });

// AD-12: an account's transaction list's keyset, newest date first, then id. A cursor names its
// account, so another account's is invalid_input.
const listCursor = z.strictObject({
  account: z.string(),
  date: z.custom<BusinessDate>((value) => typeof value === "string" && isBusinessDate(value)),
  id: z.string(),
});

// FR-4, FR-9, FR-10: an account's live transactions, a bounded page at a time. The keyset returns each
// row at most once, and every row present for the whole pass exactly once, whatever is added or
// voided between pages.
export async function listTransactions(
  ownerId: string,
  accountId: string,
  page: { limit?: unknown; cursor?: string | null } = {},
): Promise<Page<Transaction>> {
  const size = pageSize(page.limit);
  const from = page.cursor ? readCursor(page.cursor, listCursor) : null;
  if (from && from.account !== accountId) throw new Refusal("invalid_input");
  const after = from && [
    { transaction_date: { lt: toDateColumn(from.date) } },
    { transaction_date: toDateColumn(from.date), id: { lt: from.id } },
  ];
  const [rows, total, rest] = await Promise.all([
    db.transaction.findMany({
      where: { owner_id: ownerId, account_id: accountId, voided_at: null, OR: after ?? undefined },
      orderBy: [{ transaction_date: "desc" }, { id: "desc" }],
      take: size + 1,
    }),
    db.transaction.count({ where: { owner_id: ownerId, account_id: accountId, voided_at: null } }),
    after && db.transaction.count({ where: { owner_id: ownerId, account_id: accountId, voided_at: null, OR: after } }),
  ]);
  const items = rows.slice(0, size).map(fromColumns);
  const last = items.at(-1);
  return {
    items,
    nextCursor: rows.length > size && last ? writeCursor({ account: accountId, date: last.transaction_date, id: last.id }) : null,
    position: rest === null ? 0 : total - rest,
    total,
  };
}

// FR-4: a missing transaction, another owner's, a voided one and an id the database cannot store are
// one and the same not_found.
export async function findTransaction(id: string, ownerId: string): Promise<Transaction> {
  const row = storable(id) ? await db.transaction.findFirst({ where: { id, owner_id: ownerId, voided_at: null } }) : null;
  if (!row) throw new Refusal("not_found");
  return fromColumns(row);
}

type Entry = { amount_centavos: bigint; direction: Direction; description: string; transaction_date: BusinessDate; notes?: string };

// The owner and the currency come from the account, never from the request (FR-20).
export async function insertTransactions(write: Write, account: { id: string; currency: Currency }, entries: Entry[]): Promise<void> {
  await write.create(
    "transaction",
    entries.map((entry) => ({
      ...entry,
      account_id: account.id,
      currency: account.currency,
      kind: "STANDARD" as const,
      source: "MANUAL" as const,
      transaction_date: toDateColumn(entry.transaction_date),
      imported_at: write.at,
    })),
  );
}

// Voided ones count: they stay in the account's history (FR-12, FR-55).
export async function hasTransactions(write: Write, accountId: string): Promise<boolean> {
  return (await write.read.transaction.findFirst({ where: { account_id: accountId, owner_id: write.actor.ownerId }, select: { id: true } })) !== null;
}

// AD-9's current balance of each live account in its own currency: its opening values in force, and its
// transactions that are not voided, not awaiting an amount, and, for an adjustment, in force. A
// RATE_PENDING transaction counts at its own amount, since the TRM matters only when a balance is
// converted to COP. The bigint cast carries the sum to lib/money as a bigint (AD-13).
export const balanceQuery = (ownerId: string) => Prisma.sql`
  select a."id", (coalesce(o."total", 0) + coalesce(t."total", 0))::bigint as "balance"
  from "accounts" a
  left join (select "account_id", sum("opening_balance_centavos") as "total" from "opening_values"
    where "owner_id" = ${ownerId} and "voided_at" is null and "confirmation" = 'IN_FORCE' group by "account_id") o on o."account_id" = a."id"
  left join (select "account_id", sum(case "direction" when 'CREDIT' then "amount_centavos" else -"amount_centavos" end) as "total" from "transactions"
    where "owner_id" = ${ownerId} and "voided_at" is null and "state" is distinct from 'AWAITING_AMOUNT'
      and ("kind" <> 'ADJUSTMENT' or "confirmation" = 'IN_FORCE') group by "account_id") t on t."account_id" = a."id"
  where a."owner_id" = ${ownerId} and a."voided_at" is null`;

// Every live account of the owner, its balance in its own currency's minor units.
export async function balances(ownerId: string): Promise<Map<string, bigint>> {
  const rows = await db.$queryRaw<{ id: string; balance: bigint }[]>(balanceQuery(ownerId));
  return new Map(rows.map(({ id, balance }) => [id, balance]));
}
