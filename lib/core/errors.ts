// AD-6: the one closed set of error codes, shared by server actions, route handlers and tools.
export type ErrorCode =
  | "not_found"
  | "conflict"
  | "invalid_input"
  | "refused"
  | "limit_reached"
  | "scope_missing"
  | "ambiguous"
  | "needs_acknowledgement";

// Thrown inside a command to refuse its write: runWrite rolls it back and records the code (AD-3).
export class Refusal extends Error {
  constructor(readonly code: ErrorCode) {
    super(code);
  }
}
