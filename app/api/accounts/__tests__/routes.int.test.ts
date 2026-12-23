import { NextRequest } from "next/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { admin, liftOwnerLimit, removeOwners } from "@/lib/db/__tests__/roles";
import { DELETE, GET as getAccount, PATCH } from "@/app/api/accounts/[id]/route";
import { GET as getTransactions, POST as postTransaction } from "@/app/api/accounts/[id]/transactions/route";
import { errorResponse } from "@/app/api/accounts/refusal";
import { GET as getAccounts, POST as postAccount } from "@/app/api/accounts/route";
import { db, installEffects, toDateColumn } from "@/lib/db";
import type { BusinessDate } from "@/lib/core/dates";

await liftOwnerLimit();

// The old JSON API's four writes, each through its command (FR-4, FR-5, AD-3), its reads, scoped and
// paged (FR-4, FR-9, FR-10), and its one error body (AD-6). The guard is mocked, since its own tests
// cover it. Fictional owners and records, removed after the run.
const ownerId = "int-owner-2-8-routes";
const otherId = "int-owner-2-9-routes-other";
vi.mock("@/lib/access/guard", () => ({ guardRoute: async () => ({ kind: "session", ownerId: "int-owner-2-8-routes" }) }));

const send = (path: string, method: string, body?: unknown) =>
  new NextRequest(`http://localhost/api/accounts${path}`, { method, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
// A body sent as its own text, JSON or not.
const sendText = (path: string, method: string, body: string) => new NextRequest(`http://localhost/api/accounts${path}`, { method, body });
const at = (id: string) => ({ params: Promise.resolve({ id }) });
const answerOf = async (response: Response) => [response.status, await response.json()];

// The refusals' bodies, written out by hand (AD-6).
const invalid = { error: { code: "invalid_input", message: "Revisa los datos: alguno no es válido." } };
const notFound = { error: { code: "not_found", message: "No encontramos ese registro." } };
const notJson = { error: { code: "invalid_input", message: "La solicitud no trae un JSON válido." } };
// Built from char codes, since an escape typed into a file can turn into the character itself.
const nul = String.fromCharCode(0);
const high = String.fromCharCode(0xd83d);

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
  await admin.user.createMany({
    data: [
      { id: ownerId, name: "Valeria Prueba", email: "valeria.rutas.2-8@example.test" },
      { id: otherId, name: "Valeria Prueba", email: "valeria.otras.rutas.2-9@example.test" },
    ],
  });
});
afterAll(async () => {
  try {
    await removeOwners([ownerId, otherId]);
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

  it("answers 400 with invalid_input's string to a field the command does not allow (FR-5)", async () => {
    const response = await postAccount(send("", "POST", { ...account, owner_id: "otra" }));
    expect(await answerOf(response)).toEqual([400, invalid]);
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
    expect(await answerOf(stale)).toEqual([409, { error: { code: "conflict", message: "Este registro cambió desde que abriste la página. Recárgala e inténtalo de nuevo." } }]);
    expect(await answerOf(await PATCH(send(`/${id}`, "PATCH", { name: "Segunda de prueba" }), at(id)))).toEqual([400, invalid]);
    const missing = await PATCH(send("/missing", "PATCH", { name: "Segunda de prueba", version: 1 }), at("missing"));
    expect(await answerOf(missing)).toEqual([404, notFound]);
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

  it("answers 409 with refused's string to an account with transactions", async () => {
    const id = await open();
    expect((await postTransaction(send(`/${id}/transactions`, "POST", entry), at(id))).status).toBe(201);
    const response = await DELETE(send(`/${id}?version=1`, "DELETE"), at(id));
    expect(await answerOf(response)).toEqual([409, { error: { code: "refused", message: "No se puede hacer ese cambio; nada cambió." } }]);
  });
});

describe("GET /api/accounts/[id]/transactions", () => {
  it("answers 200 with the account's transactions, each amount as text, and the page's place", async () => {
    const id = await open();
    expect((await postTransaction(send(`/${id}/transactions`, "POST", entry), at(id))).status).toBe(201);
    const response = await getTransactions(send(`/${id}/transactions`, "GET"), at(id));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      transactions: [{ account_id: id, amount_centavos: "1250000", transaction_date: "2026-03-10" }],
      nextCursor: null,
      position: 0,
      total: 1,
    });
  });

  it("returns each transaction at most once over a pass, and every one present for the whole pass exactly once (FR-10)", async () => {
    const id = await open();
    // Seven transactions that share a date and an instant.
    const instant = new Date("2026-03-11T02:00:00.000Z");
    const day = toDateColumn("2026-03-10" as BusinessDate);
    await admin.transaction.createMany({
      data: Array.from({ length: 7 }, () => ({
        owner_id: ownerId,
        account_id: id,
        currency: "COP",
        amount_centavos: 1_250_000n,
        direction: "DEBIT",
        kind: "STANDARD",
        source: "MANUAL",
        description: "Movimiento de prueba",
        transaction_date: day,
        imported_at: instant,
      }) as const),
    });
    const seven = (await admin.transaction.findMany({ where: { account_id: id }, select: { id: true } })).map((row) => row.id);
    const page = async (cursor?: string) => {
      const response = await getTransactions(send(`/${id}/transactions?limit=2${cursor ? `&cursor=${cursor}` : ""}`, "GET"), at(id));
      expect(response.status).toBe(200);
      return (await response.json()) as { transactions: { id: string }[]; nextCursor: string | null; position: number; total: number };
    };

    const first = await page();
    expect([first.transactions.length, first.position, first.total]).toEqual([2, 0, 7]);
    const seen = first.transactions.map((row) => row.id);
    // Between pages: one added on that date and one on an earlier one, then one seen (the cursor's
    // own row) and one not yet seen voided.
    expect((await postTransaction(send(`/${id}/transactions`, "POST", entry), at(id))).status).toBe(201);
    expect((await postTransaction(send(`/${id}/transactions`, "POST", { ...entry, transaction_date: "2026-03-09" }), at(id))).status).toBe(201);
    const unseen = seven.find((each) => !seen.includes(each))!;
    const voided = new Date("2026-03-11T15:00:00.000Z");
    await admin.transaction.updateMany({ where: { id: { in: [seen[1]!, unseen] } }, data: { voided_at: voided } });

    let last = first;
    while (last.nextCursor) {
      last = await page(last.nextCursor);
      // 7, plus the 2 added, less the 2 voided.
      expect(last.total).toBe(7);
      seen.push(...last.transactions.map((row) => row.id));
    }
    expect(new Set(seen).size).toBe(seen.length);
    for (const each of seven.filter((other) => other !== seen[1] && other !== unseen)) expect(seen.filter((one) => one === each)).toHaveLength(1);
    expect(seen).not.toContain(unseen);
    // The last page's position counts every row before it.
    expect(last.position + last.transactions.length).toBe(last.total);
  });

  it("refuses another account's cursor, and a cursor that is not one, with a 400 (AD-12)", async () => {
    const id = await open();
    const next = await open();
    for (const date of ["2026-03-10", "2026-03-09"]) {
      expect((await postTransaction(send(`/${id}/transactions`, "POST", { ...entry, transaction_date: date }), at(id))).status).toBe(201);
    }
    const { nextCursor } = await (await getTransactions(send(`/${id}/transactions?limit=1`, "GET"), at(id))).json();
    for (const cursor of [nextCursor, "no-es-un-cursor"]) {
      expect(await answerOf(await getTransactions(send(`/${next}/transactions?cursor=${cursor}`, "GET"), at(next)))).toEqual([400, invalid]);
    }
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
    expect(await answerOf(response)).toEqual([400, invalid]);
    expect(await answerOf(await postTransaction(send("/missing/transactions", "POST", entry), at("missing")))).toEqual([404, notFound]);
  });
});

describe("a body that is not JSON (FR-10, AD-6)", () => {
  // The owner's calls, accounts and transactions, which a refused body leaves as they were.
  const written = () =>
    Promise.all([
      admin.auditCall.count({ where: { owner_id: ownerId } }),
      admin.financialAccount.findMany({ where: { owner_id: ownerId }, orderBy: { id: "asc" } }),
      admin.transaction.count({ where: { owner_id: ownerId } }),
    ]);

  it.each([
    ["POST /api/accounts", () => postAccount(sendText("", "POST", "{"))],
    ["PATCH /api/accounts/[id]", (id: string) => PATCH(sendText(`/${id}`, "PATCH", "nombre=Casa"), at(id))],
    ["POST /api/accounts/[id]/transactions", (id: string) => postTransaction(sendText(`/${id}/transactions`, "POST", ""), at(id))],
  ] as const)("%s answers a 400 with its reason, and writes nothing", async (_, call: (id: string) => Promise<Response>) => {
    const id = await open();
    const before = await written();
    expect(await answerOf(await call(id))).toEqual([400, notJson]);
    expect(await written()).toEqual(before);
  });
});

describe("GET /api/accounts/[id] (FR-4, AD-2)", () => {
  it("answers the account with its first transactions", async () => {
    const id = await open();
    expect((await postTransaction(send(`/${id}/transactions`, "POST", entry), at(id))).status).toBe(201);
    const response = await getAccount(send(`/${id}`, "GET"), at(id));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ account: { id, name: "Hipoteca de prueba" }, transactions: [{ account_id: id, amount_centavos: "1250000" }] });
  });

  it("answers a missing account, another owner's, a voided one and an address id the database cannot store with one 404", async () => {
    const theirs = await admin.financialAccount.create({ data: { owner_id: otherId, name: "Ahorros de otra prueba", institution: "Entidad de prueba", type: "SAVINGS", currency: "COP" } });
    const voided = await open();
    expect((await DELETE(send(`/${voided}?version=1`, "DELETE"), at(voided))).status).toBe(204);
    for (const id of ["missing", theirs.id, voided, `${voided}${nul}`, high]) {
      expect(await answerOf(await getAccount(send("/cuenta", "GET"), at(id)))).toEqual([404, notFound]);
      expect(await answerOf(await getTransactions(send("/cuenta/transactions", "GET"), at(id)))).toEqual([404, notFound]);
    }
  });
});

describe("GET /api/accounts (FR-9)", () => {
  it("answers the owner's live accounts a page at a time, with each page's place", async () => {
    await admin.financialAccount.create({ data: { owner_id: otherId, name: "Ahorros de otra prueba", institution: "Entidad de prueba", type: "SAVINGS", currency: "COP" } });
    await open();
    const all = await (await getAccounts(send("", "GET"))).json();
    expect(all.accounts.every((each: { owner_id: string; voided_at: string | null }) => each.owner_id === ownerId && each.voided_at === null)).toBe(true);
    expect([all.accounts.length, all.nextCursor, all.position]).toEqual([all.total, null, 0]);

    const first = await (await getAccounts(send("?limit=1", "GET"))).json();
    expect([first.accounts.length, first.position, first.total]).toEqual([1, 0, all.total]);
    const second = await (await getAccounts(send(`?limit=1&cursor=${first.nextCursor}`, "GET"))).json();
    expect([second.accounts[0].id, second.position]).toEqual([all.accounts[1].id, 1]);
  });

  it("refuses a cursor that is not one with a 400", async () => {
    expect(await answerOf(await getAccounts(send("?cursor=no%20es%20un%20cursor", "GET")))).toEqual([400, invalid]);
  });
});

describe("the error body (AD-6)", () => {
  it.each([
    ["invalid_input", 400, "Revisa los datos: alguno no es válido."],
    ["not_found", 404, "No encontramos ese registro."],
    ["conflict", 409, "Este registro cambió desde que abriste la página. Recárgala e inténtalo de nuevo."],
    ["refused", 409, "No se puede hacer ese cambio; nada cambió."],
    ["ambiguous", 409, "Hay más de un registro que coincide; elige uno."],
    ["needs_acknowledgement", 409, "Esta acción necesita tu confirmación."],
    ["scope_missing", 403, "Este acceso no tiene permiso para esa acción."],
    ["limit_reached", 429, "Llegaste a un límite; intenta de nuevo más tarde."],
  ] as const)("answers %s with %i and its fixed string", async (code, status, message) => {
    expect(await answerOf(errorResponse(code))).toEqual([status, { error: { code, message } }]);
  });
});
