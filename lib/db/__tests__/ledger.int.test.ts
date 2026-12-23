import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { admin, liftOwnerLimit, migrationUrl, removeOwners } from "./roles";
import type { Currency, FinancialAccount as Account } from "@/generated/prisma/client";
import { db, installEffects, runWrite, toDateColumn, type Command } from "@/lib/db";
import { balances, findTransaction, hasTransactions, listTransactions } from "@/lib/db/ledger";
import { createTransaction } from "@/lib/ledger/commands";
import { bogotaDate, type BusinessDate } from "@/lib/core/dates";
import { Refusal } from "@/lib/core/errors";
import refuseKeptDatabase from "@/__tests__/throwaway-database";

await liftOwnerLimit();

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
  admin.financialAccount.create({ data: { owner_id, name, institution: "Entidad de prueba", type: "SAVINGS", currency } });

// A transaction posted by its command, as the reads return it.
const post = async (account_id: string, input: object) => {
  const result = await createTransaction({ kind: "session", ownerId }, { account_id, amount_centavos: "1250000", transaction_date: day, ...input });
  if (!result.ok) throw new Error(result.code);
  return findTransaction(result.id, ownerId);
};

beforeAll(async () => {
  installEffects([]);
  await admin.user.createMany({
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
    await removeOwners([ownerId, otherId]);
  } finally {
    await db.$disconnect();
  }
});

describe("transaction dates", () => {
  it("runs its session in UTC, set by the connection itself", async () => {
    // roles.ts sets the zone in the address it gives this file, so a copy of lib/db on the plain
    // address shows lib/db's own option. source "client" proves that option set the zone, not the
    // server's own default.
    vi.stubEnv("DATABASE_URL", migrationUrl);
    vi.stubGlobal("prisma", undefined);
    vi.resetModules();
    const { db: plain } = await import("@/lib/db");
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    try {
      expect(await plain.$queryRaw`select setting, source, current_user::text as role from pg_settings where name = 'TimeZone'`).toEqual([
        { setting: "UTC", source: "client", role: decodeURIComponent(new URL(migrationUrl).username) },
      ]);
    } finally {
      await plain.$disconnect();
    }
  });

  it.each([
    ["Almuerzo de prueba", "2026-03-11T00:30:00.000Z"], // 19:30 in Bogotá
    ["Cena de prueba", "2026-03-11T02:00:00.000Z"], // 21:00 in Bogotá
  ])("keeps %s, entered at %s, on its Bogotá date", async (description, instant) => {
    const transaction_date = bogotaDate(new Date(instant));
    expect(transaction_date).toBe("2026-03-10");

    const created = await post(savings.id, { type: "DEBIT", description, transaction_date });
    expect(created.transaction_date).toBe("2026-03-10");

    const stored = await db.$queryRaw<{ transaction_date: string }[]>`
      select transaction_date::text as transaction_date from transactions where id = ${created.id}`;
    expect(stored).toEqual([{ transaction_date: "2026-03-10" }]);

    const listed = (await listTransactions(ownerId, savings.id)).items.find(({ id }) => id === created.id);
    expect(listed?.transaction_date).toBe("2026-03-10");
  });
});

describe("create_transaction", () => {
  it("takes the owner and the currency from the account, as a standard entry by hand", async () => {
    const created = await post(dollars.id, { type: "CREDIT", description: "Abono de prueba" });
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
    await admin.openingValue.create({
      data: { owner_id: ownerId, account_id: predicate.id, opening_date: toDateColumn(day), opening_balance_centavos: 1_000_000n, source: "MANUAL", confirmation: "IN_FORCE" },
    });
    const entry = { owner_id: ownerId, account_id: predicate.id, currency: "COP", source: "MANUAL", description: "Movimiento de prueba", transaction_date: toDateColumn(day) } as const;
    await admin.transaction.createMany({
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
    await admin.openingValue.createMany({
      data: [
        { ...opening, opening_balance_centavos: 1_000_000_000n, confirmation: "IN_FORCE" },
        { ...opening, opening_balance_centavos: 400_000n, confirmation: "IN_FORCE", voided_at: new Date("2026-03-11T15:00:00.000Z") },
        { ...opening, opening_balance_centavos: 50_000n, confirmation: "AWAITING" },
        { ...opening, opening_balance_centavos: 6_000n, confirmation: "REJECTED" },
      ],
    });
    const entry = { owner_id: ownerId, account_id: states.id, currency: "COP", source: "MANUAL", description: "Movimiento de prueba", transaction_date: toDateColumn(day) } as const;
    await admin.transaction.createMany({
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
    await admin.$executeRaw`
      insert into transactions (id, owner_id, account_id, currency, amount_centavos, direction, kind, source, description, transaction_date)
      select 'int-bound-2-5-' || n, ${ownerId}, ${bound.id}, 'COP', 9999999999999, 'CREDIT', 'STANDARD', 'MANUAL', 'Abono de prueba', '2026-03-10'
      from generate_series(1, 20000) n`;
    // 20.000 times 9.999.999.999.999.
    expect((await balances(ownerId)).get(bound.id)).toBe(199_999_999_999_980_000n);
  });

  it("never returns another owner's account", async () => {
    await admin.openingValue.create({
      data: { owner_id: otherId, account_id: others.id, opening_date: toDateColumn(day), opening_balance_centavos: 2_000_000n, source: "MANUAL", confirmation: "IN_FORCE" },
    });
    expect([...(await balances(ownerId)).keys()].sort()).toEqual([savings.id, dollars.id, predicate.id, states.id, bound.id].sort());
    expect(await balances(otherId)).toEqual(new Map([[others.id, 2_000_000n]]));
  });
});

describe("the ledger's reads (FR-4, AD-2)", () => {
  // Owners apart from the ones above, so the balance cases keep their accounts.
  const readerId = "int-owner-2-9-ledger";
  const strangerId = "int-owner-2-9-ledger-other";
  const voidedAt = new Date("2026-03-11T15:00:00.000Z");
  // Built from char codes, since an escape typed into a file can turn into the character itself.
  const nul = String.fromCharCode(0);
  const high = String.fromCharCode(0xd83d);
  const purchase = (owner_id: string, account_id: string) =>
    ({ owner_id, account_id, currency: "COP", amount_centavos: 1_250_000n, direction: "DEBIT", kind: "STANDARD", source: "MANUAL", description: "Compra de prueba", transaction_date: toDateColumn(day) }) as const;
  const spend = (owner_id: string, account_id: string, more: object = {}) => admin.transaction.create({ data: { ...purchase(owner_id, account_id), ...more } });

  beforeAll(async () => {
    await admin.user.createMany({
      data: [
        { id: readerId, name: "Valeria Prueba", email: "valeria.lecturas.2-9@example.test" },
        { id: strangerId, name: "Valeria Prueba", email: "valeria.otras.lecturas.2-9@example.test" },
      ],
    });
  });
  afterAll(() => removeOwners([readerId, strangerId]));

  it("answers a missing transaction, another owner's, a voided one and an id the database cannot store with one not_found", async () => {
    const mine = await open(readerId, "Corriente de prueba", "COP");
    const theirs = await open(strangerId, "Corriente de otra prueba", "COP");
    const kept = await spend(readerId, mine.id);
    const voided = await spend(readerId, mine.id, { voided_at: voidedAt });
    const other = await spend(strangerId, theirs.id);
    expect(await findTransaction(kept.id, readerId)).toMatchObject({ id: kept.id, transaction_date: "2026-03-10" });
    for (const id of ["missing", other.id, voided.id, `${kept.id}${nul}`, high]) {
      await expect(findTransaction(id, readerId)).rejects.toMatchObject({ code: "not_found" });
    }
  });

  it("lists and counts only the owner's live transactions of the account asked for", async () => {
    const mine = await open(readerId, "Ahorros de prueba", "COP");
    const theirs = await open(strangerId, "Ahorros de otra prueba", "COP");
    const kept = await spend(readerId, mine.id);
    await spend(readerId, mine.id, { voided_at: voidedAt });
    await spend(strangerId, theirs.id);
    expect(await listTransactions(readerId, mine.id)).toMatchObject({ items: [{ id: kept.id }], nextCursor: null, position: 0, total: 1 });
    const none = { items: [], nextCursor: null, position: 0, total: 0 };
    expect(await listTransactions(readerId, theirs.id)).toEqual(none);
    expect(await listTransactions(strangerId, mine.id)).toEqual(none);
  });

  it("takes a cursor only on its own account, and refuses one that is not a cursor, as invalid_input (AD-12)", async () => {
    const mine = await open(readerId, "Bolsillo de prueba", "COP");
    const next = await open(readerId, "Reserva de prueba", "COP");
    await spend(readerId, mine.id);
    await spend(readerId, mine.id);
    const { nextCursor } = await listTransactions(readerId, mine.id, { limit: 1 });
    expect(nextCursor).not.toBeNull();
    // Refused before any read of the table.
    const findMany = vi.spyOn(db.transaction, "findMany");
    const count = vi.spyOn(db.transaction, "count");
    try {
      for (const cursor of [nextCursor, "no es un cursor"]) {
        await expect(listTransactions(readerId, next.id, { cursor })).rejects.toMatchObject({ code: "invalid_input" });
      }
      expect([findMany.mock.calls.length, count.mock.calls.length]).toEqual([0, 0]);
      // The spies see a read: the cursor's own account makes one findMany and two counts.
      expect(await listTransactions(readerId, mine.id, { limit: 1, cursor: nextCursor })).toMatchObject({ nextCursor: null, position: 1, total: 2 });
      expect([findMany.mock.calls.length, count.mock.calls.length]).toEqual([1, 2]);
    } finally {
      findMany.mockRestore();
      count.mockRestore();
    }
  });

  it("bounds a page to 200 transactions and at least 1, and takes 50 for a size that is no number (FR-9)", async () => {
    const mine = await open(readerId, "Gastos de prueba", "COP");
    await admin.transaction.createMany({ data: Array.from({ length: 201 }, () => purchase(readerId, mine.id)) });
    const most = await listTransactions(readerId, mine.id, { limit: "500" });
    expect([most.items.length, most.nextCursor === null, most.position, most.total]).toEqual([200, false, 0, 201]);
    expect((await listTransactions(readerId, mine.id, { limit: "0" })).items).toHaveLength(1);
    expect((await listTransactions(readerId, mine.id, { limit: "abc" })).items).toHaveLength(50);
  });

  it("finds no transaction of another owner's account from inside a command, voided ones counted (FR-12)", async () => {
    const mine = await open(readerId, "Inversion de prueba", "COP");
    const theirs = await open(strangerId, "Inversion de otra prueba", "COP");
    await spend(readerId, mine.id, { voided_at: voidedAt });
    await spend(strangerId, theirs.id);
    const found: boolean[] = [];
    // A command that only reads, so it refuses to end its call.
    const peek: Command<z.ZodObject> = {
      name: "peek",
      actors: ["session"],
      input: z.strictObject({}),
      async run(write) {
        found.push(await hasTransactions(write, mine.id), await hasTransactions(write, theirs.id));
        throw new Refusal("refused");
      },
    };
    expect(await runWrite({ kind: "session", ownerId: readerId }, peek, {})).toMatchObject({ ok: false, code: "refused" });
    expect(found).toEqual([true, false]);
  });
});

describe("the throwaway database guard", () => {
  it("refuses this database while it holds the fictional owner", async () => {
    await expect(refuseKeptDatabase()).rejects.toThrow("holds an owner");
  });
});
