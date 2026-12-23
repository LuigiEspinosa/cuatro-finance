import { migrationUrl } from "./roles";
import { readdirSync, readFileSync } from "node:fs";
import pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// A-14's bound as a CHECK on every *_centavos column, read from the migrated throwaway database.
// The fictional owner and account live in one transaction that is rolled back, so no owner stays; the
// int lock keeps that owner from meeting another file's under the one-owner index (AD-3).
const client = new pg.Client({ connectionString: migrationUrl });

// The 5 *_centavos columns today; a later one must bring its own CHECK.
const columns = [
  "transactions.amount_centavos",
  "transactions.cop_amount_centavos",
  "opening_values.opening_balance_centavos",
  "opening_values.cost_centavos",
  "budget_limits.limit_centavos",
];
// As pg_get_constraintdef writes it: a lowercase column name needs no quotes.
const bound = (column: string) => `CHECK (((${column} >= '-9999999999999'::bigint) AND (${column} <= '9999999999999'::bigint)))`;

beforeAll(async () => {
  await client.connect();
});

afterAll(async () => {
  await client.end();
});

describe("the centavos bound", () => {
  it("puts one CHECK named for its column on every bigint *_centavos column", async () => {
    // Every such column in public, each with the definitions of the CHECKs named <table>_<column>_check.
    const { rows } = await client.query<{ value: string }>(String.raw`
      select c.table_name || '.' || c.column_name || ' ' || coalesce(string_agg(pg_get_constraintdef(k.oid), ' | '), 'none') as value
      from information_schema.columns c
      left join pg_constraint k
        on k.conrelid = format('%I.%I', c.table_schema, c.table_name)::regclass
        and k.contype = 'c'
        and k.conname = c.table_name || '_' || c.column_name || '_check'
      where c.table_schema = 'public' and c.data_type = 'bigint' and c.column_name like '%\_centavos'
      group by c.table_name, c.column_name`);
    // Sorted here: the server's collation orders text differently from one image to another.
    expect(rows.map(({ value }) => value).sort()).toEqual(columns.map((name) => `${name} ${bound(name.split(".")[1]!)}`).sort());
  });

  it("keeps an opening balance at the bound either way and refuses one centavo more", async () => {
    await client.query("begin");
    try {
      await client.query(
        `insert into auth_user (id, name, email, "createdAt", "updatedAt")
         values ('int-owner-2-5-bound', 'Valeria Prueba', 'valeria.cota.2-5@example.test', '2026-03-01 12:00:00', '2026-03-01 12:00:00')`,
      );
      await client.query(
        `insert into accounts (id, owner_id, name, institution, type, currency, created_at, updated_at)
         values ('int-account-2-5', 'int-owner-2-5-bound', 'Ahorros de prueba', 'Entidad de prueba', 'SAVINGS', 'COP', '2026-03-01 12:00:00+00', '2026-03-01 12:00:00+00')`,
      );
      await client.query(
        `insert into opening_values (id, owner_id, account_id, opening_date, opening_balance_centavos, source, confirmation)
         values ('int-opening-2-5', 'int-owner-2-5-bound', 'int-account-2-5', '2026-03-01', 0, 'MANUAL', 'IN_FORCE')`,
      );
      const balance = (value: string) => client.query(`update opening_values set opening_balance_centavos = $1 where id = 'int-opening-2-5'`, [value]);
      for (const kept of ["9999999999999", "-9999999999999"]) {
        await balance(kept);
        const { rows } = await client.query<{ value: string }>(`select opening_balance_centavos::text as value from opening_values where id = 'int-opening-2-5'`);
        expect(rows).toEqual([{ value: kept }]);
      }
      for (const refused of ["10000000000000", "-10000000000000"]) {
        // A failed statement aborts the transaction, so each runs behind its own savepoint.
        await client.query("savepoint past_bound");
        await expect(balance(refused)).rejects.toMatchObject({ code: "23514", constraint: "opening_values_opening_balance_centavos_check" });
        await client.query("rollback to savepoint past_bound");
      }
    } finally {
      await client.query("rollback");
    }
  });

  it("fails as a whole on a kept database holding a row past the bound, leaving every table as it was", async () => {
    // The earlier migrations in a scratch schema stand in for the kept database.
    const schema = "kept_rows_2_4";
    const before = readdirSync("prisma/migrations").filter((name) => name < "20261204043216").sort();
    const migration = (name: string) => readFileSync(`prisma/migrations/${name}/migration.sql`, "utf8");
    const kept = new pg.Client({ connectionString: migrationUrl, options: `-c search_path=${schema}` });
    await kept.connect();
    try {
      await kept.query(`drop schema if exists ${schema} cascade; create schema ${schema};`);
      for (const name of before) await kept.query(migration(name));
      await kept.query(`
        insert into auth_user (id, name, email, "createdAt", "updatedAt")
        values ('int-kept-2-4', 'Valeria Prueba', 'valeria.kept.2-4@example.test', '2026-03-01 12:00:00', '2026-03-01 12:00:00');
        insert into "Account" (id, "userId", name, institution, type, created_at, updated_at)
        values ('int-kept-account-2-4', 'int-kept-2-4', 'Ahorros de prueba', 'Entidad de prueba', 'SAVINGS', '2026-03-01 12:00:00+00', '2026-03-01 12:00:00+00');
        insert into "Transaction" (id, account_id, amount_centavos, description, type, transaction_date)
        values ('int-kept-transaction-2-4', 'int-kept-account-2-4', 10000000000000, 'Compra de prueba', 'DEBIT', '2026-03-10');`);
      await expect(kept.query(migration("20261204043216_centavos_bound"))).rejects.toMatchObject({ code: "23514" });
      // The failed statement leaves the migration's own transaction aborted, as prisma migrate deploy finds it.
      await kept.query("rollback");
      const checks = await kept.query<{ count: number }>(
        `select count(*)::int as count from pg_constraint where connamespace = '${schema}'::regnamespace and contype = 'c'`,
      );
      expect(checks.rows).toEqual([{ count: 0 }]);
      const amounts = await kept.query<{ value: string }>(`select amount_centavos::text as value from "Transaction"`);
      expect(amounts.rows).toEqual([{ value: "10000000000000" }]);
    } finally {
      await kept.query(`drop schema if exists ${schema} cascade`).catch(() => undefined);
      await kept.end();
    }
  });
});
