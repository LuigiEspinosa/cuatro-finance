import { afterEach, describe, expect, it, vi } from "vitest";
import { auth } from "@/lib/access/auth";
import { sessionCookie } from "@/lib/access/session";
import { log } from "@/lib/log";
import nextConfig from "@/next.config";

// No database: like CI's coverage job, a unit test runs without the generated Prisma client.
vi.mock("@/lib/db", () => ({ db: {} }));
// The logger's own tests read the line it writes; here its event and fields.
vi.mock("@/lib/log", async (importOriginal) => ({ ...(await importOriginal<typeof import("@/lib/log")>()), log: vi.fn() }));

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("the session window", () => {
  it("is better-auth's own: a 30-minute expiry slid on every getSession, no cookie cache, no nextCookies()", async () => {
    const context = await auth.$context;
    expect(context.sessionConfig).toMatchObject({ expiresIn: 1800, updateAge: 0 });
    expect(context.options.session?.cookieCache?.enabled).toBe(false);
    expect(context.options.plugins?.map(({ id }) => id)).not.toContain("next-cookies");
  });

  it("keeps each session's own TOTP mark, which no endpoint takes as input", () => {
    expect(auth.options.session.additionalFields.twoFactorVerified).toEqual({ type: "boolean", input: false, defaultValue: false });
  });

  it.each([
    ["/two-factor/verify-totp", 1800, true],
    ["/two-factor/verify-backup-code", 1800, true],
    // A sign-in without remember-me: better-auth gives it a day and never slides it.
    ["/two-factor/verify-totp", 24 * 60 * 60, false],
    ["/sign-in/email", 1800, false],
    ["/two-factor/disable", 1800, false],
  ])("marks a session %s creates expiring in %i seconds as past the TOTP step: %s", async (path, seconds, passed) => {
    // A copied session's mark never carries over: the hook writes it last.
    const copied = { token: "sesion-de-prueba", expiresAt: new Date(Date.now() + seconds * 1000), twoFactorVerified: !passed };
    expect(await auth.options.databaseHooks.session.create.before(copied as never, { path } as never)).toEqual({ data: { ...copied, twoFactorVerified: passed } });
  });

  it("leaves unmarked a session created outside any endpoint", async () => {
    const created = { token: "sesion-de-prueba", expiresAt: new Date(Date.now() + 1800 * 1000) };
    expect(await auth.options.databaseHooks.session.create.before(created as never, null)).toEqual({ data: { ...created, twoFactorVerified: false } });
  });

  it("gives the middleware better-auth's own session cookie, name and attributes", async () => {
    expect(sessionCookie).toEqual((await auth.$context).authCookies.sessionToken);
    expect(sessionCookie.attributes.maxAge).toBe(1800);
  });

  it("names the session cookie as better-auth does when only a fallback variable sets the base URL", async () => {
    vi.stubEnv("BETTER_AUTH_URL", undefined);
    vi.stubEnv("NEXT_PUBLIC_BETTER_AUTH_URL", "https://finanzas.example.test");
    vi.resetModules();
    const context = await (await import("@/lib/access/auth")).auth.$context;
    const { sessionCookie: named } = await import("@/lib/access/session");
    // better-auth took the https base URL from the fallback, yet both sides read the one flag.
    expect(context.options.baseURL).toBe("https://finanzas.example.test");
    expect(named).toEqual(context.authCookies.sessionToken);
  });
});

describe("better-auth's logger and errors (NFR-7, AD-31)", () => {
  it("writes each of its error lines as one auth_error line with its error's code alone, and nothing below error", async () => {
    const { logger } = await auth.$context;
    vi.mocked(log).mockClear();
    // As a Prisma model query rejects: its SQLSTATE under meta, Postgres's message on the error.
    const message = "fila de prueba";
    const error = Object.assign(new Error(message), { code: "P2039", meta: { driverAdapterError: { cause: { originalCode: "P0001", originalMessage: message } } } });
    logger.warn("Invalid password");
    logger.info("fila de prueba");
    logger.error("Failed to delete session from database", error);
    logger.error("Invalid origin: https://example.test");
    expect(vi.mocked(log).mock.calls).toEqual([
      ["auth_error", { code: "P0001" }],
      ["auth_error", { code: undefined }],
    ]);
  });

  it("writes an error passed as the message itself, as list-sessions passes one, as one auth_error line with its code", async () => {
    const { logger } = await auth.$context;
    vi.mocked(log).mockClear();
    logger.error(Object.assign(new Error("fila de prueba"), { code: "ECONNRESET" }) as unknown as string);
    expect(log).toHaveBeenCalledExactlyOnceWith("auth_error", { code: "ECONNRESET" });
  });

  it("throws every error but an APIError out of its handler, for the route's one catch", () => {
    expect(auth.options.onAPIError).toEqual({ throw: true });
  });
});

describe("next.config.ts", () => {
  it("marks better-auth's own responses no-store, which the middleware leaves to it, and sets nothing else", async () => {
    expect(Object.keys(nextConfig)).toEqual(["headers"]);
    expect(await nextConfig.headers?.()).toEqual([{ source: "/api/auth/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] }]);
  });
});
