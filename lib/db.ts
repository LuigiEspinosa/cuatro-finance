import { randomUUID } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import { PrismaPg } from "@prisma/adapter-pg";
import { z } from "zod";
import { Prisma, PrismaClient, type ActorKind } from "@/generated/prisma/client";
import type { BusinessDate } from "@/lib/core/dates";
import { Refusal, type ErrorCode } from "@/lib/core/errors";
import { storable } from "@/lib/core/text";

// Next bundles a copy of this module per entry, so what a process shares sits on globalThis: its
// one client and the effect list its startup installed.
const shared = globalThis as unknown as { prisma?: PrismaClient; effects?: readonly Effect[] };

function createPrismaClient() {
  // AD-8: a UTC session, so every timestamptz value reads and writes as its UTC instant.
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL!, options: "-c TimeZone=UTC" });
  return new PrismaClient({ adapter });
}

// The one writing client, never exported: every other file gets it typed for reads only (AD-3).
const client = (shared.prisma ??= createPrismaClient());

type Reads = "findUnique" | "findUniqueOrThrow" | "findFirst" | "findFirstOrThrow" | "findMany" | "count" | "aggregate" | "groupBy";
export type Reader = { [M in Uncapitalize<Prisma.ModelName>]: Pick<Prisma.TransactionClient[M], Reads> } & Pick<Prisma.TransactionClient, "$queryRaw">;
// better-auth's adapter is AD-3's one named exception: it writes its own tables through this client.
export const db: Reader & Pick<PrismaClient, "$disconnect"> = client;

// AD-8: a DATE column travels as the UTC midnight of its calendar date. Only lib/db converts.
export const toDateColumn = (date: BusinessDate): Date => new Date(`${date}T00:00:00.000Z`);
export const fromDateColumn = (column: Date): BusinessDate => column.toISOString().slice(0, 10) as BusinessDate;

// ---- The one write path (AD-3) ----

// Every table a command writes, by Prisma model: its name in the audit, each NUMERIC column's scale,
// and whether the rows a refused command created stay, kept with its call (AD-3).
const audited = {
  financialAccount: { table: "accounts", scales: { uvr_balance: 6 } },
  openingValue: { table: "opening_values", scales: { quantity: 18 } },
  transaction: { table: "transactions", scales: {} },
  // FR-64: a refused attempt keeps its count and its LIMITED event.
  accessAttempt: { table: "access_attempts", scales: {}, kept: true },
  securityEvent: { table: "security_events", scales: {}, kept: true },
} as const satisfies Partial<Record<Uncapitalize<Prisma.ModelName>, { table: string; scales: Record<string, number>; kept?: true }>>;
type Model = keyof typeof audited;
type Tx = Prisma.TransactionClient;
type Row<M extends Model> = Prisma.Result<Tx[M], object, "findFirstOrThrow">;
type NewRow<M extends Model> = Omit<
  Exclude<Prisma.Args<Tx[M], "createMany">["data"], readonly unknown[]>,
  "id" | "owner_id" | "version" | "voided_at"
>;
// A record never changes its account or its currency (AD-13), nor its creation instant.
type Edit<M extends Model> = Partial<Omit<NewRow<M>, "account_id" | "currency" | "created_at" | "imported_at">> & { voided_at?: Date | null };

type Columns = Record<string, unknown> & { id: string; version: number };
type Delegate = {
  findFirst(args: object): Promise<Columns | null>;
  createMany(args: object): Promise<unknown>;
  createManyAndReturn(args: object): Promise<Columns[]>;
  updateManyAndReturn(args: object): Promise<Columns[]>;
};
export type Values = Record<string, string | null>;

// What the call and the change row already carry, and bookkeeping, which never advances a version.
const unaudited = new Set(["id", "owner_id", "version", "created_at", "updated_at", "imported_at"]);

// A column's canonical text: a DATE as yyyy-mm-dd, an instant as ISO, a NUMERIC at its column's scale.
function canonical(model: Model, column: string, value: unknown): string | null {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return column.endsWith("_date") ? fromDateColumn(value) : value.toISOString();
  if (!Prisma.Decimal.isDecimal(value)) return String(value);
  const scale = (audited[model].scales as Record<string, number>)[column];
  if (scale === undefined) throw new Error(`${audited[model].table}.${column} has no scale in lib/db's audited tables.`);
  return value.toFixed(scale);
}
const valuesOf = (model: Model, row: Columns, names = Object.keys(row)): Values =>
  Object.fromEntries(names.filter((name) => !unaudited.has(name)).map((name) => [name, canonical(model, name, row[name])]));

// A6: the record's current version and values, and the write call that set them.
class Conflict extends Refusal {
  constructor(readonly found: { version: number; changedBy: string | null; current: Values }) {
    super("conflict");
  }
}

type Change = Omit<Prisma.AuditChangeCreateManyInput, "call_id">;
// A row of a kept table the attempt created, with its audit change.
type Kept = { model: Model; row: Columns; change: Change };
// What one attempt did, kept outside the handle so that a command cannot set it.
type Attempt = { changes: Change[]; target: Columns | null; inEffect: boolean; kept: Kept[] };

// The handle every repository write function takes. Only runWrite constructs one, and it is exported
// as a type only, so no other caller has one, and what it writes is always audited.
class Write {
  readonly #tx: Tx;
  readonly #attempt: Attempt;
  constructor(tx: Tx, attempt: Attempt, readonly actor: Actor, readonly at: Date) {
    this.#tx = tx;
    this.#attempt = attempt;
  }
  get read(): Reader {
    return this.#tx;
  }
  get changes(): readonly Change[] {
    return this.#attempt.changes;
  }
  #delegate(model: Model): Delegate {
    return this.#tx[model] as unknown as Delegate;
  }
  // FR-4: a missing record and another owner's get one and the same not_found.
  async load<M extends Model>(model: M, id: string): Promise<Row<M>> {
    const row = await this.#delegate(model).findFirst({ where: { id, owner_id: this.actor.ownerId } });
    if (!row) throw new Refusal("not_found");
    this.#attempt.target ??= row;
    return row as Row<M>;
  }
  async create<M extends Model>(model: M, rows: NewRow<M>[]): Promise<Row<M>[]> {
    const created = await this.#delegate(model).createManyAndReturn({ data: rows.map((row) => ({ ...row, owner_id: this.actor.ownerId })) });
    for (const row of created) {
      const change = this.#record(model, null, row, valuesOf(model, row));
      if ("kept" in audited[model]) this.#attempt.kept.push({ model, row, change });
    }
    return created as Row<M>[];
  }
  // FR-4, A6: the one statement that changes the record checks its owner and the version the caller
  // read. row gives the audit its before values, so it must be the record at that same version.
  async update<M extends Model>(model: M, row: Row<M>, version: number, data: Edit<M>): Promise<Row<M>> {
    const before = row as Columns;
    const edited = Object.entries(data).flatMap(([name, value]) => (value === undefined || unaudited.has(name) ? [] : [name]));
    const [after] =
      before.version === version
        ? await this.#delegate(model).updateManyAndReturn({
            where: { id: before.id, owner_id: this.actor.ownerId, version },
            data: edited.length > 0 ? { ...data, version: { increment: 1 } } : data,
          })
        : [];
    if (!after) {
      const current = (await this.load(model, before.id)) as Columns;
      const change = await this.#tx.auditChange.findFirst({ where: { record_id: current.id, version: current.version }, select: { call_id: true } });
      throw new Conflict({ version: current.version, changedBy: change?.call_id ?? null, current: valuesOf(model, current) });
    }
    if (edited.length > 0) {
      const changed = edited.filter((name) => canonical(model, name, before[name]) !== canonical(model, name, after[name]));
      this.#record(model, before, after, valuesOf(model, after, changed), valuesOf(model, before, changed));
    }
    return after as Row<M>;
  }
  #record(model: Model, before: Columns | null, after: Columns, values: Values, old?: Values): Change {
    // Both placement dates are the transaction's own date until Epic 12 clears rows.
    const placed = (row: Columns | null) => (model === "transaction" && row ? (row.transaction_date as Date) : null);
    const change: Change = {
      position: this.#attempt.changes.length,
      table_name: audited[model].table,
      record_id: after.id,
      // A row without a version, an insert-only table's, is at version 1.
      version: after.version ?? 1,
      before: old,
      after: values,
      is_effect: this.#attempt.inEffect,
      account_id: model === "transaction" ? (after.account_id as string) : null,
      placement_date_before: placed(before),
      placement_date_after: placed(after),
    };
    this.#attempt.changes.push(change);
    return change;
  }
}
export type { Write };

// AD-3: who writes, minted by the entry point and never read from input: the guard's session or
// grant, the runner's job, a system actor, or a host command's provisioning actor. ref is the
// grant's id, the job's name, or the system actor's key.
export type Actor = { kind: Lowercase<ActorKind>; ownerId: string; ref?: string };
export type Command<Input extends z.ZodObject> = {
  name: string;
  actors: readonly Actor["kind"][];
  input: Input;
  run(write: Write, input: z.output<Input>): Promise<void>;
};
// An effect computes its target state from the records and writes only the difference.
export type Effect = (write: Write) => Promise<void>;
export type Issue = { path: string; message: string };
// Every result carries a fresh one-use key and its target's current version (A7, AD-3).
export type WriteResult = { key: string } & (
  | { ok: true; writeId: string; id: string; version: number }
  | { ok: false; code: ErrorCode; version: number | null; issues?: Issue[]; changedBy?: string | null; current?: Values }
);

export const installEffects = (effects: readonly Effect[]): void => {
  shared.effects = effects;
};

const retries = 3;
// Per attempt; Stories 8.4 and 12.3 set it from their measured worst case (NFR-9).
const timeLimitMs = 30_000;

// A serialization failure or a deadlock. The SQLSTATE sits in the driver's cause: on the error itself
// at COMMIT, and under meta from a model query or a raw one.
const mustRetry = (error: unknown): boolean => {
  type Caused = { cause?: { originalCode?: string } };
  const { cause, meta } = error as Caused & { meta?: { driverAdapterError?: Caused } };
  return ["40001", "40P01"].includes(cause?.originalCode ?? meta?.driverAdapterError?.cause?.originalCode ?? "");
};
const toJson = (value: unknown): string => JSON.stringify(value, (_, part: unknown) => (typeof part === "bigint" ? part.toString() : part)) ?? "";

// FR-10: each string of the parsed input that the database cannot store, by its path.
function unstorable(value: unknown, path: string[] = []): Issue[] {
  if (typeof value === "string") return storable(value) ? [] : [{ path: path.join("."), message: "Must hold no NUL character and no unpaired surrogate" }];
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, part]) => unstorable(part, [...path, key]));
}

// A7: a repeated key answers with the first write call and its record, whose newest change holds
// its current version, and writes nothing. Another command's key answers nothing.
async function repeated(tx: Tx, owner_id: string, command: string, submission_key: string): Promise<WriteResult | null> {
  const first = await tx.auditCall.findFirstOrThrow({
    where: { owner_id, submission_key },
    select: { id: true, command: true, changes: { where: { position: 0 }, select: { record_id: true } } },
  });
  if (first.command !== command) return null;
  // A call keeps its key only once applied, so it has a first change.
  const { record_id } = first.changes[0]!;
  const { version } = await tx.auditChange.findFirstOrThrow({ where: { record_id }, orderBy: { version: "desc" }, select: { version: true } });
  return { ok: true, writeId: first.id, id: record_id, version, key: randomUUID() };
}

export async function runWrite<Input extends z.ZodObject>(actor: Actor, command: Command<Input>, input: unknown, key?: string): Promise<WriteResult> {
  const effects = shared.effects;
  if (!effects) throw new Error("runWrite needs the post-write effect list installed at startup (AD-3).");
  const at = new Date(); // the one clock read of the write call
  const call = { owner_id: actor.ownerId, actor_kind: actor.kind.toUpperCase() as ActorKind, actor_ref: actor.ref, command: command.name, called_at: at };
  const parsed = command.input.strict().safeParse(input); // FR-5: no command can forget it
  // FR-10: text the database cannot store is invalid input too, so every command refuses it.
  const issues = parsed.success ? unstorable(parsed.data) : parsed.error.issues.map(({ path, message }) => ({ path: path.join("."), message }));
  const inputs = issues.length === 0 ? (JSON.parse(toJson(parsed.data)) as Prisma.InputJsonObject) : undefined;

  // A refusal's call, in a transaction of its own and without the key, which stays free. Input that
  // was refused as invalid leaves its size and never its content (FR-55). The rows of a kept table
  // the refused command created go in again beside the call, each with its audit change (AD-3).
  const refuse = async (
    code: ErrorCode,
    found: { version?: number; issues?: Issue[]; changedBy?: string | null; current?: Values } = {},
    kept: Kept[] = [],
  ): Promise<WriteResult> => {
    const recorded = code !== "invalid_input" && inputs ? { inputs } : { input_bytes: Buffer.byteLength(toJson(input)) };
    await client.$transaction(
      async (tx) => {
        const { id } = await tx.auditCall.create({ data: { ...call, ...recorded, refusal_code: code }, select: { id: true } });
        for (const { model, row } of kept) await (tx[model] as unknown as Delegate).createMany({ data: [row] });
        await tx.auditChange.createMany({ data: kept.map(({ change }, position) => ({ ...change, position, call_id: id })) });
      },
      { maxWait: timeLimitMs, timeout: timeLimitMs },
    );
    return { ok: false, code, key: randomUUID(), ...found, version: found.version ?? null };
  };
  if (!command.actors.includes(actor.kind)) return refuse("refused");
  if (issues.length > 0) return refuse("invalid_input", { issues });
  if (key !== undefined && !z.uuid().safeParse(key).success) return refuse("invalid_input", { issues: [{ path: "key", message: "Must be a UUID" }] });

  for (let retry = 0; ; retry++) {
    const attempt: Attempt = { changes: [], target: null, inEffect: false, kept: [] };
    try {
      const result = await client.$transaction(
        async (tx): Promise<WriteResult | null> => {
          // SERIALIZABLE locks a whole table that a statement scans, and Postgres scans a small one even for
          // a foreign key's check, so writes to unrelated records would refuse each other. An index
          // lookup locks only what it reads.
          await tx.$executeRaw`set local enable_seqscan = off`;
          // The key goes in first: a duplicate running beside this one waits here, fails with 40001, and
          // finds the first call on its retry. Only a repeat reads the audit tables back.
          const [row] = await tx.auditCall.createManyAndReturn({ data: [{ ...call, inputs, submission_key: key }], skipDuplicates: true, select: { id: true } });
          if (!row) return repeated(tx, actor.ownerId, command.name, key!); // only a key conflicts
          const write = new Write(tx, attempt, actor, at);
          await command.run(write, parsed.data as z.output<Input>);
          attempt.inEffect = true;
          for (const effect of effects) await effect(write);
          const [first] = attempt.changes;
          if (!first) throw new Error(`${command.name} changed no record.`);
          await tx.auditChange.createMany({ data: attempt.changes.map((change) => ({ ...change, call_id: row.id })) });
          const { version } = attempt.changes.findLast(({ record_id }) => record_id === first.record_id)!;
          return { ok: true, writeId: row.id, id: first.record_id, version, key: randomUUID() };
        },
        // maxWait is the wait for a free connection, which a batch on another one must not turn into a failure.
        { isolationLevel: "Serializable", maxWait: timeLimitMs, timeout: timeLimitMs },
      );
      return result ?? refuse("invalid_input", { issues: [{ path: "key", message: "Must be a key no other command has used" }] });
    } catch (error) {
      if (error instanceof Conflict) return refuse("conflict", error.found, attempt.kept);
      // One and the same not_found, whatever was read before it (FR-4).
      if (error instanceof Refusal) return refuse(error.code, error.code === "not_found" ? {} : { version: attempt.target?.version }, attempt.kept);
      if (!mustRetry(error)) throw error;
      // Only a command's own refusal keeps rows: a transaction the database rejected keeps none.
      if (retry === retries) return refuse("conflict", { version: attempt.target?.version });
      // The write it met may still be on its way to the disk, and refuses every attempt until it is there.
      await wait(50 * 2 ** retry);
    }
  }
}
