import { db, fromDateColumn, toDateColumn } from "@/lib/db";
import type { Transaction as TransactionColumns } from "@/generated/prisma/client";
import type { BusinessDate } from "@/lib/core/dates";
import type { CreateTransactionInput } from "../validators/transactions";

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

export async function createTransaction(
  accountId: string,
  data: CreateTransactionInput,
): Promise<Transaction> {
  const row = await db.transaction.create({
    data: {
      account_id: accountId,
      amount_centavos: data.amount_centavos,
      currency: data.currency,
      description: data.description,
      type: data.type,
      transaction_date: toDateColumn(data.transaction_date),
      notes: data.notes,
      // No external_id for manual enries
      // No category_id
    },
  });
  return fromColumns(row);
}
