import { randomUUID } from "node:crypto";
import pg from "pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { admin, liftOwnerLimit, migrationUrl, removeOwners } from "./roles";
import { createAccount, deleteAccount, updateAccount } from "@/lib/accounts/commands";
import type { BusinessDate } from "@/lib/core/dates";
import { Refusal } from "@/lib/core/errors";
import { db, installEffects, runWrite, toDateColumn, type Command, type Effect, type Write, type WriteResult } from "@/lib/db";
import { findAccount, listAccounts, loadAccount } from "@/lib/db/accounts";
import { balances, insertTransactions } from "@/lib/db/ledger";
import { createTransaction } from "@/lib/ledger/commands";

await liftOwnerLimit();

// AD-3's one write path against a real database, as the runtime role (AD-30). Fictional owners and
// records, removed after the run. Every expected value is written by hand (NFR-10).
const ownerId = "int-owner-2-8";
const otherId = "int-owner-2-8-other";
// Owners of one access attempt alone, and of one security event alone, for the owner key probes.
const attemptOwnerId = "int-owner-2-10-attempt";
const eventOwnerId = "int-owner-2-10-event";
const actor = { kind: "session", ownerId } as const;
const other = { kind: "session", ownerId: otherId } as const;
// Built from char codes, since an escape typed into a file can turn into the character itself.
const nul = String.fromCharCode(0);
const high = String.fromCharCode(0xd83d); // the first half of a surrogate pair
const low = String.fromCharCode(0xde00); // the second half

const account = { name: "Ahorros de prueba", institution: "Entidad de prueba", type: "SAVINGS", currency: "COP", balance_centavos: "5000000" };
const applied = (result: WriteResult) => {
  if (!result.ok) throw new Error(`The write was refused: ${result.code}`);
  return result;
};
const open = async (input: object = {}, by: typeof actor | typeof other = actor) => applied(await createAccount(by, { ...account, ...input }));
const post = (account_id: string, input: object = {}) =>
  createTransaction(actor, { account_id, amount_centavos: "1250000", type: "DEBIT", description: "Almuerzo de prueba", transaction_date: "2026-03-10", ...input });
// A command that exists only here.
const probe = (name: string, run: (write: Write) => Promise<void>): Command<z.ZodObject> => ({ name, actors: ["session"], input: z.strictObject({}), run });

const calls = (where: object = {}) =>
  admin.auditCall.findMany({ where: { owner_id: ownerId, ...where }, include: { changes: { orderBy: { position: "asc" } } } });
const callOf = async (result: WriteResult) => (await calls({ id: applied(result).writeId }))[0]!;
// The calls a step adds, refusals included.
const added = async (step: () => Promise<unknown>) => {
  const before = new Set((await calls()).map(({ id }) => id));
  await step();
  return (await calls()).filter(({ id }) => !before.has(id));
};
const stored = (id: string) => admin.financialAccount.findUniqueOrThrow({ where: { id } });

beforeAll(async () => {
  await admin.user.createMany({
    data: [
      { id: ownerId, name: "Valeria Prueba", email: "valeria.escritura.2-8@example.test" },
      { id: otherId, name: "Valeria Prueba", email: "valeria.otra.escritura.2-8@example.test" },
    ],
  });
});
beforeEach(() => installEffects([]));
afterAll(async () => {
  try {
    await removeOwners([ownerId, otherId, attemptOwnerId, eventOwnerId]);
  } finally {
    await db.$disconnect();
  }
});

describe("an applied write", () => {
  it("creates an account and its opening value at one instant, with every value in canonical text", async () => {
    // Only Date is faked: 21:00 on 2026-03-10 in Bogota, already 2026-03-11 in UTC.
    const instant = "2026-03-11T02:00:00.000Z";
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(instant));
    const made = await open({ uvr_balance: "1284.3" }).finally(() => vi.useRealTimers());
    expect(made).toEqual({ ok: true, writeId: expect.any(String), id: expect.any(String), version: 1, key: expect.stringMatching(/^[0-9a-f-]{36}$/) });

    const row = await admin.financialAccount.findUniqueOrThrow({ where: { id: made.id }, include: { opening_values: true } });
    const [opening] = row.opening_values;
    expect([row.created_at, row.updated_at, opening!.created_at].map((each) => each.toISOString())).toEqual([instant, instant, instant]);

    const { changes, ...call } = await callOf(made);
    expect(call).toEqual({
      id: made.writeId,
      owner_id: ownerId,
      actor_kind: "SESSION",
      actor_ref: null,
      command: "create_account",
      called_at: new Date(instant),
      inputs: { ...account, uvr_balance: "1284.3" },
      input_bytes: null,
      refusal_code: null,
      submission_key: null,
    });
    const change = { call_id: made.writeId, version: 1, before: null, is_effect: false, account_id: null, placement_date_before: null, placement_date_after: null };
    expect(changes).toEqual([
      {
        ...change,
        position: 0,
        table_name: "accounts",
        record_id: made.id,
        after: {
          name: "Ahorros de prueba",
          institution: "Entidad de prueba",
          type: "SAVINGS",
          currency: "COP",
          is_afc: "false",
          is_uvr_mortgage: "false",
          uvr_balance: "1284.300000",
          voided_at: null,
        },
      },
      {
        ...change,
        position: 1,
        table_name: "opening_values",
        record_id: opening!.id,
        after: {
          account_id: made.id,
          opening_date: "2026-03-10",
          opening_balance_centavos: "5000000",
          quantity: null,
          cost_centavos: null,
          source: "MANUAL",
          confirmation: "IN_FORCE",
          entered_against_version: null,
          confirmed_by_id: null,
          confirmed_at: null,
          voided_at: null,
        },
      },
    ]);
  });

  it("keeps the before and after of the fields an edit changed, and the AFC and UVR settings it does not send (FR-12)", async () => {
    const made = await open({ is_afc: true, is_uvr_mortgage: true, uvr_balance: "99999999999999.999999" });
    const edited = await updateAccount(actor, { id: made.id, version: 1, name: "Reserva de prueba", institution: account.institution });
    expect(edited).toMatchObject({ ok: true, id: made.id, version: 2 });
    const row = await stored(made.id);
    expect([row.name, row.is_afc, row.is_uvr_mortgage, row.uvr_balance?.toFixed(6), row.version]).toEqual(["Reserva de prueba", true, true, "99999999999999.999999", 2]);
    expect((await callOf(edited)).changes).toMatchObject([{ version: 2, before: { name: "Ahorros de prueba" }, after: { name: "Reserva de prueba" } }]);
    expect((await callOf(edited)).changes[0]!.after).not.toHaveProperty("institution");
  });

  it("records a transaction's account and placement dates, in its account's currency", async () => {
    const made = await open({ currency: "USD" });
    const { changes } = await callOf(await post(made.id, { notes: "Nota de prueba" }));
    expect(changes).toMatchObject([
      {
        table_name: "transactions",
        version: 1,
        before: null,
        account_id: made.id,
        placement_date_before: null,
        placement_date_after: new Date("2026-03-10T00:00:00.000Z"),
        after: { currency: "USD", amount_centavos: "1250000", direction: "DEBIT", transaction_date: "2026-03-10", notes: "Nota de prueba", merchant_name: null },
      },
    ]);
  });

  it("records a moved transaction's placement date before and after", async () => {
    const made = await open();
    const posted = applied(await post(made.id));
    const move = probe("move", async (write) => {
      await write.update("transaction", await write.load("transaction", posted.id), 1, { transaction_date: toDateColumn("2026-04-02" as BusinessDate) });
    });
    expect((await callOf(await runWrite(actor, move, {}))).changes).toMatchObject([
      {
        version: 2,
        account_id: made.id,
        before: { transaction_date: "2026-03-10" },
        after: { transaction_date: "2026-04-02" },
        placement_date_before: new Date("2026-03-10T00:00:00.000Z"),
        placement_date_after: new Date("2026-04-02T00:00:00.000Z"),
      },
    ]);
  });

  it("never advances a version, nor audits a change, for a bookkeeping instant alone", async () => {
    const [kept, edited] = [await open(), await open()];
    const result = await runWrite(
      actor,
      probe("touch", async (write) => {
        await write.update("financialAccount", await loadAccount(write, kept.id), 1, { updated_at: new Date("2026-03-12T15:00:00.000Z") });
        await write.update("financialAccount", await loadAccount(write, edited.id), 1, { name: "Con cambio de prueba" });
      }),
      {},
    );
    expect(await stored(kept.id)).toMatchObject({ version: 1, updated_at: new Date("2026-03-12T15:00:00.000Z") });
    expect((await callOf(result)).changes.map(({ record_id }) => record_id)).toEqual([edited.id]);
  });

  it("throws when a command changed nothing, and keeps no call", async () => {
    const nothing = () => expect(runWrite(actor, probe("nothing", async () => {}), {})).rejects.toThrow("nothing changed no record");
    expect(await added(nothing)).toEqual([]);
  });
});

describe("a refused write", () => {
  it("answers a missing record, another owner's and a voided one with one and the same not_found, each recorded", async () => {
    const theirs = await open({}, other);
    const voided = await open();
    applied(await deleteAccount(actor, { id: voided.id, version: 1 }));
    const recorded = await added(async () => {
      for (const id of ["missing", theirs.id, voided.id]) {
        for (const result of [await updateAccount(actor, { id, version: 1, name: "Otra de prueba" }), await deleteAccount(actor, { id, version: 1 }), await post(id)]) {
          expect(result).toEqual({ ok: false, code: "not_found", version: null, key: expect.any(String) });
        }
      }
    });
    expect(recorded).toHaveLength(9);
    for (const call of recorded) expect(call).toMatchObject({ refusal_code: "not_found", input_bytes: null, changes: [] });
    expect(await stored(theirs.id)).toMatchObject({ name: "Ahorros de prueba", version: 1, voided_at: null });
  });

  it("keeps a refused command's rows of a kept table with their changes, and rolls back every other row (AD-3)", async () => {
    let [accountId, attemptId] = ["", ""];
    const refusing = probe("refusing", async (write) => {
      const [account] = await write.create("financialAccount", [{ name: "Revertida de prueba", institution: "Entidad de prueba", type: "SAVINGS", currency: "COP" }]);
      const [attempt] = await write.create("accessAttempt", [{ source: "192.0.2.40", kind: "SIGN_IN", attempted_at: write.at }]);
      [accountId, attemptId] = [account!.id, attempt!.id];
      throw new Refusal("refused");
    });
    const [call] = await added(async () => expect(await runWrite(actor, refusing, {})).toMatchObject({ ok: false, code: "refused" }));
    expect(await admin.financialAccount.findUnique({ where: { id: accountId } })).toBeNull();
    expect(await admin.accessAttempt.findUniqueOrThrow({ where: { id: attemptId } })).toMatchObject({ owner_id: ownerId, source: "192.0.2.40" });
    // Only the kept row's change, at the call's first position.
    expect(call).toMatchObject({ refusal_code: "refused", changes: [{ position: 0, table_name: "access_attempts", record_id: attemptId, version: 1 }] });
  });

  it("checks the owner in the statement that changes the record", async () => {
    const theirs = await open({}, other);
    const take = probe("take", async (write) => {
      const row = await write.read.financialAccount.findUniqueOrThrow({ where: { id: theirs.id } });
      await write.update("financialAccount", row, row.version, { name: "Tomada de prueba" });
    });
    const before = await stored(theirs.id);
    expect(await runWrite(actor, take, {})).toEqual({ ok: false, code: "not_found", version: null, key: expect.any(String) });
    expect(await stored(theirs.id)).toEqual(before);
  });

  it("changes a record only from its row at the version given, so every before value is its own", async () => {
    const made = await open();
    const twice = probe("twice", async (write) => {
      const row = await loadAccount(write, made.id);
      await write.update("financialAccount", row, 1, { name: "Primera de prueba" });
      await write.update("financialAccount", row, 2, { name: "Segunda de prueba" });
    });
    const recorded = await added(async () => {
      expect(await runWrite(actor, twice, {})).toMatchObject({ ok: false, code: "conflict" });
    });
    expect(recorded).toMatchObject([{ refusal_code: "conflict", changes: [] }]);
    expect(await stored(made.id)).toMatchObject({ name: "Ahorros de prueba", version: 1 });
  });

  it("answers a stale version with the current one, its values and the write that set them (A6)", async () => {
    const made = await open();
    const first = applied(await updateAccount(actor, { id: made.id, version: 1, name: "Primera de prueba", uvr_balance: "1284.3" }));
    const conflict = {
      ok: false,
      code: "conflict",
      version: 2,
      changedBy: first.writeId,
      key: expect.any(String),
      current: {
        name: "Primera de prueba",
        institution: "Entidad de prueba",
        type: "SAVINGS",
        currency: "COP",
        is_afc: "false",
        is_uvr_mortgage: "false",
        uvr_balance: "1284.300000",
        voided_at: null,
      },
    };
    const recorded = await added(async () => {
      expect(await updateAccount(actor, { id: made.id, version: 1, name: "Segunda de prueba" })).toEqual(conflict);
      expect(await deleteAccount(actor, { id: made.id, version: 1 })).toEqual(conflict);
    });
    expect(recorded.map(({ refusal_code }) => refusal_code)).toEqual(["conflict", "conflict"]);
    expect(await stored(made.id)).toMatchObject({ name: "Primera de prueba", version: 2, voided_at: null });
  });

  it("answers invalid input with each issue, and records its size and never its content", async () => {
    const recorded = await added(async () => {
      // {"nota":"ñ"}: 11 characters of one byte and one of two.
      expect(await deleteAccount(actor, { nota: "\u00f1" })).toMatchObject({ ok: false, code: "invalid_input", version: null, issues: [{ path: "id" }, { path: "version" }, { path: "" }] });
    });
    expect(recorded).toMatchObject([{ command: "delete_account", refusal_code: "invalid_input", inputs: null, input_bytes: 13, changes: [] }]);

    const unknown = await createAccount(actor, { ...account, owner_id: otherId });
    expect(unknown).toMatchObject({ code: "invalid_input", issues: [{ path: "", message: 'Unrecognized key: "owner_id"' }] });
  });

  it("refuses text the database cannot store with its path, and records the input's size alone (FR-10, FR-55)", async () => {
    const made = await open();
    const unstorable = "Must hold no NUL character and no unpaired surrogate";
    // {"id":"a\u0000","version":1} is 28 bytes as JSON, and {"id":"\ud83d","version":1} 27.
    for (const [id, bytes] of [[`a${nul}`, 28], [high, 27]] as const) {
      const recorded = await added(async () => {
        expect(await deleteAccount(actor, { id, version: 1 })).toEqual({ ok: false, code: "invalid_input", version: null, issues: [{ path: "id", message: unstorable }], key: expect.any(String) });
      });
      expect(recorded).toMatchObject([{ command: "delete_account", refusal_code: "invalid_input", inputs: null, input_bytes: bytes, changes: [] }]);
    }
    const recorded = await added(async () => {
      expect(await createAccount(actor, { ...account, name: `Ahorros${nul}`, institution: `Entidad ${high}` })).toMatchObject({ code: "invalid_input", issues: [{ path: "name" }, { path: "institution" }] });
      expect(await updateAccount(actor, { id: made.id, version: 1, name: `Otra ${low}` })).toMatchObject({ code: "invalid_input", issues: [{ path: "name" }] });
      expect(await post(made.id, { description: `Almuerzo ${low}${high}`, notes: `Nota${nul}` })).toMatchObject({ code: "invalid_input", issues: [{ path: "description" }, { path: "notes" }] });
      // A string nested in the input is found by its whole path.
      const nested: Command<z.ZodObject> = { ...probe("nested", async () => {}), input: z.strictObject({ entries: z.array(z.strictObject({ note: z.string() })) }) };
      expect(await runWrite(actor, nested, { entries: [{ note: "Nota de prueba" }, { note: `Nota ${high}` }] })).toMatchObject({ code: "invalid_input", issues: [{ path: "entries.1.note", message: unstorable }] });
    });
    expect(recorded).toHaveLength(4);
    for (const call of recorded) expect(call).toMatchObject({ refusal_code: "invalid_input", inputs: null, input_bytes: expect.any(Number), changes: [] });
    expect(await stored(made.id)).toMatchObject({ name: "Ahorros de prueba", version: 1 });
  });

  it("records a refused actor's unstorable input by its size alone (FR-55)", async () => {
    // {"name":"Ahorros\u0000","institution":"Entidad de prueba","type":"SAVINGS","currency":"COP","balance_centavos":"5000000"}: 121 bytes.
    const recorded = await added(async () => {
      expect(await createAccount({ kind: "job", ownerId, ref: "ref-de-prueba" }, { ...account, name: `Ahorros${nul}` })).toEqual({ ok: false, code: "refused", version: null, key: expect.any(String) });
    });
    expect(recorded).toMatchObject([{ refusal_code: "refused", inputs: null, input_bytes: 121, changes: [] }]);
  });

  it("refuses an id over 25 characters, a digit string over 13 digits and a text over its maximum, each recorded (FR-10)", async () => {
    const made = await open();
    // {"id":"cccccccccccccccccccccccccc","version":1}: 47 bytes.
    const recorded = await added(async () => {
      expect(await deleteAccount(actor, { id: "c".repeat(26), version: 1 })).toMatchObject({ code: "invalid_input", issues: [{ path: "id" }] });
    });
    expect(recorded).toMatchObject([{ refusal_code: "invalid_input", inputs: null, input_bytes: 47, changes: [] }]);
    const more = await added(async () => {
      expect(await post(made.id, { amount_centavos: "1".repeat(14) })).toMatchObject({ code: "invalid_input", issues: [{ path: "amount_centavos" }] });
      expect(await post("c".repeat(26))).toMatchObject({ code: "invalid_input", issues: [{ path: "account_id" }] });
      expect(await createAccount(actor, { ...account, balance_centavos: `-${"9".repeat(14)}` })).toMatchObject({ code: "invalid_input", issues: [{ path: "balance_centavos" }] });
      expect(await updateAccount(actor, { id: made.id, version: 1, institution: "e".repeat(101) })).toMatchObject({ code: "invalid_input", issues: [{ path: "institution" }] });
      expect(await post(made.id, { description: "d".repeat(501) })).toMatchObject({ code: "invalid_input", issues: [{ path: "description" }] });
    });
    expect(more.map(({ refusal_code, inputs }) => [refusal_code, inputs])).toEqual(Array(5).fill(["invalid_input", null]));
    expect(await stored(made.id)).toMatchObject({ institution: "Entidad de prueba", version: 1 });
  });

  it("holds every command to its own fields, its schema strict or not (FR-5)", async () => {
    const loose: Command<z.ZodObject> = { ...probe("loose", async () => {}), input: z.looseObject({}) };
    expect(await runWrite(actor, loose, { owner_id: otherId })).toMatchObject({ code: "invalid_input" });
  });

  it("refuses a key that is not a UUID, and records the input's size alone", async () => {
    const recorded = await added(async () => {
      expect(await createAccount(actor, account, "clave")).toMatchObject({ code: "invalid_input", issues: [{ path: "key", message: "Must be a UUID" }] });
    });
    expect(recorded).toMatchObject([{ refusal_code: "invalid_input", inputs: null, input_bytes: expect.any(Number) }]);
  });

  it.each(["grant", "job", "system", "provisioning"] as const)("refuses a %s from a session's command, and records its validated inputs", async (kind) => {
    const recorded = await added(async () => {
      expect(await createAccount({ kind, ownerId, ref: "ref-de-prueba" }, account)).toEqual({ ok: false, code: "refused", version: null, key: expect.any(String) });
    });
    expect(recorded).toMatchObject([{ actor_kind: kind.toUpperCase(), actor_ref: "ref-de-prueba", refusal_code: "refused", inputs: account, input_bytes: null }]);
  });

  it("runs no query before startup installed the effect list", async () => {
    installEffects(undefined as never);
    expect(await added(() => expect(createAccount(actor, account)).rejects.toThrow("installed at startup"))).toEqual([]);
  });
});

describe("a one-use key (A7)", () => {
  const keyed = (name: string, key: string, by: typeof actor | typeof other = actor) => createAccount(by, { ...account, name }, key);

  it("answers a repeat with the first write, its record and current version, and writes nothing", async () => {
    const key = randomUUID();
    const first = applied(await keyed("Repetida de prueba", key));
    applied(await updateAccount(actor, { id: first.id, version: 1, name: "Repetida y editada" }));
    const recorded = await added(async () => {
      const repeat = applied(await keyed("Otra de prueba", key));
      expect(repeat).toEqual({ ok: true, writeId: first.writeId, id: first.id, version: 2, key: expect.any(String) });
      expect([key, first.key]).not.toContain(repeat.key);
    });
    expect(recorded).toEqual([]);
    expect((await callOf(first)).submission_key).toBe(key);
  });

  it("applies five submissions sent at once a single time", async () => {
    const key = randomUUID();
    const results = (await Promise.all(Array.from({ length: 5 }, () => keyed("Simultanea de prueba", key)))).map(applied);
    expect(new Set(results.map(({ writeId, id, version }) => `${writeId} ${id} ${version}`)).size).toBe(1);
    expect(new Set(results.map((result) => result.key)).size).toBe(5);
    expect(await admin.financialAccount.count({ where: { owner_id: ownerId, name: "Simultanea de prueba" } })).toBe(1);
    expect(await calls({ submission_key: key })).toHaveLength(1);
  });

  it("belongs to the command that used it, and runs nothing for another", async () => {
    const key = randomUUID();
    const first = applied(await keyed("Con clave de prueba", key));
    const recorded = await added(async () => {
      expect(await updateAccount(actor, { id: first.id, version: 1, name: "Otra de prueba" }, key)).toEqual({
        ok: false,
        code: "invalid_input",
        version: null,
        key: expect.any(String),
        issues: [{ path: "key", message: "Must be a key no other command has used" }],
      });
    });
    expect(recorded).toMatchObject([{ command: "update_account", refusal_code: "invalid_input", inputs: null, input_bytes: expect.any(Number), submission_key: null, changes: [] }]);
    expect(await stored(first.id)).toMatchObject({ name: "Con clave de prueba", version: 1 });
  });

  it("stays free after a refusal, and never answers another owner", async () => {
    const key = randomUUID();
    expect(await updateAccount(actor, { id: "missing", version: 1, name: "Otra de prueba" }, key)).toMatchObject({ code: "not_found" });
    const first = applied(await keyed("Liberada de prueba", key));
    const theirs = applied(await keyed("Ajena de prueba", key, other));
    expect(theirs.id).not.toBe(first.id);
    expect(await admin.financialAccount.findUnique({ where: { id: theirs.id } })).toMatchObject({ owner_id: otherId, name: "Ajena de prueba" });
  });
});

describe("contention", () => {
  // Commits another change to the account after the command read it, on its first attempts.
  const interrupted = (id: string, times: number, instants: Date[]) =>
    probe("interrupted", async (write) => {
      const row = await loadAccount(write, id);
      if (instants.push(write.at) <= times) await admin.financialAccount.update({ where: { id }, data: { institution: `Entidad ${instants.length}` } });
      await write.update("financialAccount", row, row.version, { name: "Al fin de prueba" });
    });

  it("runs the whole command again up to three times, at the same instant and with its key", async () => {
    const made = await open();
    const instants: Date[] = [];
    const key = randomUUID();
    const result = await runWrite(actor, interrupted(made.id, 3, instants), {}, key);
    expect(result).toMatchObject({ ok: true, version: 2 });
    expect(instants).toHaveLength(4);
    expect(new Set(instants.map(Number)).size).toBe(1);
    expect(await callOf(result)).toMatchObject({ called_at: instants[0], submission_key: key });
  });

  it("answers conflict after a fourth failure", async () => {
    const made = await open();
    const instants: Date[] = [];
    const recorded = await added(async () => {
      expect(await runWrite(actor, interrupted(made.id, 4, instants), {}, randomUUID())).toEqual({ ok: false, code: "conflict", version: 1, key: expect.any(String) });
    });
    expect(instants).toHaveLength(4);
    expect(recorded).toMatchObject([{ refusal_code: "conflict", submission_key: null, changes: [] }]);
    expect(await stored(made.id)).toMatchObject({ name: "Ahorros de prueba", version: 1 });
  });

  it("keeps no row of a kept table after a fourth failure, since the database rejected each attempt", async () => {
    const made = await open();
    const [instants, attempts]: [Date[], string[]] = [[], []];
    const interruptedAfterAnAttempt = probe("interrupted_after_an_attempt", async (write) => {
      const [attempt] = await write.create("accessAttempt", [{ source: "192.0.2.41", kind: "SIGN_IN", attempted_at: write.at }]);
      attempts.push(attempt!.id);
      await interrupted(made.id, 4, instants).run(write, {});
    });
    const recorded = await added(async () => expect(await runWrite(actor, interruptedAfterAnAttempt, {})).toMatchObject({ ok: false, code: "conflict" }));
    expect(attempts).toHaveLength(4);
    expect(await admin.accessAttempt.count({ where: { id: { in: attempts } } })).toBe(0);
    expect(recorded).toMatchObject([{ refusal_code: "conflict", changes: [] }]);
  });

  // Runs two commands whose first attempts wait for each other at meet().
  type Step = (write: Write, meet: () => Promise<void>) => Promise<void>;
  const together = async (...steps: [Step, Step]) => {
    let attempts = 0;
    let arrived = 0;
    let go = () => {};
    const both = new Promise<void>((resolve) => (go = resolve));
    const meet = () => {
      if (++arrived === 2) go();
      return both;
    };
    const runs = steps.map((step, n) => {
      const command = probe(`together_${n}`, async (write) => {
        attempts++;
        await step(write, meet);
      });
      return runWrite(actor, command, {});
    });
    return { results: await Promise.all(runs), attempts };
  };

  it("retries a failure raised at COMMIT", async () => {
    const made = await open();
    let attempts = 0;
    const late = probe("late", async (write) => {
      await write.update("financialAccount", await loadAccount(write, made.id), 1, { name: "Al cierre de prueba" });
      if (++attempts > 1) return;
      // A deferred trigger on this connection's temporary table, which Postgres runs only at COMMIT.
      await write.read.$queryRaw`create function pg_temp.late() returns trigger language plpgsql as 'begin raise exception using errcode = ''40001''; end'`;
      await write.read.$queryRaw`create temp table late (id int)`;
      await write.read.$queryRaw`create constraint trigger late after insert on late deferrable initially deferred for each row execute function pg_temp.late()`;
      // The raw SQL rule reads no table name, and this row goes with its table.
      // eslint-disable-next-line no-restricted-syntax
      await write.read.$queryRaw`insert into late values (1)`;
    });
    expect(await runWrite(actor, late, {})).toMatchObject({ ok: true, version: 2 });
    expect(attempts).toBe(2);
  });

  it("retries one of two commands that each changed what the other read", async () => {
    const [a, b] = [await open(), await open()];
    const skew = (target: string): Step => async (write, meet) => {
      const rows = await write.read.financialAccount.findMany({ where: { id: { in: [a.id, b.id] } } });
      await meet();
      const row = rows.find(({ id }) => id === target)!;
      await write.update("financialAccount", row, row.version, { name: "Cruzada de prueba" });
    };
    const { results, attempts } = await together(skew(a.id), skew(b.id));
    expect(results).toMatchObject([{ ok: true }, { ok: true }]);
    expect(attempts).toBeGreaterThan(2);
  });

  it("retries a deadlock", async () => {
    const [a, b] = [await open(), await open()];
    const cross = (ids: string[]): Step => async (write, meet) => {
      const [first, second] = [await loadAccount(write, ids[0]!), await loadAccount(write, ids[1]!)];
      await write.update("financialAccount", first, first.version, { name: "Bloqueada de prueba" });
      await meet();
      await write.update("financialAccount", second, second.version, { name: "Bloqueada de prueba" });
    };
    const { results, attempts } = await together(cross([a.id, b.id]), cross([b.id, a.id]));
    expect(results).toMatchObject([{ ok: true }, { ok: true }]);
    expect(attempts).toBeGreaterThan(2);
    expect([await stored(a.id), await stored(b.id)].map(({ version }) => version)).toEqual([3, 3]);
  });

  it("never makes two writes to unrelated records refuse each other", async () => {
    // Postgres scans a small table once it knows its size, for a foreign key's check too, and a scan
    // under SERIALIZABLE reads the other command's new rows.
    await admin.$executeRaw`analyze`;
    const separate: Step = async (write, meet) => {
      const [made] = await write.create("financialAccount", [{ name: "Aparte de prueba", institution: "Entidad de prueba", type: "SAVINGS", currency: "COP" }]);
      await meet();
      await insertTransactions(write, made!, [{ amount_centavos: 100n, direction: "DEBIT", description: "Aparte de prueba", transaction_date: "2026-03-10" as BusinessDate }]);
    };
    const { results, attempts } = await together(separate, separate);
    expect(results).toMatchObject([{ ok: true }, { ok: true }]);
    expect(attempts).toBe(2);
  });

  it.each(["40001", "40P01"])("retries SQLSTATE %s from a raw query, and throws any other", async (code) => {
    const made = await open();
    let attempts = 0;
    const raising = (sqlstate: string) =>
      probe("raising", async (write) => {
        if (++attempts === 1) {
          await write.read.$queryRaw`select set_config('probe.code', ${sqlstate}, true)`;
          await write.read.$queryRaw`do $$ begin raise exception 'prueba' using errcode = current_setting('probe.code'); end $$`;
        }
        await write.update("financialAccount", await loadAccount(write, made.id), 1, { name: "Tras el fallo" });
      });
    expect(await runWrite(actor, raising(code), {})).toMatchObject({ ok: true, version: 2 });
    expect(attempts).toBe(2);
    attempts = 0;
    await expect(runWrite(actor, raising("22012"), {})).rejects.toThrow();
    expect(attempts).toBe(1);
  });

  it("never both deletes an account and posts to it", async () => {
    const made = await open();
    const [removed, posted] = await Promise.all([deleteAccount(actor, { id: made.id, version: 1 }), post(made.id)]);
    expect([removed.ok, posted.ok].sort()).toEqual([false, true]);
    const { voided_at, transactions } = await admin.financialAccount.findUniqueOrThrow({ where: { id: made.id }, include: { transactions: true } });
    expect([voided_at !== null, transactions.length]).toEqual(removed.ok ? [true, 0] : [false, 1]);
  });

  it("outlasts a write that is still on its way to the disk, and gives its true answer", async () => {
    // Postgres holds each commit of this copy's connections for 50 ms, as a slow disk would.
    const slow = new URL(process.env.DATABASE_URL!);
    slow.searchParams.set("options", `${slow.searchParams.get("options")} -c commit_delay=50000 -c commit_siblings=0`);
    vi.stubEnv("DATABASE_URL", slow.href);
    vi.stubGlobal("prisma", undefined);
    vi.resetModules();
    const { db: slowDb } = await import("@/lib/db");
    const accounts = await import("@/lib/accounts/commands");
    const ledger = await import("@/lib/ledger/commands");
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    try {
      await Promise.all([1, 2].map(() => slowDb.$queryRaw`select 1 from pg_sleep(0.1)`));
      const made = await open();
      const entry = { account_id: made.id, amount_centavos: "1250000", type: "DEBIT", description: "Almuerzo de prueba", transaction_date: "2026-03-10" };
      const [removed, posted] = await Promise.all([accounts.deleteAccount(actor, { id: made.id, version: 1 }), ledger.createTransaction(actor, entry)]);
      if (removed.ok) expect(posted).toMatchObject({ code: "not_found" });
      else expect([posted.ok, removed.code]).toEqual([true, "refused"]);
    } finally {
      await slowDb.$disconnect();
    }
  });

  it("waits for a free connection while every one is held", { timeout: 15_000 }, async () => {
    const held = Promise.all(Array.from({ length: 10 }, () => db.$queryRaw`select 1 from pg_sleep(3)`));
    await new Promise((resolve) => setTimeout(resolve, 200));
    const started = performance.now();
    expect(await createAccount(actor, { ...account, name: "En espera de prueba" })).toMatchObject({ ok: true });
    // Past the 2 seconds Prisma waits by default.
    expect(performance.now() - started).toBeGreaterThan(2_000);
    await held;
  });

  it("rolls back and throws past 30 seconds in one attempt", async () => {
    const made = await open();
    const slow = probe("slow", async (write) => {
      await write.update("financialAccount", await loadAccount(write, made.id), 1, { name: "Tarde de prueba" });
      await write.read.$queryRaw`select 1 from pg_sleep(0.6)`;
      await write.update("financialAccount", await loadAccount(write, made.id), 2, { name: "Muy tarde de prueba" });
    });
    expect(await runWrite(actor, slow, {})).toMatchObject({ ok: true, version: 3 });
    await admin.financialAccount.update({ where: { id: made.id }, data: { name: "Ahorros de prueba", version: 1 } });
    // Only a timer of exactly 30 seconds, the limit's, runs early: after 0.3, inside the sleep.
    const { setTimeout: start } = globalThis;
    const early = vi.spyOn(globalThis, "setTimeout").mockImplementation(((run: () => void, ms?: number) => start(run, ms === 30_000 ? 300 : ms)) as typeof setTimeout);
    try {
      expect(await added(() => expect(runWrite(actor, slow, {})).rejects.toMatchObject({ code: "P2028" }))).toEqual([]);
    } finally {
      early.mockRestore();
    }
    expect(await stored(made.id)).toMatchObject({ name: "Ahorros de prueba", version: 1 });
  });
});

describe("the post-write effects", () => {
  it("run once each, in the list's order, each seeing the changes before it, and mark their own", async () => {
    const seen: string[] = [];
    const effect =
      (name: string): Effect =>
      async (write) => {
        seen.push(`${name} sees ${write.changes.length}`);
        const row = await loadAccount(write, write.changes[0]!.record_id);
        await write.update("financialAccount", row, row.version, { institution: name });
      };
    installEffects(["planning", "import", "review", "alerts"].map(effect));
    const made = await open();
    expect(seen).toEqual(["planning sees 2", "import sees 3", "review sees 4", "alerts sees 5"]);
    expect(made.version).toBe(5);
    const { changes } = await callOf(made);
    expect(changes.map(({ is_effect, version }) => `${is_effect} ${version}`)).toEqual(["false 1", "false 1", "true 2", "true 3", "true 4", "true 5"]);
    expect(changes[5]).toMatchObject({ before: { institution: "review" }, after: { institution: "alerts" } });
  });

  it("reach a write that runs through another copy of lib/db, on the one shared client", async () => {
    const ran = vi.fn(async () => {});
    vi.resetModules();
    const copy = await import("@/lib/db");
    expect(copy.installEffects).not.toBe(installEffects);
    copy.installEffects([ran]);
    await open();
    expect(ran).toHaveBeenCalledTimes(1);
    expect(copy.db).toBe(db);
  });
});

describe("an account's rules", () => {
  it("voids a deleted account, gone from every read and balance", async () => {
    const made = await open();
    const removed = await deleteAccount(actor, { id: made.id, version: 1 });
    expect(removed).toMatchObject({ ok: true, id: made.id, version: 2 });
    const { called_at, changes } = await callOf(removed);
    expect((await stored(made.id)).voided_at).toEqual(called_at);
    expect(changes).toMatchObject([{ before: { voided_at: null }, after: { voided_at: called_at.toISOString() } }]);
    await expect(findAccount(made.id, ownerId)).rejects.toMatchObject({ code: "not_found" });
    expect((await listAccounts(ownerId)).items.map(({ id }) => id)).not.toContain(made.id);
    expect((await balances(ownerId)).has(made.id)).toBe(false);
  });

  it("keeps an account with transactions, voided ones included, and its type", async () => {
    const made = await open();
    const posted = applied(await post(made.id));
    await admin.transaction.update({ where: { id: posted.id }, data: { voided_at: new Date("2026-03-11T15:00:00.000Z") } });
    expect(await deleteAccount(actor, { id: made.id, version: 1 })).toEqual({ ok: false, code: "refused", version: 1, key: expect.any(String) });
    expect(await updateAccount(actor, { id: made.id, version: 1, type: "CHECKING" })).toMatchObject({ code: "refused", version: 1 });
    // Its own type again is no new type.
    expect(await updateAccount(actor, { id: made.id, version: 1, type: "SAVINGS", name: "Con historia de prueba" })).toMatchObject({ ok: true, version: 2 });
    const empty = await open();
    expect(await updateAccount(actor, { id: empty.id, version: 1, type: "CHECKING" })).toMatchObject({ ok: true, version: 2 });
  });
});

describe("the roles (AD-30)", () => {
  const runtime = new pg.Client({ connectionString: process.env.DATABASE_URL });
  const migration = new pg.Client({ connectionString: migrationUrl });
  beforeAll(() => Promise.all([runtime.connect(), migration.connect()]));
  afterAll(() => Promise.all([runtime.end(), migration.end()]));

  it("runs the app as a group role with no login and no password", async () => {
    expect(await db.$queryRaw`select current_user::text as role`).toEqual([{ role: "cuatro_finance_runtime" }]);
    const { rows } = await migration.query("select rolcanlogin, rolsuper, rolcreaterole, rolpassword from pg_authid where rolname = 'cuatro_finance_runtime'");
    expect(rows).toEqual([{ rolcanlogin: false, rolsuper: false, rolcreaterole: false, rolpassword: null }]);
  });

  it.each([
    ["audit_calls", "command"],
    ["audit_changes", "table_name"],
    ["access_attempts", "source"],
    ["security_events", "attempt_id"],
  ])("only reads and adds to %s", async (table, column) => {
    await expect(runtime.query(`select count(*) from ${table}`)).resolves.toMatchObject({ rowCount: 1 });
    for (const statement of [`update ${table} set ${column} = 'x'`, `delete from ${table}`, `truncate ${table}`, `select 1 from ${table} for update`]) {
      await expect(runtime.query(statement), statement).rejects.toMatchObject({ code: "42501" });
    }
  });

  it("keeps an audit call's owner, whose id never changes", async () => {
    await deleteAccount(other, { id: "missing", version: 1 });
    const call = await admin.auditCall.findFirstOrThrow({ where: { owner_id: otherId } });
    // PostgreSQL 18 reports a refused RESTRICT action as restrict_violation (23001), and 17 as foreign_key_violation (23503).
    await expect(runtime.query(`update auth_user set id = 'int-owner-2-8-moved' where id = $1`, [otherId])).rejects.toMatchObject({
      code: expect.stringMatching(/^23(?:001|503)$/),
      constraint: "audit_calls_owner_id_fkey",
    });
    expect(await admin.auditCall.findUniqueOrThrow({ where: { id: call.id } })).toEqual(call);
  });

  it("keeps the owner of an access attempt and of a security event, whose id never changes", async () => {
    const at = new Date("2026-03-11T15:00:00.000Z");
    await admin.user.createMany({
      data: [
        { id: attemptOwnerId, name: "Valeria Prueba", email: "valeria.intento.2-10@example.test" },
        { id: eventOwnerId, name: "Valeria Prueba", email: "valeria.evento.2-10@example.test" },
      ],
    });
    // Each owner's one row, so the refusal names that row's key alone.
    await admin.accessAttempt.create({ data: { owner_id: attemptOwnerId, source: "192.0.2.42", kind: "SIGN_IN", attempted_at: at } });
    await admin.securityEvent.create({ data: { owner_id: eventOwnerId, kind: "SIGN_IN", outcome: "REFUSED", occurred_at: at } });
    for (const [owner, constraint] of [
      [attemptOwnerId, "access_attempts_owner_id_fkey"],
      [eventOwnerId, "security_events_owner_id_fkey"],
    ] as const) {
      // PostgreSQL 18 reports a refused RESTRICT action as restrict_violation (23001), and 17 as foreign_key_violation (23503).
      await expect(runtime.query(`update auth_user set id = $2 where id = $1`, [owner, `${owner}-moved`]), constraint).rejects.toMatchObject({
        code: expect.stringMatching(/^23(?:001|503)$/),
        constraint,
      });
    }
  });

  it("refuses each case its constraints exist for", async () => {
    await runtime.query("begin");
    try {
      // A failed statement aborts the transaction, so each runs behind its own savepoint.
      const refused = async (values: string, constraint: string) => {
        await runtime.query("savepoint refused");
        const call = `insert into audit_calls (id, owner_id, actor_kind, command, called_at, inputs, input_bytes, refusal_code, submission_key)
          values ('int-call-2-8', '${ownerId}', 'SESSION', 'probe', '2026-03-11 15:00:00+00', ${values})`;
        await expect(runtime.query(call), values).rejects.toMatchObject({ code: "23514", constraint });
        await runtime.query("rollback to savepoint refused");
      };
      // FR-55: the validated inputs, or the size alone.
      await refused("'{}', 2, null, null", "audit_calls_inputs_check");
      await refused("null, null, 'refused', null", "audit_calls_inputs_check");
      // A7: only an applied call keeps a key, and an applied call has its inputs.
      await refused(`'{}', null, 'refused', '${randomUUID()}'`, "audit_calls_refusal_check");
      await refused("null, 2, null, null", "audit_calls_refusal_check");
    } finally {
      await runtime.query("rollback");
    }
  });

  it("deletes only from better-auth's tables, and takes no more on a later table", async () => {
    const granted = async (privilege: string) =>
      (
        await migration.query<{ name: string }>(
          `select c.relname::text as name from pg_class c
           where c.relnamespace = 'public'::regnamespace and c.relkind = 'r' and c.relname <> '_prisma_migrations'
             and has_table_privilege('cuatro_finance_runtime', c.oid, $1)`,
          [privilege],
        )
      ).rows
        .map(({ name }) => name)
        .sort();
    const auth = ["auth_account", "auth_session", "auth_two_factor", "auth_user", "auth_verification"];
    expect(await granted("DELETE")).toEqual(auth);
    expect(await granted("TRUNCATE")).toEqual([]);
    await migration.query("begin");
    try {
      await migration.query("create table later_probe (id text)");
      expect(await granted("INSERT")).toContain("later_probe");
      expect(await granted("UPDATE")).toContain("later_probe");
      expect(await granted("DELETE")).toEqual(auth);
    } finally {
      await migration.query("rollback");
    }
  });
});

describe("unrelated writes", () => {
  beforeAll(async () => {
    await admin.$executeRaw`analyze`;
    // The pool's ten connections open first, so the ten writes start together.
    await Promise.all(Array.from({ length: 10 }, () => db.$queryRaw`select 1 from pg_sleep(0.1)`));
  });

  it("all apply, ten at once", async () => {
    const results = await Promise.all(Array.from({ length: 10 }, (_, n) => createAccount(actor, { ...account, name: `Aparte de prueba ${n}` })));
    expect(results.map(({ ok }) => ok)).toEqual(Array(10).fill(true));
  });

  it("apply beside a 5.000-row batch, posted and then voided row by row, each within the limit", { timeout: 90_000 }, async () => {
    const made = await open();
    // Runs the batch with one unrelated write after another beside it, and returns its result.
    const beside = async (batch: Promise<WriteResult>) => {
      let running = true;
      const ended = batch.finally(() => (running = false));
      let writes = 0;
      while (running) {
        await open({ name: `Al lado de prueba ${writes}` });
        writes++;
      }
      expect(writes).toBeGreaterThan(0);
      return applied(await ended);
    };
    const rows = Array.from({ length: 5_000 }, (_, n) => ({
      amount_centavos: 100n,
      direction: "DEBIT" as const,
      description: `Fila de prueba ${n}`,
      transaction_date: "2026-03-10" as BusinessDate,
    }));
    const posted = await beside(runWrite(actor, probe("batch_post", async (write) => insertTransactions(write, await loadAccount(write, made.id), rows)), {}));
    expect(await admin.auditChange.count({ where: { call_id: posted.writeId, account_id: made.id } })).toBe(5_000);
    // 50.000,00 less 5.000 times 1,00.
    expect((await balances(ownerId)).get(made.id)).toBe(4_500_000n);

    const voided = await beside(
      runWrite(
        actor,
        probe("batch_void", async (write) => {
          for (const row of await write.read.transaction.findMany({ where: { owner_id: ownerId, account_id: made.id } })) {
            await write.update("transaction", row, row.version, { voided_at: write.at });
          }
        }),
        {},
      ),
    );
    expect(await admin.auditChange.count({ where: { call_id: voided.writeId, account_id: made.id, version: 2 } })).toBe(5_000);
    expect((await balances(ownerId)).get(made.id)).toBe(5_000_000n);
  });
});
