import { randomBytes } from "node:crypto";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import "@/lib/db/__tests__/roles";
import { stubProduction } from "@/lib/config/__tests__/env";
import { db } from "@/lib/db";

// FR-10, AD-6: better-auth's handler answers a body that is not JSON with its own 400 and reason,
// before any check of its own, so the app parses nothing here.
type Post = (typeof import("@/app/api/auth/[...all]/route"))["POST"];
let POST: Post;

beforeAll(async () => {
  ({ POST } = await import("@/app/api/auth/[...all]/route"));
});

afterAll(async () => {
  await db.$disconnect();
});

it("answers a sign-in body that is not JSON with a 400 and its reason", async () => {
  const request = new Request("http://localhost/api/auth/sign-in/email", { method: "POST", headers: { "content-type": "application/json" }, body: "{" });
  const response = await POST(request);
  expect(response.status).toBe(400);
  expect(await response.json()).toMatchObject({ code: "BAD_REQUEST", message: "Invalid JSON in request body" });
});

// FR-2: sign-up is unavailable in every environment, each under a complete fictional config; the
// client in lib/db keeps the throwaway's address it read when it loaded.
describe("sign-up (FR-2)", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each(["development", "ci", "drill", "production"] as const)(
    "answers a sign-up under %s with better-auth's 400 EMAIL_PASSWORD_SIGN_UP_DISABLED, writing no user",
    async (env) => {
      stubProduction({ APP_ENV: env });
      vi.resetModules();
      const { POST: post } = await import("@/app/api/auth/[...all]/route");
      const address = process.env.BETTER_AUTH_URL!;
      const body = { name: "Valeria Prueba", email: "valeria.registro@example.test", password: randomBytes(18).toString("base64url") };
      const response = await post(
        new Request(`${address}/api/auth/sign-up/email`, { method: "POST", headers: { "content-type": "application/json", origin: address }, body: JSON.stringify(body) }),
      );
      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({ code: "EMAIL_PASSWORD_SIGN_UP_DISABLED" });
      expect(await db.user.count()).toBe(0);
    },
  );
});
