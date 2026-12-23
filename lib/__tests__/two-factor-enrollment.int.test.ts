import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { admin, removeOwners } from "@/lib/db/__tests__/roles";
import { auth } from "@/lib/access/auth";
import { db, installEffects } from "@/lib/db";

// U2 on a new TOTP enrollment, through SetupMFAForm's two calls: enable with the password, then
// verify a code from the authenticator. better-auth 1.7 stores the enrollment unverified and turns
// two-factor on only once that first code checks out. Fictional owner, removed after the run.
const email = "valeria.enrolamiento@example.test";
const password = crypto.randomUUID();

// What an authenticator does with the otpauth URI: its secret is the raw secret in base32 (RFC 4648).
const secretFrom = (totpURI: string) => {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const bits = [...(new URL(totpURI).searchParams.get("secret") ?? "")]
    .map((char) => alphabet.indexOf(char).toString(2).padStart(5, "0"))
    .join("");
  return Buffer.from((bits.match(/.{8}/g) ?? []).map((byte) => parseInt(byte, 2))).toString();
};

const enrollment = () =>
  db.user.findUnique({ where: { email }, select: { twoFactorEnabled: true, twofactors: { select: { verified: true } } } });

// The verify step counts its attempt through runWrite (FR-64).
beforeAll(() => installEffects([]));

afterAll(async () => {
  try {
    await removeOwners((await admin.user.findMany({ where: { email }, select: { id: true } })).map(({ id }) => id));
  } finally {
    await db.$disconnect();
  }
});

describe("a new TOTP enrollment", () => {
  it("stays unverified until its first code checks out, then turns two-factor on", async () => {
    // FR-2: no sign-up, so the owner is made as the other int fixtures make one, then signs in.
    const context = await auth.$context;
    // better-auth 1.7 asks createUser where the user came from and runs the validateUserInfo gate on it.
    const user = await context.internalAdapter.createUser({ name: "Valeria Prueba", email, emailVerified: true }, { method: "email-password" });
    await context.internalAdapter.linkAccount({ userId: user.id, providerId: "credential", accountId: user.id, password: await context.password.hash(password) });
    const { headers } = await auth.api.signInEmail({ body: { email, password }, returnHeaders: true });
    const session = new Headers({ cookie: headers.getSetCookie().map((cookie: string) => cookie.split(";")[0]).join("; ") });

    const enabled = await auth.api.enableTwoFactor({ body: { password }, headers: session });
    if (enabled.method !== "totp") throw new Error(`expected a TOTP enrollment, got ${enabled.method}`);
    expect(await enrollment()).toEqual({ twoFactorEnabled: false, twofactors: [{ verified: false }] });

    const { code } = await auth.api.generateTOTP({ body: { secret: secretFrom(enabled.totpURI) } });
    await auth.api.verifyTOTP({ body: { code }, headers: session });
    expect(await enrollment()).toEqual({ twoFactorEnabled: true, twofactors: [{ verified: true }] });
  });
});
