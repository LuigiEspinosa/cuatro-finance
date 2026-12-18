import { readdirSync, readFileSync } from "node:fs";
import pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// The rates and planning tables migration on fictional rows in today's shape, in scratch schemas of
// the throwaway database, and the new tables' constraints on the migrated public schema. Every
// expected value below is written out by hand (NFR-10).
const name = "20261218160000_rates_and_planning_tables";
const before = readdirSync("prisma/migrations").filter((entry) => entry < "20261218160000").sort();
const migration = (entry: string) => readFileSync(`prisma/migrations/${entry}/migration.sql`, "utf8");
const owner = "int-owner-2-6-old";
const schema = "old_shape_2_6";
const client = new pg.Client({ connectionString: process.env.DATABASE_URL, options: `-c search_path=${schema}` });
// The public schema, as prisma migrate deploy left it.
const migrated = new pg.Client({ connectionString: process.env.DATABASE_URL });

// The matrix's old rows: two USD to COP rates, a USD transaction locked to f-1 and marked as a
// subscription, an unmarked one, and a forecast point.
const oldRows = `
insert into auth_user (id, name, email, "createdAt", "updatedAt") values ('${owner}', 'Valeria Prueba', 'valeria.antigua.2-6@example.test', '2026-03-01 12:00:00', '2026-03-01 12:00:00');
insert into accounts (id, owner_id, name, institution, type, currency, created_at, updated_at)
values ('a-usd', '${owner}', 'Ahorros en USD de prueba', 'Entidad de prueba', 'SAVINGS', 'USD', '2026-03-01 12:00:00+00', '2026-03-01 12:00:00+00');
insert into "FxRate" (id, "from", "to", rate, rate_date) values
  ('f-1', 'USD', 'COP', 4100.250000, '2026-03-02'),
  ('f-2', 'USD', 'COP', 4099.990000, '2026-03-03');
insert into transactions (id, owner_id, account_id, amount_centavos, currency, direction, kind, source, trm_id, description, transaction_date, is_subscription) values
  ('t-marked', '${owner}', 'a-usd', 1999, 'USD', 'DEBIT', 'STANDARD', 'MANUAL', 'f-1', 'Servicio de prueba', '2026-03-02', true),
  ('t-unmarked', '${owner}', 'a-usd', 5000, 'USD', 'DEBIT', 'STANDARD', 'MANUAL', null, 'Compra de prueba', '2026-03-03', false);
insert into "CashFlowPoint" (id, point_date, projected_balance_centavos, created_at) values ('p-1', '2026-03-31', 70000000, '2026-03-01 12:00:00+00');
`;

// Sorted here: the server's collation orders text differently from one image to another.
const text = async (db: pg.Client, sql: string) => (await db.query<{ value: string }>(sql)).rows.map(({ value }) => value).sort();

beforeAll(async () => {
  await client.connect();
  await migrated.connect();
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
    await migrated.end();
  }
});

describe("the rates and planning tables migration", () => {
  it("turns each USD to COP rate into a manual TRM in force for its one date, keeping its id", async () => {
    expect(
      await text(
        client,
        `select id || ' ' || rate::text || ' ' || valid_from_date::text || ' ' || valid_to_date::text || ' ' || source || ' ' || version::text
           || ' ' || (superseded_at is null and voided_at is null)::text as value
         from trm_rates`,
      ),
    ).toEqual(["f-1 4100.25 2026-03-02 2026-03-02 MANUAL 1 true", "f-2 4099.99 2026-03-03 2026-03-03 MANUAL 1 true"]);
  });

  it("keeps the locked transaction's TRM key, now on trm_rates, and drops the subscription link and mark", async () => {
    expect(await text(client, `select id || ' ' || coalesce(trm_id, 'none') as value from transactions`)).toEqual(["t-marked f-1", "t-unmarked none"]);
    expect(
      await text(
        client,
        `select conname || ' ' || confrelid::regclass::text as value from pg_constraint
         where conname = 'transactions_trm_id_fkey' and connamespace = '${schema}'::regnamespace`,
      ),
    ).toEqual(["transactions_trm_id_fkey trm_rates"]);
    expect(
      await text(
        client,
        `select column_name as value from information_schema.columns
         where table_schema = '${schema}' and table_name = 'transactions' and column_name in ('subscription_id', 'is_subscription')`,
      ),
    ).toEqual([]);
  });

  it("drops the old tables and the budget period type, and creates the new tables and the rate source type", async () => {
    expect(
      await text(
        client,
        `select table_name as value from information_schema.tables where table_schema = '${schema}'
         and table_name in ('FxRate', 'Budget', 'Subscription', 'CashFlowPoint', 'trm_rates', 'asset_prices', 'uvr_values', 'holiday_overrides', 'budget_limits')`,
      ),
    ).toEqual(["asset_prices", "budget_limits", "holiday_overrides", "trm_rates", "uvr_values"]);
    expect(
      await text(
        client,
        `select t.typname || ' ' || string_agg(e.enumlabel, ' ' order by e.enumsortorder) as value
         from pg_type t join pg_enum e on e.enumtypid = t.oid
         where t.typnamespace = '${schema}'::regnamespace and t.typname in ('BudgetPeriod', 'RateSource') group by t.typname`,
      ),
    ).toEqual(["RateSource FETCHED MANUAL"]);
  });

  it("gives each rates table a NOT NULL source and no owner, and each budget limit a NOT NULL owner (AD-2)", async () => {
    expect(
      await text(
        client,
        `select table_name || '.' || column_name || ' ' || is_nullable as value from information_schema.columns
         where table_schema = '${schema}' and column_name in ('source', 'owner_id')
         and table_name in ('trm_rates', 'asset_prices', 'uvr_values', 'holiday_overrides', 'budget_limits')`,
      ),
    ).toEqual(["asset_prices.source NO", "budget_limits.owner_id NO", "holiday_overrides.source NO", "trm_rates.source NO", "uvr_values.source NO"]);
  });

  it("refuses each case its constraints exist for, on the migrated public schema", async () => {
    // The fictional owner and every row live in one transaction rolled back at the end, so no owner stays.
    await migrated.query("begin");
    try {
      // A failed statement aborts the transaction, so each runs behind its own savepoint.
      const refused = async (sql: string, error: { code: string; constraint?: string; column?: string }) => {
        await migrated.query("savepoint refused");
        await expect(migrated.query(sql)).rejects.toMatchObject(error);
        await migrated.query("rollback to savepoint refused");
      };
      const trm = (id: string, source: string, from: string, to: string, value: string) =>
        `insert into trm_rates (id, rate, valid_from_date, valid_to_date, source) values ('${id}', ${value}, '${from}', '${to}', '${source}')`;

      // R-2 and AD-3: no date falls in two TRM rows in force.
      await migrated.query(trm("trm-manual", "MANUAL", "2026-04-01", "2026-04-01", "4100.25"));
      const official = trm("trm-official", "FETCHED", "2026-03-31", "2026-04-02", "4120.50");
      await refused(official, { code: "23P01", constraint: "trm_rates_in_force_excl" });
      // AD-13: once the first is superseded, or voided, the same row is accepted and the first stays, out of force.
      for (const outOfForce of ["superseded_at", "voided_at"]) {
        await migrated.query("savepoint out_of_force");
        await migrated.query(`update trm_rates set ${outOfForce} = '2026-04-01 18:00:00+00' where id = 'trm-manual'`);
        await migrated.query(official);
        expect(
          await text(
            migrated,
            `select id || ' ' || (superseded_at is null and voided_at is null)::text as value from trm_rates where id in ('trm-manual', 'trm-official')`,
          ),
        ).toEqual(["trm-manual false", "trm-official true"]);
        await migrated.query("rollback to savepoint out_of_force");
      }
      // AD-13: a manual TRM covers exactly one date, a fetched one its whole range, and a rate is above zero.
      await refused(trm("trm-manual-range", "MANUAL", "2026-04-10", "2026-04-11", "4100.25"), { code: "23514", constraint: "trm_rates_manual_date_check" });
      await migrated.query(trm("trm-fetched-range", "FETCHED", "2026-04-10", "2026-04-12", "4100.25"));
      await refused(trm("trm-reversed", "FETCHED", "2026-04-20", "2026-04-19", "4100.25"), { code: "23514", constraint: "trm_rates_valid_dates_check" });
      await refused(trm("trm-zero", "MANUAL", "2026-04-21", "2026-04-21", "0"), { code: "23514", constraint: "trm_rates_rate_check" });

      // AD-13 and the Structural Seed: every rates row records its source.
      const sourceless = { code: "23502", column: "source" };
      await refused(`insert into trm_rates (id, rate, valid_from_date, valid_to_date) values ('trm-sourceless', 4100.25, '2026-04-22', '2026-04-22')`, sourceless);
      await refused(`insert into asset_prices (id, asset_code, price_date, usd_price) values ('price-sourceless', 'XYZ', '2026-04-22', 1.5)`, sourceless);
      await refused(`insert into uvr_values (id, value_date, rate) values ('uvr-sourceless', '2026-04-22', 389.123456)`, sourceless);
      await refused(`insert into holiday_overrides (id, override_date, is_holiday) values ('holiday-sourceless', '2026-04-22', true)`, sourceless);

      // AD-13: a price and a UVR value are above zero, and each keeps its 18 or 6 decimals.
      await refused(`insert into asset_prices (id, asset_code, price_date, usd_price, source) values ('price-zero', 'XYZ', '2026-04-22', 0, 'MANUAL')`, {
        code: "23514",
        constraint: "asset_prices_usd_price_check",
      });
      await refused(`insert into uvr_values (id, value_date, rate, source) values ('uvr-zero', '2026-04-22', 0, 'MANUAL')`, {
        code: "23514",
        constraint: "uvr_values_rate_check",
      });
      await migrated.query(
        `insert into asset_prices (id, asset_code, price_date, usd_price, source) values ('price-smallest', 'XYZ', '2026-04-22', 0.000000000000000001, 'FETCHED')`,
      );
      await migrated.query(`insert into uvr_values (id, value_date, rate, source) values ('uvr-kept', '2026-04-22', 389.123456, 'FETCHED')`);
      expect(
        await text(migrated, `select usd_price::text as value from asset_prices where id = 'price-smallest' union all select rate::text from uvr_values where id = 'uvr-kept'`),
      ).toEqual(["0.000000000000000001", "389.123456"]);

      // FR-33, AD-8 and AD-9: one live limit per owner, category and month, dated on the month's first day.
      await migrated.query(
        `insert into auth_user (id, name, email, "createdAt", "updatedAt")
         values ('int-owner-2-6-limits', 'Valeria Prueba', 'valeria.limites.2-6@example.test', '2026-03-01 12:00:00', '2026-03-01 12:00:00')`,
      );
      await migrated.query(
        `insert into "Category" (id, name) values ('int-category-2-6', 'Mercado de prueba 2-6'), ('int-category-2-6-other', 'Transporte de prueba 2-6')`,
      );
      const limit = (id: string, month: string, value: string, category = "int-category-2-6", limitOwner = "int-owner-2-6-limits") =>
        `insert into budget_limits (id, owner_id, category_id, month_date, limit_centavos)
         values ('${id}', '${limitOwner}', '${category}', '${month}', ${value})`;
      await refused(limit("limit-mid-month", "2026-04-15", "50000000"), { code: "23514", constraint: "budget_limits_month_date_check" });
      await migrated.query(limit("limit-first", "2026-04-01", "50000000"));
      // While limit-first is live: another category in its month, and its category in another month.
      await migrated.query(limit("limit-other-category", "2026-04-01", "30000000", "int-category-2-6-other"));
      await migrated.query(limit("limit-next-month", "2026-05-01", "50000000"));
      await refused(limit("limit-second", "2026-04-01", "60000000"), { code: "23505", constraint: "budget_limits_owner_id_category_id_month_date_key" });
      await migrated.query(`update budget_limits set voided_at = '2026-04-02 12:00:00+00' where id = 'limit-first'`);
      await migrated.query(limit("limit-second", "2026-04-01", "60000000"));
      // A-14's bound.
      await refused(limit("limit-past-bound", "2026-06-01", "10000000000000"), { code: "23514", constraint: "budget_limits_limit_centavos_check" });
      // AD-2: a limit belongs to an owner that exists.
      await refused(limit("limit-no-owner", "2026-06-01", "50000000", "int-category-2-6", "int-owner-2-6-missing"), {
        code: "23503",
        constraint: "budget_limits_owner_id_fkey",
      });
      // FR-30: a category holding a limit is merged or archived, never deleted.
      // PostgreSQL 18 reports a refused RESTRICT action as restrict_violation (23001), and 17 as foreign_key_violation (23503).
      await refused(`delete from "Category" where id = 'int-category-2-6'`, {
        code: expect.stringMatching(/^23(?:001|503)$/),
        constraint: "budget_limits_category_id_fkey",
      });
    } finally {
      await migrated.query("rollback");
    }
  });

  // Each refused kind of row, in its own kept database: the earlier migrations in a second scratch schema.
  const fxRow = (id: string, from: string, to: string, value: string) =>
    `insert into "FxRate" (id, "from", "to", rate, rate_date) values ('${id}', '${from}', '${to}', ${value}, '2026-03-02');`;
  it.each([
    {
      held: "a budget row",
      row: `insert into "Budget" (id, name, limit_centavos, alert_pct, updated_at) values ('b-kept', 'Mercado de prueba', 50000000, 80, '2026-03-02 12:00:00+00');`,
      stays: "budget b-kept 50000000",
    },
    {
      held: "a subscription row",
      row: `insert into "Subscription" (id, merchant_name, amount_centavos, frequency_days, last_charged_date, next_expected_date, updated_at)
        values ('s-kept', 'Servicio de prueba', 2990000, 30, '2026-02-15', '2026-03-15', '2026-03-02 12:00:00+00');`,
      stays: "subscription s-kept 2990000",
    },
    { held: "a EUR to COP rate", row: fxRow("f-eur", "EUR", "COP", "4500.000000"), stays: "rate f-eur EUR COP 4500.000000" },
    { held: "a USD to EUR rate", row: fxRow("f-usd-eur", "USD", "EUR", "0.920000"), stays: "rate f-usd-eur USD EUR 0.920000" },
    { held: "a USD to COP rate with more than 2 decimals", row: fxRow("f-decimals", "USD", "COP", "4100.125000"), stays: "rate f-decimals USD COP 4100.125000" },
    { held: "a USD to COP rate of 0", row: fxRow("f-zero", "USD", "COP", "0"), stays: "rate f-zero USD COP 0.000000" },
    { held: "a negative USD to COP rate", row: fxRow("f-negative", "USD", "COP", "-4100.250000"), stays: "rate f-negative USD COP -4100.250000" },
  ])("fails as a whole on a kept database holding $held, leaving every table as it was", async ({ row, stays }) => {
    const kept = "kept_rows_2_6";
    const keptClient = new pg.Client({ connectionString: process.env.DATABASE_URL, options: `-c search_path=${kept}` });
    await keptClient.connect();
    try {
      await keptClient.query(`drop schema if exists ${kept} cascade; create schema ${kept};`);
      for (const entry of before) await keptClient.query(migration(entry));
      await keptClient.query(row);
      await expect(keptClient.query(migration(name))).rejects.toMatchObject({
        code: "P0001",
        message: expect.stringContaining("Budget, Subscription or FxRate rows this migration cannot convert exist"),
      });
      // The failed statement leaves the migration's own transaction aborted, as prisma migrate deploy finds it.
      await keptClient.query("rollback");
      expect(
        await text(
          keptClient,
          `select table_name as value from information_schema.tables where table_schema = '${kept}'
           and table_name in ('FxRate', 'Budget', 'Subscription', 'CashFlowPoint', 'trm_rates', 'asset_prices', 'uvr_values', 'holiday_overrides', 'budget_limits')`,
        ),
      ).toEqual(["Budget", "CashFlowPoint", "FxRate", "Subscription"]);
      expect(
        await text(
          keptClient,
          `select 'budget ' || id || ' ' || limit_centavos::text as value from "Budget"
           union all select 'subscription ' || id || ' ' || amount_centavos::text from "Subscription"
           union all select 'rate ' || id || ' ' || "from" || ' ' || "to" || ' ' || rate::text from "FxRate"`,
        ),
      ).toEqual([stays]);
      expect(
        await text(keptClient, `select typname as value from pg_type where typnamespace = '${kept}'::regnamespace and typname in ('BudgetPeriod', 'RateSource')`),
      ).toEqual(["BudgetPeriod"]);
    } finally {
      await keptClient.query(`drop schema if exists ${kept} cascade`).catch(() => undefined);
      await keptClient.end();
    }
  });
});
