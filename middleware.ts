import { NextResponse, type NextRequest } from "next/server";
import { accessRefusal, securityHeaders } from "@/lib/access/ingress";
import { returnToHeader, sessionCookie } from "@/lib/access/session";
import { appConfig } from "@/lib/config";

// The old matcher's exclusions, each as whole path segments: better-auth's handler, static assets and
// the three sign-in screens get the Access check and the headers but none of the three behaviors below,
// so /login-history and /api/authors still get them.
const untouched = /^\/(?:api\/auth|_next\/static|_next\/image|favicon\.ico|login|setup-mfa|verify-mfa)(?:\/|$)/;

// AD-19: the request entry point, on every path. In production it refuses a request outside the Bypass
// set whose Cloudflare Access assertion is missing or invalid before anything else answers, and every
// response it passes or refuses carries the security headers, the CSP also forwarded on the request,
// where Next reads the nonce it puts on its scripts.
// AD-4: it never decides a session's access and never redirects; the guard at every entry point does.
// It carries what a Server Component cannot: the address the request was for, the session cookie's
// Max-Age slid with the session the guard slides, and no-store on every response it covers.
export async function middleware(request: NextRequest) {
  const settings = appConfig();
  const headers = securityHeaders(settings.env === "production");
  const status = await accessRefusal(request.nextUrl.pathname, request.headers, settings);
  if (status !== null) return new NextResponse(null, { status, headers: { ...headers, "Cache-Control": "no-store" } });

  const { pathname, search } = request.nextUrl;
  const covered = !untouched.test(pathname);
  const forwarded = new Headers(request.headers);
  forwarded.set("content-security-policy", headers["Content-Security-Policy"]!);
  if (covered) forwarded.set(returnToHeader, `${pathname}${search}`);
  const response = NextResponse.next({ headers, request: { headers: forwarded } });
  if (!covered) return response;

  const token = request.cookies.get(sessionCookie.name);
  if (token) {
    const { sameSite, ...attributes } = sessionCookie.attributes;
    response.cookies.set(sessionCookie.name, token.value, { ...attributes, sameSite: sameSite.toLowerCase() as Lowercase<typeof sameSite> });
  }
  response.headers.set("Cache-Control", "no-store");
  return response;
}

// Node.js, for the Access check's node:crypto, and no matcher, so it runs on every path. Next answers
// a path holding "//" or "\", and a trailing slash, with its own 308 before this runs.
export const config = { runtime: "nodejs" };
