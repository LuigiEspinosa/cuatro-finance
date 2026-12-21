import { generateKeyPairSync, randomBytes, sign } from "node:crypto";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { returnToHeader, sessionCookie } from "@/lib/access/session";
import { stubProduction } from "@/lib/config/__tests__/env";
import { config, middleware } from "@/middleware";

// The request entry point (AD-4, AD-19). The logger's own tests read the line it writes; here its event
// and fields, one mock across module instances. Every key fetch is stubbed and may reach only the
// fictional team's certs address.
const log = vi.hoisted(() => vi.fn());
vi.mock("@/lib/log", async (importOriginal) => ({ ...(await importOriginal<typeof import("@/lib/log")>()), log }));
const fetched = vi.fn<typeof fetch>();

// Fictional Access settings and a key pair made for the run, published under its kid.
const team = "equipo-prueba.cloudflareaccess.com";
const certs = `https://${team}/cdn-cgi/access/certs`;
const audience = randomBytes(32).toString("hex");
const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
const assertion = () => {
  const now = Math.floor(Date.now() / 1000);
  const input = `${encode({ alg: "RS256", kid: "llave-prueba" })}.${encode({ iss: `https://${team}`, aud: [audience], iat: now, nbf: now, exp: now + 600 })}`;
  return `${input}.${sign("sha256", Buffer.from(input), privateKey).toString("base64url")}`;
};
const inProduction = () => {
  stubProduction({ ACCESS_TEAM_DOMAIN: team, ACCESS_AUD: audience });
  fetched.mockImplementation(async () => Response.json({ keys: [{ ...publicKey.export({ format: "jwk" }), kid: "llave-prueba", alg: "RS256" }] }));
};

beforeEach(() => {
  log.mockClear();
  fetched.mockReset();
  vi.stubGlobal("fetch", fetched);
});
afterEach(() => {
  for (const [address] of fetched.mock.calls) expect(address).toBe(certs);
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

// A fictional signed value, with characters a cookie carries encoded.
const signed = "sesion-de-prueba.firma+de/prueba=";
const visit = (address: string, headers: Record<string, string> = {}) => middleware(new NextRequest(`http://localhost${address}`, { headers }));
// The nonce, in Next's pattern, and the whole policy around it.
const nonceOf = (csp: string | null) => /^default-src 'self'; script-src 'self' 'nonce-([A-Za-z0-9+/_-]+={0,2})';/.exec(csp ?? "")?.[1];
const policy = (nonce: string | undefined) =>
  `default-src 'self'; script-src 'self' 'nonce-${nonce}'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`;
// Every security header, HSTS only in production.
const secured = (response: Response, production: boolean) => {
  const csp = response.headers.get("content-security-policy");
  expect(nonceOf(csp)).toBeDefined();
  expect(csp).toBe(policy(nonceOf(csp)));
  expect(response.headers.get("referrer-policy")).toBe("same-origin");
  expect(response.headers.get("x-content-type-options")).toBe("nosniff");
  expect(response.headers.get("strict-transport-security")).toBe(production ? "max-age=31536000; includeSubDomains" : null);
};
const kinds = ["/dashboard", "/api/accounts", "/api/auth/get-session", "/_next/static/chunks/app.js", "/favicon.ico", "/login", "/mcp"];

it("runs on every path, in Node.js", () => {
  expect(config).toEqual({ runtime: "nodejs" });
});

describe("the security headers (AD-19)", () => {
  it.each(kinds)("passes %s on with every header and no HSTS outside production, the CSP forwarded for Next's nonce", async (path) => {
    vi.stubEnv("APP_ENV", "ci");
    const response = await visit(path);
    expect(response.headers.get("x-middleware-next")).toBe("1");
    secured(response, false);
    expect(response.headers.get("x-middleware-request-content-security-policy")).toBe(response.headers.get("content-security-policy"));
    expect(fetched).not.toHaveBeenCalled();
  });

  it.each(kinds)("passes %s on with HSTS too in production, an assertion verified off the Bypass set", async (path) => {
    inProduction();
    const response = await visit(path, path === "/mcp" ? {} : { "cf-access-jwt-assertion": assertion() });
    expect(response.headers.get("x-middleware-next")).toBe("1");
    secured(response, true);
    expect(response.headers.get("x-middleware-request-content-security-policy")).toBe(response.headers.get("content-security-policy"));
    expect(log).not.toHaveBeenCalled();
  });

  it("makes a new nonce for each request", async () => {
    const [first, second] = await Promise.all([visit("/login"), visit("/login")]);
    expect(nonceOf(first.headers.get("content-security-policy"))).not.toBe(nonceOf(second.headers.get("content-security-policy")));
  });

  it("forwards its own CSP over any the request sent", async () => {
    const response = await visit("/login", { "content-security-policy": "script-src 'nonce-enviado'" });
    expect(response.headers.get("x-middleware-request-content-security-policy")).toBe(response.headers.get("content-security-policy"));
  });
});

describe("the Access check (AD-19)", () => {
  // The old excluded paths among them: the check runs before the three old behaviors' early return.
  it.each(["/dashboard", "/api/accounts", "/api/auth/get-session", "/login", "/_next/static/chunks/app.js"])(
    "refuses %s in production with no assertion: 403, no body, every header and no-store, no cookie, not passed on",
    async (path) => {
      inProduction();
      const response = await visit(path, { cookie: `CF_Authorization=${assertion()}; ${sessionCookie.name}=${encodeURIComponent(signed)}` });
      expect(response.status).toBe(403);
      expect(await response.text()).toBe("");
      secured(response, true);
      expect(response.headers.get("cache-control")).toBe("no-store");
      expect(response.headers.get("set-cookie")).toBeNull();
      expect(response.headers.get("x-middleware-next")).toBeNull();
      expect(response.headers.get("x-middleware-override-headers")).toBeNull();
      expect(log).toHaveBeenCalledExactlyOnceWith("access_refused", { code: "missing" });
      expect(fetched).not.toHaveBeenCalled();
    },
  );

  it("answers 503 in production when no key is held and the fetch fails, with every header and no-store, not passed on", async () => {
    vi.resetModules();
    const { middleware: fresh } = await import("@/middleware");
    inProduction();
    fetched.mockRejectedValue(Object.assign(new TypeError("fetch failed"), { cause: { code: "ECONNREFUSED" } }));
    const response = await fresh(new NextRequest("http://localhost/dashboard", { headers: { "cf-access-jwt-assertion": assertion() } }));
    expect(response.status).toBe(503);
    expect(await response.text()).toBe("");
    secured(response, true);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("x-middleware-next")).toBeNull();
    expect(log.mock.calls).toEqual([
      ["access_keys_failed", { code: "ECONNREFUSED" }],
      ["access_refused", { code: "keys_unavailable" }],
    ]);
    expect(fetched).toHaveBeenCalledOnce();
  });
});

describe("the three old behaviors (AD-4)", () => {
  it("forwards the address the request was for, over any sent with it", async () => {
    const response = await visit("/accounts/cuenta-1?desde=2026-03-01", { [returnToHeader]: "//example.test" });
    expect(response.headers.get(`x-middleware-request-${returnToHeader}`)).toBe("/accounts/cuenta-1?desde=2026-03-01");
  });

  it("re-issues a present session cookie for the 30-minute window with better-auth's attributes", async () => {
    const response = await visit("/dashboard", { cookie: `${sessionCookie.name}=${encodeURIComponent(signed)}` });
    expect(response.cookies.get(sessionCookie.name)).toMatchObject({
      value: signed,
      maxAge: 1800,
      path: sessionCookie.attributes.path,
      httpOnly: sessionCookie.attributes.httpOnly,
      secure: sessionCookie.attributes.secure,
      sameSite: sessionCookie.attributes.sameSite.toLowerCase(),
    });
    // The value travels encoded as better-auth encodes it.
    expect(response.headers.get("set-cookie")).toContain(`${sessionCookie.name}=${encodeURIComponent(signed)};`);
  });

  it("sets no cookie when the request carries no session cookie", async () => {
    expect((await visit("/dashboard")).headers.get("set-cookie")).toBeNull();
  });

  it("marks a response no-store and never redirects", async () => {
    const response = await visit("/api/accounts");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
  });

  // Each old exclusion is whole path segments, so a near miss still gets all three.
  it.each([
    "/",
    "/dashboard",
    "/accounts/cuenta-1?desde=2026-03-01",
    "/api/accounts",
    "/api/accounts/cuenta-1/transactions",
    "/mcp",
    "/login-history",
    "/setup-mfa-help",
    "/verify-mfa2",
    "/api/authors",
    "/api/auth-tokens",
    "/_next/staticky",
    "/_next/images",
    "/favicon.ico.png",
  ])("gives %s the return address, the cookie slide and no-store", async (address) => {
    const response = await visit(address, { cookie: `${sessionCookie.name}=${encodeURIComponent(signed)}` });
    const { pathname, search } = new URL(address, "http://localhost");
    expect(response.headers.get(`x-middleware-request-${returnToHeader}`)).toBe(`${pathname}${search}`);
    expect(response.cookies.get(sessionCookie.name)?.value).toBe(signed);
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it.each([
    "/login",
    "/setup-mfa",
    "/verify-mfa?returnTo=%2Fdashboard",
    "/api/auth",
    "/api/auth/get-session",
    "/_next/static/chunks/main.js",
    "/_next/image?url=%2Flogo.png&w=64&q=75",
    "/favicon.ico",
  ])("gives %s none of the three, and still its headers", async (address) => {
    const response = await visit(address, { cookie: `${sessionCookie.name}=${encodeURIComponent(signed)}` });
    expect(response.headers.get(`x-middleware-request-${returnToHeader}`)).toBeNull();
    expect(response.headers.get("set-cookie")).toBeNull();
    expect(response.headers.get("cache-control")).toBeNull();
    secured(response, false);
  });
});
