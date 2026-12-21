import type { z } from "zod";
import { Refusal } from "@/lib/core/errors";
import { storable } from "@/lib/core/text";

// AD-12: one page of a list, with its position (the rows before it) and its total, both counted
// as the page loads.
export type Page<T> = { items: T[]; nextCursor: string | null; position: number; total: number };

// FR-9: an integer, or digits with an optional sign, brought into 1 to 200; anything else, an
// absent size included, is 50.
export const pageSize = (raw: unknown): number =>
  (typeof raw === "number" && Number.isInteger(raw)) || (typeof raw === "string" && /^[+-]?\d+$/.test(raw))
    ? Math.min(Math.max(Number(raw), 1), 200)
    : 50;

// AD-12: an opaque cursor, the base64url of its values' JSON.
export const writeCursor = (values: Record<string, string>): string => Buffer.from(JSON.stringify(values)).toString("base64url");

// AD-12: a cursor parsed under its list's strict schema. Text that is not base64url JSON, a value the
// schema refuses, or a string the database cannot store is invalid_input. It never carries owner scope.
export function readCursor<T>(text: string, schema: z.ZodType<T>): T {
  try {
    if (!/^[\w-]+$/.test(text)) throw new Error("Not base64url");
    const values: unknown = JSON.parse(Buffer.from(text, "base64url").toString(), (_key, value: unknown) => {
      if (typeof value === "string" && !storable(value)) throw new Error("Not storable");
      return value;
    });
    return schema.parse(values);
  } catch {
    throw new Refusal("invalid_input");
  }
}
