import { APIError } from "better-auth/api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { z } from "zod";
import { after, before } from "@/lib/access/attempts";
import { ConfigError } from "@/lib/config";
import { stubProduction } from "@/lib/config/__tests__/env";
import { Refusal } from "@/lib/core/errors";
import { attemptsRefused, errorStrings } from "@/lib/core/strings";
import { db, runWrite, type Actor, type Command } from "@/lib/db";

// The attempt hooks and commands over a mocked lib/db. runWrite here parses the input as lib/db does,
// runs the command on a handle whose reads and creates are mocks, and answers a Refusal with its code.
const write = {
  at: new Date("2026-03-10T15:00:00.000Z"),
  read: { accessAttempt: { findMany: vi.fn() } },
  create: vi.fn(),
  load: vi.fn(),
};
vi.mock("@/lib/db", () => ({
  db: { user: { findFirst: vi.fn() } },
  runWrite: vi.fn(async (actor: Actor, command: Command<z.ZodObject>, input: unknown) => {
    try {
      await command.run({ ...write, actor } as never, command.input.strict().parse(input));
      return { ok: true, writeId: "llamada-prueba", id: "intento-prueba", version: 1, key: "clave-prueba" };
    } catch (error) {
      if (error instanceof Refusal) return { ok: false, code: error.code, version: null, key: "clave-prueba" };
      throw error;
    }
  }),
}));

const owner = { kind: "system", ownerId: "owner-prueba", ref: "local" };
// One dispatch: the hooks share its context object, as better-auth hands it to both.
const dispatch = (path: string, headers?: Record<string, string>) => {
  const context: Record<string, unknown> = {};
  return {
    context,
    before: () => before({ path, headers: headers && new Headers(headers), context } as never),
    after: (returned: unknown) => {
      context.returned = returned;
      return after({ path, context } as never);
    },
  };
};
const signIn = (headers?: Record<string, string>) => dispatch("/sign-in/email", headers).before();
// The failures each read finds, by minutes before the attempt: the source's, then the account's.
const failing = (bySource: number[], byAccount: number[] = []) =>
  write.read.accessAttempt.findMany.mockImplementation(async ({ where }: { where: { source?: string } }) =>
    (where.source === undefined ? byAccount : bySource).map((minutes) => ({ attempted_at: new Date(write.at.getTime() - minutes * 60_000) })),
  );

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(db.user.findFirst).mockResolvedValue({ id: "owner-prueba" } as never);
  failing([]);
  write.create.mockResolvedValue([{ id: "intento-prueba" }]);
  write.load.mockResolvedValue({ id: "intento-prueba", kind: "TOTP" });
});
afterEach(() => {
  vi.unstubAllEnvs();
});

describe("the attempt before its credential check", () => {
  it.each([
    ["/sign-in/email", "SIGN_IN"],
    ["/two-factor/verify-totp", "TOTP"],
    ["/two-factor/verify-backup-code", "BACKUP_CODE"],
  ])("counts %s as a %s attempt, under a system actor keyed by its source", async (path, kind) => {
    await dispatch(path).before();
    expect(runWrite).toHaveBeenCalledWith(owner, expect.objectContaining({ name: "count_attempt", actors: ["system"] }), { path });
    expect(write.create).toHaveBeenCalledExactlyOnceWith("accessAttempt", [{ source: "local", kind, attempted_at: write.at }]);
  });

  it("returns at once off the counted paths, reading nothing", async () => {
    await dispatch("/two-factor/enable").before();
    await dispatch("/sign-up/email").before();
    expect(db.user.findFirst).not.toHaveBeenCalled();
    expect(runWrite).not.toHaveBeenCalled();
  });

  it("counts nothing with no owner row", async () => {
    vi.mocked(db.user.findFirst).mockResolvedValue(null);
    await signIn();
    expect(runWrite).not.toHaveBeenCalled();
  });

  it("takes the earliest created owner row, whatever email the attempt names", async () => {
    await signIn();
    expect(db.user.findFirst).toHaveBeenCalledExactlyOnceWith({ orderBy: [{ createdAt: "asc" }, { id: "asc" }], select: { id: true } });
  });

  it("reads the source's failures of the last 30 minutes, then the account's of the last 75, newest first", async () => {
    await signIn();
    const read = (source: string | undefined, minutes: number, take: number) => ({
      where: {
        owner_id: "owner-prueba",
        source,
        attempted_at: { gt: new Date(write.at.getTime() - minutes * 60_000) },
        // No event, one in flight, or a REFUSED one.
        OR: [{ event: null }, { event: { outcome: "REFUSED" } }],
      },
      orderBy: { attempted_at: "desc" },
      take,
      select: { attempted_at: true },
    });
    expect(write.read.accessAttempt.findMany.mock.calls).toEqual([[read("local", 30, 5)], [read(undefined, 75, 20)]]);
  });
});

describe("the source (AD-16, AD-19)", () => {
  it.each(["development", "ci", "drill"])("is one fixed local source under %s", async (environment) => {
    // A complete fictional config, since drill holds production's database password rule.
    stubProduction({ APP_ENV: environment });
    await signIn({ "cf-connecting-ip": "192.0.2.10" });
    expect(runWrite).toHaveBeenCalledWith(owner, expect.anything(), expect.anything());
  });

  it("is Cloudflare's connecting address in production, and never a forwarding header", async () => {
    stubProduction();
    await signIn({ "cf-connecting-ip": "203.0.113.7", "x-forwarded-for": "198.51.100.9", "x-real-ip": "198.51.100.10" });
    expect(runWrite).toHaveBeenCalledWith({ ...owner, ref: "203.0.113.7" }, expect.anything(), expect.anything());
    expect(write.create).toHaveBeenCalledWith("accessAttempt", [expect.objectContaining({ source: "203.0.113.7" })]);
  });

  // AD-16: one caller's source, as better-auth keys its own limits.
  it.each([
    ["an IPv6 address by its /64", "2001:DB8:0001:0002:a::1", "2001:db8:1:2::/64"],
    ["another address in that /64 as the same source", "2001:db8:1:2:ffff:ffff:ffff:ffff", "2001:db8:1:2::/64"],
    ["a full form as its compressed one", "2001:0db8:0001:0002:0000:0000:0000:0001", "2001:db8:1:2::/64"],
    ["the next /64 as another source", "2001:db8:1:3::1", "2001:db8:1:3::/64"],
    ["a /64 the compression reaches into", "2001:db8::1", "2001:db8:0:0::/64"],
    ["an IPv4 mapped address, dotted, as its IPv4", "::ffff:203.0.113.7", "203.0.113.7"],
    ["an IPv4 mapped address, in hex, as its IPv4", "::FFFF:cb00:7107", "203.0.113.7"],
    ["an IPv4 mapped address, in full, as its IPv4", "0:0:0:0:0:ffff:cb00:7107", "203.0.113.7"],
    ["an IPv4 mapped address with a zone index as its IPv4", "::ffff:203.0.113.7%eth0", "203.0.113.7"],
  ])("counts %s in production", async (_, address, source) => {
    stubProduction();
    await signIn({ "cf-connecting-ip": address });
    expect(runWrite).toHaveBeenCalledWith({ ...owner, ref: source }, expect.anything(), expect.anything());
    expect(write.create).toHaveBeenCalledWith("accessAttempt", [expect.objectContaining({ source })]);
  });

  it.each([
    ["no headers", undefined],
    ["no header", {}],
    ["only a forwarding header", { "x-forwarded-for": "198.51.100.9" }],
    ["an empty one", { "cf-connecting-ip": "" }],
    ["text", { "cf-connecting-ip": "no-es-una-direccion" }],
    ["two addresses", { "cf-connecting-ip": "192.0.2.1, 198.51.100.2" }],
    ["an octet past 255", { "cf-connecting-ip": "192.0.2.256" }],
  ])("refuses a production attempt with %s as invalid_input, writing nothing", async (_, headers) => {
    stubProduction();
    const refusal = await signIn(headers).catch((thrown: unknown) => thrown);
    expect(refusal).toBeInstanceOf(APIError);
    expect(refusal).toMatchObject({ statusCode: 400, body: { code: "invalid_input", message: errorStrings.invalid_input } });
    // The source comes first: no owner is read, and nothing is written.
    expect(db.user.findFirst).not.toHaveBeenCalled();
    expect(runWrite).not.toHaveBeenCalled();
  });

  it.each([undefined, "", "staging", "test", "PRODUCTION"])("fails closed under APP_ENV %s with the config's ConfigError, writing nothing", async (environment) => {
    vi.stubEnv("APP_ENV", environment);
    const failure = await signIn({ "cf-connecting-ip": "192.0.2.10" }).catch((thrown: unknown) => thrown);
    expect(failure).toBeInstanceOf(ConfigError);
    expect(failure).toMatchObject({ variables: ["APP_ENV"] });
    expect(db.user.findFirst).not.toHaveBeenCalled();
    expect(runWrite).not.toHaveBeenCalled();
  });
});

describe("the limits (A-13)", () => {
  const limited = async () => {
    const refusal = await signIn().catch((thrown: unknown) => thrown);
    expect(refusal).toBeInstanceOf(APIError);
    expect(refusal).toMatchObject({ statusCode: 429, body: { code: "limit_reached", message: attemptsRefused }, headers: { "Retry-After": "900" } });
    // The refused attempt keeps its row and its LIMITED event.
    expect(write.create.mock.calls).toEqual([
      ["accessAttempt", [{ source: "local", kind: "SIGN_IN", attempted_at: write.at }]],
      ["securityEvent", [{ kind: "SIGN_IN", outcome: "LIMITED", attempt_id: "intento-prueba", occurred_at: write.at }]],
    ]);
  };
  const allowed = async () => {
    await signIn();
    expect(write.create).toHaveBeenCalledExactlyOnceWith("accessAttempt", expect.anything());
  };

  it("refuses a source's attempt once it has 5 failures, the newest under 15 minutes old, all within 15 minutes", async () => {
    failing([0, 1, 2, 3, 14.99]);
    await limited();
  });

  it("refuses until 15 minutes after the failure that completed the limit", async () => {
    failing([14.99, 15, 16, 17, 18]);
    await limited();
    vi.clearAllMocks();
    failing([15, 16, 17, 18, 19]);
    await allowed();
  });

  it.each([
    ["4 failures", [0, 1, 2, 3]],
    ["5 failures spread over 15 minutes", [0, 1, 2, 3, 15]],
  ])("lets a source's attempt through with %s", async (_, minutes) => {
    failing(minutes);
    await allowed();
  });

  it("refuses every attempt once the account has 20 failures, the newest under 15 minutes old, all within an hour", async () => {
    failing([0, 1], [...Array.from({ length: 19 }, (_, minute) => minute), 59.99]);
    await limited();
  });

  it.each([
    ["19 failures", Array.from({ length: 19 }, (_, minute) => minute)],
    ["20 failures spread over an hour", [...Array.from({ length: 19 }, (_, minute) => minute), 60]],
    ["20 failures, the newest 15 minutes old", Array.from({ length: 20 }, (_, minute) => 15 + minute)],
  ])("lets an attempt through when the account has %s", async (_, minutes) => {
    failing([], minutes);
    await allowed();
  });

  it("throws on any refusal other than a limit's", async () => {
    vi.mocked(runWrite).mockResolvedValueOnce({ ok: false, code: "conflict", version: null, key: "clave-prueba" });
    await expect(signIn()).rejects.toThrow("count_attempt was refused with conflict.");
  });
});

describe("the attempt's result (AD-3)", () => {
  it.each([
    ["ACCEPTED", { twoFactorRedirect: true }],
    ["REFUSED", new APIError("UNAUTHORIZED", { message: "Invalid email or password" })],
  ])("records %s as the counted attempt's security event", async (outcome, returned) => {
    const attempt = dispatch("/two-factor/verify-totp");
    await attempt.before();
    vi.clearAllMocks();
    await attempt.after(returned);
    expect(runWrite).toHaveBeenCalledWith(owner, expect.objectContaining({ name: "record_attempt_result", actors: ["system"] }), {
      attempt: "intento-prueba",
      outcome,
    });
    expect(write.load).toHaveBeenCalledWith("accessAttempt", "intento-prueba");
    expect(write.create).toHaveBeenCalledExactlyOnceWith("securityEvent", [{ kind: "TOTP", outcome, attempt_id: "intento-prueba", occurred_at: write.at }]);
  });

  it("records nothing for a dispatch it did not count", async () => {
    await dispatch("/sign-in/email").after({ twoFactorRedirect: true });
    vi.mocked(db.user.findFirst).mockResolvedValue(null);
    const uncounted = dispatch("/sign-in/email");
    await uncounted.before();
    await uncounted.after({ twoFactorRedirect: true });
    expect(runWrite).not.toHaveBeenCalled();
  });

  it("throws when its result is refused", async () => {
    const attempt = dispatch("/sign-in/email");
    await attempt.before();
    vi.mocked(runWrite).mockResolvedValueOnce({ ok: false, code: "not_found", version: null, key: "clave-prueba" });
    await expect(attempt.after({ twoFactorRedirect: true })).rejects.toThrow("record_attempt_result was refused with not_found.");
  });
});
