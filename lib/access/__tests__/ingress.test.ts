import { createHmac, generateKeyPairSync, randomBytes, sign, type KeyObject } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AppConfig } from "@/lib/config";
import { stubProduction } from "@/lib/config/__tests__/env";

// The Access check (AD-19) over fictional keys and assertions made for the run, every key fetch
// stubbed, and module state fresh for each test. The logger's own tests read the line it writes; here
// its event and fields.
const log = vi.hoisted(() => vi.fn());
vi.mock("@/lib/log", async (importOriginal) => ({ ...(await importOriginal<typeof import("@/lib/log")>()), log }));
const fetched = vi.fn<typeof fetch>();

const team = "equipo-prueba.cloudflareaccess.com";
const certs = `https://${team}/cdn-cgi/access/certs`;
const audience = randomBytes(32).toString("hex");
const production: AppConfig = {
  env: "production",
  access: { teamDomain: team, audience },
  release: 1,
  publicAddress: "https://finanzas.example.test",
  authSecrets: [{ version: 1, value: randomBytes(32).toString("base64url") }],
};

// The team's current key, and a next one for a rotation and for a signature by an unpublished key.
const current = generateKeyPairSync("rsa", { modulusLength: 2048 });
const next = generateKeyPairSync("rsa", { modulusLength: 2048 });
const published = (kid: unknown, publicKey: KeyObject) => ({ ...publicKey.export({ format: "jwk" }), kid, alg: "RS256", use: "sig" });
// Cloudflare's certs document: the JWK set, and the PEM forms the check never reads.
const serving = (...keys: unknown[]) =>
  fetched.mockImplementation(async () => Response.json({ keys, public_cert: { kid: "pem-prueba", cert: "no-es-un-certificado" }, public_certs: [] }));

const now = Date.parse("2026-03-10T14:00:00.000Z");
const seconds = now / 1000;
const minute = 60_000;
const hour = 60 * minute;
const day = 24 * hour;
const claims = { iss: `https://${team}`, aud: [audience], sub: "valeria-prueba", iat: seconds, nbf: seconds, exp: seconds + 600 };
const lasting = { ...claims, exp: seconds + 2 * (day / 1000) };

const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
// An assertion signed RS256 with the given key, its header and claims given or the valid ones.
const assertion = ({ header = { alg: "RS256", kid: "llave-1" } as unknown, payload = claims as unknown, key = current.privateKey } = {}) => {
  const input = `${encode(header)}.${encode(payload)}`;
  return `${input}.${sign("sha256", Buffer.from(input), key).toString("base64url")}`;
};
const keyed = (kid: string, key = current.privateKey) => assertion({ header: { alg: "RS256", kid }, key });

let ingress: typeof import("@/lib/access/ingress");
const check = (token?: string, path = "/dashboard", config: AppConfig = production) =>
  ingress.accessRefusal(path, new Headers(token === undefined ? {} : { "cf-access-jwt-assertion": token }), config);
const refusedWith = async (pending: Promise<number | null>, status: number, code: string) => {
  expect(await pending).toBe(status);
  expect(log).toHaveBeenLastCalledWith("access_refused", { code });
};

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(now);
  log.mockClear();
  fetched.mockReset();
  vi.stubGlobal("fetch", fetched);
  vi.resetModules();
  ingress = await import("@/lib/access/ingress");
});
afterEach(() => {
  // Every fetch reached only the team's certs address, refusing redirects, with a timeout.
  for (const [address, init] of fetched.mock.calls) {
    expect(address).toBe(certs);
    expect(init).toEqual({ redirect: "error", signal: expect.any(AbortSignal) });
  }
  vi.doUnmock("@/lib/config");
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("an assertion (AD-19)", () => {
  it("is accepted signed RS256 by a published key for the team, its aud holding the audience or being it", async () => {
    serving(published("llave-1", current.publicKey));
    expect(await check(assertion())).toBeNull();
    expect(await check(assertion({ payload: { ...claims, aud: audience } }))).toBeNull();
    expect(await check(assertion({ payload: { ...claims, aud: ["otra-aplicacion", audience] } }))).toBeNull();
    expect(log).not.toHaveBeenCalled();
    expect(fetched).toHaveBeenCalledOnce();
  });

  it("is missing with no header, the CF_Authorization cookie not counting, and nothing is fetched", async () => {
    serving(published("llave-1", current.publicKey));
    const pending = ingress.accessRefusal("/dashboard", new Headers({ cookie: `CF_Authorization=${assertion()}` }), production);
    await refusedWith(pending, 403, "missing");
    expect(log).toHaveBeenCalledOnce();
    expect(fetched).not.toHaveBeenCalled();
  });

  const input = (header: unknown) => `${encode(header)}.${encode(claims)}`;
  it.each([
    ["an empty value", () => ""],
    ["two parts", () => assertion().split(".").slice(0, 2).join(".")],
    ["four parts", () => `${assertion()}.firma`],
    // A valid header in padded base64: only base64url is read.
    ["a header that is not base64url", () => assertion().replace(/^[^.]+/, Buffer.from(JSON.stringify({ alg: "RS256", kid: "llave-1" })).toString("base64"))],
    ["a header that is not JSON", () => assertion().replace(/^[^.]+/, Buffer.from("no es JSON").toString("base64url"))],
    ["a header that is a JSON list", () => assertion({ header: ["RS256", "llave-1"] })],
    ["claims that are a JSON string", () => assertion({ payload: "valeria-prueba" })],
    ["claims that are JSON null", () => assertion({ payload: null })],
    ["alg HS256", () => `${input({ alg: "HS256", kid: "llave-1" })}.${createHmac("sha256", randomBytes(32)).update(input({ alg: "HS256", kid: "llave-1" })).digest("base64url")}`],
    ["alg none", () => `${input({ alg: "none", kid: "llave-1" })}.`],
    ["alg rs256", () => assertion({ header: { alg: "rs256", kid: "llave-1" } })],
    ["no alg", () => assertion({ header: { kid: "llave-1" } })],
    ["a kid that is a number", () => assertion({ header: { alg: "RS256", kid: 1 } })],
    ["no kid", () => assertion({ header: { alg: "RS256" } })],
    ["its signature in padded base64", () => assertion().replace(/[^.]+$/, (signature) => Buffer.from(signature, "base64url").toString("base64"))],
  ])("with %s is malformed, refused before any fetch", async (_, token) => {
    serving(published("llave-1", current.publicKey));
    await refusedWith(check(token()), 403, "malformed");
    expect(fetched).not.toHaveBeenCalled();
  });

  it.each([
    ["signed by another key under a published kid", () => assertion({ key: next.privateKey })],
    ["whose claims changed after signing", () => assertion().replace(/\.[^.]+\./, `.${encode({ ...claims, sub: "otra-persona" })}.`)],
    ["with no signature", () => assertion().replace(/[^.]+$/, "")],
    ["with a signature too long", () => `${assertion()}AAAA`],
  ])("%s has a bad_signature", async (_, token) => {
    serving(published("llave-1", current.publicKey));
    await refusedWith(check(token()), 403, "bad_signature");
  });

  it("has no claim judged before its signature verifies", async () => {
    serving(published("llave-1", current.publicKey));
    const forged = assertion({ payload: { ...claims, iss: "https://otro-equipo.cloudflareaccess.com", aud: [], exp: seconds - 3600 }, key: next.privateKey });
    await refusedWith(check(forged), 403, "bad_signature");
  });

  it.each([
    ["another team's issuer", { ...claims, iss: "https://otro-equipo.cloudflareaccess.com" }, "wrong_issuer"],
    ["the team domain as its issuer, no scheme", { ...claims, iss: team }, "wrong_issuer"],
    ["an issuer with a trailing slash", { ...claims, iss: `https://${team}/` }, "wrong_issuer"],
    ["no issuer", { ...claims, iss: undefined }, "wrong_issuer"],
    ["another application's audience", { ...claims, aud: [randomBytes(32).toString("hex")] }, "wrong_audience"],
    ["another application's audience as a string", { ...claims, aud: randomBytes(32).toString("hex") }, "wrong_audience"],
    ["the audience in capitals", { ...claims, aud: [audience.toUpperCase()] }, "wrong_audience"],
    ["the audience in a nested list", { ...claims, aud: [[audience]] }, "wrong_audience"],
    ["an empty audience list", { ...claims, aud: [] }, "wrong_audience"],
    ["no audience", { ...claims, aud: undefined }, "wrong_audience"],
    ["no exp", { ...claims, exp: undefined }, "expired"],
    ["exp as text", { ...claims, exp: String(claims.exp) }, "expired"],
    ["nbf as text", { ...claims, nbf: String(claims.nbf) }, "not_yet_valid"],
    ["nbf null", { ...claims, nbf: null }, "not_yet_valid"],
  ])("with %s is refused as its code", async (_, payload, code) => {
    serving(published("llave-1", current.publicKey));
    await refusedWith(check(assertion({ payload })), 403, code);
  });

  it("is accepted with no nbf", async () => {
    serving(published("llave-1", current.publicKey));
    expect(await check(assertion({ payload: { ...claims, nbf: undefined } }))).toBeNull();
  });

  it("is accepted up to 30 seconds past exp, and expired from there", async () => {
    serving(published("llave-1", current.publicKey));
    const token = assertion();
    vi.setSystemTime((claims.exp + 30) * 1000 - 1);
    expect(await check(token)).toBeNull();
    vi.setSystemTime((claims.exp + 30) * 1000);
    await refusedWith(check(token), 403, "expired");
  });

  it("is not yet valid until 30 seconds before nbf, and accepted from there", async () => {
    serving(published("llave-1", current.publicKey));
    const token = assertion({ payload: { ...claims, nbf: seconds + 120 } });
    vi.setSystemTime((seconds + 90) * 1000 - 1);
    await refusedWith(check(token), 403, "not_yet_valid");
    vi.setSystemTime((seconds + 90) * 1000);
    expect(await check(token)).toBeNull();
  });
});

describe("the signing keys (AD-15, AD-19)", () => {
  it("are fetched once and held an hour, then fetched again", async () => {
    serving(published("llave-1", current.publicKey));
    const token = assertion({ payload: lasting });
    expect(await check(token)).toBeNull();
    vi.setSystemTime(now + hour - 1);
    expect(await check(token)).toBeNull();
    expect(fetched).toHaveBeenCalledOnce();
    vi.setSystemTime(now + hour);
    expect(await check(token)).toBeNull();
    expect(fetched).toHaveBeenCalledTimes(2);
  });

  it("are fetched again for an unknown kid at most once a minute, refusing it as unknown_key", async () => {
    serving(published("llave-1", current.publicKey));
    await refusedWith(check(keyed("llave-9")), 403, "unknown_key");
    expect(fetched).toHaveBeenCalledOnce();
    vi.setSystemTime(now + minute - 1);
    await refusedWith(check(keyed("llave-8")), 403, "unknown_key");
    expect(fetched).toHaveBeenCalledOnce();
    vi.setSystemTime(now + minute);
    await refusedWith(check(keyed("llave-8")), 403, "unknown_key");
    expect(fetched).toHaveBeenCalledTimes(2);
    expect(await check(assertion())).toBeNull();
    expect(fetched).toHaveBeenCalledTimes(2);
  });

  it("take a new kid after a rotation, the previous key still valid while it is published", async () => {
    serving(published("llave-1", current.publicKey));
    expect(await check(assertion())).toBeNull();
    serving(published("llave-2", next.publicKey), published("llave-1", current.publicKey));
    vi.setSystemTime(now + minute);
    expect(await check(keyed("llave-2", next.privateKey))).toBeNull();
    expect(await check(assertion())).toBeNull();
    expect(fetched).toHaveBeenCalledTimes(2);
  });

  it("skip every entry that is not a usable RSA key", async () => {
    serving(
      { kty: "EC", kid: "llave-ec", crv: "P-256" },
      { ...published("llave-2", next.publicKey), alg: "RS512" },
      published(2, next.publicKey),
      { kty: "RSA", kid: "llave-rota", alg: "RS256" },
      null,
      published("llave-1", current.publicKey),
    );
    expect(await check(assertion())).toBeNull();
    await refusedWith(check(keyed("llave-2", next.privateKey)), 403, "unknown_key");
    await refusedWith(check(keyed("llave-rota")), 403, "unknown_key");
  });

  it("are shared by concurrent checks, through one fetch", async () => {
    let answer!: (response: Response) => void;
    fetched.mockImplementation(
      () =>
        new Promise<Response>((resolve) => {
          answer = resolve;
        }),
    );
    const pending = [check(assertion()), check(assertion()), check(keyed("llave-9"))];
    expect(fetched).toHaveBeenCalledOnce();
    answer(Response.json({ keys: [published("llave-1", current.publicKey)] }));
    expect(await Promise.all(pending)).toEqual([null, null, 403]);
    expect(fetched).toHaveBeenCalledOnce();
  });

  const failures: [string, () => void, string][] = [
    ["a thrown error", () => fetched.mockRejectedValue(Object.assign(new TypeError("fetch failed"), { cause: { code: "ECONNREFUSED" } })), "ECONNREFUSED"],
    ["a timeout", () => fetched.mockRejectedValue(new DOMException("The operation was aborted due to timeout", "TimeoutError")), "DOMException"],
    ["a 500", () => fetched.mockImplementation(async () => new Response(null, { status: 500 })), "unexpected_status"],
    ["a body that is not JSON", () => fetched.mockImplementation(async () => new Response("no es JSON")), "SyntaxError"],
    ["a body with no usable key", () => serving({ kty: "EC", kid: "llave-ec", crv: "P-256" }), "unexpected_body"],
    ["a body with no key set", () => fetched.mockImplementation(async () => Response.json({ public_certs: [] })), "unexpected_body"],
  ];

  it.each(failures)("answer keys_unavailable with 503 when none are held and the fetch fails with %s", async (_, fail, code) => {
    fail();
    await refusedWith(check(assertion()), 503, "keys_unavailable");
    expect(log.mock.calls).toEqual([
      ["access_keys_failed", { code }],
      ["access_refused", { code: "keys_unavailable" }],
    ]);
    // Within the minute nothing is fetched again.
    await refusedWith(check(assertion()), 503, "keys_unavailable");
    expect(fetched).toHaveBeenCalledOnce();
  });

  it.each(failures)("keep serving under 24 hours old while fetches fail with %s, then answer keys_unavailable", async (_, fail, code) => {
    serving(published("llave-1", current.publicKey));
    const token = assertion({ payload: lasting });
    expect(await check(token)).toBeNull();
    fail();
    vi.setSystemTime(now + hour);
    expect(await check(token)).toBeNull();
    expect(log).toHaveBeenCalledExactlyOnceWith("access_keys_failed", { code });
    vi.setSystemTime(now + day - 1);
    expect(await check(token)).toBeNull();
    expect(fetched).toHaveBeenCalledTimes(3);
    vi.setSystemTime(now + day);
    await refusedWith(check(token), 503, "keys_unavailable");
    expect(fetched).toHaveBeenCalledTimes(3);
  });
});

describe("the Bypass set (AD-19)", () => {
  it.each([
    "/mcp",
    "/health",
    "/.well-known/oauth-protected-resource",
    "/.well-known/oauth-protected-resource/mcp",
    "/.well-known/oauth-authorization-server",
  ])("lets %s through with no assertion, fetching nothing", async (path) => {
    expect(await check(undefined, path)).toBeNull();
    expect(log).not.toHaveBeenCalled();
    expect(fetched).not.toHaveBeenCalled();
  });

  it.each([
    "/",
    "/dashboard",
    "/mcp/",
    "/mcpx",
    "/health/x",
    "/HEALTH",
    "/.well-known/openid-configuration",
    "/.well-known/oauth-protected-resource%2F..%2Fdashboard",
    "/.well-known/oauth-authorization-server%2Fmcp",
  ])("checks %s", async (path) => {
    await refusedWith(check(undefined, path), 403, "missing");
  });
});

describe("outside production (AD-19)", () => {
  it.each(["development", "ci", "drill"] as const)("nothing is checked or fetched under %s", async (env) => {
    for (const token of [undefined, "no-es-una-asercion", assertion({ key: next.privateKey })]) {
      expect(await check(token, "/dashboard", { env, release: 1, publicAddress: "http://localhost:3000", authSecrets: production.authSecrets })).toBeNull();
    }
    expect(log).not.toHaveBeenCalled();
    expect(fetched).not.toHaveBeenCalled();
  });
});

describe("securityHeaders (AD-19)", () => {
  const policy = (nonce: string | undefined, evaluation = "") =>
    `default-src 'self'; script-src 'self' 'nonce-${nonce}'${evaluation}; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`;
  const nonceOf = (headers: Record<string, string>) => /'nonce-([^']*)'/.exec(headers["Content-Security-Policy"] ?? "")?.[1];

  it("are the CSP with a 16-byte nonce in Next's pattern, the referrer policy and nosniff, with no HSTS outside production", () => {
    const headers = ingress.securityHeaders(false);
    const nonce = nonceOf(headers);
    expect(nonce).toMatch(/^[A-Za-z0-9+/_-]+={0,2}$/);
    expect(Buffer.from(nonce!, "base64")).toHaveLength(16);
    expect(headers).toEqual({ "Content-Security-Policy": policy(nonce), "Referrer-Policy": "same-origin", "X-Content-Type-Options": "nosniff" });
  });

  it("add HSTS in production", () => {
    const headers = ingress.securityHeaders(true);
    expect(headers).toEqual({
      "Content-Security-Policy": policy(nonceOf(headers)),
      "Referrer-Policy": "same-origin",
      "X-Content-Type-Options": "nosniff",
      "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    });
  });

  it("allow eval in scripts only under next dev", () => {
    vi.stubEnv("NODE_ENV", "development");
    const headers = ingress.securityHeaders(false);
    expect(headers["Content-Security-Policy"]).toBe(policy(nonceOf(headers), " 'unsafe-eval'"));
  });

  it("carry a new nonce on each call", () => {
    const nonces = new Set(Array.from({ length: 20 }, () => nonceOf(ingress.securityHeaders(false))));
    expect(nonces.size).toBe(20);
  });
});

describe("configured (AD-30)", () => {
  it("is true when the config parses, writing nothing", () => {
    vi.stubEnv("APP_ENV", "ci");
    expect(ingress.configured()).toBe(true);
    expect(log).not.toHaveBeenCalled();
  });

  it("is false for production without valid Access settings, one config_invalid line per variable", () => {
    stubProduction({ ACCESS_TEAM_DOMAIN: "No es un dominio", ACCESS_AUD: undefined });
    expect(ingress.configured()).toBe(false);
    expect(log.mock.calls).toEqual([
      ["config_invalid", { code: "access_team_domain" }],
      ["config_invalid", { code: "access_aud" }],
    ]);
  });

  it.each([
    [".env.local", "env_local"],
    [".env.production", "env_production"],
    [".env.production.local", "env_production_local"],
    [".env.development", "env_development"],
  ])("is false for production beside %s alone, one config_invalid line naming it, and true without it", (name, code) => {
    const folder = mkdtempSync(join(tmpdir(), "inicio-prueba-"));
    const cwd = vi.spyOn(process, "cwd").mockReturnValue(folder);
    try {
      stubProduction();
      writeFileSync(join(folder, name), "CLAVE_PRUEBA=prueba\n");
      expect(ingress.configured()).toBe(false);
      expect(log).toHaveBeenCalledExactlyOnceWith("config_invalid", { code });
      rmSync(join(folder, name));
      log.mockClear();
      expect(ingress.configured()).toBe(true);
      expect(log).not.toHaveBeenCalled();
    } finally {
      cwd.mockRestore();
      rmSync(folder, { recursive: true, force: true });
    }
  });

  it("is false for an unknown APP_ENV, naming it", () => {
    vi.stubEnv("APP_ENV", "staging");
    expect(ingress.configured()).toBe(false);
    expect(log).toHaveBeenCalledExactlyOnceWith("config_invalid", { code: "app_env" });
  });

  it("rethrows any error but a ConfigError", async () => {
    vi.doMock("@/lib/config", async (importOriginal) => ({
      ...(await importOriginal<typeof import("@/lib/config")>()),
      appConfig: () => {
        throw new TypeError("prueba");
      },
    }));
    vi.resetModules();
    const { configured } = await import("@/lib/access/ingress");
    expect(() => configured()).toThrow(TypeError);
  });
});
