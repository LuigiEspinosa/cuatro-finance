import { spawn, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { admin, removeOwners } from "@/lib/db/__tests__/roles";
import { auth } from "@/lib/access/auth";
import { provisionOwner } from "@/lib/access/provision";
import { db } from "@/lib/db";
import { installEffects } from "@/lib/ops/effects";

// FR-2, AD-3, AD-16: the provisioning command against a real database, as the runtime role (AD-30).
// The owner is fictional, her password is made per run, and her rows go after it.
const email = "valeria.titular.2-14@example.test";
const password = randomBytes(18).toString("base64url");
let ownerId = "";

// What the owner's rows count, so a refused run can be shown to write nothing.
const counts = async () => ({
  users: await admin.user.count(),
  accounts: await admin.account.count(),
  calls: await admin.auditCall.count(),
  changes: await admin.auditChange.count(),
  events: await admin.securityEvent.count(),
});

// The process's effect list, as the host entry installs it.
beforeAll(() => installEffects());

afterAll(async () => {
  try {
    if (ownerId) {
      // The sign-in's session goes with her by cascade; a trusted device would be a verification row.
      await admin.verification.deleteMany({ where: { value: ownerId } });
      await removeOwners([ownerId]);
    }
  } finally {
    await db.$disconnect();
  }
});

// The host entry, run with tsx as pnpm provision-owner runs it, from a folder whose .env.local alone
// holds the database address and with NODE_ENV unset, so the address reaches lib/db only through the
// entry's first import; the write needs the effects it installs. Each run has a timeout under the test's.
describe("the host entry", { timeout: 120_000 }, () => {
  const root = fileURLToPath(new URL("../", import.meta.url));
  const entry = [createRequire(import.meta.url).resolve("tsx/cli"), "--tsconfig", join(root, "tsconfig.json"), join(root, "prisma/provision-owner.ts")];
  const folder = mkdtempSync(join(tmpdir(), "titular-prueba-"));
  // spawn passes on no variable whose value is undefined.
  const env = { ...process.env, NODE_ENV: undefined, DATABASE_URL: undefined } as unknown as NodeJS.ProcessEnv;
  const terminalEmail = "valeria.terminal.2-14@example.test";

  beforeAll(() => {
    writeFileSync(join(folder, ".env.local"), `DATABASE_URL="${process.env.DATABASE_URL}"\n`);
  });
  afterAll(async () => {
    try {
      const owners = await admin.user.findMany({ where: { email: terminalEmail }, select: { id: true } });
      await removeOwners(owners.map(({ id }) => id));
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  });

  it("refuses with stdin a pipe, before reading anything", async () => {
    const run = spawnSync(process.execPath, entry, { cwd: folder, env, input: "", encoding: "utf8", timeout: 90_000 });
    expect([run.status, run.stdout, run.stderr]).toEqual([1, "Este comando necesita una terminal interactiva; no se leyó nada.\n", ""]);
    expect(await admin.user.count()).toBe(0);
  });

  it("makes the owner at a terminal, each answer typed once its prompt shows", async () => {
    const typed = randomBytes(18).toString("base64url");
    // stdin marked as a terminal before the entry loads.
    const terminal = `--import=data:text/javascript,${encodeURIComponent("Object.defineProperty(process.stdin,'isTTY',{value:true})")}`;
    const child = spawn(process.execPath, entry, { cwd: folder, env: { ...env, NODE_OPTIONS: terminal }, timeout: 90_000 });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk: Buffer) => (stdout += chunk.toString()));
    child.stderr.on("data", (chunk: Buffer) => (stderr += chunk.toString()));
    const exit = new Promise<number | null>((done) => child.on("close", (code) => done(code)));
    for (const [prompt, answer] of [
      ["Correo del titular: ", terminalEmail],
      ["Contraseña: ", typed],
      ["Repite la contraseña: ", typed],
    ]) {
      await vi.waitFor(() => expect(stdout).toContain(prompt), { timeout: 60_000, interval: 50 });
      child.stdin.write(`${answer}\n`);
    }
    expect(await exit).toBe(0);
    expect(stderr).toBe("");
    expect(stdout.split("\n").at(-2)).toBe("Se creó la cuenta del titular. Inicia sesión y configura TOTP.");
    expect(stdout).not.toContain(typed);
    expect(stdout).not.toContain('{"event"');
    expect(await admin.securityEvent.findMany({ where: { kind: "PROVISIONING" }, select: { outcome: true } })).toEqual([{ outcome: "ACCEPTED" }]);
  });
});

describe("the provisioning command", { timeout: 60_000 }, () => {
  it("makes the one owner and records the provisioning, writing nothing to stdout or stderr", async () => {
    // Spies that only record, to prove the run writes to neither stream (AD-16, NFR-7).
    const stdout = vi.spyOn(process.stdout, "write");
    const stderr = vi.spyOn(process.stderr, "write");
    // Read before the spies go: restoring one clears its calls.
    let written: unknown[] = [];
    const result = await provisionOwner(email, password).finally(() => {
      written = [...stdout.mock.calls, ...stderr.mock.calls];
      stdout.mockRestore();
      stderr.mockRestore();
    });
    expect(written).toEqual([]);
    if (!result.ok) throw new Error(`The provisioning was refused: ${result.code}`);
    ownerId = result.ownerId;

    expect(await admin.user.findMany({ select: { id: true, email: true, name: true, emailVerified: true } })).toEqual([
      { id: ownerId, email, name: "Titular", emailVerified: false },
    ]);
    const accounts = await admin.account.findMany({ where: { userId: ownerId }, select: { providerId: true, accountId: true, password: true } });
    expect(accounts).toEqual([{ providerId: "credential", accountId: ownerId, password: expect.stringMatching(/^[0-9a-f]+:[0-9a-f]+$/) }]);
    expect(accounts[0]!.password).not.toContain(password);

    const events = await admin.securityEvent.findMany({ where: { owner_id: ownerId } });
    expect(events).toEqual([{ id: expect.any(String), owner_id: ownerId, kind: "PROVISIONING", outcome: "ACCEPTED", attempt_id: null, occurred_at: expect.any(Date) }]);
    const calls = await admin.auditCall.findMany({ where: { owner_id: ownerId }, include: { changes: true } });
    expect(calls).toMatchObject([
      {
        actor_kind: "PROVISIONING",
        actor_ref: null,
        command: "provision_owner",
        inputs: {},
        refusal_code: null,
        changes: [{ position: 0, table_name: "security_events", record_id: events[0]!.id, version: 1, is_effect: false }],
      },
    ]);
    expect(calls[0]!.called_at).toEqual(events[0]!.occurred_at);

    // No session and no trusted device exist for it to end (AD-3).
    expect(await admin.session.count({ where: { userId: ownerId } })).toBe(0);
    expect(await admin.verification.count({ where: { value: ownerId } })).toBe(0);
  });

  it("leaves an owner who signs in with the password", async () => {
    expect(await auth.api.signInEmail({ body: { email, password } })).toMatchObject({ user: { id: ownerId } });
  });

  it("refuses a second run, writing nothing", async () => {
    const before = await counts();
    expect(await provisionOwner("valeria.otra.2-14@example.test", randomBytes(18).toString("base64url"))).toEqual({ ok: false, code: "refused" });
    expect(await counts()).toEqual(before);
  });

  it("refuses a second auth_user row by any path: the one-owner index (AD-3)", async () => {
    await expect(
      admin.user.create({ data: { id: "int-owner-2-14-second", name: "Valeria Prueba", email: "valeria.segunda.2-14@example.test" } }),
    ).rejects.toMatchObject({ meta: { driverAdapterError: { cause: { originalCode: "23505", constraint: { index: "auth_user_one_owner" } } } } });
  });
});
