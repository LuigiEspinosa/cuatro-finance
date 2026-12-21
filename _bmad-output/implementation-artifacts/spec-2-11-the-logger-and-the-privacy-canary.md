---
title: "Story 2.11: The logger and the privacy canary"
type: 'feature'
created: '2026-12-21'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '99c1c62293c81ade767f7ae30d01ba6bf92d54b4'
context: ['{project-root}/AGENTS.md']
---

<frozen-after-approval reason="human-owned intent: do not modify unless human renegotiates">

## Intent

**Problem:** NFR-7 and AD-31 require one logger that writes only event names, record ids, counts, durations and error codes, never a request body, a tool input or output, a query string, a credential, a token, an account number or a transaction's contents; the Consistency Conventions allow no `console` call in `app/`, `components/`, `lib/` or `worker/`; and a canary test that runs in CI seeds secret-shaped values and fails if any reaches the captured logs, its captured log set fixed in the test (architecture Deferred).

**Approach:** `lib/log` holds the one logger, every field it writes checked against its shape. Each writer in the running app goes through it, is turned off, or is kept from writing: better-auth's own lines, and an unexpected error in a route handler or in better-auth's handler, reach a log only as an event and a code. A lint rule refuses `console` in the four trees, and an int test drives the app's paths with fictional values made at run time and fails if any of them shows in what it captures.

## Boundaries & Constraints

**Always:** Fictional data only: the canary's values, its owner, passwords and TOTP secrets are made at run time, and nothing secret-shaped is literal in a file. Int tests run only against a throwaway `docker run --rm` container from `postgres:17-alpine` (`TZ=America/Bogota`) or CI's service. Lint stays at error with the two accepted warnings under the `--max-warnings 2` cap; NFR-10's thresholds hold; no file holds a dash or emoji. Library behavior comes from the installed packages.

**Never:** A dependency, a pnpm setting, a migration, or an edit to `package.json`, `pnpm-lock.yaml` or `ci.yml`. An edit to the old screens, `middleware.ts`, `instrumentation.ts`, `lib/db.ts`, `prisma/seed/admin.ts` (Story 2.14), `epic-2-context.md`, or existing `deferred-work.md` entries. AD-31's `/health`, monitors, log rotation and email (later stories); the config module (Story 2.13). A push.

**Decisions (owner, 2026-12-21):**
- Git, for this run: one local commit with a Conventional Commit subject and no push; the orchestrator pushes and watches CI. The story stays at review in `sprint-status.yaml`, and nothing else in that file changes.
- Size: the spec stays whole; the canary is the logger's acceptance.
- The logger: `lib/log/index.ts` exports `log(event, fields)` and `errorCode(error)`; events are a closed list, ids are `cuid()`s, and a field outside its shape is written as `"invalid"`; one JSON line per event on stdout, with no level and no timestamp (Design Notes 1).
- Writers: better-auth's logger at level error, each of its lines one `auth_error` event with its error's code; `onAPIError.throw`; the JSON API's `answer()` and the auth route's catch log an unexpected error by its code and answer 500 with no body; Prisma, pg, Next.js's banner and Node's warnings stay as they are; an error a page or layout throws is left to Epic 3, recorded as a `deferred-work.md` entry of the required behavior (Design Notes 2).
- The canary: one int test, `__tests__/privacy-canary.int.test.ts`, run by CI's integration job, with no new job and no `ci.yml` edit (Design Notes 3).
- The lint rule: `no-console` on the four trees and the three root entry files, test files included; `process.stdout` and `process.stderr` refused there outside `lib/log` (Design Notes 4).
- Coverage: `lib/log/**` counted at 100 percent of lines and branches, and `app/api/auth/**` counted, its exclusion deleted (Design Notes 5).

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| An event | `log("request_failed", { code: "P0001" })` | one stdout line: `{"event":"request_failed","code":"P0001"}` | N/A |
| A field outside its shape | an unlisted event, an id that is not a `cuid()`, a count or duration out of range, a code that is not an identifier | that field written as `"invalid"`, never the value | N/A |
| Unexpected error, JSON API | a handler meets an error that is neither a Response nor a Refusal | 500 with no body; one `request_failed` line with its code | Next.js never receives the error |
| Unexpected error, better-auth's handler | a hook, an endpoint or a request step throws other than an APIError | 500 with no body; one `auth_request_failed` line with its code | as above |
| An APIError from better-auth | a refused credential, the 429 past a limit | answered as before, body and headers; no line | N/A |
| better-auth reports an error | a session it cannot read or delete | one `auth_error` line with the error's code; the endpoint answers as before | N/A |
| A console call or a stream write | in `app/`, `components/`, `lib/`, `worker/` or a root entry file | a lint error; a stream write only inside `lib/log` | N/A |

</frozen-after-approval>

## Code Map

Base `99c1c62`; CI passed every job on `27442b9`.

- `lib/log/` (new): the logger. AD-1 already has its tree block (`eslint.config.mjs` L458): it imports only itself and the domain core; any server layer imports it.
- better-auth 1.7.28 (`node_modules/.pnpm/better-auth@1.7.28_*/node_modules/better-auth/dist`), `@better-auth/core` 1.7.28, better-call 1.4.6:
  - core `env/logger.mjs` L56 to L69: a `logger.log(level, message, ...args)` option replaces its console writes, after `disabled` and `level` (default warn) filter.
  - `api/index.mjs` L198 to L223: `onAPIError.throw` rethrows before any logging; better-call `router.mjs` L84 to L98 then answers an APIError as its own response (the 429 keeps its body and `Retry-After`) and throws anything else out of `auth.handler`; `onRequest` and `onResponse` errors (L101 to L107) leave it too.
  - error lines reachable at run time: `api/routes/session.mjs` L234 and `api/routes/sign-out.mjs` L47 and L52 (each with the caught error), `api/routes/sign-in.mjs` L357, `api/middlewares/origin-check.mjs` L56, L114 and L143; warnings below error: `sign-in.mjs` L324, L331, L338, `utils/password.mjs` L12.
  - `origin-check.mjs` L96 to L118: a POST carrying cookies needs an `Origin` among the trusted origins, as a browser sends.
  - `sign-in.mjs` L354: the password step inserts a session with no catch around it.
  - `integrations/next-js.mjs` L8 to L19: `toNextJsHandler` hands every method to `auth.handler`.
- Prisma 7.10.1, `@prisma/adapter-pg` 7.10.1, pg 8.20.0: with no `log` option and no `DEBUG` namespace naming them, neither writes; adapter-pg takes an idle client's error itself. A Postgres error outside the mapped constraints reaches the caller as P2039 (P2010 from raw SQL) carrying Postgres's message, its SQLSTATE at `meta.driverAdapterError.cause.originalCode`, as `mustRetry` reads it (`lib/db.ts` L198); RAISE EXCEPTION is P0001.
- Next.js 16.4.6: the 500 with no body a route's catch answers is the one Next.js builds for a failed handler (`dist/esm/build/templates/app-route.js` L344 to L349); `next start` writes its banner and ready lines (`dist/server/lib/app-info-log.js` L86 to L100, `start-server.js` L302), fixed text.
- `app/api/accounts/refusal.ts` L37 to L41 `answer()`: the JSON API's one catch; each handler's catch returns a caught Response first, as the guard-first lint rule requires.
- `app/api/auth/[...all]/route.ts`: one line, exempt by name from the guard-first rule (`eslint.config.mjs` L624) and from coverage (`vitest.config.ts` L43 and L44, "count it once it holds any").
- `lib/access/auth.ts` L14 to L51: `betterAuth({...})` gains the logger and `onAPIError` options. `lib/access/__tests__/session.test.ts` imports the real `auth` with `lib/db` mocked and calls `auth.options.*`: the unit pattern for the logger option.
- `lib/access/__tests__/attempts.int.test.ts` L346 to L351: the fail-closed case expects a 500 from `auth.handler`, which the route now answers.
- `eslint.config.mjs`: each tree block sets complete rule lists (L491 to L532); "raw SQL (AD-1)" sets `no-restricted-properties` for every file (L598 to L608), so a block adding the stream properties repeats its three entries; `no-console` is set nowhere.
- `__tests__/lint-rules.test.ts`: `reports(path, code, kept)` (L81 to L86) lints a snippet at a virtual path; `governed()` (L302) and the `trees`, `limits` and `outside` tables (L330, L422, L467) hold the per-tree cases; two guard fixtures hold `console` inside strings (L685, L688), which the kept rules filter.
- `vitest.config.ts` L5 to L13: NFR-10's counted paths, `lib/log` not among them.
- Int harness: `__tests__/throwaway-database.ts`; `lib/db/__tests__/roles.ts` (imported first; `admin` is the migration role; `removeOwners`); `lib/access/__tests__/session.int.test.ts` L27 to L81 (the cookie jar, a TOTP code, a fictional owner built through `internalAdapter`, a per-run secret). A refused RESTRICT is 23001 on CI's postgres 18 and 23503 on 17. A Vitest worker sometimes dies on this machine: rerun before diagnosing.

## Tasks & Acceptance

**Execution:**
- [x] `lib/log/index.ts`, `lib/log/__tests__/log.test.ts`: Design Notes 1.
- [x] `lib/access/auth.ts`, `app/api/auth/[...all]/route.ts`, `app/api/accounts/refusal.ts`, with `app/api/auth/__tests__/route.test.ts` and the logger option's case beside `lib/access/__tests__/session.test.ts`'s: Design Notes 2.
- [x] `eslint.config.mjs`, `__tests__/lint-rules.test.ts`: Design Notes 4.
- [x] `vitest.config.ts`: Design Notes 5, and nothing else.
- [x] `__tests__/privacy-canary.int.test.ts`, `lib/access/__tests__/attempts.int.test.ts`: Design Notes 3 and 5.
- [ ] Main session, not delegated: the gates, the throwaway database run, the served build, the Security sweep, `deferred-work.md` (Design Notes 2's entry), `sprint-status.yaml`, the local commit.

**Acceptance Criteria:**
- Given the final tree, when `pnpm typecheck`, `pnpm test:coverage` (also with `generated/prisma` set aside), `pnpm lint --max-warnings 2` and `pnpm build` run, then each exits 0 with the two accepted warnings and every threshold met.
- Given a fresh throwaway database, when `prisma migrate deploy`, the drift check and `pnpm test:int` run, then eleven migrations apply, no difference is found, every int test passes, the canary included, and no owner, audit, attempt or event row remains.
- Given the build served against the throwaway database with `APP_ENV=ci` and a secret made for the run, when a failed sign-in and one unexpected error go through it, then its output holds only the logger's lines and Next.js's banner and ready lines.
- Given `git diff --stat` and `git status`, then only the ruled files changed.

## Implementation Notes

- Built on `99c1c62` by one implementation agent; its edits matched the ruled file list.
- Beyond the Design Notes: `ids` is written as `"invalid"` whole when any id fails; unit tests outside `lib/log` mock `log` and assert its arguments, since the stream rule covers test files in the trees, and `lib/log`'s own test reads the line written; the stream rule also refuses `process.stdout` and `process.stderr` destructured from `process`.
- Matrix audit (main session): the APIError row's "no line" had no test for a hook's 429, which reaches better-call's router through `onAPIError.throw`. The canary now ends with three more failures from its source and one attempt past the limit: 429, its body and `Retry-After`, and no line.
- Before review: `pnpm typecheck`, `pnpm test:coverage` (21 files, 1131 tests; the 19 counted files, `lib/log/index.ts` and the auth route among them, at 100 percent of lines, branches, functions and statements), also with `generated/prisma` set aside, `pnpm lint --max-warnings 2` (the two accepted warnings) and `pnpm build` (nine `BetterAuthError` lines, as before, and no logger line) each exit 0. On a new `postgres:17-alpine` container, eleven migrations apply and the drift check finds no difference; the first `pnpm test:int` lost a Vitest worker (this machine's known fault), whose file's owner stayed and failed another file's two no-owner cases; on a new container the rerun passed 15 files and 159 tests, leaving no owner, session, audit, attempt, event or ledger row, trigger or function.
- Served as the runtime role with `APP_ENV=ci` and a secret made for the run: a failed sign-in answered 401 and wrote nothing; a sign-in whose session insert a trigger refused answered 500 with no body and wrote `{"event":"auth_request_failed","code":"P0001"}`; stdout otherwise held Next.js's banner and ready lines and its `next.config.ts` timing line, stderr nothing, and no secret appeared.
- Review pass 1's patches, by the implementation agent: better-auth's logger option finds the Error in its message as well as its arguments (group A, beyond Design Notes 2's mapping); the logger copies `ids` into a plain array before its check (E); the canary's step 8 asserts its log line alone (B), its header says when the capture starts and that the served build check runs by hand (C), and its closing 429 leaves the body and `Retry-After` to `attempts.int.test.ts` (D). Each new unit case fails against the old logic. The Code Map and Design Notes 2 lost one claim the review disproved (row 34, tracked privately).
- Final tree: `pnpm typecheck`, `pnpm test:coverage` (21 files, 1133 tests; the 19 counted files at 100 percent of lines, branches, functions and statements), also with `generated/prisma` set aside, `pnpm lint --max-warnings 2` (the two accepted warnings) and `pnpm build` (nine `BetterAuthError` lines, no logger line) each exit 0. On a new `postgres:17-alpine` container, eleven migrations apply, the drift check finds no difference, `pnpm test:int` passes 15 files and 159 tests, and no owner, session, audit, attempt, event or ledger row, trigger or function remains. Served again from this build, with the same two requests, the output was the same: the banner, ready and `next.config.ts` lines and one `auth_request_failed` line, stderr empty.

## Spec Change Log

## Review Triage Log

Pass 1 (2026-12-21). Layers: blind-hunter, edge-case-hunter, verification-gap, ponytail-review, ecc-verification-loop (READY on its gates), security-audit. Design review skipped: no `.tsx` or `.css` file under `app/` or `components/` changed. Each claim was checked against the code, the installed better-auth 1.7.28, better-call 1.4.6 and Next.js 16.4.6, and the checkpoint's rulings. No finding calls for a loopback: the patches are small, lie outside the frozen block and add no public surface. Groups: A, an error better-auth passes as its message keeps its code; B, the canary's step 8 asserts its log line alone; C, the canary's header says when its capture starts and that the served build check runs by hand; D, the canary leaves the 429's body and `Retry-After` to `attempts.int.test.ts`; E, the logger copies `ids` into a plain array before its check.

| # | Layer | Finding | Verdict | Evidence | Route |
|---|-------|---------|---------|----------|-------|
| 1 | blind-hunter | The code check admits words, names and numbers beyond codes | low | Confirmed as a shape check; every code comes from `errorCode`'s fixed error fields or a literal, and narrowing it would change Design Notes 1's ruled pattern and `lib/core/errors.ts` | reject |
| 2 | blind-hunter | `errorCode` repeats where `mustRetry` reads the SQLSTATE | low | Confirmed; a moved field would degrade a log code to Prisma's, never a retry, and one shared helper would edit `lib/db.ts`, which the spec keeps out | reject |
| 3 | blind-hunter | An error better-auth passes as the message loses its code | low | Confirmed: list-sessions logs its caught error as the message (better-auth `api/routes/session.mjs` L373) | patch (A) |
| 4 | blind-hunter | `onAPIError.throw` leaves better-auth's 500s unlogged | false | `api/dispatch.mjs` L255 to L262 turns an endpoint's APIError into its response before better-auth's `onError`, so the two-factor 500s never reached its logging, before this change or after | reject |
| 5 | blind-hunter | The `onAPIError` unit case checks the setting, not the behavior | false | The canary's exact captured lines fail without the option, as better-call's router then writes the error, and it runs in CI's integration job | reject |
| 6 | blind-hunter | The lint rules miss `node:console` and `node:process` imports and `globalThis.process` | low | Confirmed; the ceiling the owner accepted at the checkpoint (item 4), the canary its backstop | reject |
| 7 | blind-hunter | The canary's session triggers refuse other int files' writes | false | Every int file that signs in, ends a session, removes owners or counts attempts takes `roles.ts`'s advisory lock, so they run one at a time; the six without it work in their own schemas | reject |
| 8 | blind-hunter | The capture starts after the int harness loads Prisma's client and pg | low | Confirmed: `roles.ts` loads them before `beforeAll`; nothing they load writes, but the header overstates | patch (C) |
| 9 | blind-hunter | The capture watches five console methods, not every one | low | Confirmed; the five are the set the owner ruled at the checkpoint (item 3), and no source on the driven paths calls another | reject |
| 10 | blind-hunter | The header's served build check is a manual step | low | Confirmed: it runs by hand in each story's verification, not in CI | patch (C) |
| 11 | blind-hunter | pre-existing security finding, tracked privately | tracked privately | details in the local assessment; Epic 3's `deferred-work.md` entry states the required behavior | defer |
| 12 | edge-case-hunter | An error passed as better-auth's message loses its code | low | As row 3 | patch (A) |
| 13 | edge-case-hunter | An array with its own `toJSON` or `every` passes the id check | low | Confirmed: the line would hold that array's own text; copying `ids` into a plain array first closes it | patch (E) |
| 14 | edge-case-hunter | A throwing getter on a thrown value makes `errorCode` throw | low | No value the app throws has one; the guard would add a try around every read | reject |
| 15 | edge-case-hunter | Console and streams reachable by destructuring, `globalThis`, imports or `writeSync` | low | As row 6 | reject |
| 16 | edge-case-hunter | `console.dir` and `console.dirxml` escape the capture | low | As row 9 | reject |
| 17 | edge-case-hunter | Step 3 may be refused before any session lookup | false | The canary signs as better-call does, the same HMAC SHA-256 over the same secret (better-call `crypto.mjs` L21 to L31, better-auth `crypto/index.mjs` L64 to L68), and `getSignedCookie` accepts that signature (`context.mjs` L44 to L51), so the token reaches the lookup | reject |
| 18 | edge-case-hunter | `answer()` would turn a redirect or `notFound` into a 500 | false | No handler's try calls `next/navigation` or `next/headers`; `guardRoute` reads only the request's headers | reject |
| 19 | edge-case-hunter | pre-existing security finding, tracked privately | tracked privately | As row 11 | defer |
| 20 | verification-gap | The canary's session triggers refuse other files' writes | false | As row 7 | reject |
| 21 | verification-gap | The canary's limit step shares attempt state with the attempts file | false | Both files take the advisory lock and run one at a time, each removing its owner's attempts | reject |
| 22 | ponytail-review | `ids`, `count` and `ms` have no caller | low | Confirmed; the owner ruled them typed at the checkpoint (item 1) | reject |
| 23 | ponytail-review | The auth route could export one function for both methods | low | Design Notes 2 names `toNextJsHandler`'s methods; four lines | reject |
| 24 | ponytail-review | Delete the `onAPIError` unit case | low | Design Notes 5 asks for it, the unit suite's one check of the option | reject |
| 25 | ponytail-review | `keep` and `totp` are copied across int files | low | One shared module would edit two other int files for fifteen lines | reject |
| 26 | ponytail-review | The scan is redundant beside the exact lines | low | AC 2 asks for it, it names a leaked value, and the control uses it | reject |
| 27 | ponytail-review | The 429's body and `Retry-After` repeat `attempts.int.test.ts` | low | Confirmed: its `refused()` asserts both through the same handler | patch (D) |
| 28 | ponytail-review | Nineteen lint paths where nine cover the globs | low | Design Notes 4 names the paths, old screens and test files included | reject |
| 29 | ecc-verification-loop | The code check is a shape check | low | As row 1 | reject |
| 30 | security-audit | pre-existing security finding, tracked privately | tracked privately | details in the local assessment; group B keeps the canary's step 8 to its log line | defer |
| 31 | security-audit | security finding, tracked privately | maybe-false | details in the local assessment; unverified, medium if true | defer |
| 32 | security-audit | The header's served build check is a manual step | low | As row 10 | patch (C) |
| 33 | security-audit | pre-existing security finding, tracked privately | tracked privately | As row 11 | defer |
| 34 | security-audit | security finding, tracked privately | low | details in the local assessment | reject |
| 35 | security-audit | Some better-auth 500s leave no line | false | As row 4 | reject |
| 36 | security-audit | `answer()` would turn a redirect into a 500 | false | As row 18 | reject |

## Design Notes

**1. The logger.** `lib/log/index.ts`, the one file that writes to stdout:

```ts
// AD-31, NFR-7: every event the app logs, by its fixed name. A new event is a new entry here.
const events = ["request_failed", "auth_request_failed", "auth_error"] as const;
export type LogEvent = (typeof events)[number];
export type LogFields = { ids?: readonly string[]; count?: number; ms?: number; code?: string };
export function log(event: LogEvent, fields?: LogFields): void;
export function errorCode(error: unknown): string | undefined;
```

`log` makes one `process.stdout.write` of one JSON line: `event`, then `ids`, `count`, `ms` and `code`, each only when given. It checks each: the event is in `events`, so a cast cannot pass; an id matches `^c[a-z0-9]{24}$`, a Prisma `cuid()`, which better-auth's ids and tokens and any text fail; `count` is a safe integer of 0 or more; `ms` is finite and 0 or more, written rounded; `code` is a string matching `^(?:[a-z]+(?:_[a-z]+)*|P\d{4}|[0-9A-Z]{5}|E[A-Z0-9_]+|[A-Z][A-Za-z]*)$` (AD-6's codes, Prisma's, a SQLSTATE, Node's, a class name). A value that fails is written as `"invalid"`. No level and no timestamp: Docker's local driver stamps each line. `errorCode` returns the first that passes the code check of: the SQLSTATE of the error or of its `cause` (at `cause.originalCode`, or at `meta.driverAdapterError.cause.originalCode`, as `mustRetry` reads it), the `code` of the error or of its cause, then the error's class name; it never reads a message. `ids`, `count` and `ms` have no caller in this story.

**2. The writers.**
- `lib/access/auth.ts`: `logger: { level: "error", log: (_level, _message, ...args) => log("auth_error", { code: errorCode(args.find((arg) => arg instanceof Error)) }) }`, so better-auth's messages and arguments are never written and its warnings fall below the level (a failed sign-in is a security event, FR-64); and `onAPIError: { throw: true }`, so an APIError still answers as its own response and any other error leaves `auth.handler` before better-auth or better-call logs it.
- `app/api/auth/[...all]/route.ts`: `GET` and `POST` run `toNextJsHandler(auth)`'s methods inside one catch that logs `auth_request_failed` with `errorCode(error)` and answers `new Response(null, { status: 500 })`.
- `app/api/accounts/refusal.ts`: `answer()` returns a Response and a Refusal as before, and for anything else logs `request_failed` with `errorCode(error)` and answers `new Response(null, { status: 500 })` instead of throwing; the handlers' catches stay as they are.
- Unchanged: `lib/db.ts` (Prisma and adapter-pg write nothing with no `log` option and no `DEBUG` namespace), `middleware.ts`, `instrumentation.ts`, the old screens, pg, Next.js's banner and ready lines, and Node's warnings.
- `deferred-work.md` gains one entry: summary "Epic 3's entry points (pages, layouts, server actions) answer an unexpected error themselves and log it through `lib/log` by its event and code (NFR-7, AD-31).", evidence "Story 2.11 left the old screens as they are (owner ruling, 2026-12-21)."

**3. The canary.** `__tests__/privacy-canary.int.test.ts`, outside the four trees. Its header records the captured log set: every `process.stdout.write`, every `process.stderr.write`, and every call to the console's `log`, `info`, `warn`, `error` and `debug` in the test process, from before the app's modules load (by `import()` inside the capture) to the end; its sources the logger, better-auth (its loggers, router, hooks and Prisma adapter), the route handlers, the guard, `runWrite`, the repositories, Prisma's client and pg adapter, and pg; not in process: Next.js's server (the served build check reads it) and the database server's log. The spies record and neither print nor pass on.
- Values, from `node:crypto` at run time, each around a random hex core the scan also seeks: a password, a token, a 16-digit number and a description; the session token better-auth issues in step 2 is scanned too.
- Setup: `lib/db/__tests__/roles.ts` imported first; `BETTER_AUTH_SECRET` (32 random bytes) and `BETTER_AUTH_URL` (`http://localhost:3000`) stubbed before the import; a fictional owner with a per-run password and TOTP enabled, as `session.int.test.ts` builds one; requests to better-auth go through the route's `GET` and `POST`, a POST carrying cookies sending that `Origin`.
- Steps: (1) a sign-in with the canary password, 401; (2) a sign-in with her password and TOTP, a real session; (3) the canary token as her session cookie on the JSON API, 401; (4) an account with the 16-digit number as its institution label, 201; (5) a transaction with the canary description, 201; (6) a write refused for unknown fields holding the 16-digit number and the description, 400; (7) a transaction of a marker amount that a trigger refuses, 500 and `request_failed`; (8) a sign-out whose session delete a trigger refuses, which better-auth logs, `auth_error`; (9) a sign-in whose session insert a trigger refuses, 500 and `auth_request_failed`.
- Triggers: one function `admin` makes for the run raises with the row as JSON (the new row, or the old one on a delete) as its message and its detail; step 7 attaches it `BEFORE INSERT ON transactions` for the marker amount, step 8 `BEFORE DELETE ON auth_session`, step 9 `BEFORE INSERT ON auth_session`; each is dropped after its step, the function after the run.
- Control: before step 1, a marker written through each captured channel and one value through `console.error` must show in the capture and in the scan; step 7 first calls `createTransaction` directly and shows that its error's message holds the description.
- Assertions: no value or hex core in any captured text; the captured lines are exactly `request_failed`, `auth_error` and `auth_request_failed`, each with code `P0001`, in step order.
- Cleanup: her rows through `removeOwners`, her verification rows, the triggers and the function.

**4. The lint rule.** In `eslint.config.mjs`, after "raw SQL (AD-1)", whose three entries become one shared list:
- `no-console: "error"` on `app/**`, `components/**`, `lib/**`, `worker/**`, `middleware.ts`, `proxy.ts` and `instrumentation.ts`, test files included.
- `no-restricted-properties` on the same files except `lib/log/**`: the shared raw SQL entries, then `process.stdout` and `process.stderr`, each with "Only lib/log writes to stdout or stderr (AD-31, NFR-7)."
- `__tests__/lint-rules.test.ts`: a console snippet and a stream snippet at `app/(app)/ledger/page.tsx`, `app/(app)/dashboard/page.tsx`, `app/(auth)/__tests__/return-address.test.ts`, `app/api/accounts/refusal.ts`, `components/ledger/AmountCell.tsx`, `components/ui/button.tsx`, `lib/ledger/commands.ts`, `lib/ledger/__tests__/commands.test.ts`, `lib/core/text.ts`, `lib/db.ts`, `lib/db/ledger.ts`, `lib/access/auth.ts`, `lib/utils.ts`, `lib/log/index.ts` and `lib/log/__tests__/log.test.ts` (console refused, streams allowed), `worker/jobs/rates.ts`, `middleware.ts`, `proxy.ts` and `instrumentation.ts`; both left alone at `__tests__/privacy-canary.int.test.ts` and `prisma/seed/admin.ts`; every existing case unchanged.

**5. Coverage.** `vitest.config.ts`: `thresholds` gains `"lib/log/**": { lines: 100, branches: 100 }`, and `coverage.exclude` loses `"app/api/auth/**"` and its comment. Unit tests: `lib/log/__tests__/log.test.ts` (each check passing and failing, `errorCode`'s order, one write per line); `app/api/auth/__tests__/route.test.ts` with `@/lib/access/auth` mocked (a Response passes through; a thrown error answers 500 with no body and one `auth_request_failed` line); the logger option beside `session.test.ts`'s cases (a Prisma-shaped error with a message gives one `auth_error` line holding its SQLSTATE and no message; `onAPIError.throw` is set). `lib/access/__tests__/attempts.int.test.ts` L346 to L351: the fail-closed case drives the route's `POST`, expecting 500 with no body and nothing written.

## Verification

**Commands:**
- `pnpm typecheck`, `pnpm test:coverage`, `pnpm lint --max-warnings 2`, `pnpm build`: each exits 0.
- Against a throwaway `postgres:17-alpine` container: `pnpm exec prisma migrate deploy`, `pnpm exec prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --exit-code`, `pnpm test:int`: each exits 0.
</content>
