---
title: "Story 2.10: Attempt limits counted"
type: 'feature'
created: '2026-12-20'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '234534f7ebb7e755b6bcf12d7f88615d0033a1c1'
context: ['{project-root}/AGENTS.md']
---

<frozen-after-approval reason="human-owned intent: do not modify unless human renegotiates">

## Intent

**Problem:** FR-64 and A-13, with AD-3, AD-16 and AD-19, require that failed sign-in and TOTP attempts be counted in the database per source and for the account before any credential is checked, that 5 failures within 15 minutes from one source, or 20 within an hour for the account, refuse further attempts for 15 minutes, and that every sign-in and TOTP result write an append-only security event.

**Approach:** `lib/access` counts each attempt in better-auth's before hook through a named command run by `runWrite` under a system actor keyed by source, refusing past the limits before the endpoint runs, and records each result in the after hook. The source is Cloudflare's connecting-address header in production and one fixed local source elsewhere. Two append-only tables hold the attempts and the security events.

## Boundaries & Constraints

**Always:** The attempt and its count commit before better-auth checks the password or code; a refused attempt never reaches the endpoint. Audit inputs hold the path, attempt id and outcome only, never an email, password, code, token or header (AD-3). Every name, address and secret in a test is fictional, addresses from RFC 5737's documentation ranges; test passwords and TOTP secrets are built at run time. Migrations and int tests run only against a throwaway `docker run --rm` container from `postgres:17-alpine` (`TZ=America/Bogota`) or CI's service. Lint stays at error with the two accepted warnings, NFR-10's thresholds hold, and no file holds a dash or emoji.

**Never:** A dependency, a pnpm setting, or an edit to `package.json`, `pnpm-lock.yaml`, `ci.yml` or `.env.example`. A new screen, or an edit to the old screens. The served path list, TOTP replay and skew, or the trusted-device skip (Story 3.5); the always-on alert (Epic 4); authorize, consent and the token endpoint (Epic 7); the config module (Story 2.13). Edits to `epic-2-context.md` or to existing `deferred-work.md` entries. A push.

**Decisions (owner, 2026-12-20):**
- Git, for this run: one local commit with a Conventional Commit subject and no push; the orchestrator pushes and watches CI. The story stays at review in `sprint-status.yaml`, and nothing else in that file changes.
- Size: the spec stays whole. better-auth's own endpoints wait for Story 3.5's served path list (pre-existing security finding, tracked privately).
- Counting: better-auth's `hooks.before` and `hooks.after`, set in `lib/access/auth.ts` and built in `lib/access/attempts.ts`, count `/sign-in/email`, `/two-factor/verify-totp` and `/two-factor/verify-backup-code` per source and for the account; Epic 7 adds authorize and consent per account and the token endpoint per source only, in the same map. A refusal answers 429 with `{ code: "limit_reached", message: "Demasiados intentos. Intenta de nuevo en 15 minutos." }` and `Retry-After: 900`; the old screens already show its `message`.
- Storage: `access_attempts` and `security_events`, both owned, insert-only for the runtime role, with no version or voided state, every row kept. Their rows a refused command created commit with its call (AD-3).
- Actors and audit: `count_attempt` and `record_attempt_result` run under a system actor keyed by source. The account is the one owner row whatever email an attempt names; with no owner row nothing is counted. Inputs hold the path, or the attempt and its outcome.
- Source: `cf-connecting-ip` under `APP_ENV=production`, else 400 and nothing written; `local` under development, ci and drill; any other `APP_ENV`, or none, fails closed. `lib/access` reads `APP_ENV` until Story 2.13's config module; `vitest.config.ts` sets `APP_ENV: "ci"`; better-auth's own address read takes the same header.
- Limits: refused for 15 minutes from the failure that completed a limit; a success and a refused attempt are no failures, and a success resets nothing.
- better-auth's built-in limiter stays as its default (production, memory storage), and so does the two-factor plugin's own lockout.
- Coverage: unit tests reach every new `lib/access` line with `lib/db` mocked; no coverage or `ci.yml` edit.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Counted attempt | a POST to `/sign-in/email`, `/two-factor/verify-totp` or `/two-factor/verify-backup-code` under both limits | one attempt row and its audit call commit, then better-auth checks the credential; its result writes a security event, `ACCEPTED` or `REFUSED` | N/A |
| Source limit | 5 failures from one source, the newest under 15 minutes old, all within 15 minutes | that source's attempts are refused until 15 minutes after the 5th; then a correct one succeeds | 429, `{ code: "limit_reached", message }`, `Retry-After: 900`; the attempt and a `LIMITED` event kept |
| Account limit | 20 failures for the account within an hour, from any sources | every attempt is refused until 15 minutes after the 20th | as above |
| A success | an attempt whose credential is accepted | not a failure, and resets nothing | N/A |
| Concurrent attempts | attempts from one source arriving together at 4 failures | at most one reaches the credential check | the others refused as above |
| Production source | `APP_ENV=production`, `cf-connecting-ip` holding one address | that address is the source; no forwarding header is read | missing or not an address: 400 `invalid_input`, nothing written |
| Other environments | `APP_ENV` development, ci or drill | one fixed source, `local` | `APP_ENV` missing or another value: the attempt fails closed, 500 |
| No owner | no `auth_user` row | nothing counted or written | N/A |

</frozen-after-approval>

## Code Map

Base `234534f`; CI passed every job on `8f12d05`.

- `lib/access/auth.ts`: `betterAuth({...})` gains `hooks: { before, after }` wired to `lib/access/attempts.ts`. Its `databaseHooks` stay. `session.ts`'s `advanced` gains the address header.
- `lib/access/attempts.ts` (new): the counted paths, the source, the lock rule, the attempt and result commands, the two hooks.
- better-auth 1.7.28 (`node_modules/better-auth/dist`): `api/dispatch.mjs` L231 runs `hooks.before` before the endpoint (L252), whose zod parse and credential check come after; L255 to L266 hand a thrown `APIError` to `hooks.after` as `ctx.context.returned`; a before hook that throws skips the endpoint and the after hooks. Both hooks get one per-dispatch `ctx.context` object (L217; better-call `dist/context.mjs` L21), which keys the attempt between them. better-call `dist/to-response.mjs` L127 sends an `APIError`'s third argument as headers. `plugins/two-factor/verify-two-factor.mjs` L119 locks two-factor after 10 consecutive failures for 15 minutes by default. `context/create-context.mjs` L172 enables the built-in limiter only when `NODE_ENV` is production, memory storage.
- `lib/db.ts` `runWrite`, `Write`: `audited` gains the two models, kept on a refusal: `refuse` re-inserts a refused command's kept rows and their audit changes with its call (AD-3). An audit change of a row without a version records version 1.
- `lib/core/strings.ts`: `attemptsRefused`, EXPERIENCE.md L719's "Demasiados intentos. Intenta de nuevo en 15 minutos."
- `prisma/schema.prisma`, one new migration: two models, three enums, two `User` relations; `REVOKE UPDATE` on both tables.
- `eslint.config.mjs` L315 `ownedRelations`: the two new `User` relations. `__tests__/lint-rules.test.ts` L235 derives them from the schema, so it needs no edit.
- `vitest.config.ts` L22 `env`: `APP_ENV: "ci"`.
- Tests that change: `lib/db/__tests__/roles.ts` (`removeOwners` deletes the new rows), `write.int.test.ts` L660 (the insert-only list), `lib/access/__tests__/session.int.test.ts` and `lib/__tests__/two-factor-enrollment.int.test.ts` (install the effects, clean up through `removeOwners`), `lib/core/__tests__/strings.test.ts`. New: `lib/access/__tests__/attempts.test.ts`, `attempts.int.test.ts`.
- Not changed: `app/api/auth/[...all]/route.ts`, `middleware.ts` (its matcher skips `api/auth`), the old screens (`LoginForm.tsx` L47 and `VerifyMFAForm.tsx` L38 and L59 already show the body's `message`).
- Int harness: `__tests__/throwaway-database.ts` refuses a database holding an `auth_user` row; int files import `lib/db/__tests__/roles.ts` first, run one at a time under its advisory lock, and clean up through its `admin`; `session.int.test.ts` shows the controlled clock (`vi.useFakeTimers({ toFake: ["Date"] })`), a fictional owner built through `internalAdapter`, and the two-factor flow. A refused RESTRICT is SQLSTATE 23001 on CI's postgres 18 and 23503 on 17. Prisma 7.10.1's drift check misses partial unique indexes and exclusion constraints, so an int test asserts any such constraint. A Vitest worker sometimes dies on this machine: rerun before diagnosing.

## Tasks & Acceptance

**Execution:**
- [x] `prisma/schema.prisma`, the migration: the tables, enums, indexes and grants of Design Notes 2.
- [x] `lib/db.ts`: the two audited models and the kept rows of Design Notes 3.
- [x] `lib/access/attempts.ts`, `auth.ts`, `session.ts`, `lib/core/strings.ts`: Design Notes 1, 4 and 5, with unit tests of every branch.
- [x] `eslint.config.mjs`, `vitest.config.ts`: the Code Map's two lines.
- [x] Int tests: each matrix row, each limit with a controlled clock, concurrency, the audit and grants; the two auth int files and `roles.ts` adjusted.
- [ ] Main session, not delegated: the gates, the throwaway database run, the served build, the Security sweep, `deferred-work.md`, `sprint-status.yaml`, the local commit.

**Acceptance Criteria:**
- Given the final tree, when `pnpm typecheck`, `pnpm test:coverage` (also with `generated/prisma` set aside), `pnpm lint --max-warnings 2` and `pnpm build` run, then each exits 0 with the two accepted warnings and every threshold met.
- Given a fresh throwaway database, when `prisma migrate deploy`, the drift check and `pnpm test:int` run, then eleven migrations apply, no difference is found, every int test passes, and no owner, audit, attempt or event row remains.
- Given `git diff --stat` and `git status`, then only the ruled files changed.

## Implementation Notes

- Built on `234534f` by one implementation agent. The main session's diff check then sent it three points the plan checkpoint approved and the first Design Notes left out: one result per attempt (`attempt_id` UNIQUE), the source taken before the owner, the owner as the earliest created row; and five attempts, not three, in the concurrency test. Design Notes 1, 2 and 4 now say so.
- Beyond the Design Notes: each failure read starts at the lock plus the window before the attempt (30 minutes for a source, 75 for the account), since nothing older can complete a limit; `refuse` runs in an interactive transaction with the write's wait and time limits; a refused command's kept rows go back in with its call on a `Refusal` or a `Conflict`, and none after the last retry.
- The review's patches: no kept row after the last retry (group B); int tests of better-auth's own address read (C), the new owner keys (D), a refused command's other rows (E), the TOTP refusal on a pending step (F); two unit-test lines removed (G).
- Final tree: `pnpm typecheck`, `pnpm test:coverage` (1051 unit tests, 100 percent of lines, branches and functions on all 17 counted files), `pnpm lint --max-warnings 2` (the two accepted warnings) and `pnpm build` each exit 0, and the unit suite passes with `generated/prisma` set aside. On a new `postgres:17-alpine` container, eleven migrations apply, the drift check finds no difference, 14 int files and 157 tests pass, and no owner, audit, attempt or event row remains.
- Served with `APP_ENV=ci` and a secret made for the run, as the runtime role: `/dashboard` redirects to `/login`; five wrong sign-ins answer 401, and the sixth, correct, answers 429 with `Retry-After: 900` and the es-CO string, leaving five REFUSED attempts and one LIMITED. Under `APP_ENV=production`, a sign-in without `cf-connecting-ip` answers 400 `invalid_input`, and one with it is counted under that address. better-auth's own limiter refuses a fourth sign-in inside 10 seconds before the hook runs, so the sign-ins were 11 seconds apart; the build logs nine `BetterAuthError` lines, as the base tree does on this machine.

## Spec Change Log

## Review Triage Log

Pass 1 (2026-12-20). Layers: blind-hunter, edge-case-hunter, verification-gap, ponytail-review, ecc-verification-loop (READY on its gates), security-audit. Design review skipped: no `.tsx` or `.css` file under `app/` or `components/` changed. Each claim was checked against the code, better-auth 1.7.28 and the frozen decisions. No finding calls for a loopback: the patches are small, lie outside the frozen block and add no public surface. Groups: A, the `APP_ENV` prerequisite; B, a refusal after the last retry keeps nothing; C, better-auth's own address read tested; D, the new owner keys tested; E, a refused command's other rows tested; F, the TOTP refusal sent with a pending cookie; G, two unit-test lines that add nothing.

| # | Layer | Finding | Verdict | Evidence | Route |
|---|-------|---------|---------|----------|-------|
| 1 | ponytail-review | `sourceOf`'s switch could be one `includes` check | false | The switch names each environment once; the alternative holds the same branches, and no reader or caller diverges | reject |
| 2 | ponytail-review | `before`'s ok branch could follow its two throws | false | The same behavior in the same few lines | reject |
| 3 | ponytail-review | A unit case repeats the production refusal with no owner row | low | Confirmed: the "only a forwarding header" case sends the same header and asserts that no owner is read | patch (G) |
| 4 | ponytail-review | A fail-closed case mocks a missing owner that its own assertion shows is never read | low | Confirmed: the mock has no effect on the case | patch (G) |
| 5 | ponytail-review | Two int test helpers have one caller each | false | Each names the sort its assertion reads; inlining changes nothing a reader meets | reject |
| 6 | ponytail-review | `Delegate` gains `createMany` for one caller | false | `createMany` is the insert that reads nothing back; `createManyAndReturn` would return rows `refuse` never reads | reject |
| 7 | ecc-verification-loop | Nothing outside the test config sets `APP_ENV`, which counted attempts need | medium | Confirmed; the owner ruled fail-closed and kept `.env.example` out, and Story 2.13's config module requires `APP_ENV` at startup | defer (A) |
| 8 | ecc-verification-loop | Every refusal opens an interactive transaction, with an empty change list when nothing is kept | low | Confirmed; refusals are rare paths, one more round trip is not felt, and a branch would add a second refusal shape | reject |
| 9 | ecc-verification-loop | A refusal after the last retry keeps no row of a kept table (AD-3), untested | low | Confirmed at the refusal after the last retry | patch (B) |
| 10 | verification-gap | No test reads better-auth's own address read of the connecting-address header | medium | Filed with its demonstration | patch (C) |
| 11 | verification-gap | No test shows the new owner keys refuse an id change | low | Filed with its demonstration | patch (D) |
| 12 | verification-gap | No test shows a refused command's rows in other tables stay rolled back beside kept ones | medium | Filed with its demonstration | patch (E) |
| 13 | verification-gap | No test pins a kept table's command refused after its last retry | low | Filed; group B's patch makes that path keep nothing, which the test pins | patch (B) |
| 14 | verification-gap | `APP_ENV` is set nowhere outside the tests | medium | As row 7 | defer (A) |
| 15 | blind-hunter | The story's sprint status should read review | false | The run moves it to review when the change is presented, the end state the frozen decision describes | reject |
| 16 | blind-hunter | `limit_reached` carries a second string | false | The owner ruled this body (Decisions, Counting): AD-6's code with EXPERIENCE.md's Attempts refused string, which Story 3.5's screen shows by its state | reject |
| 17 | blind-hunter | `session.ts`'s address header is untested | medium | As row 10 | patch (C) |
| 18 | blind-hunter | The `APP_ENV` prerequisite is recorded nowhere | medium | As row 7 | defer (A) |
| 19 | blind-hunter | security finding, tracked privately | tracked privately | details in the local assessment | reject |
| 20 | blind-hunter | A refusal after the last retry keeps the same rows whichever statement failed (AD-3) | low | Confirmed; group B's patch keeps none; the finding's other parts as rows 27 and 28 | patch (B) |
| 21 | blind-hunter | Every refusal pays for kept rows | low | As row 8 | reject |
| 22 | blind-hunter | `Columns` types `version` as present | low | No caller reads a kept row's version: kept tables are never updated, and `#record` and `refuse` treat it as absent | reject |
| 23 | blind-hunter | No CHECK holds that an attempt's event names its attempt | low | Both commands set `attempt_id` on every event, and no other writer exists; the constraint would guard a state no path reaches | reject |
| 24 | blind-hunter | The minute-130 TOTP refusal sends no two-factor cookie | low | Confirmed: the 429 shows the hook refused the path, not a code that would otherwise pass | patch (F) |
| 25 | blind-hunter | Only the sign-in case checks that no code reaches the audit | false | Both commands take strict schemas, and the first int test asserts their inputs and change values by equality, so no path's code reaches a call or a change without failing it | reject |
| 26 | edge-case-hunter | `APP_ENV` unset answers 500 on the counted paths | medium | As row 7 | defer (A) |
| 27 | edge-case-hunter | security finding, tracked privately | tracked privately | details in the local assessment; its kept-row part is group B's | patch (B) |
| 28 | edge-case-hunter | security finding, tracked privately | tracked privately | details in the local assessment | reject |
| 29 | edge-case-hunter | security finding, tracked privately | tracked privately | details in the local assessment | reject |
| 30 | edge-case-hunter | security finding, tracked privately | tracked privately | details in the local assessment | reject |
| 31 | edge-case-hunter | security finding, tracked privately | false | Refuted by the target design's single ingress (AD-19, AD-26) | reject |
| 32 | edge-case-hunter | pre-existing security finding, tracked privately | tracked privately | details in the local assessment | defer |
| 33 | edge-case-hunter | Every result writes its security event (AD-3) | low | A count past its last retry now keeps nothing and its call records `conflict` (group B); an endpoint that fails other than with an `APIError` leaves no result to record and answers 500 | patch (B) |
| 34 | edge-case-hunter | `APP_ENV` unset answers 500 under `next dev` and `next start` | medium | As row 7 | defer (A) |
| 35 | security-audit | security finding, tracked privately | tracked privately | details in the local assessment | reject |
| 36 | security-audit | security finding, tracked privately | tracked privately | details in the local assessment | defer |
| 37 | security-audit | A refusal after the last retry keeps no row of a kept table (AD-3) | low | As row 9 | patch (B) |
| 38 | security-audit | security finding, tracked privately | tracked privately | details in the local assessment | reject |
| 39 | security-audit | Effects still to come would run inside every attempt | low | No effect is installed; Story 4.5 builds the alerts effect, which AD-3 limits to what changed | reject |
| 40 | security-audit | `APP_ENV` is not set anywhere | medium | As row 7 | defer (A) |

## Design Notes

**1. The hooks.** `before`: off the counted paths it returns at once; it takes the source first, so a production request without its address, or an unknown `APP_ENV`, is refused even with no owner row; it finds the owner, the earliest created `auth_user` row (`createdAt`, then `id`), so the choice is stable until Story 2.14 allows one row; it runs the attempt command, and on `limit_reached` throws `new APIError("TOO_MANY_REQUESTS", { code: "limit_reached", message: attemptsRefused }, { "Retry-After": "900" })`; any other refusal throws. It keeps `{ attempt id, actor }` in a `WeakMap` keyed by `ctx.context`. `after`: for a kept attempt, runs the result command with `ACCEPTED`, or `REFUSED` when `ctx.context.returned` is an `APIError`.

**2. Tables.** `access_attempts`: `id`, `owner_id` (RESTRICT), `source`, `kind` (`SIGN_IN`, `TOTP`, `BACKUP_CODE`), `attempted_at` (`timestamptz(3)`); indexes `(owner_id, source, attempted_at)` and `(owner_id, attempted_at)`. `security_events`: `id`, `owner_id` (RESTRICT), `kind`, `outcome` (`ACCEPTED`, `REFUSED`, `LIMITED`), `attempt_id` (nullable, UNIQUE so an attempt has one result, RESTRICT), `occurred_at`; an attempt and its result are one to one. The runtime role keeps SELECT and INSERT only.

**3. Kept rows.** A model marked kept has the rows a command created re-inserted with their audit changes in the refusal's transaction, beside its call, so a refused attempt keeps its count and its `LIMITED` event (AD-3).

**4. The lock rule.** A failure is an attempt with no event (one in flight) or a `REFUSED` one. For each limit (source: 5 within 15 minutes; account: 20 within an hour), the command reads the newest `count` failures; when it finds `count` of them, the newest under 15 minutes old and all within the window, the attempt is refused. Inside `runWrite`'s SERIALIZABLE transaction the read and the insert are one atomic step: two attempts that read each other's range conflict, and the retry sees the first.

**5. The source.** `APP_ENV=production`: `cf-connecting-ip`, accepted when `isIP` from `node:net` accepts it, else 400. development, ci, drill: `local`. Anything else throws.

## Verification

**Commands:**
- `pnpm typecheck`, `pnpm test:coverage`, `pnpm lint --max-warnings 2`, `pnpm build`: each exits 0; lint lists only the two accepted warnings.
- `pnpm exec vitest run --project unit` with `generated/prisma` set aside: every unit file passes.
- On a fresh `docker run --rm` `postgres:17-alpine` (`TZ=America/Bogota`): `pnpm exec prisma migrate deploy`, `pnpm exec prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --exit-code`, `pnpm test:int`: each exits 0; no row of `auth_user`, `audit_calls`, `access_attempts` or `security_events` remains.
- `pnpm start` on a spare port against that container, `APP_ENV=ci`, a secret made for the run: six wrong sign-ins, spaced past better-auth's own burst rule of 3 in 10 seconds, answer 401 five times, then 429 with `Retry-After: 900`; under `APP_ENV=production` a sign-in without `cf-connecting-ip` answers 400.
