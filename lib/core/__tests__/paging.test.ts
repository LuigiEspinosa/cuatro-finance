import { describe, expect, it } from "vitest";
import { z } from "zod";
import { Refusal } from "@/lib/core/errors";
import { pageSize, readCursor, writeCursor } from "@/lib/core/paging";

describe("pageSize (FR-9)", () => {
  // The address's sizes first, then the same sizes as numbers.
  it.each([
    [null, 50],
    ["abc", 50],
    ["2.5", 50],
    ["0", 1],
    ["-3", 1],
    ["201", 200],
    ["200", 200],
    ["7", 7],
    ["+7", 7],
    ["", 50],
    [" 7", 50],
    ["7a", 50],
    [undefined, 50],
    [2.5, 50],
    [0, 1],
    [-3, 1],
    [201, 200],
    [200, 200],
    [7, 7],
    [Number.NaN, 50],
    [Number.POSITIVE_INFINITY, 50],
    [true, 50],
  ])("brings %j to %i", (raw, size) => {
    expect(pageSize(raw)).toBe(size);
  });

  it("brings digits past any number into range too", () => {
    expect([pageSize("9".repeat(400)), pageSize(`-${"9".repeat(400)}`)]).toEqual([200, 1]);
  });
});

describe("the opaque cursor (AD-12)", () => {
  const schema = z.strictObject({ name: z.string(), id: z.string() });
  const values = { name: "Ahorros de prueba", id: "cuenta-prueba" };
  const encoded = (json: string) => Buffer.from(json).toString("base64url");
  const nul = String.fromCharCode(0);
  const high = String.fromCharCode(0xd83d);
  const refusalOf = (text: string): unknown => {
    try {
      readCursor(text, schema);
    } catch (error) {
      return error;
    }
    return null;
  };

  it("writes base64url of the values' JSON and reads it back under the list's schema", () => {
    const cursor = writeCursor(values);
    expect(cursor).toMatch(/^[\w-]+$/);
    expect(Buffer.from(cursor, "base64url").toString()).toBe('{"name":"Ahorros de prueba","id":"cuenta-prueba"}');
    expect(readCursor(cursor, schema)).toEqual(values);
    expect(readCursor(writeCursor({ name: "Cañón de prueba", id: "c" }), schema)).toEqual({ name: "Cañón de prueba", id: "c" });
  });

  it.each([
    ["no text", ""],
    ["text that is not base64url", "no es un cursor"],
    ["base64 with its padding", Buffer.from('{"name":"a","id":"bc"}').toString("base64")],
    ["base64url that is not JSON", encoded("no es JSON")],
    ["JSON that is no object", encoded('"a"')],
    ["an unknown key", encoded('{"name":"a","id":"b","owner_id":"otra"}')],
    ["a missing key", encoded('{"name":"a"}')],
    ["a wrong type", encoded('{"name":"a","id":5}')],
    ["a NUL", encoded(JSON.stringify({ name: `a${nul}`, id: "b" }))],
    ["an unpaired surrogate", encoded(JSON.stringify({ name: "a", id: high }))],
  ])("refuses %s as invalid_input", (_, text) => {
    const refusal = refusalOf(text);
    expect(refusal).toBeInstanceOf(Refusal);
    expect(refusal).toMatchObject({ code: "invalid_input" });
  });
});
