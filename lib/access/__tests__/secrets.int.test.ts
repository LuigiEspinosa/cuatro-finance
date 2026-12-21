import { randomBytes } from "node:crypto";
import { symmetricDecrypt } from "better-auth/crypto";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { admin, removeOwners } from "@/lib/db/__tests__/roles";
import { db, installEffects } from "@/lib/db";

// FR-6, FR-7, AD-30: the auth secret list and the stored TOTP secret against a real database, through
// better-auth. Valeria Prueba is fictional, her password and every secret are made per run, and her rows
// go after it. Each phase imports lib/access/auth afresh under its own list. Only Date is faked: each
// counted attempt runs 20 minutes after the one before, so no attempt limit (A-13) answers in place of
// the check under test.
type Auth = (typeof import("@/lib/access/auth"))["auth"];

const email = "valeria.secretos.2-13@example.test";
const password = randomBytes(18).toString("base64url");
const [older, newer] = [randomBytes(32).toString("base64url"), randomBytes(32).toString("base64url")];
const start = Date.parse("2026-04-14T14:00:00.000Z");
let minutes = 0;
const later = () => vi.setSystemTime(start + (minutes += 20) * 60_000);

let auth: Auth;
let userId = "";
// Her TOTP secret as her authenticator app holds it, and the cookies and session token the first phase
// leaves: a session from a trusted device, and that device's cookie.
let totpSecret = "";
let firstSession = "";
let firstToken = "";

// lib/access/auth afresh, made under the given list.
const under = async (list: string) => {
  vi.stubEnv("BETTER_AUTH_SECRETS", list);
  vi.resetModules();
  ({ auth } = await import("@/lib/access/auth"));
  return auth.$context;
};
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
const stored = () => admin.twoFactor.findFirstOrThrow({ where: { userId }, select: { secret: true, backupCodes: true } });
// A code from her TOTP secret, as her authenticator app would show it now.
const code = async () => (await auth.api.generateTOTP({ body: { secret: totpSecret } })).code;
// The password step, as the sign-in screen takes it; yields the cookies it leaves.
const passwordStep = async () => keep((await auth.api.signInEmail({ body: { email, password }, returnHeaders: true })).headers);
// Both sign-in steps, the second trusting the device when asked; yields the cookies they leave.
const signIn = async (trustDevice?: boolean) => {
  const pending = await passwordStep();
  const verified = await auth.api.verifyTOTP({ body: { code: await code(), trustDevice }, headers: new Headers({ cookie: pending }), returnHeaders: true });
  return keep(verified.headers, pending);
};
// The trusted device's cookie among a browser's cookies.
const deviceOf = (cookies: string) => cookies.split("; ").find((pair) => pair.includes(".trust_device=")) ?? "";
const sessionOf = (cookie: string) => auth.api.getSession({ headers: new Headers({ cookie }) });
// The TOTP step of a sign-in with a correct code, which must fail.
const totpStepFails = async () => {
  const pending = await passwordStep();
  return auth.api.verifyTOTP({ body: { code: await code() }, headers: new Headers({ cookie: pending }) });
};

beforeAll(async () => {
  // Each sign-in and TOTP step counts its attempt through runWrite (FR-64).
  installEffects([]);
  vi.useFakeTimers({ toFake: ["Date"] });
  later();
  const context = await under(`1:${older}`);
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
      await removeOwners([userId]);
    }
  } finally {
    await db.$disconnect();
  }
});

describe("the auth secret list", { timeout: 60_000 }, () => {
  it("under 1:<a>, writes her TOTP secret under version 1 as she enrolls, and signs her in", async () => {
    const context = await auth.$context;
    later();
    const setting = await passwordStep();
    const enrolled = await auth.api.enableTwoFactor({ body: { password }, headers: new Headers({ cookie: setting }) });
    if (enrolled.method !== "totp") throw new Error(`expected a TOTP enrollment, got ${enrolled.method}`);
    const { secret } = await stored();
    expect(secret.startsWith("$ba$1$")).toBe(true);
    totpSecret = await symmetricDecrypt({ key: context.secretConfig, data: secret });
    await auth.api.verifyTOTP({ body: { code: await code() }, headers: new Headers({ cookie: setting }) });
    later();
    const trusting = await signIn(true);
    expect(await sessionOf(trusting)).toMatchObject({ user: { id: userId, twoFactorEnabled: true } });
    // The device her TOTP step trusted: her next password step completes without the TOTP step.
    later();
    const trusted = await auth.api.signInEmail({ body: { email, password }, headers: new Headers({ cookie: deviceOf(trusting) }), returnHeaders: true });
    expect(trusted.response).not.toHaveProperty("twoFactorRedirect");
    firstSession = keep(trusted.headers);
    firstToken = trusted.response.token;
    expect(await sessionOf(firstSession)).toMatchObject({ user: { id: userId } });
  });

  it("under 2:<b>,1:<a>, ends the session signed before, ends the trusted device, verifies a code from her version 1 secret, and writes regenerated backup codes under version 2", async () => {
    await under(`2:${newer},1:${older}`);
    // Its row still holds an unexpired session at this instant: only its signature fails now.
    expect(await admin.session.count({ where: { token: firstToken, expiresAt: { gt: new Date() } } })).toBe(1);
    expect(await sessionOf(firstSession)).toBeNull();
    // The device's latest cookie, whose record the trusted sign-in just made: its signature fails now,
    // so the password step asks for the TOTP step again.
    later();
    expect(await auth.api.signInEmail({ body: { email, password }, headers: new Headers({ cookie: deviceOf(firstSession) }) })).toMatchObject({ twoFactorRedirect: true });
    later();
    const session = await signIn();
    expect(await sessionOf(session)).toMatchObject({ user: { id: userId } });
    await auth.api.generateBackupCodes({ body: { password }, headers: new Headers({ cookie: session }) });
    const { secret, backupCodes } = await stored();
    expect([secret.startsWith("$ba$1$"), backupCodes.startsWith("$ba$2$")]).toEqual([true, true]);
  });

  it("under 2:<b> alone, refuses her stored version 1 secret, so a correct code no longer verifies", async () => {
    await under(`2:${newer}`);
    later();
    await expect(totpStepFails()).rejects.toThrow("Secret version 1 not found");
  });

  it("refuses her stored TOTP secret with its tag cut by each of 1 to 16 bytes, and takes it whole again (FR-7)", async () => {
    await under(`2:${newer},1:${older}`);
    const { secret: whole } = await stored();
    try {
      for (let bytes = 1; bytes <= 16; bytes++) {
        // The tag is the value's last 16 bytes, 32 hex characters.
        await admin.twoFactor.updateMany({ where: { userId }, data: { secret: whole.slice(0, -2 * bytes) } });
        later();
        await expect(totpStepFails()).rejects.toThrow("invalid tag");
      }
    } finally {
      await admin.twoFactor.updateMany({ where: { userId }, data: { secret: whole } });
    }
    later();
    expect(await sessionOf(await signIn())).toMatchObject({ user: { id: userId } });
  });
});
