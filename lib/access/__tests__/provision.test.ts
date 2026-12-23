import { randomBytes } from "node:crypto";
import { PassThrough } from "node:stream";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { z } from "zod";
import { provisionFromTerminal, provisionOwner } from "@/lib/access/provision";
import { provisioningConfig } from "@/lib/config";
import { Refusal } from "@/lib/core/errors";
import type { Command, Write } from "@/lib/db";

// FR-2, AD-3, AD-16: the provisioning command over a mocked database and better-auth, its dialogue over
// PassThrough streams standing in for a terminal. Every email and password is fictional, made here.
const mocked = vi.hoisted(() => ({
  count: vi.fn(),
  runWrite: vi.fn(),
  hash: vi.fn(),
  createUser: vi.fn(),
  linkAccount: vi.fn(),
  deleteRow: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ db: { user: { count: mocked.count } }, runWrite: mocked.runWrite }));
vi.mock("@/lib/access/auth", () => ({
  auth: {
    $context: Promise.resolve({
      password: { hash: mocked.hash },
      internalAdapter: { createUser: mocked.createUser, linkAccount: mocked.linkAccount },
      adapter: { delete: mocked.deleteRow },
    }),
  },
}));
vi.mock("@/lib/config", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/config")>();
  return { ...actual, provisioningConfig: vi.fn(actual.provisioningConfig) };
});

const email = "valeria.titular@example.test";
const ownerId = "titular-de-prueba";
// The one statement that undoes the owner: its user row, the credential going by cascade.
const userRow = { model: "user", where: [{ field: "id", value: ownerId }] };
const password = () => randomBytes(18).toString("base64url");
// A character outside the BMP: one code point, two UTF-16 units. Built from char codes, since an escape
// typed into a file can turn into the character itself.
const astral = String.fromCodePoint(0x1d4b1);
const ctrlC = String.fromCharCode(3);
const at = new Date("2026-12-23T15:00:00.000Z");

// The handle runWrite gives the command's run: users rows, and the rows it creates.
const handle = (users: number) => ({ read: { user: { count: vi.fn(async () => users) } }, create: vi.fn(), at }) as unknown as Write & { create: ReturnType<typeof vi.fn> };
// The command runWrite was given, and its handle.
let command: Command<z.ZodObject>;
let written: ReturnType<typeof handle>;

beforeEach(() => {
  vi.clearAllMocks();
  mocked.count.mockResolvedValue(0);
  mocked.hash.mockImplementation(async (typed: string) => `hash-de-${typed.length}`);
  mocked.createUser.mockResolvedValue({ id: ownerId });
  mocked.linkAccount.mockResolvedValue({});
  mocked.deleteRow.mockResolvedValue(undefined);
  // runWrite as AD-3 runs a command: its run over a handle, then the applied result.
  mocked.runWrite.mockImplementation(async (_actor, given: Command<z.ZodObject>, input: Record<string, unknown>) => {
    command = given;
    written = handle(1);
    await given.run(written, input);
    return { ok: true, writeId: "llamada-de-prueba", id: "evento-de-prueba", version: 1, key: "clave-de-prueba" };
  });
});
afterEach(() => {
  vi.unstubAllEnvs();
});

// A driver unique violation as Prisma's adapter reports it, its SQLSTATE under meta.
const duplicate = () => Object.assign(new Error("fila duplicada de prueba"), { code: "P2002", meta: { driverAdapterError: { cause: { originalCode: "23505" } } } });

describe("provisionOwner", () => {
  it("makes the owner through better-auth's adapter, then records the provisioning under the provisioning actor", async () => {
    const typed = password();
    expect(await provisionOwner(`  Valeria.Titular@Example.TEST `, typed)).toEqual({ ok: true, ownerId });
    expect(mocked.createUser).toHaveBeenCalledExactlyOnceWith({ email, name: "Titular", emailVerified: false }, { method: "email-password" });
    expect(mocked.linkAccount).toHaveBeenCalledExactlyOnceWith({ userId: ownerId, providerId: "credential", accountId: ownerId, password: `hash-de-${typed.length}` });
    expect(mocked.runWrite).toHaveBeenCalledExactlyOnceWith({ kind: "provisioning", ownerId }, command, {});
    expect(command).toMatchObject({ name: "provision_owner", actors: ["provisioning"] });
    expect(command.input.safeParse({ correo: email }).success).toBe(false);
    expect(written.create).toHaveBeenCalledExactlyOnceWith("securityEvent", [{ kind: "PROVISIONING", outcome: "ACCEPTED", occurred_at: at }]);
    expect(mocked.deleteRow).not.toHaveBeenCalled();
  });

  it("records nothing unless exactly one user row exists inside its write", async () => {
    await provisionOwner(email, password());
    for (const users of [0, 2]) {
      const write = handle(users);
      await expect(command.run(write, {})).rejects.toEqual(new Refusal("refused"));
      expect(write.create).not.toHaveBeenCalled();
    }
  });

  it.each([
    ["no at sign", "valeria.example.test"],
    ["an empty value", "   "],
    ["255 characters", `${"v".repeat(242)}@example.test`],
  ])("refuses an email with %s, naming the field and reading nothing", async (_, typed) => {
    expect(await provisionOwner(typed, password())).toEqual({ ok: false, code: "invalid_input", field: "email" });
    expect(mocked.count).not.toHaveBeenCalled();
  });

  it.each([
    ["14 code points, an astral one among them", `${astral}${"p".repeat(13)}`],
    ["129 code points", "p".repeat(129)],
    // better-auth's sign-in refuses a password past 128 UTF-16 units.
    ["128 code points that are 129 UTF-16 units", `${astral}${"p".repeat(127)}`],
  ])("refuses a password of %s, naming the field and reading nothing", async (_, typed) => {
    expect(await provisionOwner(email, typed)).toEqual({ ok: false, code: "invalid_input", field: "password" });
    expect(mocked.count).not.toHaveBeenCalled();
  });

  it.each([
    ["15 code points, an astral one counted once", `${astral}${"p".repeat(14)}`],
    ["128 code points", "p".repeat(128)],
  ])("takes a password of %s", async (_, typed) => {
    expect(await provisionOwner(email, typed)).toEqual({ ok: true, ownerId });
  });

  it("refuses once an owner exists, before hashing or writing", async () => {
    mocked.count.mockResolvedValue(1);
    expect(await provisionOwner(email, password())).toEqual({ ok: false, code: "refused" });
    expect(mocked.hash).not.toHaveBeenCalled();
    expect(mocked.createUser).not.toHaveBeenCalled();
  });

  it("refuses when a run racing it made its owner first: the unique violation", async () => {
    mocked.createUser.mockRejectedValue(duplicate());
    expect(await provisionOwner(email, password())).toEqual({ ok: false, code: "refused" });
    expect(mocked.linkAccount).not.toHaveBeenCalled();
    expect(mocked.deleteRow).not.toHaveBeenCalled();
  });

  it("lets any other failure to make the user through, with nothing to undo", async () => {
    const failure = Object.assign(new Error("falla de prueba"), { code: "P1001" });
    mocked.createUser.mockRejectedValue(failure);
    await expect(provisionOwner(email, password())).rejects.toBe(failure);
    expect(mocked.deleteRow).not.toHaveBeenCalled();
  });

  it.each([
    ["a failed link", () => mocked.linkAccount.mockRejectedValue(new Error("falla de prueba"))],
    ["a thrown runWrite", () => mocked.runWrite.mockRejectedValue(new Error("falla de prueba"))],
  ])("deletes the user row it made on %s, and rethrows", async (_, fail) => {
    fail();
    await expect(provisionOwner(email, password())).rejects.toThrow("falla de prueba");
    expect(mocked.deleteRow).toHaveBeenCalledExactlyOnceWith(userRow);
  });

  it("lets a refused delete through, having tried that one statement alone", async () => {
    const refused = Object.assign(new Error("borrado rechazado de prueba"), { code: "P2003" });
    mocked.runWrite.mockRejectedValue(new Error("falla de prueba"));
    mocked.deleteRow.mockRejectedValue(refused);
    await expect(provisionOwner(email, password())).rejects.toBe(refused);
    expect(mocked.deleteRow).toHaveBeenCalledExactlyOnceWith(userRow);
  });

  it.each(["refused", "conflict"] as const)("answers a runWrite refused with %s with its code, keeping the rows its call names", async (code) => {
    mocked.runWrite.mockResolvedValue({ ok: false, code, version: null, key: "clave-de-prueba" });
    expect(await provisionOwner(email, password())).toEqual({ ok: false, code });
    expect(mocked.deleteRow).not.toHaveBeenCalled();
  });
});

// A terminal: input marked as one, and what output shows, read as it arrives.
function terminal() {
  const input = Object.assign(new PassThrough(), { isTTY: true });
  const output = new PassThrough();
  let shown = "";
  const screen = () => (shown += output.read()?.toString() ?? "");
  return { input, output, screen };
}
const prompts = ["Correo del titular: ", "Contraseña: ", "Repite la contraseña: "];
// The command at a terminal, each answer typed once its prompt shows, as a person would; then its exit
// code and everything the terminal showed.
async function converse(...answers: string[]): Promise<{ code: number; shown: string }> {
  const { input, output, screen } = terminal();
  const exit = provisionFromTerminal(input, output);
  for (const [index, answer] of answers.entries()) {
    await vi.waitFor(() => expect(screen()).toContain(prompts[index]));
    input.write(`${answer}\r`);
  }
  return { code: await exit, shown: screen() };
}
const lastLine = (shown: string) => shown.split("\n").at(-2);

describe("provisionFromTerminal", () => {
  it("asks for the email, echoed, and the password twice, hidden, then makes the owner", async () => {
    const typed = password();
    const { code, shown } = await converse(email, typed, typed);
    expect([code, lastLine(shown)]).toEqual([0, "Se creó la cuenta del titular. Inicia sesión y configura TOTP."]);
    // The email shows once, as its echo; the password never.
    expect(shown.split(email)).toHaveLength(2);
    expect(shown).not.toContain(typed);
    expect(shown.endsWith("Contraseña: \nRepite la contraseña: \nSe creó la cuenta del titular. Inicia sesión y configura TOTP.\n")).toBe(true);
    expect(mocked.createUser).toHaveBeenCalledOnce();
  });

  it("shows nothing typed after the email, a paste of every answer included", async () => {
    const typed = password();
    const { input, output, screen } = terminal();
    const exit = provisionFromTerminal(input, output);
    await vi.waitFor(() => expect(screen()).toContain(prompts[0]));
    input.write(`${email}\r${typed}\r${typed}\r`);
    expect(await exit).toBe(0);
    expect(screen()).not.toContain(typed);
  });

  it("refuses a config that does not parse, naming the variable, before reading anything", async () => {
    vi.stubEnv("APP_ENV", undefined);
    expect(await converse()).toEqual({ code: 1, shown: "La configuración no es válida: APP_ENV.\n" });
    expect(mocked.count).not.toHaveBeenCalled();
  });

  it("lets any error but a ConfigError through", async () => {
    const failure = new TypeError("prueba");
    vi.mocked(provisioningConfig).mockImplementationOnce(() => {
      throw failure;
    });
    await expect(converse()).rejects.toBe(failure);
  });

  it("refuses without a terminal, before reading anything", async () => {
    const { input, output, screen } = terminal();
    input.isTTY = false;
    expect(await provisionFromTerminal(input, output)).toBe(1);
    expect(screen()).toBe("Este comando necesita una terminal interactiva; no se leyó nada.\n");
    expect(mocked.count).not.toHaveBeenCalled();
  });

  it("refuses once an owner exists, before any prompt", async () => {
    mocked.count.mockResolvedValue(1);
    expect(await converse()).toEqual({ code: 1, shown: "Ya existe una cuenta de titular; no se creó otra.\n" });
  });

  it.each([
    ["Ctrl+C at the email", 0, (input: PassThrough) => input.write(`valeria${ctrlC}`)],
    ["the input's end at the password", 1, (input: PassThrough) => input.end()],
    ["Ctrl+C at the second password", 2, (input: PassThrough) => input.write(ctrlC)],
  ])("makes no account on %s", async (_, prompt, abort) => {
    const typed = password();
    const { input, output, screen } = terminal();
    const exit = provisionFromTerminal(input, output);
    for (const [index, answer] of [email, typed].slice(0, prompt).entries()) {
      await vi.waitFor(() => expect(screen()).toContain(prompts[index]));
      input.write(`${answer}\r`);
    }
    await vi.waitFor(() => expect(screen()).toContain(prompts[prompt]));
    abort(input);
    expect(await exit).toBe(1);
    expect(screen().endsWith("\nNo se creó ninguna cuenta.\n")).toBe(true);
    expect(mocked.createUser).not.toHaveBeenCalled();
  });

  it("refuses two entries that differ", async () => {
    const { code, shown } = await converse(email, password(), password());
    expect([code, lastLine(shown)]).toEqual([1, "Las contraseñas no coinciden; no se creó ninguna cuenta."]);
    expect(mocked.createUser).not.toHaveBeenCalled();
  });

  it.each([
    ["an email", "no-es-un-correo", password(), "El correo no es válido; no se creó ninguna cuenta."],
    ["a password", email, "p".repeat(14), "La contraseña debe tener entre 15 y 128 caracteres; no se creó ninguna cuenta."],
  ])("refuses %s outside its rule, naming the field and never the value", async (_, address, typed, line) => {
    const { code, shown } = await converse(address, typed, typed);
    expect([code, lastLine(shown)]).toEqual([1, line]);
  });

  it("answers any other refusal with its code's fixed string", async () => {
    mocked.createUser.mockRejectedValue(duplicate());
    const typed = password();
    const { code, shown } = await converse(email, typed, typed);
    expect([code, lastLine(shown)]).toEqual([1, "No se puede hacer ese cambio; nada cambió."]);
  });

  it("answers a thrown write with its code alone, the user it made deleted", async () => {
    mocked.runWrite.mockRejectedValue(Object.assign(new Error("falla de prueba"), { code: "P1001" }));
    const typed = password();
    const { code, shown } = await converse(email, typed, typed);
    expect([code, lastLine(shown)]).toEqual([1, "No se creó ninguna cuenta (P1001)."]);
    expect(mocked.deleteRow).toHaveBeenCalledExactlyOnceWith(userRow);
  });

  it("answers a thrown value with no code as unknown", async () => {
    mocked.runWrite.mockRejectedValue("falla de prueba");
    const typed = password();
    const { code, shown } = await converse(email, typed, typed);
    expect([code, lastLine(shown)]).toEqual([1, "No se creó ninguna cuenta (unknown)."]);
  });
});
