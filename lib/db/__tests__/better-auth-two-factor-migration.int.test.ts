import { readFileSync } from "node:fs";
import pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

// U2's migration on a fictional TOTP enrollment in the shape better-auth 1.5 wrote it, in a scratch
// schema of the throwaway database. better-auth 1.7 treats an enrollment as set up unless `verified`
// is false and counts failed codes in `failedVerificationCount`, so an existing enrollment has to come
// out verified, with no failures counted and no lock.
const schema = "old_shape_5_1";
const before = [
  "20260311061941_init",
  "20260311091131_better_auth_tables",
  "20260311201749_add_two_factor_verified_to_session",
  "20260311212557_fix_bank_account_schema",
  "20261204023552_bogota_dates",
  "20261204043216_centavos_bound",
];
const migration = (name: string) => readFileSync(`prisma/migrations/${name}/migration.sql`, "utf8");
const client = new pg.Client({ connectionString: process.env.DATABASE_URL, options: `-c search_path=${schema}` });

beforeAll(async () => {
  await client.connect();
  await client.query(`drop schema if exists ${schema} cascade; create schema ${schema};`);
  for (const name of before) await client.query(migration(name));
  await client.query(`
    insert into auth_user (id, name, email, "createdAt", "updatedAt", "twoFactorEnabled") values ('u-totp', 'Valeria Prueba', 'valeria.totp@example.test', '2026-03-01 12:00:00', '2026-03-01 12:00:00', true);
    insert into auth_two_factor (id, secret, "backupCodes", "userId") values ('tf-old', 'clave-de-prueba', 'codigos-de-prueba', 'u-totp');
  `);
  await client.query(migration("20261209121744_better_auth_two_factor_columns"));
});

afterAll(async () => {
  try {
    await client.query(`drop schema if exists ${schema} cascade`);
  } finally {
    await client.end();
  }
});

describe("the better-auth two-factor migration", () => {
  it("leaves an existing enrollment verified, with no failures counted and no lock", async () => {
    const { rows } = await client.query(
      `select verified, "failedVerificationCount", "lockedUntil" from auth_two_factor where id = 'tf-old'`,
    );
    expect(rows).toEqual([{ verified: true, failedVerificationCount: 0, lockedUntil: null }]);
  });
});
