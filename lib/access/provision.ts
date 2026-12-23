import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { z } from "zod";
import { ConfigError, provisioningConfig } from "@/lib/config";
import { Refusal, type ErrorCode } from "@/lib/core/errors";
import { errorStrings } from "@/lib/core/strings";
import { db, runWrite, type Command } from "@/lib/db";
import { errorCode } from "@/lib/log";
import { auth } from "./auth";

// FR-2, AD-3, AD-16: the host command that makes the one owner account. The access module owns the auth
// tables and the security events; prisma/provision-owner.ts runs it in a terminal.

// No result ever holds the email or the password.
export type Provisioned = { ok: true; ownerId: string } | { ok: false; code: ErrorCode; field?: "email" | "password" };

const emailRule = z.email().max(254);

// AD-3: the provisioning's own record, its security event under the provisioning actor. The audit call
// names the owner, so the owner's row exists before it. Story 9.1's category and rule seed joins this write.
const provisionInput = z.strictObject({});
const provision: Command<typeof provisionInput> = {
  name: "provision_owner",
  actors: ["provisioning"],
  input: provisionInput,
  async run(write) {
    if ((await write.read.user.count()) !== 1) throw new Refusal("refused");
    await write.create("securityEvent", [{ kind: "PROVISIONING", outcome: "ACCEPTED", occurred_at: write.at }]);
  },
};

// The failure case: a process ended between the owner's rows and runWrite, or a runWrite that answers
// refused or conflict once its call is recorded, leaves the owner's rows without their PROVISIONING
// event. A rerun refuses, since an owner exists, and a fresh install starts again from an empty database.
export async function provisionOwner(email: string, password: string): Promise<Provisioned> {
  const address = email.trim().toLowerCase();
  if (!emailRule.safeParse(address).success) return { ok: false, code: "invalid_input", field: "email" };
  // At least 15 code points. better-auth's sign-in refuses a password past 128 UTF-16 units, which also
  // holds it to 128 code points, so no owner gets a password the sign-in would refuse.
  if ([...password].length < 15 || password.length > 128) return { ok: false, code: "invalid_input", field: "password" };
  if ((await db.user.count()) > 0) return { ok: false, code: "refused" };
  const context = await auth.$context;
  const hash = await context.password.hash(password);
  let ownerId: string;
  try {
    // AD-3's one named exception: better-auth's adapter writes the owner's rows.
    ({ id: ownerId } = await context.internalAdapter.createUser({ email: address, name: "Titular", emailVerified: false }, { method: "email-password" }));
  } catch (error) {
    // A run racing this one made its owner first: the one-owner index or the email refuses this one.
    if (errorCode(error) === "23505") return { ok: false, code: "refused" };
    throw error;
  }
  try {
    await context.internalAdapter.linkAccount({ userId: ownerId, providerId: "credential", accountId: ownerId, password: hash });
    const result = await runWrite({ kind: "provisioning", ownerId }, provision, {});
    // Its call is recorded under the owner, so the owner's rows stay (the failure case).
    if (!result.ok) return { ok: false, code: result.code };
  } catch (error) {
    // Nothing names the owner yet: one statement deletes the user row, the credential by cascade, and
    // the error goes on. A refused delete keeps both, as in the failure case.
    await context.adapter.delete({ model: "user", where: [{ field: "id", value: ownerId }] });
    throw error;
  }
  return { ok: true, ownerId };
}

// The email echoed, then the password twice, hidden: once the email's line is in, readline's writes are
// dropped, so no key typed after it shows, a paste included, and each line waits its turn. null when
// the prompt is aborted (Ctrl+C, or the input's end).
async function ask(input: NodeJS.ReadableStream, output: NodeJS.WritableStream): Promise<[string, string, string] | null> {
  let entered = 0;
  const shown = new Writable({
    write(chunk: Buffer, _encoding, done) {
      if (entered === 0) output.write(chunk);
      done();
    },
  });
  // No history, so no line typed, the password's included, stays in the interface.
  const prompt = createInterface({ input, output: shown, terminal: true, historySize: 0 });
  prompt.on("line", () => entered++);
  const lines = prompt[Symbol.asyncIterator]();
  try {
    const answers: string[] = [];
    for (const query of ["Correo del titular: ", "Contraseña: ", "Repite la contraseña: "]) {
      // readline draws the email's prompt, and redraws it as keys come in; a hidden one goes out directly.
      if (answers.length === 0) {
        prompt.setPrompt(query);
        prompt.prompt();
      } else output.write(query);
      const line = await lines.next();
      // readline ends the email's line itself; a hidden answer and an aborted prompt need a newline.
      if (line.done || answers.length > 0) output.write("\n");
      if (line.done) return null;
      answers.push(line.value);
    }
    return answers as [string, string, string];
  } finally {
    prompt.close();
  }
}

// The provisioning command's dialogue, its exit code the answer. It writes only to output and never
// to lib/log, and no line it writes holds the email or the password.
export async function provisionFromTerminal(input: NodeJS.ReadableStream & { isTTY?: boolean }, output: NodeJS.WritableStream): Promise<number> {
  const refuse = (line: string): number => {
    output.write(`${line}\n`);
    return 1;
  };
  try {
    provisioningConfig();
  } catch (error) {
    if (!(error instanceof ConfigError)) throw error;
    return refuse(`La configuración no es válida: ${error.variables.join(", ")}.`);
  }
  if (!input.isTTY) return refuse("Este comando necesita una terminal interactiva; no se leyó nada.");
  try {
    if ((await db.user.count()) > 0) return refuse("Ya existe una cuenta de titular; no se creó otra.");
    const answers = await ask(input, output);
    if (!answers) return refuse("No se creó ninguna cuenta.");
    const [email, password, repeated] = answers;
    if (password !== repeated) return refuse("Las contraseñas no coinciden; no se creó ninguna cuenta.");
    const result = await provisionOwner(email, password);
    if (result.ok) {
      output.write("Se creó la cuenta del titular. Inicia sesión y configura TOTP.\n");
      return 0;
    }
    if (result.field === "email") return refuse("El correo no es válido; no se creó ninguna cuenta.");
    if (result.field === "password") return refuse("La contraseña debe tener entre 15 y 128 caracteres; no se creó ninguna cuenta.");
    return refuse(errorStrings[result.code]);
  } catch (error) {
    return refuse(`No se creó ninguna cuenta (${errorCode(error) ?? "unknown"}).`);
  }
}
