import { NextRequest } from "next/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { admin, removeOwners } from "@/lib/db/__tests__/roles";
import { DELETE, PATCH } from "@/app/api/accounts/[id]/route";
import { GET as getTransactions, POST as postTransaction } from "@/app/api/accounts/[id]/transactions/route";
import { POST as postAccount } from "@/app/api/accounts/route";
import { db, installEffects } from "@/lib/db";

// The old JSON API's four writes, each through its command (FR-4, FR-5, AD-3). The guard is mocked,
// since its own tests cover it. Fictional owner and records, removed after the run.
const ownerId = "int-owner-2-8-routes";
vi.mock("@/lib/access/guard", () => ({ guardRoute: async () => ({ kind: "session", ownerId: "int-owner-2-8-routes" }) }));

const send = (path: string, method: string, body?: unknown) =>
  new NextRequest(`http://localhost/api/accounts${path}`, { method, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
const at = (id: string) => ({ params: Promise.resolve({ id }) });

// As the old form posts it.
const account = {
  name: "Hipoteca de prueba",
  institution: "Entidad de prueba",
  type: "MORTGAGE",
  currency: "COP",
  balance_centavos: "-125000050",
  is_afc: true,
  is_uvr_mortgage: true,
  uvr_balance: "1284.3",
};
const open = async (): Promise<string> => (await (await postAccount(send("", "POST", account))).json()).account.id;
const entry = { amount_centavos: "1250000", description: "Abono de prueba", type: "CREDIT", transaction_date: "2026-03-10" };

// The audit calls of one command, with their changes.
const audited = (command: string, where: object) => admin.auditCall.findMany({ where: { owner_id: ownerId, command, ...where }, include: { changes: true } });

beforeAll(async () => {
  installEffects([]);
  await admin.user.create({ data: { id: ownerId, name: "Valeria Prueba", email: "valeria.rutas.2-8@example.test" } });
});
afterAll(async () => {
  try {
    await removeOwners([ownerId]);
  } finally {
    await db.$disconnect();
  }
});

describe("POST /api/accounts", () => {
  it("creates the account and answers 201 with it", async () => {
    const response = await postAccount(send("", "POST", account));
    expect(response.status).toBe(201);
    const { account: made } = await response.json();
    expect(made).toMatchObject({ ...account, owner_id: ownerId, version: 1, voided_at: null });
    expect(await audited("create_account", { changes: { some: { record_id: made.id } } })).toMatchObject([{ actor_kind: "SESSION", refusal_code: null, inputs: account }]);
  });

  it("answers 400 with the first reason to a field the command does not allow (FR-5)", async () => {
    const response = await postAccount(send("", "POST", { ...account, owner_id: "otra" }));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: 'Unrecognized key: "owner_id"' });
    expect(await audited("create_account", { refusal_code: "invalid_input" })).toMatchObject([{ inputs: null, changes: [] }]);
  });
});

describe("PATCH /api/accounts/[id]", () => {
  it("edits the name and institution the old form sends, and keeps the AFC and UVR settings (FR-12)", async () => {
    const id = await open();
    const response = await PATCH(send(`/${id}`, "PATCH", { name: "Casa de prueba", institution: "Entidad de prueba", version: 1 }), at(id));
    expect(response.status).toBe(200);
    expect((await response.json()).account).toMatchObject({ ...account, id, name: "Casa de prueba", version: 2 });
    expect(await audited("update_account", { changes: { some: { record_id: id } } })).toMatchObject([
      { refusal_code: null, inputs: { id, version: 1, name: "Casa de prueba" }, changes: [{ before: { name: "Hipoteca de prueba" }, after: { name: "Casa de prueba" } }] },
    ]);
  });

  it("answers 409 to a stale version, 400 without one, and 404 to a missing account", async () => {
    const id = await open();
    expect((await PATCH(send(`/${id}`, "PATCH", { name: "Primera de prueba", version: 1 }), at(id))).status).toBe(200);
    const stale = await PATCH(send(`/${id}`, "PATCH", { name: "Segunda de prueba", version: 1 }), at(id));
    expect([stale.status, await stale.json()]).toEqual([409, { error: "La cuenta cambi\u00f3 desde que abriste esta p\u00e1gina. Rec\u00e1rgala e int\u00e9ntalo de nuevo." }]);
    expect((await PATCH(send(`/${id}`, "PATCH", { name: "Segunda de prueba" }), at(id))).status).toBe(400);
    const missing = await PATCH(send("/missing", "PATCH", { name: "Segunda de prueba", version: 1 }), at("missing"));
    expect([missing.status, await missing.json()]).toEqual([404, { error: "Not found" }]);
  });
});

describe("DELETE /api/accounts/[id]", () => {
  it("voids the account at the version in its address, and answers 204", async () => {
    const id = await open();
    expect((await DELETE(send(`/${id}`, "DELETE"), at(id))).status).toBe(400);
    const response = await DELETE(send(`/${id}?version=1`, "DELETE"), at(id));
    expect([response.status, await response.text()]).toEqual([204, ""]);
    expect(await admin.financialAccount.findUniqueOrThrow({ where: { id } })).toMatchObject({ version: 2, voided_at: expect.any(Date) });
    expect(await audited("delete_account", { changes: { some: { record_id: id } } })).toMatchObject([{ refusal_code: null, inputs: { id, version: 1 } }]);
    expect((await DELETE(send(`/${id}?version=2`, "DELETE"), at(id))).status).toBe(404);
  });

  it("answers 409 with the reason to an account with transactions", async () => {
    const id = await open();
    expect((await postTransaction(send(`/${id}/transactions`, "POST", entry), at(id))).status).toBe(201);
    const response = await DELETE(send(`/${id}?version=1`, "DELETE"), at(id));
    expect([response.status, await response.json()]).toEqual([409, { error: "La cuenta ya tiene transacciones, as\u00ed que no se puede eliminar ni cambiar de tipo." }]);
  });
});

describe("GET /api/accounts/[id]/transactions", () => {
  it("answers 200 with the account's transactions, each amount as text", async () => {
    const id = await open();
    expect((await postTransaction(send(`/${id}/transactions`, "POST", entry), at(id))).status).toBe(201);
    const response = await getTransactions(send(`/${id}/transactions`, "GET"), at(id));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ transactions: [{ account_id: id, amount_centavos: "1250000", transaction_date: "2026-03-10" }], nextCursor: null });
  });
});

describe("POST /api/accounts/[id]/transactions", () => {
  it("answers 201 with the saved transaction, its bigint amount as text", async () => {
    const id = await open();
    const response = await postTransaction(send(`/${id}/transactions`, "POST", entry), at(id));
    expect(response.status).toBe(201);
    const { transaction } = await response.json();
    expect(transaction).toMatchObject({ account_id: id, currency: "COP", amount_centavos: "1250000", direction: "CREDIT", description: "Abono de prueba", transaction_date: "2026-03-10" });
    expect(await audited("create_transaction", { changes: { some: { record_id: transaction.id } } })).toMatchObject([
      { refusal_code: null, inputs: { ...entry, account_id: id }, changes: [{ account_id: id, before: null }] },
    ]);
  });

  it("answers 400 to a currency, which the account sets (FR-20), and 404 to a missing account", async () => {
    const id = await open();
    const response = await postTransaction(send(`/${id}/transactions`, "POST", { ...entry, currency: "COP" }), at(id));
    expect([response.status, await response.json()]).toEqual([400, { error: 'Unrecognized key: "currency"' }]);
    expect((await postTransaction(send("/missing/transactions", "POST", entry), at("missing"))).status).toBe(404);
  });
});
