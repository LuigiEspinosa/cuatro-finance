import { randomBytes } from "node:crypto";
import { symmetricDecrypt } from "better-auth/crypto";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { admin, removeOwners } from "@/lib/db/__tests__/roles";
import { db, installEffects } from "@/lib/db";

// FR-64, A-13, AD-3, AD-16: attempt limits against a real database, through better-auth's own
// handler. Valeria Prueba is fictional, her password is made per run, every address is from RFC
// 5737's documentation ranges, and her rows go after the run. Only Date is faked, from a fictional
// morning; each block starts hours after the one before, past every window.
type Auth = (typeof import("@/lib/access/auth"))["auth"];
type Post = (typeof import("@/app/api/auth/[...all]/route"))["POST"];

const email = "valeria.intentos.2-10@example.test";
const password = randomBytes(18).toString("base64url");
const wrong = randomBytes(18).toString("base64url");
const start = Date.parse("2026-03-10T14:00:00.000Z");
const at = (minutes: number) => vi.setSystemTime(start + minutes * 60_000);
const message = "Demasiados intentos. Intenta de nuevo en 15 minutos.";

let auth: Auth;
let POST: Post;
let context: Awaited<Auth["$context"]>;
let userId = "";
let backupCodes: string[] = [];

// A POST to better-auth's handler, as the sign-in screens send it.
const request = (path: string, body: object, headers: Record<string, string> = {}) =>
  new Request(`http://localhost/api/auth${path}`, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) });
const post = (path: string, body: object, headers: Record<string, string> = {}) => auth.handler(request(path, body, headers));
const signIn = (secret: string, headers?: Record<string, string>) => post("/sign-in/email", { email, password: secret }, headers);
// The cookies a browser keeps from a response.
const cookiesOf = (response: Response) =>
  response.headers
    .getSetCookie()
    .filter((line) => !/max-age=0/i.test(line))
    .map((line) => line.split(";", 1)[0])
    .join("; ");
// A code from her TOTP secret, as her authenticator app would show it now.
const totp = async () => {
  const { secret } = await db.twoFactor.findFirstOrThrow({ where: { userId } });
  return (await auth.api.generateTOTP({ body: { secret: await symmetricDecrypt({ key: context.secretConfig, data: secret }) } })).code;
};

// The attempts a step adds, each with its one event, and the write calls it adds.
const added = async (step: () => Promise<unknown>) => {
  const [attempts, calls] = [new Set((await admin.accessAttempt.findMany()).map(({ id }) => id)), new Set((await admin.auditCall.findMany()).map(({ id }) => id))];
  await step();
  return {
    attempts: (await admin.accessAttempt.findMany({ include: { event: true }, orderBy: { attempted_at: "asc" } })).filter(({ id }) => !attempts.has(id)),
    calls: (await admin.auditCall.findMany({ include: { changes: { orderBy: { position: "asc" } } } })).filter(({ id }) => !calls.has(id)),
  };
};
const outcomes = (attempts: { event: { outcome: string } | null }[]) => attempts.map(({ event }) => event?.outcome).sort();
const statuses = (responses: Response[]) => responses.map(({ status }) => status).sort();
const refused = async (response: Response) => {
  expect(response.status).toBe(429);
  expect(response.headers.get("retry-after")).toBe("900");
  expect(await response.json()).toEqual({ code: "limit_reached", message });
};

beforeAll(async () => {
  // better-auth reads its secret once, when lib/access loads: one made for this run.
  vi.stubEnv("BETTER_AUTH_SECRET", randomBytes(32).toString("base64url"));
  ({ auth } = await import("@/lib/access/auth"));
  ({ POST } = await import("@/app/api/auth/[...all]/route"));
  context = await auth.$context;
  installEffects([]);
  vi.useFakeTimers({ toFake: ["Date"] });
});

afterEach(() => {
  vi.stubEnv("APP_ENV", "ci");
});

afterAll(async () => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  try {
    if (userId) {
      await admin.verification.deleteMany({ where: { value: userId } });
      await removeOwners([userId]);
    }
  } finally {
    await db.$disconnect();
  }
});

describe("while no owner row exists", () => {
  it("counts nothing and writes nothing", async () => {
    at(-48 * 60);
    const { attempts, calls } = await added(async () => expect((await signIn(wrong)).status).toBe(401));
    expect([attempts, calls]).toEqual([[], []]);
    expect(await admin.securityEvent.count()).toBe(0);
  });

  it("still refuses a production attempt without its connecting address with 400", async () => {
    vi.stubEnv("APP_ENV", "production");
    at(-48 * 60);
    const { attempts, calls } = await added(async () => {
      const response = await signIn(wrong, { "x-forwarded-for": "198.51.100.23" });
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({ code: "invalid_input", message: "Revisa los datos: alguno no es válido." });
    });
    expect([attempts, calls]).toEqual([[], []]);
    expect(await admin.user.count()).toBe(0);
  });
});

describe("an owner's attempts", { timeout: 60_000 }, () => {
  beforeAll(async () => {
    at(-24 * 60);
    // better-auth 1.7 asks createUser where the user came from and runs the validateUserInfo gate on it.
    const user = await context.internalAdapter.createUser({ name: "Valeria Prueba", email, emailVerified: true }, { method: "email-password" });
    userId = user.id;
    await context.internalAdapter.linkAccount({ userId, providerId: "credential", accountId: userId, password: await context.password.hash(password) });
    // Her TOTP setup, on the session her first sign-in leaves.
    const session = new Headers({ cookie: cookiesOf(await signIn(password)) });
    const enrolled = await auth.api.enableTwoFactor({ body: { password }, headers: session });
    if (enrolled.method !== "totp") throw new Error(`expected a TOTP enrollment, got ${enrolled.method}`);
    backupCodes = enrolled.backupCodes;
    await auth.api.verifyTOTP({ body: { code: await totp() }, headers: session });
  });

  it("commits each attempt and its audit call before better-auth checks the password, then records its result", async () => {
    at(0);
    const seen: { id: string; event: string | null; changes: number }[] = [];
    const verify = context.password.verify;
    const spy = vi.spyOn(context.password, "verify").mockImplementation(async (input) => {
      // Read on the admin's own connection, so only what has committed.
      for (const { id, event } of await admin.accessAttempt.findMany({ include: { event: true } })) {
        seen.push({ id, event: event?.outcome ?? null, changes: await admin.auditChange.count({ where: { record_id: id } }) });
      }
      return verify(input);
    });
    try {
      const { attempts, calls } = await added(async () => expect((await signIn(wrong)).status).toBe(401));
      const [attempt] = attempts;
      expect(seen).toContainEqual({ id: attempt!.id, event: null, changes: 1 });
      calls.sort((a, b) => a.command.localeCompare(b.command));
      expect(attempt).toMatchObject({ owner_id: userId, source: "local", kind: "SIGN_IN", attempted_at: new Date(start), event: { kind: "SIGN_IN", outcome: "REFUSED" } });
      // AD-3: the path, the attempt and its outcome; never the email, the password or a header.
      const change = { position: 0, version: 1, before: null, is_effect: false, account_id: null, placement_date_before: null, placement_date_after: null };
      const call = { owner_id: userId, actor_kind: "SYSTEM", actor_ref: "local", called_at: new Date(start), input_bytes: null, refusal_code: null, submission_key: null };
      expect(calls).toEqual([
        {
          ...call,
          id: expect.any(String),
          command: "count_attempt",
          inputs: { path: "/sign-in/email" },
          changes: [
            {
              ...change,
              call_id: calls[0]!.id,
              table_name: "access_attempts",
              record_id: attempt!.id,
              after: { source: "local", kind: "SIGN_IN", attempted_at: new Date(start).toISOString() },
            },
          ],
        },
        {
          ...call,
          id: expect.any(String),
          command: "record_attempt_result",
          inputs: { attempt: attempt!.id, outcome: "REFUSED" },
          changes: [
            {
              ...change,
              call_id: calls[1]!.id,
              table_name: "security_events",
              record_id: attempt!.event!.id,
              after: { kind: "SIGN_IN", outcome: "REFUSED", attempt_id: attempt!.id, occurred_at: new Date(start).toISOString() },
            },
          ],
        },
      ]);
      for (const kept of [email, wrong, password]) expect(JSON.stringify(calls)).not.toContain(kept);
    } finally {
      spy.mockRestore();
    }
  });

  it("refuses a second event for one attempt, so an attempt and its result are one to one", async () => {
    const attempt = await admin.accessAttempt.findFirstOrThrow({ where: { owner_id: userId, event: { isNot: null } } });
    const second = { owner_id: userId, kind: attempt.kind, outcome: "ACCEPTED" as const, attempt_id: attempt.id, occurred_at: new Date(start) };
    await expect(admin.securityEvent.create({ data: second })).rejects.toMatchObject({
      code: "P2002",
      meta: { driverAdapterError: { cause: { constraint: { index: "security_events_attempt_id_key" } } } },
    });
    expect(await admin.securityEvent.count({ where: { attempt_id: attempt.id } })).toBe(1);
  });

  it("records each kind's result, accepted or refused", async () => {
    at(5);
    const { attempts } = await added(async () => {
      expect((await signIn(wrong)).status).toBe(401);
      const pending = await signIn(password);
      expect(await pending.json()).toMatchObject({ twoFactorRedirect: true });
      const cookie = { cookie: cookiesOf(pending) };
      const code = await totp();
      expect((await post("/two-factor/verify-totp", { code: code.replace(/\d$/, (digit) => String((Number(digit) + 1) % 10)) }, cookie)).status).toBe(401);
      expect((await post("/two-factor/verify-totp", { code }, cookie)).status).toBe(200);
      const again = { cookie: cookiesOf(await signIn(password)) };
      expect((await post("/two-factor/verify-backup-code", { code: "no-es-un-codigo" }, again)).status).toBe(401);
      expect((await post("/two-factor/verify-backup-code", { code: backupCodes[0] }, again)).status).toBe(200);
    });
    expect(attempts.map(({ kind, event }) => `${kind} ${event?.kind} ${event?.outcome}`).sort()).toEqual([
      "BACKUP_CODE BACKUP_CODE ACCEPTED",
      "BACKUP_CODE BACKUP_CODE REFUSED",
      "SIGN_IN SIGN_IN ACCEPTED",
      "SIGN_IN SIGN_IN ACCEPTED",
      "SIGN_IN SIGN_IN REFUSED",
      "TOTP TOTP ACCEPTED",
      "TOTP TOTP REFUSED",
    ]);
  });

  it("refuses a source with 5 failures within 15 minutes until 15 minutes after the 5th, a success resetting nothing; then a correct one succeeds", async () => {
    // Minutes 120 to 125: four failures and a success between them, then the 5th failure. The
    // success leaves its pending TOTP step's cookie.
    let pending = "";
    for (const [minute, secret, status] of [
      [120, wrong, 401],
      [121, wrong, 401],
      [122, wrong, 401],
      [123, password, 200],
      [124, wrong, 401],
      [125, wrong, 401],
    ] as const) {
      at(minute);
      const response = await signIn(secret);
      expect(response.status).toBe(status);
      if (status === 200) pending = cookiesOf(response);
    }
    at(126);
    const verify = vi.spyOn(context.password, "verify");
    const { attempts, calls } = await added(async () => refused(await signIn(password)));
    // A refused attempt never reaches the endpoint, and keeps its row and its LIMITED event.
    expect(verify).not.toHaveBeenCalled();
    verify.mockRestore();
    expect(attempts).toMatchObject([{ source: "local", kind: "SIGN_IN", event: { kind: "SIGN_IN", outcome: "LIMITED" } }]);
    expect(calls).toMatchObject([
      {
        actor_kind: "SYSTEM",
        actor_ref: "local",
        command: "count_attempt",
        inputs: { path: "/sign-in/email" },
        refusal_code: "limit_reached",
        changes: [
          { position: 0, table_name: "access_attempts", record_id: attempts[0]!.id, version: 1 },
          { position: 1, table_name: "security_events", record_id: attempts[0]!.event!.id, version: 1, after: { outcome: "LIMITED" } },
        ],
      },
    ]);
    // Every counted path from the source is refused until then: a correct TOTP code on the pending
    // step that would otherwise pass included.
    at(130);
    await refused(await post("/two-factor/verify-totp", { code: await totp() }, { cookie: pending }));
    vi.setSystemTime(start + 140 * 60_000 - 1);
    await refused(await signIn(password));
    at(140);
    expect((await signIn(password)).status).toBe(200);
  });

  it("refuses every attempt once the account has 20 failures within an hour from any sources, until 15 minutes after the 20th", async () => {
    vi.stubEnv("APP_ENV", "production");
    const sources = ["192.0.2.11", "192.0.2.12", "198.51.100.13", "198.51.100.14", "203.0.113.15"];
    // Minutes 240 to 297: one failure every 3 minutes, each source's four of them 15 minutes apart.
    for (let failure = 0; failure < 20; failure++) {
      at(240 + failure * 3);
      expect((await signIn(wrong, { "cf-connecting-ip": sources[failure % 5]! })).status).toBe(401);
    }
    at(298);
    const { attempts } = await added(async () => {
      await refused(await signIn(password, { "cf-connecting-ip": "203.0.113.16" }));
      await refused(await signIn(password, { "cf-connecting-ip": "192.0.2.11" }));
    });
    expect(attempts.map(({ source, event }) => `${source} ${event?.outcome}`).sort()).toEqual(["192.0.2.11 LIMITED", "203.0.113.16 LIMITED"]);
    vi.setSystemTime(start + 312 * 60_000 - 1);
    await refused(await signIn(password, { "cf-connecting-ip": "198.51.100.17" }));
    at(312);
    expect((await signIn(password, { "cf-connecting-ip": "198.51.100.17" })).status).toBe(200);
  });

  it("lets one of five attempts arriving together at 4 failures reach the password check, and refuses the rest", async () => {
    for (const minute of [360, 361, 362, 363]) {
      at(minute);
      expect((await signIn(wrong)).status).toBe(401);
    }
    at(364);
    const verify = vi.spyOn(context.password, "verify");
    try {
      let responses: Response[] = [];
      const { attempts } = await added(async () => {
        responses = await Promise.all(Array.from({ length: 5 }, () => signIn(wrong)));
      });
      expect(statuses(responses)).toEqual([401, 429, 429, 429, 429]);
      expect(verify).toHaveBeenCalledTimes(1);
      expect(outcomes(attempts)).toEqual(["LIMITED", "LIMITED", "LIMITED", "LIMITED", "REFUSED"]);
    } finally {
      verify.mockRestore();
    }
  });

  it("takes Cloudflare's connecting address as the source in production, and no forwarding header", async () => {
    vi.stubEnv("APP_ENV", "production");
    at(480);
    const { attempts, calls } = await added(async () => {
      expect((await signIn(wrong, { "cf-connecting-ip": "192.0.2.21", "x-forwarded-for": "198.51.100.22" })).status).toBe(401);
    });
    expect(attempts).toMatchObject([{ source: "192.0.2.21" }]);
    expect(calls.map(({ actor_ref }) => actor_ref)).toEqual(["192.0.2.21", "192.0.2.21"]);
  });

  it("gives better-auth's own address read the same header: a session from production keeps the connecting address", async () => {
    vi.stubEnv("APP_ENV", "production");
    at(485);
    const addresses = { "cf-connecting-ip": "203.0.113.25", "x-forwarded-for": "198.51.100.26" };
    const pending = await signIn(password, addresses);
    expect(pending.status).toBe(200);
    const signedIn = await post("/two-factor/verify-totp", { code: await totp() }, { ...addresses, cookie: cookiesOf(pending) });
    expect(signedIn.status).toBe(200);
    const { token } = (await signedIn.json()) as { token: string };
    expect(await admin.session.findUniqueOrThrow({ where: { token }, select: { ipAddress: true } })).toEqual({ ipAddress: "203.0.113.25" });
  });

  it.each([
    ["no connecting address", { "x-forwarded-for": "198.51.100.22" }],
    ["text for one", { "cf-connecting-ip": "no-es-una-direccion" }],
  ])("refuses a production attempt with %s as invalid_input, writing nothing", async (_, headers) => {
    vi.stubEnv("APP_ENV", "production");
    at(490);
    const { attempts, calls } = await added(async () => {
      const response = await signIn(password, headers);
      expect(response.status).toBe(400);
      expect(await response.json()).toEqual({ code: "invalid_input", message: "Revisa los datos: alguno no es válido." });
    });
    expect([attempts, calls]).toEqual([[], []]);
  });

  it.each(["development", "drill"])("counts one fixed local source under %s", async (environment) => {
    vi.stubEnv("APP_ENV", environment);
    at(500);
    const { attempts } = await added(async () => expect((await signIn(wrong, { "cf-connecting-ip": "192.0.2.31" })).status).toBe(401));
    expect(attempts).toMatchObject([{ source: "local" }]);
  });

  // The hook's error leaves better-auth's handler (NFR-7, AD-31), so the route answers it.
  it.each([undefined, "staging"])("fails closed under APP_ENV %s, answering 500 with no body and writing nothing", async (environment) => {
    vi.stubEnv("APP_ENV", environment);
    at(510);
    const { attempts, calls } = await added(async () => {
      const response = await POST(request("/sign-in/email", { email, password }));
      expect(response.status).toBe(500);
      expect(response.body).toBeNull();
    });
    expect([attempts, calls]).toEqual([[], []]);
  });
});
