import { createPublicKey, randomBytes, verify, type JsonWebKey, type KeyObject } from "node:crypto";
import { appConfig, ConfigError, type AppConfig } from "@/lib/config";
import { allEnvFiles } from "@/lib/config/files";
import { errorCode, log } from "@/lib/log";

// AD-19: what the request entry point checks and sets. In production a request outside the Bypass set
// is answered only after Cloudflare Access's assertion verifies, and every response carries the
// security headers.

// AD-19's Bypass set: /mcp and /health exactly, and a path under either OAuth discovery prefix that
// holds no "%", so no decoding can widen the set (the documents are requested unencoded). Story 7.1
// adds the token endpoint's exact path to the exact list.
const exact = ["/mcp", "/health"];
const discovery = ["/.well-known/oauth-protected-resource", "/.well-known/oauth-authorization-server"];
const bypassed = (pathname: string): boolean =>
  exact.includes(pathname) || (!pathname.includes("%") && discovery.some((prefix) => pathname.startsWith(prefix)));

// Cloudflare states no clock skew; AD-31's self-check holds the host's clock within 30 seconds.
const leewaySeconds = 30;
const minuteMs = 60_000;
const hourMs = 60 * minuteMs;
const dayMs = 24 * hourMs;

// AD-15: the app's second outbound call, the team's signing keys. Module state: the last good keys by
// kid and their fetch time, the time the last attempt started, and the one fetch in flight.
let held: { keys: Map<string, KeyObject>; at: number } | null = null;
let attempted = Number.NEGATIVE_INFINITY;
let inflight: Promise<void> | null = null;

// The certs document's usable keys: RSA, a string kid, alg RS256 or absent. An entry that fails to
// import is skipped, and public_cert and public_certs are never read.
function usable(body: unknown): Map<string, KeyObject> {
  const keys = new Map<string, KeyObject>();
  const entries = (body as { keys?: unknown } | null)?.keys;
  if (!Array.isArray(entries)) return keys;
  for (const entry of entries as unknown[]) {
    const { kty, kid, alg } = (entry ?? {}) as Record<string, unknown>;
    if (kty !== "RSA" || typeof kid !== "string" || (alg !== undefined && alg !== "RS256")) continue;
    try {
      keys.set(kid, createPublicKey({ key: entry as JsonWebKey, format: "jwk" }));
    } catch {
      // Not a key Node can import.
    }
  }
  return keys;
}

// No size bound: the address is Cloudflare's fixed endpoint under the team domain the config validates.
async function refresh(teamDomain: string): Promise<void> {
  attempted = Date.now();
  try {
    const response = await fetch(`https://${teamDomain}/cdn-cgi/access/certs`, { redirect: "error", signal: AbortSignal.timeout(5000) });
    if (response.status !== 200) return log("access_keys_failed", { code: "unexpected_status" });
    const keys = usable(await response.json());
    if (keys.size === 0) return log("access_keys_failed", { code: "unexpected_body" });
    held = { keys, at: Date.now() };
  } catch (error) {
    log("access_keys_failed", { code: errorCode(error) });
  }
}

// A fetch starts when no keys are held, they are an hour old, or the kid is not among them, unless an
// attempt started within the last minute; a check finding one in flight awaits it. Keys under a day
// old then answer, so the last keys keep serving while fetches fail.
async function keyFor(kid: string, teamDomain: string): Promise<KeyObject | "unknown_key" | "keys_unavailable"> {
  if (!held || Date.now() - held.at >= hourMs || !held.keys.has(kid)) {
    if (!inflight && Date.now() - attempted >= minuteMs) {
      inflight = refresh(teamDomain).finally(() => {
        inflight = null;
      });
    }
    if (inflight) await inflight;
  }
  if (!held || Date.now() - held.at >= dayMs) return "keys_unavailable";
  return held.keys.get(kid) ?? "unknown_key";
}

// A part's JSON object, when the part is base64url.
function decoded(part: string): Record<string, unknown> | null {
  if (!/^[\w-]+$/.test(part)) return null;
  try {
    const value: unknown = JSON.parse(Buffer.from(part, "base64url").toString());
    return typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

// What is wrong with an assertion, or null when it verifies: RS256 by a published key, then the team's
// issuer, the application's audience, exp and nbf. "A valid signature alone does not establish that the
// token is valid for your application", and no claim is judged before the signature verifies.
async function problem(assertion: string | null, access: { teamDomain: string; audience: string }): Promise<string | null> {
  if (assertion === null) return "missing";
  const parts = assertion.split(".");
  if (parts.length !== 3) return "malformed";
  const [encodedHeader = "", encodedPayload = "", signature = ""] = parts;
  const header = decoded(encodedHeader);
  const payload = decoded(encodedPayload);
  // The signature in base64url too, so no other spelling of it is read; an empty one is a bad signature.
  if (!header || !payload || !/^[\w-]*$/.test(signature) || header.alg !== "RS256" || typeof header.kid !== "string") return "malformed";
  const key = await keyFor(header.kid, access.teamDomain);
  if (typeof key === "string") return key;
  let valid = false;
  try {
    valid = verify("sha256", Buffer.from(`${encodedHeader}.${encodedPayload}`), key, Buffer.from(signature, "base64url"));
  } catch {
    // A signature the key cannot check is a bad one.
  }
  if (!valid) return "bad_signature";
  const { iss, aud, exp, nbf } = payload;
  const now = Date.now() / 1000;
  if (iss !== `https://${access.teamDomain}`) return "wrong_issuer";
  if (aud !== access.audience && !(Array.isArray(aud) && aud.includes(access.audience))) return "wrong_audience";
  if (typeof exp !== "number" || now >= exp + leewaySeconds) return "expired";
  if (nbf !== undefined && (typeof nbf !== "number" || now < nbf - leewaySeconds)) return "not_yet_valid";
  return null;
}

// AD-19: null outside production or on a Bypass path, and for an assertion that verifies. Otherwise the
// assertion's problem, written as access_refused with its code: 503 when no key is usable, else 403.
// Only Cf-Access-Jwt-Assertion counts, never the CF_Authorization cookie, which Cloudflare does not
// guarantee to pass.
export async function accessRefusal(pathname: string, headers: Headers, config: AppConfig): Promise<403 | 503 | null> {
  if (config.env !== "production" || bypassed(pathname)) return null;
  const code = await problem(headers.get("cf-access-jwt-assertion"), config.access);
  if (code === null) return null;
  log("access_refused", { code });
  return code === "keys_unavailable" ? 503 : 403;
}

// AD-19: the headers on every response, with a fresh nonce Next puts on its scripts. No
// 'strict-dynamic', so a nonced script cannot load scripts from another origin; no style nonce, which
// would turn 'unsafe-inline' off for the style attributes and elements the old screens render;
// 'unsafe-eval' only under next dev (Next's CSP guide). HSTS in production only, with no preload: the
// host is a subdomain of the estate's zone.
export function securityHeaders(production: boolean): Record<string, string> {
  const nonce = randomBytes(16).toString("base64");
  const evaluation = process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "";
  const headers: Record<string, string> = {
    "Content-Security-Policy": `default-src 'self'; script-src 'self' 'nonce-${nonce}'${evaluation}; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`,
    "Referrer-Policy": "same-origin",
    "X-Content-Type-Options": "nosniff",
  };
  if (production) headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains";
  return headers;
}

// AD-30: whether the app process's config parses, writing one config_invalid line per failing variable,
// its name as the code and never its value.
export function configured(): boolean {
  try {
    if (appConfig().env !== "production") return true;
    // AD-30: production reads only the process environment, so a production start beside an env file of
    // any mode is refused, one line naming each: .env.production.local is coded env_production_local.
    const files = allEnvFiles(process.cwd());
    for (const name of files) log("config_invalid", { code: name.slice(1).replaceAll(".", "_") });
    return files.length === 0;
  } catch (error) {
    if (!(error instanceof ConfigError)) throw error;
    for (const name of error.variables) log("config_invalid", { code: name.toLowerCase() });
    return false;
  }
}
