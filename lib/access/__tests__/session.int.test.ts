import { randomBytes } from "node:crypto";
import { symmetricDecrypt } from "better-auth/crypto";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { admin, removeOwners } from "@/lib/db/__tests__/roles";
import { db, installEffects } from "@/lib/db";

// FR-2, NFR-4, AD-4, AD-27: the session window against a real database, through better-auth and
// the guard. Valeria Prueba is fictional, her password is made per run, and her rows go after it.
type Auth = (typeof import("@/lib/access/auth"))["auth"];
type GuardRoute = (typeof import("@/lib/access/guard"))["guardRoute"];

const email = "valeria.sesion.2-7@example.test";
const password = randomBytes(18).toString("base64url");
// Only Date is faked, from a fictional morning before today, so better-auth's purge of expired
// verification rows reaches only rows this test made.
const start = Date.parse("2026-03-10T14:00:00.000Z");
const at = (minutes: number) => vi.setSystemTime(start + minutes * 60_000);

let auth: Auth;
let guardRoute: GuardRoute;
let context: Awaited<Auth["$context"]>;
let userId = "";
// The backup codes her TOTP setup returns.
let backupCodes: string[] = [];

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
// The session's token as its row holds it: the signed cookie value before its signature.
const token = (cookie: string) => {
  const pair = cookie.split("; ").find((each) => each.startsWith(`${context.authCookies.sessionToken.name}=`)) ?? "";
  const value = decodeURIComponent(pair.slice(pair.indexOf("=") + 1));
  return value.slice(0, value.lastIndexOf("."));
};
const row = (cookie: string) => db.session.findUnique({ where: { token: token(cookie) } });
// A code from her TOTP secret, as her authenticator app would show it now.
const totp = async () => {
  const { secret } = await db.twoFactor.findFirstOrThrow({ where: { userId } });
  return (await auth.api.generateTOTP({ body: { secret: await symmetricDecrypt({ key: context.secretConfig, data: secret }) } })).code;
};
// The password step, as the sign-in screen takes it; yields the cookies it leaves.
const passwordStep = async (rememberMe?: boolean) => keep((await auth.api.signInEmail({ body: { email, password, rememberMe }, returnHeaders: true })).headers);
// Both sign-in steps, as the sign-in screens take them; yields the session's cookies.
const signIn = async (rememberMe?: boolean) => {
  const pending = await passwordStep(rememberMe);
  const second = await auth.api.verifyTOTP({ body: { code: await totp() }, headers: new Headers({ cookie: pending }), returnHeaders: true });
  return keep(second.headers, pending);
};
const request = (cookie: string) => new Request("http://localhost/api/accounts", { headers: { cookie } });
const accepted = async (cookie: string) => {
  expect(await guardRoute(request(cookie))).toEqual({ kind: "session", ownerId: userId });
};
const refused = async (cookie: string) => {
  const refusal = await guardRoute(request(cookie)).catch((thrown: unknown) => thrown);
  expect(refusal).toBeInstanceOf(Response);
  expect((refusal as Response).status).toBe(401);
};

beforeAll(async () => {
  // better-auth reads its secret once, when lib/access loads: one made for this run.
  vi.stubEnv("BETTER_AUTH_SECRET", randomBytes(32).toString("base64url"));
  ({ auth } = await import("@/lib/access/auth"));
  ({ guardRoute } = await import("@/lib/access/guard"));
  context = await auth.$context;
  // Each sign-in and TOTP step counts its attempt through runWrite (FR-64).
  installEffects([]);
  vi.useFakeTimers({ toFake: ["Date"] });
  at(0);
  // better-auth 1.7 asks createUser where the user came from and runs the validateUserInfo gate on it.
  const user = await context.internalAdapter.createUser({ name: "Valeria Prueba", email, emailVerified: true }, { method: "email-password" });
  userId = user.id;
  await context.internalAdapter.linkAccount({ userId, providerId: "credential", accountId: userId, password: await context.password.hash(password) });
});

afterAll(async () => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  try {
    if (userId) {
      await admin.verification.deleteMany({ where: { value: userId } });
      // Her attempts, their events and audit go first; her sessions, accounts, and TOTP row go with
      // her by cascade.
      await removeOwners([userId]);
    }
  } finally {
    await db.$disconnect();
  }
});

describe("the session window", { timeout: 60_000 }, () => {
  it("refuses every session until its owner sets up TOTP, then only the one the setup leaves counts (FR-2)", async () => {
    at(0);
    const setting = await passwordStep();
    const other = await passwordStep();
    await refused(setting);
    await refused(other);
    // better-auth 1.7 returns a union over the second factor; only the TOTP branch carries backup codes.
    const enrolled = await auth.api.enableTwoFactor({ body: { password }, headers: new Headers({ cookie: setting }) });
    if (enrolled.method !== "totp") throw new Error(`expected a TOTP enrollment, got ${enrolled.method}`);
    backupCodes = enrolled.backupCodes;
    const enabled = await auth.api.verifyTOTP({ body: { code: await totp() }, headers: new Headers({ cookie: setting }), returnHeaders: true });
    await accepted(keep(enabled.headers, setting));
    // Her other password session never passed the TOTP step itself, though she has TOTP now: it
    // ends with its row.
    expect(await row(other)).toMatchObject({ twoFactorVerified: false });
    await refused(other);
    expect(await row(other)).toBeNull();
  });

  it("accepts a session whose TOTP step took a backup code, marked as past the step (FR-2)", async () => {
    const pending = await passwordStep();
    const second = await auth.api.verifyBackupCode({ body: { code: backupCodes[0] ?? "" }, headers: new Headers({ cookie: pending }), returnHeaders: true });
    const session = keep(second.headers, pending);
    await accepted(session);
    expect(await row(session)).toMatchObject({ twoFactorVerified: true });
  });

  it("refuses a request without a session cookie", async () => {
    await refused("");
  });

  it("refuses a session whose TOTP step is pending", async () => {
    const first = await auth.api.signInEmail({ body: { email, password }, returnHeaders: true });
    // better-auth 1.7 also names the factors the pending session can present.
    expect(first.response).toEqual({ twoFactorRedirect: true, twoFactorMethods: ["totp"] });
    await refused(keep(first.headers));
  });

  it("slides the window: used at minute 29, a session is accepted at minute 31, and one idle since minute 0 ends then with its row", async () => {
    at(0);
    const used = await signIn();
    const idle = await signIn();
    at(29);
    await accepted(used);
    // The request moved the expiry to its own instant plus 30 minutes: minute 59.
    expect((await row(used))?.expiresAt.getTime()).toBe(start + 59 * 60_000);
    at(31);
    await accepted(used);
    expect(await row(idle)).not.toBeNull();
    await refused(idle);
    expect(await row(idle)).toBeNull();
  });

  it("ends a session 24 hours after its creation however often it is used, and deletes its row", async () => {
    at(0);
    const session = await signIn();
    // Used every 29 minutes, up to 23:41.
    for (let minute = 29; minute <= 23 * 60 + 41; minute += 29) {
      at(minute);
      await accepted(session);
    }
    at(24 * 60);
    await refused(session);
    expect(await row(session)).toBeNull();
  });

  it("refuses a session once its owner signs out", async () => {
    const session = await signIn();
    await accepted(session);
    await auth.api.signOut({ headers: new Headers({ cookie: session }) });
    await refused(session);
  });

  it("refuses a session whose row is gone, so no cookie cache answers for the database", async () => {
    const session = await signIn();
    await accepted(session);
    await admin.session.delete({ where: { token: token(session) } });
    await refused(session);
  });

  it("refuses at 23:45 a session signed in without being remembered, which better-auth never slides (NFR-4)", async () => {
    at(0);
    const session = await signIn(false);
    // better-auth gave it a day, past the window, so the TOTP step left it unmarked.
    expect(await row(session)).toMatchObject({ twoFactorVerified: false, expiresAt: new Date(start + 24 * 60 * 60_000) });
    at(23 * 60 + 45);
    await refused(session);
    expect(await row(session)).toBeNull();
  });
});
