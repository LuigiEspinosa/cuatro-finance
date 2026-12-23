import { randomBytes } from "node:crypto";
import { afterEach, expect, it, vi } from "vitest";
import { stubProduction } from "@/lib/config/__tests__/env";

// FR-2: sign-up is unavailable in every environment, on the server call too. No database: the client
// is an empty stand-in, so a refusal that reached it would fail here.
vi.mock("@/lib/db", () => ({ db: {} }));
vi.mock("@/lib/log", async (importOriginal) => ({ ...(await importOriginal<typeof import("@/lib/log")>()), log: vi.fn() }));

afterEach(() => {
  vi.unstubAllEnvs();
});

it.each(["development", "ci", "drill", "production"] as const)("refuses sign-up under %s with better-auth's 400 EMAIL_PASSWORD_SIGN_UP_DISABLED", async (env) => {
  stubProduction({ APP_ENV: env });
  vi.resetModules();
  const { auth } = await import("@/lib/access/auth");
  const body = { name: "Valeria Prueba", email: "valeria.registro@example.test", password: randomBytes(18).toString("base64url") };
  await expect(auth.api.signUpEmail({ body })).rejects.toMatchObject({ statusCode: 400, body: { code: "EMAIL_PASSWORD_SIGN_UP_DISABLED" } });
});
