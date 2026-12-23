import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { twoFactor } from "better-auth/plugins";
import { provisioningConfig } from "@/lib/config";
import { db } from "@/lib/db";
import { errorCode, log } from "@/lib/log";
import { after, before } from "./attempts";
import { advanced, session } from "./session";

// FR-2: the TOTP step's two endpoints. Only a session one of them creates has passed the step.
const totpStep = ["/two-factor/verify-totp", "/two-factor/verify-backup-code"];

// Postgres session storage is sufficient for a single-user app
// Reject storing sessions in Redis for simplicity
function create() {
  // FR-16, AD-30: the public address as the base URL, so better-auth never derives one and trusts that
  // origin alone, and the auth secret list, whose first entry signs and encrypts.
  // AD-30: better-auth reads only the provisioning command's variables; the app's start check validates the rest.
  const { publicAddress, authSecrets } = provisioningConfig();
  return betterAuth({
    database: prismaAdapter(db, {
      provider: "postgresql",
    }),
    baseURL: publicAddress,
    secrets: authSecrets,
    advanced,
    // FR-2: one owner, made by the provisioning command; sign-up is unavailable in every environment.
    emailAndPassword: { enabled: true, disableSignUp: true },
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
}

let instance: ReturnType<typeof create> | undefined;
const current = () => (instance ??= create());
// next build loads this module with no environment, and register() refuses a start whose config does
// not parse, so better-auth is made at its first use, never when the module loads.
export const auth = {
  handler: (request: Request) => current().handler(request),
  get api() {
    return current().api;
  },
  get options() {
    return current().options;
  },
  get $context() {
    return current().$context;
  },
};
