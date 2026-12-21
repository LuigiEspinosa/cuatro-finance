// NFR-7, AD-31: the one logger and the one file that writes to stdout. A line holds an event name and
// only record ids, a count, a duration and an error code, each checked against its shape, so no body,
// input, query string, credential, token, account number or message reaches it.

// AD-31, NFR-7: every event the app logs, by its fixed name. A new event is a new entry here.
const events = ["request_failed", "auth_request_failed", "auth_error", "access_refused", "access_keys_failed", "config_invalid"] as const;
export type LogEvent = (typeof events)[number];
export type LogFields = { ids?: readonly string[]; count?: number; ms?: number; code?: string };

const invalid = "invalid";
// A Prisma cuid(): better-auth's ids and tokens, and any text, fail it.
const isCuid = (id: unknown): boolean => typeof id === "string" && /^c[a-z0-9]{24}$/.test(id);
// AD-6's codes, Prisma's, a SQLSTATE, Node's, and a class name.
const isCode = (value: unknown): value is string =>
  typeof value === "string" && /^(?:[a-z]+(?:_[a-z]+)*|P\d{4}|[0-9A-Z]{5}|E[A-Z0-9_]+|[A-Z][A-Za-z]*)$/.test(value);

// One JSON line per event, each field only when given, and "invalid" in place of a value that fails
// its check. No level and no timestamp: Docker's local driver stamps each line.
export function log(event: LogEvent, fields: LogFields = {}): void {
  const { count, ms, code } = fields;
  // A plain copy, checked and written, so an array's own every or toJSON never runs.
  const ids = Array.isArray(fields.ids) ? Array.from(fields.ids) : fields.ids;
  const line: Record<string, unknown> = { event: events.includes(event) ? event : invalid };
  if (ids !== undefined) line.ids = Array.isArray(ids) && ids.every(isCuid) ? ids : invalid;
  if (count !== undefined) line.count = Number.isSafeInteger(count) && count >= 0 ? count : invalid;
  if (ms !== undefined) line.ms = Number.isFinite(ms) && ms >= 0 ? Math.round(ms) : invalid;
  if (code !== undefined) line.code = isCode(code) ? code : invalid;
  process.stdout.write(`${JSON.stringify(line)}\n`);
}

type Coded = {
  code?: unknown;
  cause?: { originalCode?: unknown; code?: unknown };
  meta?: { driverAdapterError?: { cause?: { originalCode?: unknown } } };
};

// An error's code, never its message: the first that passes the code check of its SQLSTATE (in the
// driver's cause, on the error itself at COMMIT and under meta from a query, as lib/db's mustRetry
// reads it), its own code, its cause's code, then its class name.
export function errorCode(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null) return undefined;
  const { code, cause, meta } = error as Coded;
  return [cause?.originalCode, meta?.driverAdapterError?.cause?.originalCode, code, cause?.code, error.constructor?.name].find(isCode);
}
