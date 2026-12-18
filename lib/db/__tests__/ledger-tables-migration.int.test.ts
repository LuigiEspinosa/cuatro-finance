import { readdirSync, readFileSync } from "node:fs";
import pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { balanceQuery } from "@/lib/db/ledger";

// The ledger tables migration on fictional rows in the old shape, in scratch schemas of the
// throwaway database. The main session runs in UTC, so only the migration's own conversion can put
// an account created in Bogota's evening on its Bogota date. Every expected amount below was
// computed outside the code, with Python 3.14's decimal module at precision 80 (NFR-10).
const name = "20261218150000_ledger_tables";
const before = readdirSync("prisma/migrations").filter((entry) => entry < "20261218150000").sort();
const migration = (entry: string) => readFileSync(`prisma/migrations/${entry}/migration.sql`, "utf8");
const owner = "int-owner-2-5-old";
const schema = "old_shape_2_5";
const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  options: `-c TimeZone=UTC -c search_path=${schema}`,
});

// The matrix's old rows: a kept balance whose transactions net 610.000, an even account, an empty
// one created at 04:30 UTC, a card whose first purchase falls on its creation date, and one bank
// sync row; negative amounts, a TRANSFER, a zero and a USD label on a COP account.
const oldRows = `
insert into auth_user (id, name, email, "createdAt", "updatedAt") values ('${owner}', 'Valeria Prueba', 'valeria.antigua.2-5@example.test', '2026-03-01 12:00:00', '2026-03-01 12:00:00');
insert into "Account" (id, "userId", name, institution, type, currency, balance_centavos, belvo_account_id, belvo_link_token, sync_method, last_synced_at, created_at, updated_at) values
  ('a-kept', '${owner}', 'Ahorros de prueba', 'Entidad de prueba', 'SAVINGS', 'COP', 5000000, null, null, 'MANUAL', null, '2026-03-01 12:00:00+00', '2026-03-10 15:00:00+00'),
  ('a-even', '${owner}', 'Corriente de prueba', 'Entidad de prueba', 'CHECKING', 'COP', 700000, null, null, 'MANUAL', null, '2026-03-01 12:00:00+00', '2026-03-11 15:00:00+00'),
  ('a-empty', '${owner}', 'Bolsillo de prueba', 'Entidad de prueba', 'SAVINGS', 'COP', 0, null, null, 'MANUAL', null, '2026-03-02 04:30:00+00', '2026-03-02 04:30:00+00'),
  ('a-card', '${owner}', 'Tarjeta de prueba', 'Entidad de prueba', 'CREDIT_CARD', 'COP', -85000000, null, null, 'MANUAL', null, '2026-03-03 15:00:00+00', '2026-03-15 15:00:00+00'),
  ('a-synced', '${owner}', 'Ahorros en USD de prueba', 'Entidad de prueba', 'SAVINGS', 'USD', 12345, 'enlace-de-prueba', 'token-de-prueba', 'BELVO', '2026-03-05 12:00:00+00', '2026-03-04 03:00:00+00', '2026-03-05 12:00:00+00');
insert into "Transaction" (id, account_id, amount_centavos, currency, description, type, transaction_date) values
  ('t-credit', 'a-kept', 1000000, 'COP', 'Abono de prueba', 'CREDIT', '2026-03-05'),
  ('t-debit', 'a-kept', 250000, 'COP', 'Compra de prueba', 'DEBIT', '2026-03-06'),
  ('t-debit-negative', 'a-kept', -30000, 'COP', 'Reverso de prueba', 'DEBIT', '2026-03-07'),
  ('t-credit-negative', 'a-kept', -20000, 'COP', 'Cargo de prueba', 'CREDIT', '2026-03-08'),
  ('t-transfer', 'a-kept', 100000, 'COP', 'Traslado de prueba', 'TRANSFER', '2026-03-09'),
  ('t-zero', 'a-kept', 0, 'COP', 'Movimiento en cero de prueba', 'DEBIT', '2026-03-10'),
  ('t-usd', 'a-kept', 50000, 'USD', 'Compra de prueba', 'DEBIT', '2026-02-20'),
  ('t-even-credit', 'a-even', 1000000, 'COP', 'Abono de prueba', 'CREDIT', '2026-03-10'),
  ('t-even-debit', 'a-even', 300000, 'COP', 'Compra de prueba', 'DEBIT', '2026-03-11'),
  ('t-card-purchase', 'a-card', 60000000, 'COP', 'Compra de prueba', 'DEBIT', '2026-03-03'),
  ('t-card-payment', 'a-card', 5000000, 'COP', 'Pago de prueba', 'CREDIT', '2026-03-15');
`;

// Sorted here: the server's collation orders text differently from one image to another.
const text = async (db: pg.Client, sql: string) => (await db.query<{ value: string }>(sql)).rows.map(({ value }) => value).sort();

beforeAll(async () => {
  await client.connect();
  await client.query(`drop schema if exists ${schema} cascade; create schema ${schema};`);
  for (const entry of before) await client.query(migration(entry));
  await client.query(oldRows);
  await client.query(migration(name));
});

afterAll(async () => {
  try {
    await client.query(`drop schema if exists ${schema} cascade`);
  } finally {
    await client.end();
  }
});

describe("the ledger tables migration", () => {
  it("runs here in a UTC session, so a cast in the session's zone would date a-empty and a-synced a day late", async () => {
    expect(await text(client, "select current_setting('TimeZone') as value")).toEqual(["UTC"]);
  });

  it("keeps every account's stored balance, as the ledger's balance query computes it", async () => {
    const query = balanceQuery(owner);
    const { rows } = await client.query<{ id: string; balance: string }>(query.text, query.values);
    expect(rows.map(({ id, balance }) => `${id} ${balance}`).sort()).toEqual([
      "a-card -85000000",
      "a-empty 0",
      "a-even 700000",
      "a-kept 5000000",
      "a-synced 12345",
    ]);
  });

  it("carries each stored balance less its transactions as an opening value in force, dated before every transaction", async () => {
    // 5.000.000 less 610.000 for the kept account, and -85.000.000 less -55.000.000 for the card.
    expect(
      await text(
        client,
        `select account_id || ' ' || opening_date::text || ' ' || opening_balance_centavos::text || ' ' || source || ' ' || confirmation || ' ' || owner_id as value
         from opening_values where quantity is null and cost_centavos is null and confirmed_by_id is null and voided_at is null and version = 1`,
      ),
    ).toEqual([
      `a-card 2026-03-02 -30000000 MIGRATION IN_FORCE ${owner}`,
      `a-empty 2026-03-01 0 MIGRATION IN_FORCE ${owner}`,
      `a-even 2026-03-01 0 MIGRATION IN_FORCE ${owner}`,
      `a-kept 2026-02-19 4390000 MIGRATION IN_FORCE ${owner}`,
      `a-synced 2026-03-03 12345 MIGRATION IN_FORCE ${owner}`,
    ]);
  });

  it("turns each transaction into a direction and a magnitude in its account's currency, entered by hand", async () => {
    expect(
      await text(
        client,
        `select id || ' ' || direction || ' ' || amount_centavos::text || ' ' || currency || ' ' || source || ' ' || kind || ' ' || owner_id as value
         from transactions where state is null and trm_id is null and confirmation is null and voided_at is null and version = 1`,
      ),
    ).toEqual([
      `t-card-payment CREDIT 5000000 COP MANUAL STANDARD ${owner}`,
      `t-card-purchase DEBIT 60000000 COP MANUAL STANDARD ${owner}`,
      `t-credit CREDIT 1000000 COP MANUAL STANDARD ${owner}`,
      `t-credit-negative DEBIT 20000 COP MANUAL STANDARD ${owner}`,
      `t-debit DEBIT 250000 COP MANUAL STANDARD ${owner}`,
      `t-debit-negative CREDIT 30000 COP MANUAL STANDARD ${owner}`,
      `t-even-credit CREDIT 1000000 COP MANUAL STANDARD ${owner}`,
      `t-even-debit DEBIT 300000 COP MANUAL STANDARD ${owner}`,
      `t-transfer DEBIT 100000 COP MANUAL STANDARD ${owner}`,
      `t-usd DEBIT 50000 COP MANUAL STANDARD ${owner}`,
      `t-zero DEBIT 0 COP MANUAL STANDARD ${owner}`,
    ]);
  });

  it("drops the old columns, tables and enum types, and creates the new ones", async () => {
    expect(
      await text(
        client,
        `select table_name || '.' || column_name as value from information_schema.columns
         where table_schema = '${schema}' and (
           table_name = 'accounts' and column_name in ('userId', 'balance_centavos', 'belvo_account_id', 'belvo_link_token', 'sync_method', 'last_synced_at')
           or table_name = 'transactions' and column_name in ('type', 'cop_rate', 'external_id'))`,
      ),
    ).toEqual([]);
    expect(
      await text(
        client,
        `select table_name as value from information_schema.tables where table_schema = '${schema}'
         and table_name in ('Account', 'Transaction', 'Debt', 'Investment', 'accounts', 'transactions', 'opening_values', 'account_terms', 'transfers')`,
      ),
    ).toEqual(["account_terms", "accounts", "opening_values", "transactions", "transfers"]);
    expect(
      await text(
        client,
        `select t.typname || ' ' || string_agg(e.enumlabel, ' ' order by e.enumsortorder) as value
         from pg_type t join pg_enum e on e.enumtypid = t.oid
         where t.typnamespace = '${schema}'::regnamespace group by t.typname`,
      ),
    ).toEqual([
      "AccountType SAVINGS CHECKING CREDIT_CARD LOAN MORTGAGE AFC INVESTMENT CRYPTO",
      "BudgetPeriod WEEKLY MONTHLY CUSTOM",
      "Confirmation AWAITING IN_FORCE REJECTED",
      "Currency COP USD EUR BTC ETH USDT UVR",
      "Direction DEBIT CREDIT",
      "Source MANUAL GRANT IMPORT MIGRATION",
      "TransactionKind STANDARD ADJUSTMENT",
      "TransactionState RATE_PENDING AWAITING_AMOUNT AWAITING_SPLIT",
    ]);
  });

  it("refuses each case its constraints exist for", async () => {
    await client.query("begin");
    try {
      // A failed statement aborts the transaction, so each runs behind its own savepoint.
      const refused = async (sql: string, error: { code: string; constraint?: string }) => {
        await client.query("savepoint refused");
        await expect(client.query(sql)).rejects.toMatchObject(error);
        await client.query("rollback to savepoint refused");
      };
      const transfer = (id: string, from: string, to: string | null) =>
        `insert into transfers (id, owner_id, from_transaction_id, to_transaction_id) values ('${id}', '${owner}', '${from}', ${to === null ? "null" : `'${to}'`})`;

      // FR-20: a transaction holds only its account's currency.
      await refused(
        `insert into transactions (id, owner_id, account_id, currency, amount_centavos, direction, kind, source, description, transaction_date)
         values ('t-new-usd', '${owner}', 'a-kept', 'USD', 1000, 'DEBIT', 'STANDARD', 'MANUAL', 'Compra de prueba', '2026-03-12')`,
        { code: "23503", constraint: "transactions_account_id_currency_fkey" },
      );
      // FR-5: an account with transactions keeps its currency; one without may change it.
      // PostgreSQL 18 reports a refused RESTRICT action as restrict_violation (23001), and 17 as foreign_key_violation (23503).
      await refused(`update accounts set currency = 'USD' where id = 'a-kept'`, {
        code: expect.stringMatching(/^23(?:001|503)$/),
        constraint: "transactions_account_id_currency_fkey",
      });
      await client.query(`update accounts set currency = 'USD' where id = 'a-empty'`);
      // AD-13: an amount is a magnitude.
      await refused(`update transactions set amount_centavos = -1 where id = 't-credit'`, { code: "23514", constraint: "transactions_amount_centavos_sign_check" });
      // FR-26 and AD-3: two sides, never one transaction twice, never a side already used.
      await refused(transfer("x-missing", "t-transfer", null), { code: "23502" });
      await refused(transfer("x-same", "t-transfer", "t-transfer"), { code: "23514", constraint: "transfers_sides_check" });
      await client.query(transfer("x-kept", "t-transfer", "t-even-credit"));
      await refused(transfer("x-again", "t-transfer", "t-card-payment"), { code: "23505", constraint: "transfers_from_transaction_id_key" });
      // FR-65: an adjustment carries a confirmation state, and only an adjustment does.
      await refused(`update transactions set kind = 'ADJUSTMENT' where id = 't-zero'`, { code: "23514", constraint: "transactions_confirmation_check" });
      await refused(`update transactions set confirmation = 'AWAITING' where id = 't-zero'`, { code: "23514", constraint: "transactions_confirmation_check" });
      // FR-21: an opening value holds a balance, or a quantity with its cost, never both.
      await refused(
        `insert into opening_values (id, owner_id, account_id, opening_date, opening_balance_centavos, quantity, cost_centavos, source, confirmation)
         values ('o-both', '${owner}', 'a-kept', '2026-03-01', 100000, 1.5, 100000, 'MANUAL', 'IN_FORCE')`,
        { code: "23514", constraint: "opening_values_form_check" },
      );
      // An EA rate from 0 to 100 (A-14) and a payment due day from 1 to 31.
      const terms = (id: string, rate: string, dueDay: number) =>
        `insert into account_terms (id, owner_id, account_id, effective_date, ea_rate, payment_due_day, source, confirmation)
         values ('${id}', '${owner}', 'a-card', '2026-03-01', ${rate}, ${dueDay}, 'MANUAL', 'IN_FORCE')`;
      await refused(terms("k-rate", "100.0001", 15), { code: "23514", constraint: "account_terms_ea_rate_check" });
      await refused(terms("k-day", "28.5", 32), { code: "23514", constraint: "account_terms_payment_due_day_check" });
    } finally {
      await client.query("rollback");
    }
  });

  // Each refused kind of row, in its own kept database: the earlier migrations in a second scratch schema.
  const debtOrInvestment = { code: "P0001", message: expect.stringContaining("Debt or Investment rows exist") };
  it.each([
    {
      held: "a debt row",
      row: `insert into "Debt" (id, name, institution, type, principal_centavos, balance_centavos, interest_rate_pct, min_payment_centavos, payment_due_day, created_at, updated_at)
        values ('d-kept', 'Tarjeta de prueba', 'Entidad de prueba', 'CREDIT_CARD', 100000000, 50000000, 28.5, 5000000, 31, '2026-03-01 12:00:00+00', '2026-03-02 12:00:00+00');`,
      stays: "debt 50000000",
      error: debtOrInvestment,
    },
    {
      held: "an investment row",
      row: `insert into "Investment" (id, account_id, name, institution, units, avg_cost_centavos, currency, created_at, updated_at)
        values ('i-kept', 'a-kept', 'Fondo de prueba', 'Entidad de prueba', 0.12345678, 100000, 'BTC', '2026-03-01 12:00:00+00', '2026-03-02 12:00:00+00');`,
      stays: "investment 0.12345678",
      error: debtOrInvestment,
    },
    {
      held: "an account whose opening value would pass the bound",
      // 5.000.000 less (1.000.000 - 9.999.999.999.999) is 10.000.003.999.999, past 9.999.999.999.999.
      row: `insert into "Transaction" (id, account_id, amount_centavos, description, type, transaction_date)
        values ('t-past', 'a-kept', 9999999999999, 'Compra de prueba', 'DEBIT', '2026-03-11');`,
      stays: "transaction DEBIT 9999999999999",
      error: { code: "23514", constraint: "opening_values_opening_balance_centavos_check" },
    },
  ])("fails as a whole on a kept database holding $held, leaving every table as it was", async ({ row, stays, error }) => {
    const kept = "kept_rows_2_5";
    const keptClient = new pg.Client({ connectionString: process.env.DATABASE_URL, options: `-c search_path=${kept}` });
    await keptClient.connect();
    try {
      await keptClient.query(`drop schema if exists ${kept} cascade; create schema ${kept};`);
      for (const entry of before) await keptClient.query(migration(entry));
      await keptClient.query(`
        insert into auth_user (id, name, email, "createdAt", "updatedAt") values ('int-owner-2-5-kept', 'Valeria Prueba', 'valeria.guardada.2-5@example.test', '2026-03-01 12:00:00', '2026-03-01 12:00:00');
        insert into "Account" (id, "userId", name, institution, type, balance_centavos, created_at, updated_at)
        values ('a-kept', 'int-owner-2-5-kept', 'Ahorros de prueba', 'Entidad de prueba', 'SAVINGS', 5000000, '2026-03-01 12:00:00+00', '2026-03-01 12:00:00+00');
        insert into "Transaction" (id, account_id, amount_centavos, description, type, transaction_date)
        values ('t-kept', 'a-kept', 1000000, 'Abono de prueba', 'CREDIT', '2026-03-10');
        ${row}`);
      await expect(keptClient.query(migration(name))).rejects.toMatchObject(error);
      // The failed statement leaves the migration's own transaction aborted, as prisma migrate deploy finds it.
      await keptClient.query("rollback");
      expect(
        await text(
          keptClient,
          `select table_name as value from information_schema.tables where table_schema = '${kept}'
           and table_name in ('Account', 'Transaction', 'Debt', 'Investment', 'accounts', 'transactions', 'opening_values', 'account_terms', 'transfers')`,
        ),
      ).toEqual(["Account", "Debt", "Investment", "Transaction"]);
      expect(
        await text(
          keptClient,
          `select 'account ' || "userId" || ' ' || balance_centavos::text || ' ' || sync_method as value from "Account"
           union all select 'transaction ' || type || ' ' || amount_centavos::text from "Transaction"
           union all select 'debt ' || balance_centavos::text from "Debt"
           union all select 'investment ' || units::text from "Investment"`,
        ),
      ).toEqual(["account int-owner-2-5-kept 5000000 MANUAL", stays, "transaction CREDIT 1000000"].sort());
      expect(await text(keptClient, `select typname as value from pg_type where typnamespace = '${kept}'::regnamespace and typtype = 'e'`)).toEqual([
        "AccountType",
        "BudgetPeriod",
        "Currency",
        "DebType",
        "SyncMethod",
        "TransactionType",
      ]);
    } finally {
      await keptClient.query(`drop schema if exists ${kept} cascade`).catch(() => undefined);
      await keptClient.end();
    }
  });
});
