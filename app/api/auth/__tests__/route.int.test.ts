import { randomBytes } from "node:crypto";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import "@/lib/db/__tests__/roles";
import { db } from "@/lib/db";

// FR-10, AD-6: better-auth's handler answers a body that is not JSON with its own 400 and reason,
// before any check of its own, so the app parses nothing here.
type Post = (typeof import("@/app/api/auth/[...all]/route"))["POST"];
let POST: Post;

beforeAll(async () => {
  // better-auth reads its secret once, when lib/access loads: one made for this run.
  vi.stubEnv("BETTER_AUTH_SECRET", randomBytes(32).toString("base64url"));
  ({ POST } = await import("@/app/api/auth/[...all]/route"));
});

afterAll(async () => {
  vi.unstubAllEnvs();
  await db.$disconnect();
});

it("answers a sign-in body that is not JSON with a 400 and its reason", async () => {
  const request = new Request("http://localhost/api/auth/sign-in/email", { method: "POST", headers: { "content-type": "application/json" }, body: "{" });
  const response = await POST(request);
  expect(response.status).toBe(400);
  expect(await response.json()).toMatchObject({ code: "BAD_REQUEST", message: "Invalid JSON in request body" });
});
