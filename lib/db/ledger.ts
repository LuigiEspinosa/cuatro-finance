import { db, fromDateColumn, toDateColumn, type Write } from "@/lib/db";
import { Prisma, type Currency, type Direction, type Transaction as TransactionColumns } from "@/generated/prisma/client";
import type { BusinessDate } from "@/lib/core/dates";

// A transaction as lib/db hands it out: its business date is a BusinessDate (AD-8).
export type Transaction = Omit<TransactionColumns, "transaction_date"> & { transaction_date: BusinessDate };

const fromColumns = (row: TransactionColumns): Transaction => ({ ...row, transaction_date: fromDateColumn(row.transaction_date) });

export async function listTransactions(
  accountId: string,
  opts: { limit?: number; cursor?: string } = {},
): Promise<Transaction[]> {
  const limit = opts.limit ?? 50;
  const rows = await db.transaction.findMany({
    where: {
      account_id: accountId,
      // Cursor is the yyyy-mm-dd transaction_date of the oldest row on the previous page, which
      // new Date() reads as that date's UTC midnight, the DATE column's value.
      ...(opts.cursor ? { transaction_date: { lt: new Date(opts.cursor) } } : {}),
    },
    orderBy: [{ transaction_date: "desc" }, { imported_at: "desc" }],
    take: limit,
  });
  return rows.map(fromColumns);
}

export async function findTransaction(id: string, ownerId: string): Promise<Transaction> {
  const row = await db.transaction.findFirst({ where: { id, owner_id: ownerId } });
  if (!row) throw new Error("NOT_FOUND");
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
