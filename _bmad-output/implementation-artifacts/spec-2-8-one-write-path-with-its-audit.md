---
title: "Story 2.8: One write path with its audit"
type: 'feature'
created: '2026-12-20'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '34f6b7fcfa500a976a3de284b36a843c16f5a9c2'
context: ['{project-root}/AGENTS.md']
---

<frozen-after-approval reason="human-owned intent: do not modify unless human renegotiates">

## Intent

**Problem:** FR-4, FR-5, FR-55 (A-10), UX rules A6 and A7, and AD-3 require that every change from every source run as one named command through one audited, owner-scoped transaction: its input held to a strict schema, its target changed in one conditional update on its owner and version, a repeated submission applied once, and every changed field's before and after value kept in a log the runtime role can only add to.

**Approach:** `runWrite` in `lib/db` runs each command in a SERIALIZABLE transaction and gives it the one write handle, which audits what it writes. A migration adds two insert-only audit tables and the runtime role. The account and transaction writes become commands in `lib/accounts` and `lib/ledger`, their schemas beside them, and the old JSON API calls them.

## Boundaries & Constraints

**Always:** Every write goes through `runWrite`; better-auth's own tables, written by its adapter, are AD-3's one exception. Every name and number in a test is fictional, and each expected amount is written by hand (NFR-10). Migrations and int tests run only against a throwaway `docker run --rm` container from `postgres:17-alpine` (`TZ=America/Bogota`) or CI's service, and delete every row they create. Lint stays at error with the two accepted warnings, NFR-10's thresholds hold, and no file holds a dash or emoji.

**Never:** A dependency, a pnpm setting, or an edit to `package.json` or `pnpm-lock.yaml`. A real credential, or a login or password for the runtime role. A server action, a screen, an undo, an archive, an effect, a security event, or a command beyond the four ruled. Story 2.9's work: reads, lists, AD-6's route body, and the answer to a malformed request. Edits to the old screens beyond those ruled, to `epic-2-context.md`, or to existing `deferred-work.md` entries. A push.

**Decisions (owner, 2026-12-19, before planning):**
- Git, for this run: one local commit with a Conventional Commit subject and no push; the orchestrator pushes and watches CI. The story stays at review in `sprint-status.yaml`, and nothing else in that file changes.

**Decisions (owner, 2026-12-20, at the plan checkpoint, each as recommended):**
- The spec stays whole, built on `34f6b7f`.
- `runWrite(actor, command, input, key?)` lives in `lib/db.ts` beside the writing client, which is never exported; `db` is typed for reads only. Five actor kinds (session, grant, job, system, provisioning), each command naming those it accepts. Three retries on SQLSTATE 40001 or 40P01, one clock read, and a limit of 30 seconds per attempt, which Stories 8.4 and 12.3 set from their measurements. Both the types and one raw SQL lint rule hold the handle.
- The audit is `audit_calls` and `audit_changes`, one change row per record, as Design Notes 2: no stored outcome column, since the key's row goes in first and is never updated, and one `account_id` column, since a transaction's account never changes (AD-13).
- The migration creates the group role `cuatro_finance_runtime`, with no login or password, and grants it SELECT and INSERT on the audit tables and no DELETE outside better-auth's tables. The int tests reach it by a connection option; `ci.yml` does not change.
- Four commands, for a session only: create, update and delete an account, and create a transaction. Delete voids the account and is refused once it has a transaction, voided ones included. An update and a delete carry the version the screen read. The one-use key is proven by int tests until a server action exists.
- `lib/ops/effects.ts` holds the list, empty today, and `instrumentation.ts` installs it at startup on `globalThis`.
- The int test posts 5.000 transactions and voids them one by one, each within the limit.
- Outside the brief's write list: `lib/core/errors.ts`, `lib/ops/**`, `instrumentation.ts`, two lines of `EditAccountModal.tsx`, and one line of `AddTransactionModal.tsx`. The transactions route's reply to a saved transaction, and an edit keeping the AFC and UVR settings it does not send (FR-12), are fixed on the way, each with a regression test.
- One Prisma client per production process, shared on `globalThis` by the copies of `lib/db` that Next bundles.

**Decision (owner, 2026-12-20, during the review):**
- Two more lines of `EditAccountModal.tsx`: the form takes the account's current values with its version, and Cancelar only closes it.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Applied | valid input, the record's current version | the write call id, the record's id and new version, a fresh key; one audit call, and one change per record with each changed field's before and after | N/A |
| Not found | a missing record, or another owner's | one and the same `not_found` | the refusal's call is recorded |
| Stale | version 1 of a record at version 2 | nothing changes; `conflict` with the current version and values and the write call that set them | recorded |
| Invalid | an unknown field, or a value the schema refuses | `invalid_input` with each issue | recorded with its code and the input's size, never its content |
| Wrong actor | an actor kind the command does not accept | `refused` | recorded with its validated inputs |
| Repeated key | the same key after, or during, the first write | the first write call id and record, its current version, a fresh key; nothing written | N/A |
| Freed key | a refused write's key, sent again | the write runs | N/A |
| Contention | a serialization failure or a deadlock, at a statement or at COMMIT | the whole command runs again, at most three times, at the same instant | a fourth failure is `conflict` |
| Time limit | a transaction past it | rolled back | throws |
| No effect list | `runWrite` before startup installed it | N/A | throws before any query |
| Effects | four fixture effects | each runs once, in the list's order, seeing the changes before it; its own changes are marked | N/A |
| Delete | an account without transactions | voided: gone from every read and balance | one with transactions, voided ones included, is `refused` |
| New type | an account with transactions | N/A | `refused` (FR-5) |
| Batch | 5.000 rows posted, then voided one by one | each applies within the time limit | N/A |

</frozen-after-approval>

## Code Map

Base `34f6b7f`: `main` moved from `e03e818` while this was planned (better-auth 1.7.28 with its migration, and two documentation commits); CI passed on it, and nine migrations apply.

- `lib/db.ts` (19 lines): the Prisma client, exported as `db`, and the `DATE` converters. Takes the write path.
- `lib/db/accounts.ts`: `createAccount` L49, `updateAccount` L74, `deleteAccount` L81 become handle functions; `listAccounts` L30 and `findAccount` L40 leave voided accounts out.
- `lib/db/ledger.ts`: `createTransaction` L29 becomes `insertTransactions`; `balanceQuery` L54 leaves voided accounts out. `listTransactions` stays (Story 2.9).
- `lib/validators/{accounts,transactions}.ts`: move into the modules, strict; imported only by the three routes and their two unit tests.
- `app/api/accounts/route.ts` L20, `[id]/route.ts` L27 and L49, `[id]/transactions/route.ts` L33: the four writes. The last replies through `NextResponse.json`, which throws on a bigint (`deferred-work.md`, Story 2.5).
- `app/(app)/accounts/[id]/EditAccountModal.tsx` L61 and L80: its PATCH body and DELETE address; its `account` prop already holds `version`. `AddTransactionModal.tsx` L69: the `currency` it posts, which the account sets (FR-20).
- `lib/access/guard.ts` L8: `SessionActor`, already the shape `runWrite` takes. `lib/access/auth.ts`: `prismaAdapter(db)` takes any client type, so it needs no edit.
- `lib/money.ts` L92 `withinBound`, `lib/core/dates.ts` `bogotaDate` and `isBusinessDate`, `lib/api-auth.ts` `jsonResponse`: reuse.
- `prisma/schema.prisma`: `version` and `voided_at` exist since Story 2.5. `eslint.config.mjs`: `caching` L122, `singleFiles` L292, `trees` L346, `treeBlocks` L428, the base lists L490 to L510.
- Int tests that write fixtures through `db`: `lib/db/__tests__/{accounts,ledger}.int.test.ts`, `lib/access/__tests__/session.int.test.ts`, `lib/__tests__/two-factor-enrollment.int.test.ts`. The migration int tests open their own `pg` client and stay.
- `.github/workflows/ci.yml`: no edit. Its `ci` user is the migration role.

## Tasks & Acceptance

**Execution:**
- [x] `prisma/schema.prisma`, `prisma/migrations/20261220120000_write_path_audit/migration.sql`: the enum, the two models with `User`'s back relation, and the SQL in Design Notes 2 and 3.
- [x] `lib/core/errors.ts`: AD-6's closed `ErrorCode` set and `Refusal`.
- [x] `lib/db.ts`: the write path, as Design Notes 1, and the one client kept on `globalThis` in production too.
- [x] `lib/db/accounts.ts`, `lib/db/ledger.ts`: the write functions on the handle, `hasTransactions`, `findTransaction`, and the voided filters.
- [x] `lib/accounts/{commands,queries}.ts`, `lib/ledger/{commands,queries}.ts`: the four commands, as Design Notes 4. Delete `lib/validators/` and its two unit tests, whose cases move to the modules.
- [x] `lib/ops/effects.ts`, `instrumentation.ts`: the list and its startup install, as Design Notes 5.
- [x] `app/api/accounts/**`: the four writes call the commands; `refusal.ts` maps a refusal to the old body; the transactions route replies through `jsonResponse`. The two old modals: the lines in Code Map.
- [x] `eslint.config.mjs`, `__tests__/lint-rules.test.ts`: the two additions in Design Notes 7, each proven in every tree.
- [x] `lib/db/__tests__/roles.ts`: the runtime role for the app's client, and `admin` for fixtures and cleanup; the four int tests in Code Map use it.
- [x] `lib/db/__tests__/write.int.test.ts`: every matrix row that needs a database, the audit tables' privileges, and the batch, as Design Notes 6.
- [x] `app/api/accounts/__tests__/routes.int.test.ts`: each of the four routes with the guard mocked, its response and its audit call.
- [x] `lib/accounts/__tests__/commands.test.ts`, `lib/ledger/__tests__/commands.test.ts`, `lib/ops/__tests__/effects.test.ts`, `lib/core/__tests__/errors.test.ts`: unit tests with `@/lib/db` and the repositories mocked.
- [x] Main session, not delegated: the gates, the throwaway database run, the served build, the `deferred-work.md` entries, the Security sweep, `sprint-status.yaml`, the local commit.

**Acceptance Criteria:**
- Given the final tree, when `pnpm typecheck`, `pnpm test:coverage` (also with `generated/prisma` set aside), `pnpm lint --max-warnings 2` and `pnpm build` run, then each exits 0 with the two accepted warnings and every threshold met.
- Given a fresh throwaway database, when `prisma migrate deploy`, the drift check and `pnpm test:int` run, then ten migrations apply, no difference is found, every int test passes, and no owner or audit row remains.
- Given the built app served, when `/dashboard` is requested, then it redirects to `/login` and the log shows no startup error.
- Given `git diff --stat` and `git status`, then only the ruled files changed.

## Implementation Notes

- Built on `34f6b7f` in one pass by one implementation agent; the main session added the wait between retries with its test, after measuring it. With each commit held for 50 ms, a post beside a delete of its account ended in a false `conflict` in 60 of 60 rounds without the wait, and in its true answer in 60 of 60 with it. The int tests now commit as a real database does.
- Beyond the Design Notes as approved: the planner setting and the connection wait in note 1, an edit of no field refused as `invalid_input` in note 4, and the two Spanish texts `refusal.ts` answers a 409 with, since the old forms show the body's text.
- `ledger.int.test.ts` checks the connection's time zone through a second copy of `lib/db`, because `roles.ts` sets the zone in the address it gives each file.
- The review's patches: the audit call's owner reference is fixed for the runtime role, a key belongs to one command, an update runs only for a row at its own version, the raw SQL rule covers three more forms, the old edit form takes the account's current values, and eight int cases cover what no test did.
- Final tree: 892 unit tests at 100 percent on all four measures, also without the generated client; on a new container, ten migrations, no drift, 108 int tests and no row left; the built app served as the runtime role redirects `/dashboard` to `/login` and audits its four writes. A few earlier runs of the int suite lost a worker process to a native crash, caught once in a file this story does not touch (`deferred-work.md`).
- `write.int.test.ts` holds one lint exception, for a row in its own temporary table: the raw SQL rule reads no table name.

## Spec Change Log

## Review Triage Log

Pass 1 (2026-12-20). Layers: blind-hunter, edge-case-hunter, verification-gap, ponytail-review, ecc-verification-loop (PASS on its gates), emil-review-animations (Approve), security-audit (nothing above medium). The claims about `runWrite`, the audit and the lint rule were reproduced on a throwaway database or with ESLint. No finding calls for a loopback: the patches are small, and none changes the frozen block but the two form lines the owner ruled in.

| # | Layer | Finding | Verdict | Evidence | Route |
|---|-------|---------|---------|----------|-------|
| 1 | emil-review-animations | Cancelar in the old edit form is a submit control | medium | Confirmed in the source: the line predates this story, and the owner ruled it into this story | patch, by the owner's ruling |
| 2 | emil-review-animations | The 400 and 404 texts, and zod's own messages, reach the old forms in English | low | Carried over from the old routes word for word; AD-6's route body is Story 2.9's work, which the frozen block excludes | reject |
| 3 | ecc-verification-loop | The review layers' trigger paths still name `lib/validators/` | medium | Confirmed in `_bmad/custom/bmad-build.toml` and `bmad-code-review.toml`: a change to a command module alone would not start the security layer | defer |
| 4 | ecc-verification-loop | The raw SQL rule misses an update with an interpolated table name | low | Confirmed with ESLint; a direct correction of the selector | patch |
| 5 | ecc-verification-loop | An edit that changes no value advances the version | low | Confirmed, with an empty before and after. It takes an unchanged save beside a second open copy, whose conflict asks for a reload and loses nothing; a no-change result would be a new outcome of `runWrite` | reject |
| 6 | ponytail-review | `findTransaction` and the routes' read-backs fill a body no screen reads | false | The owner ruled that the transactions route's reply to a saved transaction is fixed, with a test, so the reply keeps the record | reject |
| 7 | ponytail-review | The lint tree option with one user | false | Design Notes 7 rules a tree of its own for `instrumentation.ts`: a lint exception there would leave the next `import()` unchecked | reject |
| 8 | ponytail-review | `--no-file-parallelism` in place of the advisory lock | false | It edits `package.json`, which the frozen block forbids, and would slow the files that do not write | reject |
| 9 | ponytail-review | The time zone test could move to the plain address file | low | True, but it adds a file outside the ruled list to save twelve test lines | reject |
| 10 | ponytail-review | The test of the closed set of codes asserts nothing | false | `pnpm typecheck` covers the test files, so a code added or dropped fails that gate | reject |
| 11 | ponytail-review | Two unit tests repeat rules the int tests prove | false | CI's coverage job has no database, and NFR-10 counts these modules' lines there | reject |
| 12 | ponytail-review | The staged deadlock test repeats the SQLSTATE cases | false | The frozen matrix names a deadlock, and only this test raises a real one | reject |
| 13 | ponytail-review | The time limit test checks Prisma's own timer | false | The frozen matrix names the rollback and the throw past the limit | reject |
| 14 | ponytail-review | The unknown field is refused in two int tests | low | One proves the command's result and one the route's 400; three lines | reject |
| 15 | blind-hunter | No caller passes a one-use key | false | Ruled: the key is proven by int tests until a server action exists (AD-5) | reject |
| 16 | blind-hunter | A failed read after the commit reports a saved write as an error | low | It takes a delete or a database error between two statements of one request; the API retires in Epic 3 | reject |
| 17 | blind-hunter | The edit form can pair a fresh version with the values it first read | medium | Confirmed in the source: the form stays mounted, keeps its first values across a refresh, and sends the refreshed version, which the ruling means to be the one the values were read at (A6) | patch, by the owner's ruling |
| 18 | blind-hunter | Cancelar is a submit control | medium | As 1 | patch, by the owner's ruling |
| 19 | blind-hunter | An edit that changes nothing advances the version | low | As 5 | reject |
| 20 | blind-hunter | A repeated key is matched without its command | medium | Confirmed by a probe: a second command answered with the first one's record | patch |
| 21 | blind-hunter | `update` trusts the caller's row for the before values | medium | Confirmed by a probe: a row loaded before an earlier update recorded wrong before values, which nothing can correct later | patch |
| 22 | blind-hunter | The raw SQL rule misses more forms | low | A destructured tag is confirmed and corrected; computed access, a comment inside a keyword pair and schema statements are no accident, and the runtime role owns no table | patch |
| 23 | blind-hunter | `refusal` answers other codes with the transactions text | low | The four commands return only `refused` beyond the mapped codes, and the guard gives the routes a session alone; the API retires in Epic 3 | reject |
| 24 | blind-hunter | Validation answers drop the field's name | low | As 2 | reject |
| 25 | blind-hunter | The id in the address replaces one in the body | false | The target is always the address's, the command still sees one `id`, and the audit records the one that was used | reject |
| 26 | blind-hunter | Text that Postgres cannot store is answered as `invalid_input` (FR-10) | low | Confirmed by a probe; nothing is written. The old routes did the same, and FR-10's answers to a malformed request are Story 2.9's | defer |
| 27 | blind-hunter | The app's and the worker's logins are members of the runtime role (AD-30) | medium | Ruled: the migration creates the group, and Stories 4.3 and 13.2 create the login roles | defer |
| 28 | blind-hunter | The privileges a later insert-only table takes (AD-30) | low | Ruled in Design Notes 3; a later insert-only table revokes it in its own migration | defer |
| 29 | blind-hunter | More of the audit's rules as database checks | false | `runWrite` is the one writer, its type closes the set of codes, and a conditional update gives each version once | reject |
| 30 | blind-hunter | Deleting an account leaves its opening value as it was | false | Every balance reads through the live account, and voiding the account alone is what a later undo reverses (AD-7) | reject |
| 31 | blind-hunter | An int test that imports `roles.ts` late runs as the migration role | low | Every file imports it first, no import sorter runs, and the main file asserts the role | reject |
| 32 | edge-case-hunter | Text that Postgres cannot store | low | As 26 | defer |
| 33 | edge-case-hunter | An edit equal to the stored values | low | As 5 | reject |
| 34 | edge-case-hunter | A key used again by another command | medium | As 20 | patch |
| 35 | edge-case-hunter | One record updated twice from its first row | medium | As 21 | patch |
| 36 | edge-case-hunter | A conflict raised on a record that is not the target | low | No effect exists, and one that loads its record in the same SERIALIZABLE transaction cannot meet another version | reject |
| 37 | edge-case-hunter | A conflict after the last retry tells the owner the account changed | low | With the wait, no round of about 1.800 ended there, and its advice to reload and try again holds | reject |
| 38 | edge-case-hunter | Other refusals answer the transactions text | low | As 23 | reject |
| 39 | edge-case-hunter | A create whose read-back fails answers 500 | low | As 16 | reject |
| 40 | edge-case-hunter | An edit whose account is deleted before the read-back answers 404 | low | As 16 | reject |
| 41 | edge-case-hunter | The raw SQL rule misses `truncate` before a quoted name | low | Confirmed with ESLint | patch |
| 42 | edge-case-hunter | The raw SQL rule misses an interpolated update | low | As 4 | patch |
| 43 | edge-case-hunter | The voided account's balance assertion always passes | medium | Confirmed: `toContain` on a Map compares pairs | patch |
| 44 | edge-case-hunter | The attributes of a runtime role created before the migration | low | Only a host's administrator creates it first, and the int tests assert its attributes after the migration | reject |
| 45 | edge-case-hunter | No route passes a key, against the claim of one application | false | As 15: the ruling is in the frozen block | reject |
| 46 | verification-gap | The voided account's balance assertion always passes | medium | As 43 | patch |
| 47 | verification-gap | The two CHECK constraints have no test | medium | Filed evidence: the drift check does not compare them | patch |
| 48 | verification-gap | The transactions GET has no test | medium | Filed evidence: no test calls the handler | patch |
| 49 | verification-gap | The wait for a free connection has no test | medium | Filed evidence: no test makes a write wait two seconds | patch |
| 50 | verification-gap | A changed transaction's placement dates are not asserted | medium | Filed evidence: both assertions are on creates | patch |
| 51 | verification-gap | A test of its own for the owner condition of the conditional update (FR-4) | medium | Filed evidence: every tested case is refused at the load | patch |
| 52 | verification-gap | Nothing checks that the old forms send what the commands require | medium | Filed evidence; read by hand, the three bodies match the schemas. No DOM test tooling exists, and Epic 3 replaces the forms | defer |
| 53 | verification-gap | An unchanged edit advances the version | low | As 5 | reject |
| 54 | verification-gap | Cancelar may submit the form | medium | As 1 | patch, by the owner's ruling |
| 55 | security-audit | The audit call's owner reference for the runtime role (AD-30) | medium | Confirmed by a probe | patch |
| 56 | security-audit | Every refused input is recorded (FR-55) | low | As 26 | defer |
| 57 | security-audit | The same membership, confirmed at deployment (AD-30) | medium | As 27 | defer |
| 58 | security-audit | A resent post carries no key, and a failed read-back answers 500 | low | As 15 and 16 | reject |
| 59 | security-audit | A key used again by another command | medium | As 20 | patch |
| 60 | security-audit | An upper length for every digit string | low | Carried over from the old schemas; an upper length joins 26's entry | defer |
| 61 | security-audit | The privileges a later insert-only table takes (AD-30) | low | As 28 | defer |
| 62 | security-audit | The edit type admits creation instants the audit leaves out | low | Confirmed in the type; a direct correction | patch |
| 63 | security-audit | The raw SQL rule misses some forms | low | As 4, 22 and 41 | patch |
| 64 | security-audit | pre-existing security finding, tracked privately | medium | details in the local assessment | defer |

## Design Notes

Every claim below was probed on `postgres:17-alpine` with a prototype (Prisma 7.10.1, Next 16.4.6) that typechecks and passes 11 behaviour cases as the runtime role.

**1. `runWrite`** (`lib/db.ts`).

```ts
export type Actor = { kind: "session" | "grant" | "job" | "system" | "provisioning"; ownerId: string; ref?: string };
export type Command<Input extends z.ZodObject> = {
  name: string; actors: readonly Actor["kind"][]; input: Input;
  run(write: Write, input: z.output<Input>): Promise<void>;
};
export type WriteResult = { key: string } & (
  | { ok: true; writeId: string; id: string; version: number }
  | { ok: false; code: ErrorCode; version: number | null; issues?: Issue[]; changedBy?: string | null; current?: Values });
export async function runWrite(actor, command, input, key?): Promise<WriteResult>;
```

- `ref` is a grant's id, a job's name, or a system actor's key. Entry points pass the actor; no schema has a field for it.
- Order: throw unless the effect list is set; read the clock once; parse with `command.input.strict()`, so no later command can forget FR-5 (zod's types cannot tell a strict object apart); refuse a wrong actor kind, then invalid input, then a key that is not a UUID; open the transaction; insert the call with its key; run the command; run each effect; insert the changes; return the first change's record and its newest version from memory. Only a repeated key reads the audit tables back: on small tables SERIALIZABLE locks a table it scans, and with that read on every write a 5.000-row batch beside a write every 60 ms gave up with a false `conflict`, while without it ten unrelated writes at once and the batch each applied on the first attempt. A command that changed nothing throws. A `Refusal` thrown inside rolls back, and its call goes in by a second transaction, without the key.
- Retry on SQLSTATE 40001 or 40P01, read from the driver's cause: Prisma raises P2034 from a model query, P2010 from a raw query, and a bare adapter error at COMMIT. Three retries, after 50, 100 and 200 ms. Postgres makes a commit visible only once it is on the disk, and until then every attempt that met it fails, so without the wait four attempts could end while the other write was still being saved, as a false `conflict`.
- The limit is one constant of 30 seconds per attempt: posting 5.000 rows took 3 seconds and 5.000 conditional updates took 6 to 10, where Prisma's default is 5. Stories 8.4 and 12.3 set it from their measured worst case, which Story 13.6 confirms on the host (NFR-9).
- The handle is a class, `Write`, exported as a type only: `read` (the transaction, typed for reads), `at`, `actor`, `changes`, `load(model, id)` scoped by owner, `create(model, rows)`, and `update(model, row, version, data)`, one `UPDATE ... WHERE id, owner_id, version RETURNING`, run only for a row at that version, since the row gives the audit its before values. Zero rows means one scoped read: none is `not_found`, else `conflict`. The version advances only when `data` holds an edited column, never for `updated_at` or a creation instant alone.
- Every transaction starts with `set local enable_seqscan = off`. Under SERIALIZABLE a scan locks its whole table, and Postgres scans a small table even for a foreign key's check, so unrelated writes sent ten at a time refused each other: 55 of 200 in one run and 6 of 600 in another, and none with it. `maxWait`, the wait for a free connection, is the same 30 seconds, since Prisma's default of 2 threw on a busy machine.
- What stops any other caller: the writing client is not exported; `db` is the same object typed for reads only, so a repository's write fails to compile without the handle; and lint refuses a write inside raw SQL, the one gap types leave.

**2. The audit tables.** `audit_calls` is inserted first, so nothing can complete it later: a repeat's outcome is read from the stored call and its first change (the write call id and the record), and from the record's newest change (its current version). `audit_changes` holds one row per changed record: a `before` of null marks a create; `version` is the record's version after the change, so the write that set a version is one indexed lookup; `account_id` is one column because a transaction's account never changes (AD-13), and both placement dates are its own date until Epic 12's cleared rows. Values are text: a bigint in digits, a NUMERIC at its column's scale, a DATE as `yyyy-mm-dd`, an instant as ISO, null as null. Left out: the id, owner, version and bookkeeping instants that the rows already carry. Inputs are the parsed arguments, bigints as text.

```sql
BEGIN;
CREATE TYPE "ActorKind" AS ENUM ('SESSION', 'GRANT', 'JOB', 'SYSTEM', 'PROVISIONING');
CREATE TABLE "audit_calls" (
    "id" TEXT NOT NULL,
    "owner_id" TEXT NOT NULL,
    "actor_kind" "ActorKind" NOT NULL,
    "actor_ref" TEXT,
    "command" TEXT NOT NULL,
    "called_at" TIMESTAMPTZ(3) NOT NULL,
    "inputs" JSONB,
    "input_bytes" INTEGER,
    "refusal_code" TEXT,
    "submission_key" UUID,
    CONSTRAINT "audit_calls_pkey" PRIMARY KEY ("id"),
    -- Validated inputs, or the size alone of inputs that failed validation (FR-55).
    CONSTRAINT "audit_calls_inputs_check" CHECK (("inputs" IS NULL) = ("input_bytes" IS NOT NULL)),
    -- An applied call has its inputs, and only an applied call keeps a key (A7).
    CONSTRAINT "audit_calls_refusal_check" CHECK ("refusal_code" IS NULL AND "inputs" IS NOT NULL
      OR "refusal_code" IS NOT NULL AND "submission_key" IS NULL)
);
CREATE UNIQUE INDEX "audit_calls_owner_id_submission_key_key" ON "audit_calls"("owner_id", "submission_key");
ALTER TABLE "audit_calls" ADD CONSTRAINT "audit_calls_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "auth_user"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;
CREATE TABLE "audit_changes" (
    "call_id" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "table_name" TEXT NOT NULL,
    "record_id" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "before" JSONB,
    "after" JSONB NOT NULL,
    "is_effect" BOOLEAN NOT NULL DEFAULT false,
    "account_id" TEXT,
    "placement_date_before" DATE,
    "placement_date_after" DATE,
    CONSTRAINT "audit_changes_pkey" PRIMARY KEY ("call_id", "position")
);
CREATE INDEX "audit_changes_record_id_version_idx" ON "audit_changes"("record_id", "version");
ALTER TABLE "audit_changes" ADD CONSTRAINT "audit_changes_call_id_fkey" FOREIGN KEY ("call_id") REFERENCES "audit_calls"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
```

The key goes in with `ON CONFLICT DO NOTHING` (Prisma's `skipDuplicates`): a concurrent duplicate waits, fails with 40001, and finds the first call on its retry; a plain insert would raise 23505 instead. The key is unique per owner, so another owner's key never answers, and it belongs to the command that used it: another command gets `invalid_input`.

**3. The roles** (AD-30), in the same migration:

```sql
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'cuatro_finance_runtime') THEN
    CREATE ROLE "cuatro_finance_runtime" NOLOGIN;
  END IF;
END $$;
GRANT SELECT, INSERT ON "audit_calls", "audit_changes" TO "cuatro_finance_runtime";
GRANT SELECT, INSERT, UPDATE ON "accounts", "opening_values", "account_terms", "transactions", "transfers", "Category",
"budget_limits", "trm_rates", "asset_prices", "uvr_values", "holiday_overrides" TO "cuatro_finance_runtime";
GRANT SELECT, INSERT, UPDATE, DELETE ON "auth_user", "auth_session", "auth_account", "auth_verification", "auth_two_factor" TO "cuatro_finance_runtime";
ALTER DEFAULT PRIVILEGES GRANT SELECT, INSERT, UPDATE ON TABLES TO "cuatro_finance_runtime";
COMMIT;
```

- The migration role is whoever runs `prisma migrate deploy`: CI's `ci`, a throwaway's own user, and in a deployment a role only the migration step holds. It runs the drift check too.
- The runtime role is a group. In a deployment the app's and the worker's login roles are members of it, created on the host with their passwords (Stories 4.3 and 13.2); a migration role without CREATEROLE needs the group created first.
- No DELETE outside better-auth's tables, since AD-7 voids. Later tables take the default privileges; a later insert-only table revokes UPDATE.
- `lib/db/__tests__/roles.ts`, the first import of an int test, adds `-c role=cuatro_finance_runtime` to the connection's options, so the app's own client runs as the runtime role with no credential, and exports `admin` on the migration role. It also holds a session advisory lock on a `pg` client of its own until the file ends, so the files that call `runWrite` run one at a time and a test can count attempts exactly. Cleanup is scoped to the file's own owners. Probed: the audit tables refuse UPDATE, DELETE, TRUNCATE and SELECT FOR UPDATE with 42501, and better-auth's ten int cases pass.

**4. The commands.** All accept `session` only.

| Command | Strict input | Rule |
| --- | --- | --- |
| `create_account` | name, institution, type, currency, `balance_centavos` (signed, within A-14), and optionally the AFC and UVR settings and the UVR balance (at most 14 whole digits and 6 decimals) | writes the account and its opening value on the call's Bogota date |
| `update_account` | `id`, `version`, and any of name, institution, type, the two settings, the UVR balance | a new type is `refused` once the account has transactions (FR-5); a field left out keeps its value (FR-12), and an edit of no field is `invalid_input` |
| `delete_account` | `id`, `version` | sets `voided_at`; `refused` with transactions, voided ones included (FR-12) |
| `create_transaction` | `account_id`, `amount_centavos` (above zero, within A-14), description, type, `transaction_date`, optional notes | the account gives the currency; a voided account is `not_found` |

An account's version covers the six editable fields and `voided_at`; its currency never changes (AD-13). An opening value and a transaction have no editing command yet. A module reads another's rows through its `queries.ts`, which re-exports the repository function (AD-1). The routes answer 400, 404, or 409 with the old `{ error }` body. Until a server action exists, the key is proven by int tests that pass one to the commands.

**5. The effects.** `lib/ops/effects.ts` holds `effects: readonly Effect[] = []`, where planning, import, review and alerts join in that order, and `installEffects`. `instrumentation.ts` calls it in `register()`, behind `process.env.NEXT_RUNTIME === "nodejs"` and through `import()`. Two facts fix that shape, and a green build shows neither: Next bundles its own copy of `lib/db` for the startup hook, each route and each page, so the list lives on `globalThis`; and a static import puts `lib/db` in the Edge copy, where every request through the middleware fails. The unit test asserts that `register()` installs the same array the module exports, and only in Node.js; an int test installs the list through one copy of `lib/db` and runs a write through another. The worker joins in Story 4.1 and the MCP route in Story 7.3.

**6. The batch.** Two commands that exist only in the int test: one posts 5.000 transactions through `insertTransactions`, the import confirmation's shape, and one voids them through `update` row by row, a range undo's shape. Each must apply within the 30 seconds, about 9 in all. Beside them, ten unrelated writes at once all apply.

**7. Lint and coverage.** The raw SQL rule matches a `$queryRaw` or `sql` template, its tag destructured or not, that holds an insert, a delete, a merge, a truncate, or an update by its `set` or an interpolated table, never `for update`, and joins every `no-restricted-syntax` list. `instrumentation.ts` gets its own tree: no static import of ours, and `import()` of a feature module only. `lib/validators` needs no rule: the folder is gone, and every governed tree already refuses the path. Unit tests run the commands on mocked repositories without the generated client; the prototype's put the new modules at 100 percent of lines.

## Verification

**Commands:**
- `pnpm typecheck`, `pnpm test:coverage`, `pnpm lint --max-warnings 2`, `pnpm build`: each exits 0; lint lists only the two accepted warnings.
- `pnpm exec vitest run --project unit` with `generated/prisma` set aside: every unit file passes, as in CI's coverage job.
- On a fresh `docker run --rm` `postgres:17-alpine` (`TZ=America/Bogota`): `pnpm exec prisma migrate deploy`, `pnpm exec prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --exit-code`, `pnpm test:int`: each exits 0; no row of `auth_user` or `audit_calls` remains.
- `pnpm start` on a spare port against that container: `/dashboard` redirects to `/login`, and the log shows no startup error.
