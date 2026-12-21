import { isIP } from "node:net";
import { APIError, createAuthMiddleware, isAPIError } from "better-auth/api";
import { z } from "zod";
import type { AttemptKind } from "@/generated/prisma/client";
import { Refusal } from "@/lib/core/errors";
import { attemptsRefused, errorStrings } from "@/lib/core/strings";
import { db, runWrite, type Actor, type Command, type Write } from "@/lib/db";

// FR-64, AD-16: each path whose attempts count, per source and for the account, and the kind of
// attempt it records. Epic 7 adds its paths here.
const counted = {
  "/sign-in/email": "SIGN_IN",
  "/two-factor/verify-totp": "TOTP",
  "/two-factor/verify-backup-code": "BACKUP_CODE",
} as const satisfies Record<string, AttemptKind>;
type Path = keyof typeof counted;

// A-13: 5 failures within 15 minutes from one source, or 20 within an hour for the account, refuse
// every further attempt for 15 minutes from the failure that completed the limit.
const lockMs = 15 * 60_000;
const limits = [
  { count: 5, windowMs: 15 * 60_000, perSource: true },
  { count: 20, windowMs: 60 * 60_000, perSource: false },
];

// AD-16: a failure is an attempt with no event, one in flight, or a REFUSED one, so a success resets
// nothing. Each limit reads its newest count of failures, and holds when it finds that many, the
// newest under 15 minutes old and all within its window. No failure older than the lock and the
// window together can complete a limit, so the read starts there.
async function limited(write: Write, source: string): Promise<boolean> {
  const now = write.at.getTime();
  for (const { count, windowMs, perSource } of limits) {
    const failures = await write.read.accessAttempt.findMany({
      where: {
        owner_id: write.actor.ownerId,
        source: perSource ? source : undefined,
        attempted_at: { gt: new Date(now - lockMs - windowMs) },
        OR: [{ event: null }, { event: { outcome: "REFUSED" } }],
      },
      orderBy: { attempted_at: "desc" },
      take: count,
      select: { attempted_at: true },
    });
    const newest = failures[0]?.attempted_at.getTime();
    const oldest = failures[count - 1]?.attempted_at.getTime();
    if (newest !== undefined && oldest !== undefined && now - newest < lockMs && newest - oldest < windowMs) return true;
  }
  return false;
}

// AD-3: the attempt command, under a system actor keyed by source. Its read and its insert run in
// runWrite's one SERIALIZABLE transaction, so two attempts that read each other's range conflict and
// the retry sees the first. A refused attempt keeps its row and its LIMITED event.
const countInput = z.strictObject({ path: z.enum(Object.keys(counted) as Path[]) });
const countAttempt: Command<typeof countInput> = {
  name: "count_attempt",
  actors: ["system"],
  input: countInput,
  async run(write, { path }) {
    const source = write.actor.ref!;
    const refused = await limited(write, source);
    const [attempt] = await write.create("accessAttempt", [{ source, kind: counted[path], attempted_at: write.at }]);
    if (!refused) return;
    await write.create("securityEvent", [{ kind: counted[path], outcome: "LIMITED", attempt_id: attempt!.id, occurred_at: write.at }]);
    throw new Refusal("limit_reached");
  },
};

// AD-3: an attempt's result, its security event.
const resultInput = z.strictObject({ attempt: z.string().max(25), outcome: z.enum(["ACCEPTED", "REFUSED"]) });
const recordResult: Command<typeof resultInput> = {
  name: "record_attempt_result",
  actors: ["system"],
  input: resultInput,
  async run(write, { attempt, outcome }) {
    const { id, kind } = await write.load("accessAttempt", attempt);
    await write.create("securityEvent", [{ kind, outcome, attempt_id: id, occurred_at: write.at }]);
  },
};

// AD-16: one caller's source, as better-auth keys its own limits: an IPv4 address as it is, an IPv4
// mapped IPv6 one as its IPv4, and any other IPv6 one by its /64, its first four groups in lowercase hex
// without leading zeros. The IPv6 address is read as its eight groups, a dotted IPv4 tail as two, with
// any zone index (which isIP admits) dropped.
function callerOf(address: string): string {
  if (isIP(address) === 4) return address;
  const [head = "", tail = ""] = address.replace(/%.*$/, "").split("::");
  const read = (text: string): number[] =>
    text === ""
      ? []
      : text.split(":").flatMap((group) => {
          if (!group.includes(".")) return [parseInt(group, 16)];
          const [a = 0, b = 0, c = 0, d = 0] = group.split(".").map(Number);
          return [a * 256 + b, c * 256 + d];
        });
  const left = read(head);
  const right = read(tail);
  const groups = [...left, ...Array<number>(8 - left.length - right.length).fill(0), ...right];
  if (groups.slice(0, 5).every((group) => group === 0) && groups[5] === 0xffff) {
    return groups.slice(6).flatMap((group) => [group >> 8, group & 0xff]).join(".");
  }
  return `${groups.slice(0, 4).map((group) => group.toString(16)).join(":")}::/64`;
}

// AD-16, AD-19: where an attempt comes from. In production, Cloudflare's connecting address, trusted
// because cloudflared is the app's one way in, and never a forwarding header; elsewhere one fixed local
// source. This read of APP_ENV moves onto appConfig() in Story 2.13.
function sourceOf(headers: Headers | undefined): string {
  switch (process.env.APP_ENV) {
    case "production": {
      const address = headers?.get("cf-connecting-ip") ?? "";
      if (isIP(address) === 0) throw new APIError("BAD_REQUEST", { code: "invalid_input", message: errorStrings.invalid_input });
      return callerOf(address);
    }
    case "development":
    case "ci":
    case "drill":
      return "local";
    default:
      throw new Error("APP_ENV names no environment lib/access counts attempts in, so the attempt is refused.");
  }
}

// Each dispatch's counted attempt, keyed by the one context object better-auth hands both its hooks.
const attempts = new WeakMap<object, { id: string; actor: Actor }>();

// FR-64: a counted attempt and its count commit before better-auth checks the credential, and an
// attempt past a limit is refused without reaching the endpoint. The source comes first, so a request
// without one is refused even with no owner row. The account is the one owner row whatever email the
// attempt names, the earliest created until Story 2.14 allows one; with none, nothing is counted.
export const before = createAuthMiddleware(async (ctx) => {
  if (!Object.hasOwn(counted, ctx.path)) return;
  const source = sourceOf(ctx.headers);
  const owner = await db.user.findFirst({ orderBy: [{ createdAt: "asc" }, { id: "asc" }], select: { id: true } });
  if (!owner) return;
  const actor: Actor = { kind: "system", ownerId: owner.id, ref: source };
  const result = await runWrite(actor, countAttempt, { path: ctx.path });
  if (result.ok) {
    attempts.set(ctx.context, { id: result.id, actor });
    return;
  }
  if (result.code === "limit_reached") throw new APIError("TOO_MANY_REQUESTS", { code: "limit_reached", message: attemptsRefused }, { "Retry-After": "900" });
  throw new Error(`count_attempt was refused with ${result.code}.`);
});

// AD-3: every counted attempt's result writes its security event, REFUSED when the endpoint refused
// the credential.
export const after = createAuthMiddleware(async (ctx) => {
  const attempt = attempts.get(ctx.context);
  if (!attempt) return;
  const outcome = isAPIError(ctx.context.returned) ? "REFUSED" : "ACCEPTED";
  const result = await runWrite(attempt.actor, recordResult, { attempt: attempt.id, outcome });
  if (!result.ok) throw new Error(`record_attempt_result was refused with ${result.code}.`);
});
