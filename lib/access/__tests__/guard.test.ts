import { APIError } from "better-auth/api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { guard, guardRoute } from "@/lib/access/guard";
import { acceptReturnAddress } from "@/lib/access/session";

// The guard with better-auth mocked: getSession answers what each case sets, the request's
// headers are what each case sends, and redirect throws the address it was given.
const mocked = vi.hoisted(() => ({ getSession: vi.fn(), deleteSession: vi.fn(), headers: new Headers() }));
vi.mock("@/lib/access/auth", () => ({
  auth: { api: { getSession: mocked.getSession }, $context: Promise.resolve({ internalAdapter: { deleteSession: mocked.deleteSession } }) },
}));
vi.mock("next/headers", () => ({ headers: async () => mocked.headers }));
vi.mock("next/navigation", () => ({
  redirect: (address: string) => {
    throw { redirect: address };
  },
}));

const windowMs = 30 * 60 * 1000;
const dayMs = 24 * 60 * 60 * 1000;
const now = Date.parse("2026-03-10T14:00:00.000Z");
// A fictional session as getSession yields it: created a minute ago, its own TOTP step completed,
// and its expiry slid to now plus the 30-minute window.
const found = ({
  createdAt = now - 60_000,
  expiresAt = now + windowMs,
  twoFactorVerified = true as boolean | null,
  twoFactorEnabled = true as boolean | null,
} = {}) => ({
  session: { token: "sesion-de-prueba", createdAt: new Date(createdAt), expiresAt: new Date(expiresAt), twoFactorVerified },
  user: { id: "valeria-prueba", twoFactorEnabled },
});
const actor = { kind: "session", ownerId: "valeria-prueba" };
const unauthorized = async (pending: Promise<unknown>) => {
  const refusal = await pending.catch((thrown: unknown) => thrown);
  expect(refusal).toBeInstanceOf(Response);
  expect((refusal as Response).status).toBe(401);
  expect(await (refusal as Response).json()).toEqual({ error: "Unauthorized" });
};
const request = () => new Request("http://localhost/api/accounts", { headers: { cookie: "sesion=valor-de-prueba" } });
const toLogin = { redirect: "/login?returnTo=%2Fdashboard" };

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(now);
  mocked.getSession.mockReset();
  mocked.deleteSession.mockReset();
  mocked.headers = new Headers({ "x-return-to": "/dashboard" });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("guard", () => {
  it("yields the actor of a session whose own TOTP step completed, reading and sliding this request's session", async () => {
    mocked.getSession.mockResolvedValue(found());
    expect(await guard()).toEqual(actor);
    expect(mocked.getSession).toHaveBeenCalledOnce();
    expect(mocked.getSession).toHaveBeenCalledWith({ headers: mocked.headers });
  });

  it("sends an ended session to sign-in with the address it was on, filters included", async () => {
    mocked.getSession.mockResolvedValue(null);
    mocked.headers.set("x-return-to", "/accounts/cuenta-1?desde=2026-03-01");
    await expect(guard()).rejects.toEqual({ redirect: "/login?returnTo=%2Faccounts%2Fcuenta-1%3Fdesde%3D2026-03-01" });
  });

  it.each([
    ["no address", null],
    ["a refused address", "//example.test"],
  ])("sends an ended session to plain sign-in with %s", async (_, address) => {
    mocked.getSession.mockResolvedValue(null);
    mocked.headers.delete("x-return-to");
    if (address) mocked.headers.set("x-return-to", address);
    await expect(guard()).rejects.toEqual({ redirect: "/login" });
  });

  it.each([false, null])("sends a session without TOTP (twoFactorEnabled %s) to its setup, keeping its row for the setup", async (twoFactorEnabled) => {
    mocked.getSession.mockResolvedValue(found({ twoFactorEnabled }));
    await expect(guard()).rejects.toEqual({ redirect: "/setup-mfa" });
    expect(mocked.deleteSession).not.toHaveBeenCalled();
  });

  it.each([false, null])("ends a session that did not pass the TOTP step itself (twoFactorVerified %s) and deletes its row", async (twoFactorVerified) => {
    mocked.getSession.mockResolvedValue(found({ twoFactorVerified }));
    await expect(guard()).rejects.toEqual(toLogin);
    expect(mocked.deleteSession).toHaveBeenCalledWith("sesion-de-prueba");
  });

  it.each([
    ["one millisecond past the slid window", now + windowMs + 1],
    ["24 hours ahead, as better-auth gives a session it never slides", now + dayMs],
  ])("ends a session whose expiry lies %s and deletes its row", async (_, expiresAt) => {
    mocked.getSession.mockResolvedValue(found({ expiresAt }));
    await expect(guard()).rejects.toEqual(toLogin);
    expect(mocked.deleteSession).toHaveBeenCalledWith("sesion-de-prueba");
  });

  it("accepts a session one millisecond short of 24 hours old", async () => {
    mocked.getSession.mockResolvedValue(found({ createdAt: now - dayMs + 1 }));
    expect(await guard()).toEqual(actor);
    expect(mocked.deleteSession).not.toHaveBeenCalled();
  });

  it.each([
    ["exactly 24 hours", 0],
    ["one millisecond past 24 hours", 1],
  ])("ends a session %s old and deletes its row", async (_, past) => {
    mocked.getSession.mockResolvedValue(found({ createdAt: now - dayMs - past }));
    await expect(guard()).rejects.toEqual(toLogin);
    expect(mocked.deleteSession).toHaveBeenCalledWith("sesion-de-prueba");
  });

  // better-auth answers a slide whose row went after its read with a 401, or a 500 when the update throws.
  it.each([
    [401, "UNAUTHORIZED"],
    [500, "INTERNAL_SERVER_ERROR"],
  ] as const)("re-reads without the slide after a %i, and ends the session whose row is gone", async (_, status) => {
    mocked.getSession.mockRejectedValueOnce(new APIError(status)).mockResolvedValueOnce(null);
    await expect(guard()).rejects.toEqual(toLogin);
    expect(mocked.getSession).toHaveBeenLastCalledWith({ headers: mocked.headers, query: { disableRefresh: true } });
  });

  it("accepts the session the re-read still finds", async () => {
    mocked.getSession.mockRejectedValueOnce(new APIError("INTERNAL_SERVER_ERROR")).mockResolvedValueOnce(found());
    expect(await guard()).toEqual(actor);
  });

  it("lets an outage through: the re-read fails too", async () => {
    const outage = new APIError("INTERNAL_SERVER_ERROR");
    mocked.getSession.mockRejectedValueOnce(new APIError("INTERNAL_SERVER_ERROR")).mockRejectedValueOnce(outage);
    await expect(guard()).rejects.toBe(outage);
  });

  it("lets any other error through without a re-read", async () => {
    const refusal = new APIError("BAD_REQUEST");
    mocked.getSession.mockRejectedValue(refusal);
    await expect(guard()).rejects.toBe(refusal);
    expect(mocked.getSession).toHaveBeenCalledOnce();
  });
});

describe("guardRoute", () => {
  it("yields the actor, reading the request's own session", async () => {
    mocked.getSession.mockResolvedValue(found());
    const sent = request();
    expect(await guardRoute(sent)).toEqual(actor);
    expect(mocked.getSession).toHaveBeenCalledWith({ headers: sent.headers });
  });

  it.each([
    ["an ended session", () => mocked.getSession.mockResolvedValue(null)],
    ["a session without TOTP", () => mocked.getSession.mockResolvedValue(found({ twoFactorEnabled: false }))],
    ["a session that did not pass the TOTP step itself", () => mocked.getSession.mockResolvedValue(found({ twoFactorVerified: false }))],
    ["a session past the slid window", () => mocked.getSession.mockResolvedValue(found({ expiresAt: now + dayMs }))],
    ["a session whose row went during its slide", () => mocked.getSession.mockRejectedValueOnce(new APIError("UNAUTHORIZED")).mockResolvedValueOnce(null)],
  ])("answers 401 to %s", async (_, arrange) => {
    arrange();
    await unauthorized(guardRoute(request()));
  });

  it("answers 401 to a session 24 hours old, and deletes its row", async () => {
    mocked.getSession.mockResolvedValue(found({ createdAt: now - dayMs }));
    await unauthorized(guardRoute(request()));
    expect(mocked.deleteSession).toHaveBeenCalledWith("sesion-de-prueba");
  });
});

describe("acceptReturnAddress", () => {
  it("accepts a path on this site as it is, filters included", () => {
    expect(acceptReturnAddress("/accounts/cuenta-1?desde=2026-03-01")).toBe("/accounts/cuenta-1?desde=2026-03-01");
  });

  it.each([
    ["a missing address", undefined],
    ["an empty address", ""],
    ["a repeated parameter", ["/dashboard", "/accounts"]],
    ["a relative path", "accounts"],
    ["another site", "https://example.test"],
    ["a protocol-relative address", "//example.test"],
    ["a backslash after the slash", "/\\example.test"],
    ["a tab, which a browser drops", "/\t/example.test"],
    ["a newline", "/accounts\n"],
    ["an address still encoded after one decode", "%2F%2Fexample.test"],
  ])("refuses %s", (_, value) => {
    expect(acceptReturnAddress(value)).toBeNull();
  });

  // The parameter as a sign-in page receives it: the query parser decodes it once.
  const parameter = (query: string) => new URLSearchParams(query).get("returnTo");

  it.each([
    ["a protocol-relative address", "returnTo=%2F%2Fexample.test"],
    ["a backslash after the slash", "returnTo=%2F%5Cexample.test"],
    ["a tab", "returnTo=%2F%09%2Fexample.test"],
    ["a protocol-relative address encoded twice", "returnTo=%252F%252Fexample.test"],
  ])("refuses %s sent encoded", (_, query) => {
    expect(acceptReturnAddress(parameter(query))).toBeNull();
  });

  it("accepts an encoded slash inside a path, which stays a path character on this site", () => {
    expect(acceptReturnAddress(parameter("returnTo=%2F%252F%252Fexample.test"))).toBe("/%2F%2Fexample.test");
  });
});
