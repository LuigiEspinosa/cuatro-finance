import { randomBytes } from "node:crypto";
import { formatWithOptions } from "node:util";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { admin, removeOwners } from "@/lib/db/__tests__/roles";

// NFR-7, AD-31: the privacy canary. Values made for the run go through nine of the app's paths, and
// none may reach the captured log set, fixed here: every process.stdout.write, every
// process.stderr.write, and every call to the console's log, info, warn, error and debug in this
// process, from before lib/db, better-auth and the route handlers load (each is import()ed inside
// the capture; the int harness loads Prisma's client and pg just before) to the end. Its sources:
// the logger, better-auth (its loggers, router, hooks and Prisma adapter), the route handlers, the
// guard, runWrite, the repositories, Prisma's client and pg adapter, and pg. Not in this process:
// Next.js's server (the served build check, run by hand, reads it) and the database server's log.
// The spies record and neither print nor pass on. Valeria Prueba is fictional, her password is made
// per run, and her rows go after it.

const captured: string[] = [];
const record = (chunk: string | Uint8Array): boolean => {
  captured.push(typeof chunk === "string" ? chunk : Buffer.from(chunk).toString("utf8"));
  return true;
};
const methods = ["log", "info", "warn", "error", "debug"] as const;

// The canary's values, each around a random core the scan also seeks.
const hex = (bytes: number) => randomBytes(bytes).toString("hex");
const digits = (count: number) => Array.from(randomBytes(count), (byte) => byte % 10).join("");
const cores = { password: hex(8), token: hex(16), number: digits(12), description: hex(8) };
const values = {
  password: `Clave.${cores.password}.Canario`,
  token: `canario${cores.token}`,
  number: `4071${cores.number}`,
  description: `Mercado ${cores.description} de prueba`,
};
const email = "valeria.canario.2-11@example.test";
const password = randomBytes(18).toString("base64url");
// The session token better-auth issues in step 2.
let sessionToken = "";
const leaked = (texts: string[]) =>
  [...Object.values(values), ...Object.values(cores), password, sessionToken].filter((sought) => sought && texts.some((text) => text.includes(sought)));

const origin = "http://localhost:3000";
// The marker amount step 7 posts; its trigger names the same amount.
const marker = "987654321";
const day = "2026-03-10";

const load = async () => ({
  auth: (await import("@/lib/access/auth")).auth,
  authRoute: await import("@/app/api/auth/[...all]/route"),
  accounts: await import("@/app/api/accounts/route"),
  transactions: await import("@/app/api/accounts/[id]/transactions/route"),
  createTransaction: (await import("@/lib/ledger/commands")).createTransaction,
  installEffects: (await import("@/lib/ops/effects")).installEffects,
  db: (await import("@/lib/db")).db,
  NextRequest: (await import("next/server")).NextRequest,
  authCrypto: await import("better-auth/crypto"),
});
let app: Awaited<ReturnType<typeof load>>;
let userId = "";

// The cookies a browser keeps from a better-auth response: a later Set-Cookie wins, Max-Age 0 removes.
const keep = (response: Headers, cookie = "") => {
  const jar = new Map(cookie.split("; ").filter(Boolean).map((pair): [string, string] => [pair.slice(0, pair.indexOf("=")), pair]));
  for (const line of response.getSetCookie()) {
    const pair = line.split(";", 1)[0] ?? "";
    const name = pair.slice(0, pair.indexOf("="));
    if (/;\s*max-age=0(?:;|$)/i.test(line)) jar.delete(name);
    else jar.set(name, pair);
  }
  return [...jar.values()].join("; ");
};
// A code from her TOTP secret, as her authenticator app would show it now.
const totp = async () => {
  const { secret } = await admin.twoFactor.findFirstOrThrow({ where: { userId } });
  const context = await app.auth.$context;
  return (await app.auth.api.generateTOTP({ body: { secret: await app.authCrypto.symmetricDecrypt({ key: context.secretConfig, data: secret }) } })).code;
};
// better-auth through the route, as a browser sends it: a POST carrying cookies sends its Origin.
const post = (path: string, body: object, cookie?: string) =>
  app.authRoute.POST(
    new Request(`${origin}/api/auth${path}`, { method: "POST", headers: { "content-type": "application/json", ...(cookie ? { cookie, origin } : {}) }, body: JSON.stringify(body) }),
  );
const get = (path: string, cookie: string) => app.authRoute.GET(new Request(`${origin}/api/auth${path}`, { headers: { cookie } }));
// The JSON API, as the old screens call it.
const api = (path: string, cookie: string, body?: object) =>
  new app.NextRequest(`${origin}/api/accounts${path}`, { method: body ? "POST" : "GET", headers: { cookie }, ...(body ? { body: JSON.stringify(body) } : {}) });
const at = (id: string) => ({ params: Promise.resolve({ id }) });

beforeAll(async () => {
  vi.spyOn(process.stdout, "write").mockImplementation(record);
  vi.spyOn(process.stderr, "write").mockImplementation(record);
  for (const method of methods) {
    vi.spyOn(console, method).mockImplementation((...args: unknown[]) => {
      captured.push(formatWithOptions({ depth: Infinity }, ...args));
    });
  }
  // better-auth reads its secret and base URL once, when lib/access loads: made for this run.
  vi.stubEnv("BETTER_AUTH_SECRET", randomBytes(32).toString("base64url"));
  vi.stubEnv("BETTER_AUTH_URL", origin);
  app = await load();
  app.installEffects();
  const context = await app.auth.$context;
  // better-auth 1.7 asks createUser where the user came from and runs the validateUserInfo gate on it.
  const user = await context.internalAdapter.createUser({ name: "Valeria Prueba", email, emailVerified: true }, { method: "email-password" });
  userId = user.id;
  await context.internalAdapter.linkAccount({ userId, providerId: "credential", accountId: userId, password: await context.password.hash(password) });
  // Her TOTP setup, on the session her first sign-in leaves.
  const first = new Headers({ cookie: keep((await app.auth.api.signInEmail({ body: { email, password }, returnHeaders: true })).headers) });
  const enrolled = await app.auth.api.enableTwoFactor({ body: { password }, headers: first });
  if (enrolled.method !== "totp") throw new Error(`expected a TOTP enrollment, got ${enrolled.method}`);
  await app.auth.api.verifyTOTP({ body: { code: await totp() }, headers: first });
}, 60_000);

afterAll(async () => {
  try {
    // Each trigger goes before the function, and before her sessions go with her by cascade.
    await admin.$executeRaw`drop trigger if exists privacy_canary_step_7 on transactions`;
    await admin.$executeRaw`drop trigger if exists privacy_canary_step_8 on auth_session`;
    await admin.$executeRaw`drop trigger if exists privacy_canary_step_9 on auth_session`;
    await admin.$executeRaw`drop function if exists privacy_canary_refuse()`;
    if (userId) {
      await admin.verification.deleteMany({ where: { value: userId } });
      await removeOwners([userId]);
    }
  } finally {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    await app?.db.$disconnect();
  }
});

it("captures each channel, and its scan finds a value one of them writes", () => {
  const from = captured.length;
  const mark = `marcador-${hex(4)}`;
  process.stdout.write(`${mark} stdout\n`);
  process.stderr.write(`${mark} stderr\n`);
  for (const method of methods) console[method](`${mark} ${method}`);
  console.error(new Error(values.number));
  const control = captured.splice(from);
  expect(control.slice(0, -1)).toEqual([`${mark} stdout\n`, `${mark} stderr\n`, ...methods.map((method) => `${mark} ${method}`)]);
  expect(leaked(control)).toEqual([values.number, cores.number]);
});

it("keeps every value out of the captured logs through nine of the app's paths and a refusal past the limit", { timeout: 60_000 }, async () => {
  const context = await app.auth.$context;
  const { name } = context.authCookies.sessionToken;

  // (1) A sign-in with the canary password.
  expect((await post("/sign-in/email", { email, password: values.password })).status).toBe(401);

  // (2) A sign-in with her password and TOTP: a real session.
  const pending = await post("/sign-in/email", { email, password });
  expect(pending.status).toBe(200);
  const pendingCookie = keep(pending.headers);
  const verified = await post("/two-factor/verify-totp", { code: await totp() }, pendingCookie);
  expect(verified.status).toBe(200);
  const session = keep(verified.headers, pendingCookie);
  const signed = decodeURIComponent(session.split("; ").find((pair) => pair.startsWith(`${name}=`))?.slice(name.length + 1) ?? "");
  sessionToken = signed.slice(0, signed.lastIndexOf("."));
  const read = await get("/get-session", session);
  expect(read.status).toBe(200);
  expect(await read.json()).toMatchObject({ session: { userId }, user: { id: userId } });

  // (3) The canary token as her session cookie, signed as better-auth signs one, on the JSON API.
  const forged = `${values.token}.${await app.authCrypto.makeSignature(values.token, context.secret)}`;
  expect((await app.accounts.GET(api("", `${name}=${encodeURIComponent(forged)}`))).status).toBe(401);

  // (4) An account with the 16-digit number as its institution label.
  const opened = await app.accounts.POST(api("", session, { name: "Cuenta de prueba", institution: values.number, type: "SAVINGS", currency: "COP", balance_centavos: "0" }));
  expect(opened.status).toBe(201);
  const accountId: string = (await opened.json()).account.id;

  // (5) A transaction with the canary description.
  const entry = { amount_centavos: "125000", description: values.description, type: "DEBIT", transaction_date: day };
  expect((await app.transactions.POST(api(`/${accountId}/transactions`, session, entry), at(accountId))).status).toBe(201);

  // (6) A write refused for unknown fields holding the number and the description.
  const unknown = { ...entry, numero_de_cuenta: values.number, nota_privada: values.description };
  expect((await app.transactions.POST(api(`/${accountId}/transactions`, session, unknown), at(accountId))).status).toBe(400);

  // One function for the run: it refuses the row it meets, with the row as JSON (the new row, or the
  // old one on a delete) as its message and its detail.
  await admin.$executeRaw`
    create function privacy_canary_refuse() returns trigger language plpgsql as $$
    declare
      refused text;
    begin
      if tg_op = 'DELETE' then
        refused := row_to_json(old)::text;
      else
        refused := row_to_json(new)::text;
      end if;
      raise exception '%', refused using detail = refused;
    end
    $$`;

  // (7) A transaction of the marker amount, which a trigger refuses: first called directly, to show the
  // error's message holds the description, then posted.
  await admin.$executeRaw`
    create trigger privacy_canary_step_7 before insert on transactions
    for each row when (new.amount_centavos = 987654321) execute function privacy_canary_refuse()`;
  try {
    const marked = { ...entry, amount_centavos: marker };
    const thrown = await app.createTransaction({ kind: "session", ownerId: userId }, { ...marked, account_id: accountId }).catch((error: unknown) => error);
    expect(thrown).toBeInstanceOf(Error);
    expect((thrown as Error).message).toContain(values.description);
    const failed = await app.transactions.POST(api(`/${accountId}/transactions`, session, marked), at(accountId));
    expect(failed.status).toBe(500);
    expect(failed.body).toBeNull();
  } finally {
    await admin.$executeRaw`drop trigger privacy_canary_step_7 on transactions`;
  }

  // (8) A sign-out whose session delete a trigger refuses, which better-auth logs.
  await admin.$executeRaw`
    create trigger privacy_canary_step_8 before delete on auth_session
    for each row execute function privacy_canary_refuse()`;
  try {
    await post("/sign-out", {}, session);
  } finally {
    await admin.$executeRaw`drop trigger privacy_canary_step_8 on auth_session`;
  }

  // (9) A sign-in whose session insert a trigger refuses.
  await admin.$executeRaw`
    create trigger privacy_canary_step_9 before insert on auth_session
    for each row execute function privacy_canary_refuse()`;
  try {
    const refused = await post("/sign-in/email", { email, password });
    expect(refused.status).toBe(500);
    expect(refused.body).toBeNull();
  } finally {
    await admin.$executeRaw`drop trigger privacy_canary_step_9 on auth_session`;
  }

  // Then an APIError from a hook: step 1 and step 9's attempt are two failures from this source, three
  // more make five (A-13), and the next attempt is refused as before, with no line.
  for (let failure = 0; failure < 3; failure++) expect((await post("/sign-in/email", { email, password: values.password })).status).toBe(401);
  expect((await post("/sign-in/email", { email, password })).status).toBe(429);

  expect(leaked(captured)).toEqual([]);
  expect(captured).toEqual(["request_failed", "auth_error", "auth_request_failed"].map((event) => `${JSON.stringify({ event, code: "P0001" })}\n`));
});
