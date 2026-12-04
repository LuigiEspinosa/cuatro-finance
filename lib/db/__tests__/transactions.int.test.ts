import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import { createTransaction, listTransactions } from "@/lib/db/transactions";
import { bogotaDate } from "@/lib/core/dates";
import refuseKeptDatabase from "@/__tests__/throwaway-database";

// AD-8 against a real database, whose server zone CI sets to America/Bogota. Fictional records,
// removed after the run.
const ownerId = "int-owner-2-3";
let accountId: string;

beforeAll(async () => {
  await db.user.create({ data: { id: ownerId, name: "Valeria Prueba", email: "valeria.prueba@example.test" } });
  const account = await db.bankAccount.create({
    data: { userId: ownerId, name: "Ahorros de prueba", institution: "Entidad de prueba", type: "SAVINGS", currency: "COP" },
  });
  accountId = account.id;
});

afterAll(async () => {
  try {
    await db.transaction.deleteMany({ where: { account: { userId: ownerId } } });
    await db.bankAccount.deleteMany({ where: { userId: ownerId } });
    await db.user.deleteMany({ where: { id: ownerId } });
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

    const created = await createTransaction(accountId, {
      amount_centavos: 1_250_000n,
      currency: "COP",
      description,
      type: "DEBIT",
      transaction_date,
    });
    expect(created.transaction_date).toBe("2026-03-10");

    const stored = await db.$queryRaw<{ transaction_date: string }[]>`
      select transaction_date::text as transaction_date from "Transaction" where id = ${created.id}`;
    expect(stored).toEqual([{ transaction_date: "2026-03-10" }]);

    const listed = (await listTransactions(accountId)).find(({ id }) => id === created.id);
    expect(listed?.transaction_date).toBe("2026-03-10");
  });
});

describe("the throwaway database guard", () => {
  it("refuses this database while it holds the fictional owner", async () => {
    await expect(refuseKeptDatabase()).rejects.toThrow("holds an owner");
  });
});
