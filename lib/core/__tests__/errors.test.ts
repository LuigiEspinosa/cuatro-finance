import { expect, expectTypeOf, it } from "vitest";
import { Refusal, type ErrorCode } from "@/lib/core/errors";

it("names AD-6's closed set of codes", () => {
  expectTypeOf<ErrorCode>().toEqualTypeOf<
    "not_found" | "conflict" | "invalid_input" | "refused" | "limit_reached" | "scope_missing" | "ambiguous" | "needs_acknowledgement"
  >();
});

it("carries its code in a thrown refusal", () => {
  const refusal = new Refusal("not_found");
  expect(refusal).toBeInstanceOf(Error);
  expect([refusal.code, refusal.message]).toEqual(["not_found", "not_found"]);
});
