import { getCookies } from "better-auth/cookies";

// Edge-safe and free of the server instance, so the middleware, the sign-in pages and the server
// instance read one source.

// NFR-4, AD-4: the idle window. With updateAge 0 every getSession call moves the expiry to now
// plus 30 minutes, and with the cookie cache off every call reads the session row.
export const session = { expiresIn: 1800, updateAge: 0, cookieCache: { enabled: false } };

// NFR-4: the secure cookie flag, set here from NODE_ENV because the cookie's name is fixed when this
// module loads, before any config is read, and better-auth would otherwise take it from its base URL's
// scheme.
// AD-16, AD-19: better-auth's own address read takes Cloudflare's connecting-address header, the one
// the attempt count trusts, and no forwarding header.
export const advanced = { useSecureCookies: process.env.NODE_ENV === "production", ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] } };

// better-auth's own session cookie: its name and attributes, Max-Age the window.
export const sessionCookie = getCookies({ advanced, session }).sessionToken;

// The path and query a request was for, forwarded by the middleware for the guard's return address.
export const returnToHeader = "x-return-to";

// AD-4: a return address is a path on this site, one "/" not followed by "/" or "\", and holds no
// control character (a browser drops a tab or newline, so "/", tab, "/host" would read as "//host").
// It runs once, on the already decoded value.
export function acceptReturnAddress(value: unknown): string | null {
  if (typeof value !== "string" || value[0] !== "/" || value[1] === "/" || value[1] === "\\") return null;
  return /\p{Cc}/u.test(value) ? null : value;
}
