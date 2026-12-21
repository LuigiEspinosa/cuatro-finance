import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from "vitest";
import { errorCode, log, type LogEvent, type LogFields } from "@/lib/log";

// NFR-7, AD-31: the lines the logger writes, read from its writes to stdout, which print nothing here.
let write: MockInstance<typeof process.stdout.write>;
beforeEach(() => {
  write = vi.spyOn(process.stdout, "write").mockImplementation(() => true);
});
afterEach(() => {
  write.mockRestore();
});
const written = () => write.mock.calls.map(([chunk]) => chunk);
const line = (fields: object) => `${JSON.stringify({ event: "request_failed", ...fields })}\n`;

// Two Prisma cuid()s, and look-alikes that fail the check.
const id = `c${"k3".repeat(12)}`;
const other = `c${"0z".repeat(12)}`;

describe("log", () => {
  it("writes one JSON line per event in one write: the event, then each field given, in a fixed order", () => {
    log("request_failed", { code: "P0001" });
    log("auth_error");
    log("auth_request_failed", { code: "not_found", ms: 12.5, count: 3, ids: [id, other] });
    expect(written()).toEqual([
      '{"event":"request_failed","code":"P0001"}\n',
      '{"event":"auth_error"}\n',
      `{"event":"auth_request_failed","ids":["${id}","${other}"],"count":3,"ms":13,"code":"not_found"}\n`,
    ]);
  });

  it("writes the edges of each range as they are", () => {
    log("request_failed", { ids: [], count: 0, ms: 0, code: "ECONNREFUSED" });
    log("request_failed", { count: Number.MAX_SAFE_INTEGER, ms: 0.4, code: "PrismaClientKnownRequestError" });
    log("request_failed", { code: "23505" });
    expect(written()).toEqual([
      line({ ids: [], count: 0, ms: 0, code: "ECONNREFUSED" }),
      line({ count: Number.MAX_SAFE_INTEGER, ms: 0, code: "PrismaClientKnownRequestError" }),
      line({ code: "23505" }),
    ]);
  });

  it("writes ids as the plain list of cuids it checked, never an array's own text", () => {
    log("request_failed", { ids: Object.assign([id, other], { toJSON: () => "una cuenta de prueba" }) });
    expect(written()).toEqual([line({ ids: [id, other] })]);
  });

  it.each<[LogEvent, LogFields]>([
    ["access_refused", { code: "wrong_audience" }],
    ["access_keys_failed", { code: "ECONNREFUSED" }],
    ["config_invalid", { code: "access_team_domain" }],
  ])("writes AD-19's and AD-30's %s with its code", (event, fields) => {
    log(event, fields);
    expect(written()).toEqual([`${JSON.stringify({ event, ...fields })}\n`]);
  });

  it("writes an event outside its list as invalid, so a cast cannot pass", () => {
    log("signed_in" as LogEvent);
    expect(written()).toEqual(['{"event":"invalid"}\n']);
  });

  it.each<[string, LogFields]>([
    ["better-auth's 32-character id", { ids: [id, "Zq9x".repeat(8)] }],
    ["a cuid in capitals", { ids: [id.toUpperCase()] }],
    ["a cuid one character short", { ids: [id.slice(0, -1)] }],
    ["text among ids", { ids: ["una cuenta de prueba"] }],
    ["a number among ids", { ids: [7 as unknown as string] }],
    ["ids that are not a list", { ids: id as unknown as string[] }],
    ["a negative count", { count: -1 }],
    ["a fractional count", { count: 1.5 }],
    ["a count past the safe integers", { count: 2 ** 53 }],
    ["a count that is NaN", { count: Number.NaN }],
    ["a count as text", { count: "3" as unknown as number }],
    ["a negative duration", { ms: -0.4 }],
    ["an infinite duration", { ms: Number.POSITIVE_INFINITY }],
    ["a duration that is NaN", { ms: Number.NaN }],
    ["a duration as text", { ms: "5" as unknown as number }],
    ["a message as a code", { code: "Invalid email or password" }],
    ["a code with its message", { code: "P0001: fila de prueba" }],
    ["a SQLSTATE one character short", { code: "2350" }],
    ["a code with a digit after its letters", { code: "not_found2" }],
    ["an empty code", { code: "" }],
    ["a number as a code", { code: 500 as unknown as string }],
  ])("writes %s as invalid, never its value", (_, fields) => {
    log("request_failed", fields);
    expect(written()).toEqual([line(Object.fromEntries(Object.keys(fields).map((name) => [name, "invalid"])))]);
  });
});

describe("errorCode", () => {
  // A class name the code check refuses.
  class Http2Failure extends Error {}

  it("takes the SQLSTATE on the error's own cause first, as a COMMIT's error carries it", () => {
    const error = Object.assign(new Error("fila de prueba", { cause: { originalCode: "40001", code: "P2034" } }), {
      code: "P2028",
      meta: { driverAdapterError: { cause: { originalCode: "23505" } } },
    });
    expect(errorCode(error)).toBe("40001");
  });

  it("then the SQLSTATE under meta, as a query's error carries it", () => {
    const error = Object.assign(new Error("fila de prueba", { cause: { code: "P1001" } }), { code: "P2039", meta: { driverAdapterError: { cause: { originalCode: "P0001" } } } });
    expect(errorCode(error)).toBe("P0001");
  });

  it("then the error's own code", () => {
    const error = Object.assign(new Error("fila de prueba", { cause: { code: "P1001" } }), { code: "ECONNREFUSED", meta: { modelName: "Session" } });
    expect(errorCode(error)).toBe("ECONNREFUSED");
  });

  it("then its cause's code", () => {
    expect(errorCode(Object.assign(new Error("fila de prueba", { cause: { code: "P2039" } }), { meta: { driverAdapterError: {} } }))).toBe("P2039");
  });

  it("then its class name", () => {
    expect(errorCode(new TypeError("fila de prueba"))).toBe("TypeError");
    expect(errorCode(Object.assign(new RangeError("fila de prueba"), { meta: { driverAdapterError: { cause: {} } } }))).toBe("RangeError");
  });

  it("skips each candidate that fails the code check", () => {
    const error = Object.assign(new SyntaxError("fila de prueba", { cause: { originalCode: "no es un código", code: 7 } }), {
      code: "Invalid email or password",
      meta: { driverAdapterError: { cause: { originalCode: "P0001: fila de prueba" } } },
    });
    expect(errorCode(error)).toBe("SyntaxError");
  });

  it("never reads the message, even one shaped as a code", () => {
    expect(errorCode(new Error("P0001"))).toBe("Error");
    const unread = new Error("fila de prueba");
    Object.defineProperty(unread, "message", {
      get: () => {
        throw new Error("the message was read");
      },
    });
    expect(errorCode(unread)).toBe("Error");
  });

  it("finds no code when nothing passes the check", () => {
    expect(errorCode(new Http2Failure("fila de prueba"))).toBeUndefined();
    expect(errorCode(Object.create(null))).toBeUndefined();
    expect(errorCode("P0001")).toBeUndefined();
    expect(errorCode(null)).toBeUndefined();
    expect(errorCode(undefined)).toBeUndefined();
  });
});
