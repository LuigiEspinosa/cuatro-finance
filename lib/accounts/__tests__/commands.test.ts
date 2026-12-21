import { beforeEach, describe, expect, it, vi } from "vitest";
import type { z } from "zod";
import { createAccount, deleteAccount, updateAccount } from "@/lib/accounts/commands";
import { runWrite, type Actor, type Command } from "@/lib/db";
import { editAccount, insertAccount, loadAccount } from "@/lib/db/accounts";
import { hasTransactions } from "@/lib/db/ledger";

// The account commands over mocked repositories. runWrite here only parses the input as lib/db
// does and runs the command, so a refused input rejects with zod's issues.
const write = { at: new Date("2026-03-11T02:00:00.000Z") };
vi.mock("@/lib/db", () => ({
  runWrite: vi.fn(async (_actor: Actor, command: Command<z.ZodObject>, input: unknown) => command.run(write as never, command.input.strict().parse(input))),
}));
vi.mock("@/lib/db/accounts", () => ({ insertAccount: vi.fn(), editAccount: vi.fn(), loadAccount: vi.fn() }));
vi.mock("@/lib/db/ledger", () => ({ hasTransactions: vi.fn() }));

const actor = { kind: "session", ownerId: "owner-prueba" } as const;
const stored = { id: "cuenta-prueba", type: "SAVINGS" };
const details = { name: "Ahorros de prueba", institution: "Entidad de prueba", type: "SAVINGS", currency: "COP" };
const target = { id: "cuenta-prueba", version: 3 };
const refusedFor = (message: string) => ({ issues: [expect.objectContaining({ message })] });

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(loadAccount).mockResolvedValue(stored as never);
  vi.mocked(hasTransactions).mockResolvedValue(false);
});

it.each([
  ["create_account", createAccount, { ...details, balance_centavos: "0" }],
  ["update_account", updateAccount, { ...target, name: "Otra de prueba" }],
  ["delete_account", deleteAccount, target],
] as const)("%s runs through runWrite for a session only, with its key", async (name, command, input) => {
  await command(actor, input, "clave-prueba");
  expect(runWrite).toHaveBeenCalledWith(actor, expect.objectContaining({ name, actors: ["session"] }), input, "clave-prueba");
});

describe("create_account", () => {
  it("takes a signed starting balance as text, apart from the account's fields", async () => {
    await createAccount(actor, { ...details, balance_centavos: "-125000050", is_afc: true, uvr_balance: "99999999999999.999999" });
    expect(insertAccount).toHaveBeenCalledWith(write, { ...details, is_afc: true, uvr_balance: "99999999999999.999999" }, -125_000_050n);
  });

  it("keeps the starting balance within A-14's bound of 13 digits, either way (FR-10)", async () => {
    await createAccount(actor, { ...details, balance_centavos: "9999999999999" });
    await createAccount(actor, { ...details, balance_centavos: "-9999999999999" });
    expect(insertAccount).toHaveBeenCalledTimes(2);
    for (const balance_centavos of ["10000000000000", "-10000000000000", "00000000000001", "12,5", "-", ""]) {
      await expect(createAccount(actor, { ...details, balance_centavos })).rejects.toMatchObject(refusedFor("Must be an integer string of at most 13 digits (centavos)"));
    }
  });

  it.each(["name", "institution"])("takes a %s of 1 to 100 characters", async (field) => {
    await createAccount(actor, { ...details, balance_centavos: "0", [field]: "a".repeat(100) });
    expect(insertAccount).toHaveBeenCalledTimes(1);
    for (const text of ["", "a".repeat(101)]) {
      await expect(createAccount(actor, { ...details, balance_centavos: "0", [field]: text })).rejects.toMatchObject({ issues: [expect.objectContaining({ path: [field] })] });
    }
  });

  it.each(["100000000000000", "1.1234567", "-1", "1.", ""])("refuses the UVR balance %j", async (uvr_balance) => {
    await expect(createAccount(actor, { ...details, balance_centavos: "0", uvr_balance })).rejects.toMatchObject(
      refusedFor("Must be a decimal without a sign, with at most 14 whole digits and 6 decimals"),
    );
  });
});

describe("update_account", () => {
  it("edits only the fields given (FR-12)", async () => {
    await updateAccount(actor, { ...target, name: "Otra de prueba" });
    expect(editAccount).toHaveBeenCalledWith(write, stored, 3, { name: "Otra de prueba" });
  });

  it.each([{ balance_centavos: "5000000" }, { currency: "USD" }, { owner_id: "otra-prueba" }])("refuses %j (FR-5, AD-13)", async (more) => {
    const [field] = Object.keys(more);
    await expect(updateAccount(actor, { ...target, name: "Otra de prueba", ...more })).rejects.toMatchObject(refusedFor(`Unrecognized key: "${field}"`));
    expect(editAccount).not.toHaveBeenCalled();
  });

  it("refuses an edit of no field", async () => {
    await expect(updateAccount(actor, target)).rejects.toMatchObject(refusedFor("Must change at least one field"));
  });

  it("refuses a new type once the account has transactions (FR-5)", async () => {
    await updateAccount(actor, { ...target, type: "CHECKING" });
    expect(editAccount).toHaveBeenCalledTimes(1);
    vi.mocked(hasTransactions).mockResolvedValue(true);
    await updateAccount(actor, { ...target, type: "SAVINGS" });
    expect(editAccount).toHaveBeenCalledTimes(2);
    await expect(updateAccount(actor, { ...target, type: "CHECKING" })).rejects.toMatchObject({ code: "refused" });
    expect(editAccount).toHaveBeenCalledTimes(2);
  });
});

describe("delete_account", () => {
  it("voids the account at the call's instant, and is refused once it has transactions (FR-12)", async () => {
    await deleteAccount(actor, target);
    expect(editAccount).toHaveBeenCalledWith(write, stored, 3, { voided_at: write.at });
    vi.mocked(hasTransactions).mockResolvedValue(true);
    await expect(deleteAccount(actor, target)).rejects.toMatchObject({ code: "refused" });
    expect(editAccount).toHaveBeenCalledTimes(1);
  });

  it.each([0, 1.5, 2_147_483_648, "1", undefined])("refuses the version %j", async (version) => {
    await expect(deleteAccount(actor, { ...target, version })).rejects.toMatchObject({ issues: [expect.objectContaining({ path: ["version"] })] });
  });

  it("takes an id of at most a cuid's 25 characters (FR-10)", async () => {
    await deleteAccount(actor, { ...target, id: "c".repeat(25) });
    expect(loadAccount).toHaveBeenCalledWith(write, "c".repeat(25));
    await expect(deleteAccount(actor, { ...target, id: "c".repeat(26) })).rejects.toMatchObject({ issues: [expect.objectContaining({ path: ["id"] })] });
    await expect(updateAccount(actor, { ...target, id: "c".repeat(26), name: "Otra de prueba" })).rejects.toMatchObject({ issues: [expect.objectContaining({ path: ["id"] })] });
  });
});
