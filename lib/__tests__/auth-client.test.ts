import { randomBytes } from "node:crypto";
import { afterEach, expect, it, vi } from "vitest";

// FR-16: the browser client names no address. In a browser no server variable reaches its bundle, so
// its requests go to the page's own origin. A stub answers every request.
const answered = vi.fn<typeof fetch>(async () => Response.json({ code: "INVALID_EMAIL_OR_PASSWORD" }, { status: 401 }));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  answered.mockClear();
});

// A sign-in through a client made afresh, as the sign-in screen sends it; yields each requested address.
const signIn = async (): Promise<string[]> => {
  vi.stubEnv("BETTER_AUTH_URL", undefined);
  vi.stubGlobal("fetch", answered);
  vi.resetModules();
  const { authClient } = await import("@/lib/auth-client");
  await authClient.signIn.email({ email: "valeria.cliente@example.test", password: randomBytes(12).toString("base64url") });
  return answered.mock.calls.map(([url]) => (url instanceof Request ? url.url : String(url)));
};

it("sends sign-in to the page's own origin in a browser", async () => {
  vi.stubGlobal("window", { location: { origin: "https://finanzas.example.test" } });
  expect(await signIn()).toEqual(["https://finanzas.example.test/api/auth/sign-in/email"]);
});
