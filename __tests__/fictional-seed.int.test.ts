import { admin, removeOwners } from "@/lib/db/__tests__/roles";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { db, fromDateColumn } from "@/lib/db";

// Seeds convention: the fictional seed, run with tsx as prisma db seed runs it, from a folder holding no
// env file, so no developer's env file reaches it. Its refusals run here too: its imports load the
// generated Prisma client, which the unit project runs without.
const root = fileURLToPath(new URL("../", import.meta.url));
const tsx = createRequire(import.meta.url).resolve("tsx/cli");
const away = mkdtempSync(join(tmpdir(), "semilla-prueba-"));
// spawnSync holds the event loop, so its own timeout, under the test's, ends a seed that hangs.
const seed = (env: NodeJS.ProcessEnv) =>
  spawnSync(process.execPath, [tsx, "--tsconfig", join(root, "tsconfig.json"), join(root, "prisma/seed/fictional.ts")], { cwd: away, env, encoding: "utf8", timeout: 90_000 });
const email = "valeria.prueba@example.test";

afterAll(async () => {
  try {
    const owners = await admin.user.findMany({ where: { email }, select: { id: true } });
    await removeOwners(owners.map(({ id }) => id));
  } finally {
    rmSync(away, { recursive: true, force: true });
    await db.$disconnect();
  }
});

describe("the fictional seed", { timeout: 120_000 }, () => {
  it.each(["drill", "production", undefined])("refuses under APP_ENV %s with its one line, before any database work", async (env) => {
    const run = seed({ ...process.env, APP_ENV: env });
    expect([run.status, run.stdout, run.stderr]).toEqual([1, "La semilla ficticia corre solo con APP_ENV development o ci; no se escribió nada.\n", ""]);
    expect(await admin.user.count()).toBe(0);
  });

  it("refuses a config that does not parse, naming the variable, before any database work (AD-30)", async () => {
    const run = seed({ ...process.env, BETTER_AUTH_SECRETS: "" });
    expect([run.status, run.stdout, run.stderr]).toEqual([1, "La configuración no es válida: BETTER_AUTH_SECRETS.\n", ""]);
    expect(await admin.user.count()).toBe(0);
  });

  it("makes the fictional owner and her ledger under the test's environment, and prints her sign-in", async () => {
    const run = seed(process.env);
    expect([run.status, run.stderr]).toEqual([0, ""]);
    expect(run.stdout).toMatch(/^Titular ficticia: valeria\.prueba@example\.test\nContraseña: [\w-]{24}\n$/);

    const owner = await admin.user.findUniqueOrThrow({ where: { email }, select: { id: true, name: true } });
    expect(owner.name).toBe("Titular");
    const accounts = await admin.financialAccount.findMany({
      where: { owner_id: owner.id },
      orderBy: { name: "asc" },
      select: { id: true, name: true, type: true, currency: true, opening_values: { select: { opening_balance_centavos: true } } },
    });
    expect(accounts).toEqual([
      { id: expect.any(String), name: "Ahorros de Valeria", type: "SAVINGS", currency: "COP", opening_values: [{ opening_balance_centavos: 325000000n }] },
      { id: expect.any(String), name: "Tarjeta de Valeria", type: "CREDIT_CARD", currency: "COP", opening_values: [{ opening_balance_centavos: -84750000n }] },
    ]);
    const [savings, card] = accounts.map(({ id }) => id);
    const transactions = await admin.transaction.findMany({
      where: { owner_id: owner.id },
      orderBy: { transaction_date: "asc" },
      select: { account_id: true, direction: true, description: true, amount_centavos: true, transaction_date: true },
    });
    // AD-8: each date as its business date.
    expect(transactions.map(({ transaction_date, ...row }) => ({ ...row, date: fromDateColumn(transaction_date) }))).toEqual([
      { account_id: savings, direction: "CREDIT", description: "Ingreso de prueba", amount_centavos: 280000000n, date: "2026-12-01" },
      { account_id: savings, direction: "DEBIT", description: "Mercado de prueba", amount_centavos: 18650000n, date: "2026-12-03" },
      { account_id: card, direction: "DEBIT", description: "Restaurante de prueba", amount_centavos: 9800000n, date: "2026-12-05" },
      { account_id: savings, direction: "DEBIT", description: "Servicios de prueba", amount_centavos: 21430000n, date: "2026-12-10" },
    ]);
  });
});
