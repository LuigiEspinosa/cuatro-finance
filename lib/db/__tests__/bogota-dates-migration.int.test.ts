import { readFileSync } from "node:fs";
import pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// AD-8's migration on fictional rows in the old shape, written the way the old code wrote them
// (UTC wall times in timestamp(3)). It runs in a scratch schema of the throwaway database, from a
// session in Bogotá's zone, so no converted value may depend on the session's zone.
const schema = "old_shape_2_3";
const before = [
  "20260311061941_init",
  "20260311091131_better_auth_tables",
  "20260311201749_add_two_factor_verified_to_session",
  "20260311212557_fix_bank_account_schema",
];
const migration = (name: string) => readFileSync(`prisma/migrations/${name}/migration.sql`, "utf8");
const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  options: `-c TimeZone=America/Bogota -c search_path=${schema}`,
});

const oldRows = `
insert into auth_user (id, name, email, "createdAt", "updatedAt") values ('u-old', 'Valeria Prueba', 'valeria.antigua@example.test', '2026-03-01 12:00:00', '2026-03-01 12:00:00');
insert into "Account" (id, "userId", name, institution, type, last_synced_at, created_at, updated_at) values ('a-old', 'u-old', 'Ahorros de prueba', 'Entidad de prueba', 'SAVINGS', '2026-03-11 00:30:00', '2026-03-01 12:00:00', '2026-03-10 15:00:00');
insert into "Category" (id, name, created_at) values ('c-old', 'Comida de prueba', '2026-03-01 12:00:00');
insert into "Transaction" (id, account_id, amount_centavos, description, type, transacted_at, imported_at) values
  ('t-day', 'a-old', 1250000, 'Almuerzo de prueba', 'DEBIT', '2026-03-10 00:00:00', '2026-03-10 15:00:00'),
  ('t-evening', 'a-old', 4800000, 'Cena de prueba', 'DEBIT', '2026-03-11 00:00:00', '2026-03-11 02:00:00');
insert into "Budget" (id, name, limit_centavos, alert_pct, start_date, end_date, created_at, updated_at) values ('b-old', 'Mercado de prueba', 50000000, 80, '2026-03-01 00:00:00', '2026-03-31 00:00:00', '2026-03-01 12:00:00', '2026-03-02 12:00:00');
insert into "Debt" (id, name, institution, type, principal_centavos, balance_centavos, interest_rate_pct, min_payment_centavos, payment_due_day, created_at, updated_at) values ('d-old', 'Tarjeta de prueba', 'Entidad de prueba', 'CREDIT_CARD', 100000000, 50000000, 28.5, 5000000, 31, '2026-03-01 12:00:00', '2026-03-02 12:00:00');
insert into "Investment" (id, account_id, name, institution, units, avg_cost_centavos, currency, created_at, updated_at) values ('i-old', 'a-old', 'Fondo de prueba', 'Entidad de prueba', 1.5, 100000, 'COP', '2026-03-01 12:00:00', '2026-03-02 12:00:00');
insert into "FxRate" (id, "from", "to", rate, date) values ('f-old', 'USD', 'COP', 4000.123456, '2026-03-10 00:00:00');
insert into "Subscription" (id, merchant_name, amount_centavos, frequency_days, last_charged, next_expected, created_at, updated_at) values ('s-old', 'Servicio de prueba', 2990000, 30, '2026-02-15 00:00:00', '2026-03-15 00:00:00', '2026-03-01 12:00:00', '2026-03-02 12:00:00');
insert into "CashFlowPoint" (id, date, projected_balance_centavos, created_at) values ('p-old', '2026-03-12 00:00:00', 70000000, '2026-03-01 12:00:00');
`;

// Sorted here: the server's collation orders text differently from one image to another.
const text = async (sql: string) => (await client.query<{ value: string }>(sql)).rows.map(({ value }) => value).sort();

beforeAll(async () => {
  await client.connect();
  await client.query(`drop schema if exists ${schema} cascade; create schema ${schema};`);
  for (const name of before) await client.query(migration(name));
  await client.query(oldRows);
  await client.query(migration("20261204023552_bogota_dates"));
});

afterAll(async () => {
  try {
    await client.query(`drop schema if exists ${schema} cascade`);
  } finally {
    await client.end();
  }
});

describe("the Bogotá dates migration", () => {
  it("runs here in a session that is not in UTC", async () => {
    expect(await text("select current_setting('TimeZone') as value")).toEqual(["America/Bogota"]);
  });

  it("keeps each business date's calendar date", async () => {
    expect(
      await text(`
        select id || ' ' || transaction_date::text as value from "Transaction"
        union all select 'budget ' || start_date::text || ' ' || end_date::text from "Budget"
        union all select 'rate ' || rate_date::text from "FxRate"
        union all select 'subscription ' || last_charged_date::text || ' ' || next_expected_date::text from "Subscription"
        union all select 'point ' || point_date::text from "CashFlowPoint"`),
    ).toEqual([
      "budget 2026-03-01 2026-03-31",
      "point 2026-03-12",
      "rate 2026-03-10",
      "subscription 2026-02-15 2026-03-15",
      "t-day 2026-03-10",
      "t-evening 2026-03-11",
    ]);
  });

  it("keeps each instant's UTC instant", async () => {
    const utc = (column: string) => `to_char(${column} at time zone 'UTC', 'YYYY-MM-DD HH24:MI')`;
    expect(
      await text(`
        select 'account ' || ${utc("last_synced_at")} || ' ' || ${utc("created_at")} || ' ' || ${utc("updated_at")} as value from "Account"
        union all select id || ' ' || ${utc("imported_at")} from "Transaction"
        union all select 'budget ' || ${utc("created_at")} || ' ' || ${utc("updated_at")} from "Budget"
        union all select 'category ' || ${utc("created_at")} from "Category"
        union all select 'debt ' || ${utc("created_at")} || ' ' || ${utc("updated_at")} from "Debt"
        union all select 'investment ' || ${utc("created_at")} || ' ' || ${utc("updated_at")} from "Investment"
        union all select 'point ' || ${utc("created_at")} from "CashFlowPoint"
        union all select 'subscription ' || ${utc("created_at")} || ' ' || ${utc("updated_at")} from "Subscription"`),
    ).toEqual([
      "account 2026-03-11 00:30 2026-03-01 12:00 2026-03-10 15:00",
      "budget 2026-03-01 12:00 2026-03-02 12:00",
      "category 2026-03-01 12:00",
      "debt 2026-03-01 12:00 2026-03-02 12:00",
      "investment 2026-03-01 12:00 2026-03-02 12:00",
      "point 2026-03-01 12:00",
      "subscription 2026-03-01 12:00 2026-03-02 12:00",
      "t-day 2026-03-10 15:00",
      "t-evening 2026-03-11 02:00",
    ]);
  });

  it("drops the rate date's default and leaves better-auth's stamps as they were", async () => {
    expect(
      await text(`
        select table_name || '.' || column_name || ' ' || data_type || coalesce(' default ' || column_default, '') as value
        from information_schema.columns
        where table_schema = '${schema}' and table_name in ('FxRate', 'auth_user') and data_type like 'timestamp%' or
          table_schema = '${schema}' and table_name = 'FxRate' and column_name = 'rate_date'`),
    ).toEqual([
      "FxRate.rate_date date",
      "auth_user.createdAt timestamp without time zone default CURRENT_TIMESTAMP",
      "auth_user.updatedAt timestamp without time zone",
    ]);
  });

  it("renames the rate's unique index with its column", async () => {
    expect(await text(`select indexname as value from pg_indexes where schemaname = '${schema}' and tablename = 'FxRate'`)).toEqual([
      "FxRate_from_to_rate_date_key",
      "FxRate_pkey",
    ]);
  });
});
