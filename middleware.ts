import { NextResponse, type NextRequest } from "next/server";
import { returnToHeader, sessionCookie } from "@/lib/access/session";

// AD-4: never decides access and never redirects; the guard at every entry point does. It carries
// what a Server Component cannot: the address the request was for, the session cookie's Max-Age
// slid with the session the guard slides, and no-store on every response it covers.
export function middleware(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set(returnToHeader, `${request.nextUrl.pathname}${request.nextUrl.search}`);
  const response = NextResponse.next({ request: { headers } });

  const token = request.cookies.get(sessionCookie.name);
  if (token) {
    const { sameSite, ...attributes } = sessionCookie.attributes;
    response.cookies.set(sessionCookie.name, token.value, { ...attributes, sameSite: sameSite.toLowerCase() as Lowercase<typeof sameSite> });
  }
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export const config = {
  // Everything but better-auth's handler, static assets, and the three sign-in screens, each
  // excluded as whole path segments, so /login-history and /api/authors still run it.
  matcher: ["/((?!(?:api/auth|_next/static|_next/image|favicon\\.ico|login|setup-mfa|verify-mfa)(?:/|$)).*)"],
};
