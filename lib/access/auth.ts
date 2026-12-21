import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { twoFactor } from "better-auth/plugins";
import { db } from "@/lib/db";
import { errorCode, log } from "@/lib/log";
import { after, before } from "./attempts";
import { advanced, session } from "./session";

// FR-2: the TOTP step's two endpoints. Only a session one of them creates has passed the step.
const totpStep = ["/two-factor/verify-totp", "/two-factor/verify-backup-code"];

// Postgres session storage is sufficient for a single-user app
// Reject storing sessions in Redis for simplicity
// TODO: Add social providers
export const auth = betterAuth({
  database: prismaAdapter(db, {
    provider: "postgresql",
  }),
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  advanced,
  emailAndPassword: {
    enabled: true,
    // No email verification
    // Single admin user, seeded manually
    autoSignIn: true,
  },
  // No nextCookies(): with it a Server Component's getSession skips sliding the window (AD-4).
  plugins: [
    twoFactor({
      issuer: "Cuatro Finance",
    }),
  ],
  // FR-2: each session's own TOTP mark, which no endpoint takes as input.
  session: { ...session, additionalFields: { twoFactorVerified: { type: "boolean", input: false, defaultValue: false } } },
  // FR-64: each sign-in and TOTP attempt counted before its credential is checked, and its result.
  hooks: { before, after },
  databaseHooks: {
    session: {
      create: {
        // The hook runs last, over the default and any copied session, with the calling endpoint's
        // path. NFR-4: a session better-auth never slides (one not remembered keeps a day) stays unmarked.
        before: async (data, context) => ({
          data: {
            ...data,
            twoFactorVerified: totpStep.includes(context?.path ?? "") && data.expiresAt.getTime() <= Date.now() + session.expiresIn * 1000,
          },
        }),
      },
    },
  },
  // NFR-7, AD-31: each of better-auth's error lines is one event with its error's code, never its
  // message or arguments, and its warnings fall below the level (a failed sign-in is already a
  // security event, FR-64).
  // The error comes among its arguments, or as the message itself (list-sessions passes it so).
  logger: { level: "error", log: (_level, message, ...args) => log("auth_error", { code: errorCode([message, ...args].find((arg) => arg instanceof Error)) }) },
  // An APIError still answers as its own response; any other error leaves auth.handler before
  // better-auth or better-call logs it, for the route's one catch.
  onAPIError: { throw: true },
});
