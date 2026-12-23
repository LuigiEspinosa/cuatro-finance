import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { admin, liftOwnerLimit, removeOwners } from "./roles";
import { createAccount, deleteAccount, updateAccount } from "@/lib/accounts/commands";
import { db, fromDateColumn, installEffects } from "@/lib/db";
import { findAccount, listAccounts } from "@/lib/db/accounts";
import { createTransaction } from "@/lib/ledger/commands";

await liftOwnerLimit();

// The accounts repository against a real database. Fictional records, removed after the run.
// Every expected amount below was computed outside the code, with Python 3.14's decimal module at
// precision 80 (NFR-10).
const ownerId = "int-owner-2-5-accounts";
const otherId = "int-owner-2-5-accounts-other";
// An owner whose only accounts are the paged ones, and one with 201 accounts.
const pagedId = "int-owner-2-9-accounts-paged";
const boundId = "int-owner-2-9-accounts-bound";
// Built from char codes, since an escape typed into a file can turn into the character itself.
const nul = String.fromCharCode(0);
const high = String.fromCharCode(0xd83d);

// An account opened by its command, as the reads return it.
const open = async (owner: string, input: object) => {
  const result = await createAccount({ kind: "session", ownerId: owner }, { institution: "Entidad de prueba", currency: "COP", balance_centavos: "0", ...input });
  if (!result.ok) throw new Error(result.code);
  return findAccount(result.id, owner);
};

beforeAll(async () => {
  installEffects([]);
  await admin.user.createMany({
    data: [
      { id: ownerId, name: "Valeria Prueba", email: "valeria.cuentas.2-5@example.test" },
      { id: otherId, name: "Valeria Prueba", email: "valeria.otras.cuentas.2-5@example.test" },
      { id: pagedId, name: "Valeria Prueba", email: "valeria.paginas.2-9@example.test" },
      { id: boundId, name: "Valeria Prueba", email: "valeria.limite.2-9@example.test" },
    ],
  });
});

afterAll(async () => {
  try {
    await removeOwners([ownerId, otherId, pagedId, boundId]);
  } finally {
    await db.$disconnect();
  }
});

describe("the accounts repository", () => {
  it("writes the starting balance as one opening value in force on today's Bogota date, and reads each balance from the ledger", async () => {
    // Only Date is faked: 21:00 on 2026-03-10 in Bogota, already 2026-03-11 in UTC.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-03-11T02:00:00.000Z"));
    const card = await open(ownerId, { name: "Tarjeta de prueba", type: "CREDIT_CARD", balance_centavos: "-125000050" }).finally(() => vi.useRealTimers());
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

    const entry = { account_id: card.id, amount_centavos: "2500000", type: "DEBIT", description: "Compra de prueba", transaction_date: "2026-03-10" };
    expect(await createTransaction({ kind: "session", ownerId }, entry)).toMatchObject({ ok: true });
    // -125.000.050 - 2.500.000.
    expect((await findAccount(card.id, ownerId)).balance_centavos).toBe(-127_500_050n);
    expect((await listAccounts(ownerId)).items.find(({ id }) => id === card.id)?.balance_centavos).toBe(-127_500_050n);
  });

  it("keeps a UVR balance as its exact text", async () => {
    const mortgage = await open(ownerId, { name: "Hipoteca de prueba", type: "MORTGAGE", is_uvr_mortgage: true, uvr_balance: "99999999999999.999999" });
    expect(mortgage.uvr_balance).toBe("99999999999999.999999");
    expect(await updateAccount({ kind: "session", ownerId }, { id: mortgage.id, version: 1, uvr_balance: "1284.3" })).toMatchObject({ ok: true, version: 2 });
    expect((await findAccount(mortgage.id, ownerId)).uvr_balance).toBe("1284.3");
  });

  it("answers a missing account, another owner's, a voided one and an id the database cannot store with one not_found, and lists none (FR-4, AD-2)", async () => {
    const theirs = await open(otherId, { name: "Ahorros de otra prueba", type: "SAVINGS" });
    const closed = await open(ownerId, { name: "Cerrada de prueba", type: "SAVINGS" });
    expect(await deleteAccount({ kind: "session", ownerId }, { id: closed.id, version: 1 })).toMatchObject({ ok: true });
    for (const id of ["missing", theirs.id, closed.id, `${closed.id}${nul}`, high]) {
      await expect(findAccount(id, ownerId)).rejects.toMatchObject({ code: "not_found" });
    }
    const listed = (await listAccounts(ownerId)).items.map(({ id }) => id);
    expect(listed).not.toContain(theirs.id);
    expect(listed).not.toContain(closed.id);
  });

  it("pages the live accounts by institution, name and id, each once, with each page's position and total (FR-9, AD-12)", async () => {
    // Made out of order, two sharing an institution and a name, and one voided between them.
    const row = (id: string, institution: string, name: string) => ({ id, owner_id: pagedId, institution, name, type: "SAVINGS", currency: "COP" }) as const;
    await admin.financialAccount.createMany({
      data: [
        row("int-2-9-paged-e", "Entidad Beta de prueba", "Tarjeta de prueba"),
        row("int-2-9-paged-b", "Entidad Alfa de prueba", "Ahorros de prueba"),
        { ...row("int-2-9-paged-v", "Entidad Alfa de prueba", "Ahorros de prueba"), voided_at: new Date("2026-03-11T15:00:00.000Z") },
        row("int-2-9-paged-d", "Entidad Beta de prueba", "Ahorros de prueba"),
        row("int-2-9-paged-a", "Entidad Alfa de prueba", "Ahorros de prueba"),
        row("int-2-9-paged-c", "Entidad Alfa de prueba", "Corriente de prueba"),
      ],
    });
    const ids = (page: { items: { id: string }[] }) => page.items.map(({ id }) => id);

    const first = await listAccounts(pagedId, { limit: 2 });
    expect([ids(first), first.position, first.total]).toEqual([["int-2-9-paged-a", "int-2-9-paged-b"], 0, 5]);
    const second = await listAccounts(pagedId, { limit: "2", cursor: first.nextCursor });
    expect([ids(second), second.position, second.total]).toEqual([["int-2-9-paged-c", "int-2-9-paged-d"], 2, 5]);
    const third = await listAccounts(pagedId, { limit: 2, cursor: second.nextCursor });
    expect(third).toMatchObject({ items: [{ id: "int-2-9-paged-e" }], nextCursor: null, position: 4, total: 5 });

    // A cursor carries no owner: another owner's list read from it holds only that owner's accounts.
    expect(ids(await listAccounts(ownerId, { cursor: first.nextCursor })).filter((id) => id.startsWith("int-2-9-paged"))).toEqual([]);

    // A cursor that is not this list's is refused before any read of the table.
    const findMany = vi.spyOn(db.financialAccount, "findMany");
    const count = vi.spyOn(db.financialAccount, "count");
    try {
      for (const cursor of ["no es un cursor", Buffer.from('{"account":"a","date":"2026-03-10","id":"b"}').toString("base64url")]) {
        await expect(listAccounts(pagedId, { cursor })).rejects.toMatchObject({ code: "invalid_input" });
      }
      expect([findMany.mock.calls.length, count.mock.calls.length]).toEqual([0, 0]);
      // The spies see a read: the list's own cursor makes one findMany and two counts.
      await listAccounts(pagedId, { cursor: first.nextCursor });
      expect([findMany.mock.calls.length, count.mock.calls.length]).toEqual([1, 2]);
    } finally {
      findMany.mockRestore();
      count.mockRestore();
    }
  });

  it("bounds a page to 200 accounts and at least 1, and takes 50 for a size that is no number (FR-9)", async () => {
    await admin.financialAccount.createMany({
      data: Array.from({ length: 201 }, (_, n) => ({ owner_id: boundId, institution: "Entidad de prueba", name: `Cuenta ${n} de prueba`, type: "SAVINGS", currency: "COP" }) as const),
    });
    const most = await listAccounts(boundId, { limit: "500" });
    expect([most.items.length, most.nextCursor === null, most.position, most.total]).toEqual([200, false, 0, 201]);
    expect((await listAccounts(boundId, { limit: "0" })).items).toHaveLength(1);
    expect((await listAccounts(boundId, { limit: "abc" })).items).toHaveLength(50);
  });
});
