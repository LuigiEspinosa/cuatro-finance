import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";
import { acceptReturnAddress, returnToHeader, session } from "./session";

// AD-4: the actor every entry point gets from the one guard, and the one runWrite takes.
export type SessionActor = { kind: "session"; ownerId: string };

const dayMs = 24 * 60 * 60 * 1000;

// getSession slides the 30-minute window, and deletes the row of an expired session. A slide that
// lost its row (a sign-out, or the 24-hour end in a request running beside this one) answers 401
// or 500: a re-read without the slide tells a gone row (null) from an outage, which still throws.
const read = (requestHeaders: Headers) =>
  auth.api.getSession({ headers: requestHeaders }).catch((error: unknown) => {
    if (!(error instanceof APIError) || (error.statusCode !== 401 && error.statusCode !== 500)) throw error;
    return auth.api.getSession({ headers: requestHeaders, query: { disableRefresh: true } });
  });

// An ended session's row goes, so no later request slides it.
const end = async (token: string) => {
  await (await auth.$context).internalAdapter.deleteSession(token);
  return "ended" as const;
};

// FR-2, NFR-4: a session counts only for less than 24 hours from its creation, once its own TOTP
// step completed, and while its expiry is the slid window. A session refused for TOTP setup keeps
// its row: the setup runs on it.
async function check(requestHeaders: Headers): Promise<SessionActor | "ended" | "totp-setup"> {
  const found = await read(requestHeaders);
  if (!found) return "ended";
  if (Date.now() - found.session.createdAt.getTime() >= dayMs) return end(found.session.token);
  if (found.user.twoFactorEnabled !== true) return "totp-setup";
  // FR-2: this session passed the TOTP step itself. NFR-4: its expiry is the slid 30-minute window.
  if (found.session.twoFactorVerified !== true || found.session.expiresAt.getTime() > Date.now() + session.expiresIn * 1000) return end(found.session.token);
  return { kind: "session", ownerId: found.user.id };
}

// Pages, layouts, and server actions: an ended session goes to sign-in with the address it was on,
// and a session without TOTP to its setup.
export async function guard(): Promise<SessionActor> {
  const requestHeaders = await headers();
  const actor = await check(requestHeaders);
  if (actor === "ended") {
    const returnTo = acceptReturnAddress(requestHeaders.get(returnToHeader));
    redirect(returnTo ? `/login?${new URLSearchParams({ returnTo })}` : "/login");
  }
  if (actor === "totp-setup") redirect("/setup-mfa");
  return actor;
}

// Route handlers: every refusal is the JSON API's 401.
export async function guardRoute(request: Request): Promise<SessionActor> {
  const actor = await check(request.headers);
  if (typeof actor === "string") throw Response.json({ error: "Unauthorized" }, { status: 401 });
  return actor;
}
