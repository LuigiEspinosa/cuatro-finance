import { jsonResponse } from "@/lib/api-auth";
import { Refusal, type ErrorCode } from "@/lib/core/errors";
import { errorStrings, notJsonReason } from "@/lib/core/strings";
import type { WriteResult } from "@/lib/db";
import { errorCode, log } from "@/lib/log";

// AD-6: each code's status in the old JSON API.
const statuses: Record<ErrorCode, number> = {
  invalid_input: 400,
  not_found: 404,
  conflict: 409,
  refused: 409,
  ambiguous: 409,
  needs_acknowledgement: 409,
  scope_missing: 403,
  limit_reached: 429,
};

// The one error body: the code with its status, and its fixed string unless a reason replaces it.
export const errorResponse = (code: ErrorCode, message = errorStrings[code]): Response =>
  jsonResponse({ error: { code, message } }, { status: statuses[code] });

// A refused command.
export const refusal = ({ code }: Extract<WriteResult, { ok: false }>): Response => errorResponse(code);

// FR-10: a body that is not JSON is refused with its reason, thrown as the 400 itself.
export async function jsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) throw errorResponse("invalid_input", notJsonReason);
    throw error;
  }
}

// A handler's catch: a thrown Response (the guard's 401, a body's 400) as it is, a refused read as
// its code, and anything else logged by its code alone and answered as a 500 with no body (NFR-7,
// AD-31), so Next.js never receives it.
export function answer(error: unknown): Response {
  if (error instanceof Response) return error;
  if (error instanceof Refusal) return errorResponse(error.code);
  log("request_failed", { code: errorCode(error) });
  return new Response(null, { status: 500 });
}
