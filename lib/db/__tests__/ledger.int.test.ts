import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Currency, FinancialAccount as Account } from "@/generated/prisma/client";
import { db, toDateColumn } from "@/lib/db";
import { balances, createTransaction, listTransactions } from "@/lib/db/ledger";
import { bogotaDate, type BusinessDate } from "@/lib/core/dates";
import refuseKeptDatabase from "@/__tests__/throwaway-database";

// AD-8 and AD-9 against a real database, whose server zone CI sets to America/Bogota. Fictional
// records, removed after the run. Every expected amount below was computed outside the code, with
// Python 3.14's decimal module at precision 80 (NFR-10).
const ownerId = "int-owner-2-5-ledger";
const otherId = "int-owner-2-5-other";
const day = "2026-03-10" as BusinessDate;
let savings: Account;
let dollars: Account;
let predicate: Account;
let states: Account;
let bound: Account;
let others: Account;

const open = (owner_id: string, name: string, currency: Currency) =>
  db.financialAccount.create({ data: { owner_id, name, institution: "Entidad de prueba", type: "SAVINGS", currency } });

beforeAll(async () => {
  await db.user.createMany({
    data: [
      { id: ownerId, name: "Valeria Prueba", email: "valeria.prueba.2-5@example.test" },
      { id: otherId, name: "Valeria Prueba", email: "valeria.otra.2-5@example.test" },
    ],
  });
  savings = await open(ownerId, "Ahorros de prueba", "COP");
  dollars = await open(ownerId, "Ahorros en USD de prueba", "USD");
  predicate = await open(ownerId, "Bolsillo de prueba", "COP");
  states = await open(ownerId, "Reserva de prueba", "COP");
  bound = await open(ownerId, "Inversion de prueba", "COP");
  others = await open(otherId, "Ahorros de otra prueba", "COP");
});

afterAll(async () => {
  try {
    const owners = [ownerId, otherId];
    await db.transaction.deleteMany({ where: { owner_id: { in: owners } } });
    // Each account's opening values go with it by cascade.
    await db.financialAccount.deleteMany({ where: { owner_id: { in: owners } } });
    await db.user.deleteMany({ where: { id: { in: owners } } });
  } finally {
    await db.$disconnect();
  }
});

describe("transaction dates", () => {
  it("runs its session in UTC, set by the connection itself", async () => {
    // source "client" proves the connection's option set it, not the server's own default.
    expect(await db.$queryRaw`select setting, source from pg_settings where name = 'TimeZone'`).toEqual([
      { setting: "UTC", source: "client" },
    ]);
  });

  it.each([
    ["Almuerzo de prueba", "2026-03-11T00:30:00.000Z"], // 19:30 in Bogotá
    ["Cena de prueba", "2026-03-11T02:00:00.000Z"], // 21:00 in Bogotá
  ])("keeps %s, entered at %s, on its Bogotá date", async (description, instant) => {
    const transaction_date = bogotaDate(new Date(instant));
    expect(transaction_date).toBe("2026-03-10");

    const created = await createTransaction(savings, { amount_centavos: 1_250_000n, direction: "DEBIT", description, transaction_date });
    expect(created.transaction_date).toBe("2026-03-10");

    const stored = await db.$queryRaw<{ transaction_date: string }[]>`
      select transaction_date::text as transaction_date from transactions where id = ${created.id}`;
    expect(stored).toEqual([{ transaction_date: "2026-03-10" }]);

    const listed = (await listTransactions(savings.id)).find(({ id }) => id === created.id);
    expect(listed?.transaction_date).toBe("2026-03-10");
  });
});

describe("createTransaction", () => {
  it("takes the owner and the currency from the account, as a standard entry by hand", async () => {
    const created = await createTransaction(dollars, { amount_centavos: 1_250_000n, direction: "CREDIT", description: "Abono de prueba", transaction_date: day });
    expect(created).toMatchObject({
      owner_id: ownerId,
      account_id: dollars.id,
      currency: "USD",
      amount_centavos: 1_250_000n,
      direction: "CREDIT",
      kind: "STANDARD",
      source: "MANUAL",
      state: null,
      confirmation: null,
      version: 1,
      voided_at: null,
    });
  });
});

describe("the balance query", () => {
  it("counts opening values in force and transactions not voided, not awaiting an amount, and adjustments only in force", async () => {
    await db.openingValue.create({
      data: { owner_id: ownerId, account_id: predicate.id, opening_date: toDateColumn(day), opening_balance_centavos: 1_000_000n, source: "MANUAL", confirmation: "IN_FORCE" },
    });
    const entry = { owner_id: ownerId, account_id: predicate.id, currency: "COP", source: "MANUAL", description: "Movimiento de prueba", transaction_date: toDateColumn(day) } as const;
    await db.transaction.createMany({
      data: [
        { ...entry, kind: "STANDARD", direction: "CREDIT", amount_centavos: 500_000n },
        { ...entry, kind: "STANDARD", direction: "DEBIT", amount_centavos: 200_000n },
        { ...entry, kind: "STANDARD", direction: "DEBIT", amount_centavos: 50_000n, voided_at: new Date("2026-03-11T15:00:00.000Z") },
        { ...entry, kind: "STANDARD", direction: "CREDIT", amount_centavos: 70_000n, state: "AWAITING_AMOUNT" },
        { ...entry, kind: "ADJUSTMENT", direction: "CREDIT", amount_centavos: 30_000n, confirmation: "AWAITING" },
        { ...entry, kind: "ADJUSTMENT", direction: "DEBIT", amount_centavos: 10_000n, confirmation: "IN_FORCE" },
      ],
    });
    // 1.000.000 + 500.000 - 200.000 - 10.000.
    expect((await balances(ownerId)).get(predicate.id)).toBe(1_290_000n);
  });

  it("leaves out voided, awaiting and rejected opening values and a rejected adjustment, and counts RATE_PENDING and AWAITING_SPLIT", async () => {
    const opening = { owner_id: ownerId, account_id: states.id, opening_date: toDateColumn(day), source: "MANUAL" } as const;
    await db.openingValue.createMany({
      data: [
        { ...opening, opening_balance_centavos: 1_000_000_000n, confirmation: "IN_FORCE" },
        { ...opening, opening_balance_centavos: 400_000n, confirmation: "IN_FORCE", voided_at: new Date("2026-03-11T15:00:00.000Z") },
        { ...opening, opening_balance_centavos: 50_000n, confirmation: "AWAITING" },
        { ...opening, opening_balance_centavos: 6_000n, confirmation: "REJECTED" },
      ],
    });
    const entry = { owner_id: ownerId, account_id: states.id, currency: "COP", source: "MANUAL", description: "Movimiento de prueba", transaction_date: toDateColumn(day) } as const;
    await db.transaction.createMany({
      data: [
        { ...entry, kind: "STANDARD", direction: "CREDIT", amount_centavos: 20_000_000n, state: "RATE_PENDING" },
        { ...entry, kind: "STANDARD", direction: "DEBIT", amount_centavos: 3_000_000n, state: "AWAITING_SPLIT" },
        { ...entry, kind: "ADJUSTMENT", direction: "CREDIT", amount_centavos: 700n, confirmation: "REJECTED" },
      ],
    });
    // 1.000.000.000 + 20.000.000 - 3.000.000.
    expect((await balances(ownerId)).get(states.id)).toBe(1_017_000_000n);
  });

  it("sums 20.000 credits at the bound in a bigint", async () => {
    await db.$executeRaw`
      insert into transactions (id, owner_id, account_id, currency, amount_centavos, direction, kind, source, description, transaction_date)
      select 'int-bound-2-5-' || n, ${ownerId}, ${bound.id}, 'COP', 9999999999999, 'CREDIT', 'STANDARD', 'MANUAL', 'Abono de prueba', '2026-03-10'
      from generate_series(1, 20000) n`;
    // 20.000 times 9.999.999.999.999.
    expect((await balances(ownerId)).get(bound.id)).toBe(199_999_999_999_980_000n);
  });

  it("never returns another owner's account", async () => {
    await db.openingValue.create({
      data: { owner_id: otherId, account_id: others.id, opening_date: toDateColumn(day), opening_balance_centavos: 2_000_000n, source: "MANUAL", confirmation: "IN_FORCE" },
    });
    expect([...(await balances(ownerId)).keys()].sort()).toEqual([savings.id, dollars.id, predicate.id, states.id, bound.id].sort());
    expect(await balances(otherId)).toEqual(new Map([[others.id, 2_000_000n]]));
  });
});

describe("the throwaway database guard", () => {
  it("refuses this database while it holds the fictional owner", async () => {
    await expect(refuseKeptDatabase()).rejects.toThrow("holds an owner");
  });
});
