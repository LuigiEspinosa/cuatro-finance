import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { db, fromDateColumn } from "@/lib/db";
import { createAccount, findAccount, listAccounts, updateAccount } from "@/lib/db/accounts";
import { createTransaction } from "@/lib/db/ledger";
import type { BusinessDate } from "@/lib/core/dates";

// The accounts repository against a real database. Fictional records, removed after the run.
// Every expected amount below was computed outside the code, with Python 3.14's decimal module at
// precision 80 (NFR-10).
const ownerId = "int-owner-2-5-accounts";
const otherId = "int-owner-2-5-accounts-other";

beforeAll(async () => {
  await db.user.createMany({
    data: [
      { id: ownerId, name: "Valeria Prueba", email: "valeria.cuentas.2-5@example.test" },
      { id: otherId, name: "Valeria Prueba", email: "valeria.otras.cuentas.2-5@example.test" },
    ],
  });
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

describe("the accounts repository", () => {
  it("writes the starting balance as one opening value in force on today's Bogota date, and reads each balance from the ledger", async () => {
    // Only Date is faked: 21:00 on 2026-03-10 in Bogota, already 2026-03-11 in UTC.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-03-11T02:00:00.000Z"));
    const card = await createAccount(ownerId, {
      name: "Tarjeta de prueba",
      institution: "Entidad de prueba",
      type: "CREDIT_CARD",
      currency: "COP",
      balance_centavos: -125_000_050n,
    }).finally(() => vi.useRealTimers());
    expect(card).toMatchObject({ owner_id: ownerId, currency: "COP", balance_centavos: -125_000_050n, uvr_balance: null, version: 1, voided_at: null });

    const openings = await db.openingValue.findMany({ where: { account_id: card.id } });
    expect(openings).toHaveLength(1);
    expect(openings[0]).toMatchObject({
      owner_id: ownerId,
      opening_balance_centavos: -125_000_050n,
      quantity: null,
      cost_centavos: null,
      source: "MANUAL",
      confirmation: "IN_FORCE",
      version: 1,
      voided_at: null,
    });
    expect(fromDateColumn(openings[0]!.opening_date)).toBe("2026-03-10");

    await createTransaction(card, { amount_centavos: 2_500_000n, direction: "DEBIT", description: "Compra de prueba", transaction_date: "2026-03-10" as BusinessDate });
    // -125.000.050 - 2.500.000.
    expect((await findAccount(card.id, ownerId)).balance_centavos).toBe(-127_500_050n);
    expect((await listAccounts(ownerId)).find(({ id }) => id === card.id)?.balance_centavos).toBe(-127_500_050n);
  });

  it("keeps a UVR balance as its exact text", async () => {
    const mortgage = await createAccount(ownerId, {
      name: "Hipoteca de prueba",
      institution: "Entidad de prueba",
      type: "MORTGAGE",
      currency: "COP",
      balance_centavos: 0n,
      is_uvr_mortgage: true,
      uvr_balance: "99999999999999.999999",
    });
    expect(mortgage.uvr_balance).toBe("99999999999999.999999");
    expect((await findAccount(mortgage.id, ownerId)).uvr_balance).toBe("99999999999999.999999");
    expect((await updateAccount(mortgage.id, ownerId, { uvr_balance: "1284.3" })).uvr_balance).toBe("1284.3");
  });

  it("never finds or lists another owner's account (AD-2)", async () => {
    const theirs = await createAccount(otherId, {
      name: "Ahorros de otra prueba",
      institution: "Entidad de prueba",
      type: "SAVINGS",
      currency: "COP",
      balance_centavos: 0n,
    });
    await expect(findAccount(theirs.id, ownerId)).rejects.toThrow("NOT_FOUND");
    expect((await listAccounts(ownerId)).map(({ id }) => id)).not.toContain(theirs.id);
  });
});
