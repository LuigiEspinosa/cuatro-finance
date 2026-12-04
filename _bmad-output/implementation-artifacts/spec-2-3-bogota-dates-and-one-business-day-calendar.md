---
title: 'Story 2.3: Bogotá dates and one business-day calendar'
type: 'feature'
created: '2026-12-03'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '2a285a2e36dc17cb72d59f7dc4e3cc06627235cb'
context: ['{project-root}/AGENTS.md', '{project-root}/_bmad-output/implementation-artifacts/epic-2-context.md']
---

<frozen-after-approval reason="human-owned intent: do not modify unless human renegotiates">

## Intent

**Problem:** Business dates sit in `timestamp(3)` columns as UTC wall times, the old form stores the browser's UTC date (so an entry at 21:00 in Bogotá lands on the next day), instants carry no zone, and nothing computes a business day. NFR-2, R-9, FR-11, FR-36, FR-37, FR-41, AD-8 and NFR-10 require Bogotá calendar dates, UTC instants, and one business-day calendar checked against the law.

**Approach:** `lib/core/dates` holds a branded `yyyy-mm-dd` `BusinessDate`, the Bogotá conversion and the moved date grouping helper; `lib/core/calendar` clamps a day to its month and shifts it off weekends and holidays; `lib/rates/holidays` assembles date-holidays 3.39.2's Colombian public holidays. One migration renames and converts every domain `DateTime` column in place, `lib/db` converts `DATE` values and sets the connection's zone to UTC, a type check and a lint rule keep `Date` off `*_date` values outside `lib/db`, and CI migrates its database before integration tests that write at 19:30 and 21:00 Bogotá behind a throwaway-database guard.

## Boundaries & Constraints

**Always:** The domain core reads no clock: today and every instant arrive as parameters. Every new lint selector at `error`, in every complete `no-restricted-syntax` list as Story 2.2 builds them. The five accepted warnings stay and `--max-warnings 5` does not change. NFR-10's coverage thresholds hold, `lib/core` and `lib/rates` at 80 percent of lines. Migrations and integration tests run only against a throwaway container from an image already on this machine, or CI's service. Fictional names and numbers in every test. No dash or emoji in any file, the migration and lint messages included.

**Never:** A dependency other than `date-holidays` 3.39.2 (exact), a pnpm setting, or a `minimumReleaseAgeExclude` entry. An `eslint-disable` comment or a lint exclusion. A dropped column. R-13's parsing (Story 2.4), stored holiday overrides (FR-41), or a fix to the old form's default date (Epic 3). Edits to the old screens beyond the field renames and the moved helper's importers. Writing outside the story's ruled file list. A push.

**Decisions (owner, 2026-12-03):**
- Columns, names and types as in Design Notes. Existing business dates keep their stored calendar date (read in UTC) and instants are read in UTC. The migration runs inside `BEGIN` and `COMMIT` and drops no column. The old API takes `transaction_date` as `yyyy-mm-dd`.
- `BusinessDate`, the `lib/db` conversions and the lint selector as in Design Notes. Prisma's generated model types may keep typing a `DATE` field as `Date`.
- `lib/rates/holidays` assembles the set and `lib/core/calendar` takes it as input. The set assembled for a year also holds the year before and the year after, so a next shift can cross into the following year. The law check covers 2026 and 2027, Ley 2578 de 2026's 9 July included, and Easter Sunday is the one extra date the test expects.
- The guard refuses an unset `DATABASE_URL` or any `auth_user` row. CI's Postgres service sets `TZ: America/Bogota`. The AGENTS.md `test:int` line from Story 2.1's entry becomes a new deferred-work entry, which the orchestrator adds after review.
- `scheduledDate` as in Design Notes, the previous business day by default (AD-8).
- The spec stays whole.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Late entry | an instant at 2026-03-10 19:30 or 21:00 Bogotá | `bogotaDate` gives `2026-03-10`; the DATE column and the repository read back `2026-03-10` | N/A |
| Day boundary | `2026-03-11T04:59:59.999Z`, `2026-03-11T05:00:00Z` | `2026-03-10`, `2026-03-11` | N/A |
| Date text | `2028-02-29`; `2026-02-29`, `2026-04-31`, `2026-3-10` | accepted; refused | the old API answers 400 |
| Clamp | day 31 of February 2026, February 2028, April 2026 | Sat 28 Feb 2026 shifted to Fri 27 Feb; 29 Feb 2028; 30 Apr 2026 | N/A |
| Shift | a weekend day, a holiday, a non-business 1st; Sun 31 Dec 2028 shifted next | the previous business day by default, the next when asked, across months and years; Tue 2 Jan 2029 | a day outside 1 to 31 or a month outside 1 to 12: `RangeError` |
| Holidays | `colombianHolidays(2026)` | dates of 2025, 2026 and 2027 only; 2026 and 2027 each the law's fixture plus Easter Sunday | N/A |
| Kept database | `pnpm test:int` with `DATABASE_URL` unset or naming a database that holds an owner | refuses before any test runs, printing no connection string | N/A |
| Old rows | a row the old code wrote | each business date keeps its calendar date, each instant its UTC instant | a failing statement leaves every column as it was |

</frozen-after-approval>

## Code Map

- `prisma/schema.prisma`: domain `DateTime` fields in `BankAccount` (L79, L84, L85), `Category` (L98), `Transaction` (L114 `transacted_at`, L115), `Budget` (L134 to L137), `Debt` (L153, L154), `Investment` (L166, L167), `FxRate` (L175 `date @default(now())`, L177 unique), `Subscription` (L186, L187, L190, L191), `CashFlowPoint` (L197, L206). better-auth's camelCase tables stay as they are (Naming: data). Every column is `TIMESTAMP(3)` today (four migrations, none converts).
- `@prisma/adapter-pg` 7.6.0 (`dist/index.js`): a `DATE` parameter is formatted from the `Date`'s UTC parts and a `DATE` result returns as `yyyy-mm-dd` text; a timestamp parameter is written as a UTC wall time with no offset, and a `timestamptz` result is read by replacing its offset with `+00:00`. So `timestamptz` is right only in a UTC session. `PrismaPg` takes a `pg.PoolConfig`, whose `options` sends `-c TimeZone=UTC`.
- Probed in a scratch clone against a throwaway `postgres:17-alpine` started with `TZ=America/Bogota`: Prisma's own diff for these changes drops `Transaction.transacted_at`, `FxRate.date`, `Subscription.last_charged`, `Subscription.next_expected` and `CashFlowPoint.date` and converts instants in the session zone (five hours off there). The hand-written migration in Design Notes renames and converts in place, applies to fictional old-shape rows with dates and instants intact, and leaves `prisma migrate diff` with no difference. `prisma migrate deploy` applies a script statement by statement: without `BEGIN`/`COMMIT` a failure leaves the renames applied; with them it leaves every column as it was, and Prisma then reports only "current transaction is aborted" and needs `prisma migrate resolve --rolled-back` before a retry. A `DEFAULT CURRENT_TIMESTAMP` filled in a non-UTC session holds a local wall time; Compose and CI start Postgres without `TZ`, so their sessions are UTC.
- Old writers: `app/(app)/accounts/[id]/AddTransactionModal.tsx` has no date input; L53 defaults the date to the browser's UTC date and L73 posts it as `new Date(value).toISOString()`, its UTC midnight. `lib/validators/transactions.ts` L14 takes `z.iso.datetime()` into a `Date`; `lib/db/transactions.ts` L14, L16, L32 filter, sort and write `transacted_at`; `app/api/accounts/[id]/transactions/route.ts` L23 builds the next cursor from it. No code writes `Budget`, `FxRate`, `Subscription` or `CashFlowPoint` (their repositories are empty).
- Old readers: `lib/utils/group-by-date.ts` (groups by the process's local date, labels Hoy and Ayer from `new Date()`), imported by `app/(app)/accounts/[id]/page.tsx` L7, L30 and, as a type, `AccountDetailClient.tsx` L5, L13, tested by `lib/__tests__/group-by-date.test.ts`. `components/molecules/TransactionRow/TransactionRow.tsx` types its prop as Prisma's `Transaction` and never shows the date; its story builds one with `transacted_at: new Date()` (L23). `app/api/accounts/[id]/route.ts` returns `listTransactions` rows as JSON and needs no edit.
- `eslint.config.mjs` (Story 2.2): `wrapper` L19; the base block L272 to L276 (`...moneySelectors, prismaLoads`), the money layer's L277 to L281, the shared `lib/db` and `lib/access` block L282 to L286, the tree blocks L218 to L249 (each list ends with `dynamicImport, ...local.map(loads)`). `__tests__/lint-rules.test.ts`: `known` messages L40, `governed()` L72 to L86, cases per tree L88 to L173, `outside` L215 to L244, the money operand test L299 to L308.
- The selector in Design Notes, prototyped in the scratch clone: HEAD's shipped code draws 0 reports (no `*_date` name exists), and `pnpm lint` still reports exactly the five accepted warnings. A naive rename that keeps `Date` draws 7 reports in 4 files: `lib/utils/group-by-date.ts` L33 (two), L37, L44; `lib/__tests__/group-by-date.test.ts` L6; `AddTransactionModal.tsx` L73; `TransactionRow.stories.tsx` L23.
- date-holidays 3.39.2 (published 2026-11-14; 3.40.0 and 4.0.0 are under the 7-day hold): `getHolidays(year)` returns local `date` strings and a `type`; CO's `public` list for 2026 and 2027 is 20 dates each, the law's 19 plus Easter Sunday, and includes Ley 2578 de 2026's 9 July (13 Jul 2026, 12 Jul 2027). A scratch `pnpm add date-holidays@3.39.2 --save-exact` adds exactly 15 packages to `pnpm-lock.yaml` and removes or moves nothing: `date-holidays@3.39.2`, `date-holidays-parser@3.7.0`, `@hnw/date-tibetan@1.0.2`, `argparse@3.0.4`, `astronomia@4.3.0`, `caldate@2.1.0`, `date-bengali-revised@2.1.0`, `date-chinese@2.2.1`, `date-easter@1.1.0`, `jalaali-js@2.0.1`, `js-yaml@5.5.0`, `lodash@4.18.1`, `moment-timezone@0.6.6`, `moment@2.31.0`, `prepin@1.0.3`; `deepmerge@4.3.1` is reused. Licenses: ISC with CC-BY-SA-4.0 data, MIT, ISC, PSF-2.0 (`argparse`), Unlicense (`prepin`). It ships types and an ESM entry.
- `vitest.config.ts` L27 to L30: the `unit` and `int` projects; `lib/core/**` and `lib/rates/**` are counted paths. `.github/workflows/ci.yml` L33 to L58: the integration job, its `postgres:18-trixie` service and `DATABASE_URL`. `deferred-work.md` L69 to L71: the guard entry (its AGENTS.md half is outside this run's files; the orchestrator records it as a new entry after review).

## Tasks & Acceptance

**Execution:**
- [x] `package.json`, `pnpm-lock.yaml`: `pnpm add date-holidays@3.39.2 --save-exact`; stop if anything beyond the 15 listed entries changes.
- [x] `prisma/schema.prisma`, `prisma/migrations/20261204023552_bogota_dates/migration.sql`: the fields and SQL in Design Notes.
- [x] `lib/core/dates.ts`: `BusinessDate`, `isBusinessDate`, `bogotaDate`, `formatDate`, `DateGroup` and `groupByDate` (the moved helper, with an injected today).
- [x] `lib/core/calendar.ts`: `Shift` and `scheduledDate` (Design Notes).
- [x] `lib/rates/holidays.ts`: `colombianHolidays(year)`, date-holidays' CO `public` dates of `year - 1`, `year` and `year + 1`, no overrides.
- [x] `lib/db.ts`: the UTC connection option, `toDateColumn` and `fromDateColumn`. `lib/db/transactions.ts`: the rename, both conversions, and an exported `Transaction` row type whose `transaction_date` is a `BusinessDate`.
- [x] Renames and importers: `lib/validators/transactions.ts` L14 becomes `transaction_date` as a `BusinessDate` checked by `isBusinessDate`; `AddTransactionModal.tsx` L73 posts `transaction_date: values.transacted_at`; `route.ts` L23 takes the last row's `transaction_date`; `page.tsx` imports from `@/lib/core/dates` and passes `bogotaDate(new Date())`; `AccountDetailClient.tsx` types `groups` as `DateGroup<Transaction>[]` from `@/lib/core/dates` and `@/lib/db/transactions`; `TransactionRow.tsx` takes `Omit<Transaction, "transaction_date">`; its story types `base` the same way and loses its date line. Delete `lib/utils/group-by-date.ts` and `lib/__tests__/group-by-date.test.ts`.
- [x] `eslint.config.mjs`: the selector in Design Notes joins the base block, the money layer's block, a `lib/access` block split from `lib/db`'s, and every tree block but `lib/db.ts` and `lib/db/**`. `__tests__/lint-rules.test.ts`: the message in `known`, a Date case in `governed()` (quiet for `lib/db`), `outside` cases, and one test of every form and its lookalikes.
- [x] Tests: `lib/core/__tests__/dates.test.ts`, `lib/core/__tests__/calendar.test.ts`, `lib/rates/__tests__/holidays.test.ts`, `lib/db/__tests__/transactions.int.test.ts`; the guard `__tests__/throwaway-database.ts` as the `int` project's `globalSetup` in `vitest.config.ts`.
- [x] `.github/workflows/ci.yml`: `TZ: America/Bogota` in the Postgres service's `env`, and `pnpm exec prisma migrate deploy` before `pnpm test:int`.
- [x] In the main session, not delegated: the lockfile review, the gates, `pnpm test:int` and the conversion and drift checks against the throwaway container, the guard's refusals, the clean-checkout install and build, the Security sweep, `sprint-status.yaml`, the local commit.

**Acceptance Criteria:**
- Given the final tree, when `pnpm typecheck`, `pnpm test:coverage`, `pnpm lint --max-warnings 5` and `pnpm build` run, then each exits 0, lint reports exactly the five accepted warnings, and every NFR-10 threshold holds.
- Given a throwaway database after `prisma migrate deploy`, when `pnpm test:int` runs, then the zone, 19:30 and 21:00 tests pass, and `prisma migrate diff` against the schema finds no difference.
- Given each governed tree, when the lint test puts a `Date` on a `*_date` value, then the AD-8 message reports it everywhere but `lib/db`, and a plain string or a `Date` assigned to a `BusinessDate` fails `pnpm typecheck` (`@ts-expect-error` proofs).
- Given `pnpm-lock.yaml`, then its only change is `date-holidays` 3.39.2 and the 14 subtree entries listed in the Code Map.

## Implementation Notes

- Main session, before dispatch: `date-holidays` 3.39.2 added (the lockfile change matches the scratch run line for line: one importer entry and the 15 packages, nothing removed), and the probed `schema.prisma` and migration copied in. Do not run `pnpm add` or `pnpm install` again, and do not edit either file.
- Dispatch: the old API's `GET` keeps its cursor handling; the main session reverted a 400 check the dispatch had added, so the route's only edit stays the ruled one (L23), and `listTransactions` reads the `yyyy-mm-dd` cursor with `new Date()` inside `lib/db` as before. `bogotaDate` uses AD-8's fixed UTC minus 5 offset. The calendar test carries its own copy of the law fixture plus 1 Jan 2029 (Ley 51 art. 1), since no shared fixture file is in the ruled list. The guard passes on only the error code of a failed check (for example `ECONNREFUSED` or `28P01`), never a driver or URL error's message or fields, so no host, port, user, database or connection string reaches the output. Each form in the lint test's snippet was confirmed to draw exactly one report.
- Matrix audit, main session: tests added so every row has one that runs. `lib/__tests__/transaction-validator.test.ts` (Date text: the schema whose refusal the old API answers with 400); `__tests__/throwaway-database.test.ts` (Kept database: an unset `DATABASE_URL`, and an unreachable one whose refusal repeats no part of the connection string) and a case in `transactions.int.test.ts` (a database holding an owner); `lib/db/__tests__/bogota-dates-migration.int.test.ts` (Old rows: the four earlier migrations, fictional old-shape rows and this migration in a scratch schema, from a session in Bogotá's zone). The migration's atomicity under `prisma migrate deploy` was proved by the planning probe, not by a test.
- Review pass 1 patches (step-03 subagent): same-day rows ordered by `imported_at`; `groupByDate` with `localeCompare` and `Map.groupBy`; year 0000 refused; the guard's refusal carries only the error's code; the date rule's argument side is one descendant form (32 tested forms); a block in `dates.test.ts` that loads the module in America/Bogota; the session zone's source asserted `client`; the renamed index asserted. Final tree, main session: the four gates pass, and on a fresh `postgres:17-alpine` with `TZ=America/Bogota` `prisma migrate deploy` and `pnpm test:int` (10 tests) pass, the drift check finds no difference, and the guard refuses an unset `DATABASE_URL` and a database holding an owner.

## Spec Change Log

## Review Triage Log

Pass 1 (2026-12-03). Layers: blind-hunter, edge-case-hunter, verification-gap, ponytail-review, ecc-verification-loop (READY), emil-review-animations (Approve), security-audit (no finding caused by the change). No intent_gap or bad_spec, so no loopback; the step-03 subagent applied the patches.

| # | Layer | Finding | Verdict | Evidence | Route |
|---|-------|---------|---------|----------|-------|
| 1 | emil-review-animations | The old form's default date is the browser's UTC date, now posted as `transaction_date` | low | The form proposed that date before this story, which only posts the string it already held; the spec's Never list leaves it to Epic 3. | defer |
| 2 | emil-review-animations | Rows of one date have no defined order | low | `orderBy` had one key; it now orders by `transaction_date`, then `imported_at`. | patch |
| 3 | ponytail-review | `groupByDate`'s hand-written comparator and per-row array copy | low | Quadratic per day; now `localeCompare` and `Map.groupBy`, with the stable sort keeping input order. | patch |
| 4 | ponytail-review | `toISOString().slice(0, 10)` repeats in four places | false | A one-line idiom with no caller that diverges; one shared helper would add public surface. | rejected |
| 5 | ecc-verification-loop | Paging by date skips the rest of a date cut by a page | medium | Real, and older than the story: the old form wrote a day's entries at one UTC midnight; no client reads `nextCursor`, and AD-5 retires the API. | defer |
| 6 | ecc-verification-loop | Year 0000 passes `isBusinessDate` | low | Postgres DATE has no year 0, so the old API answered 500, not 400; `isBusinessDate` now refuses it, with test cases. | patch |
| 7 | ecc-verification-loop | The guard's refusal names no part of the connection string | low | The refusal now carries only the error's code. | patch |
| 8 | ecc-verification-loop | Old form's UTC default date | low | As 1. | defer |
| 9 | ecc-verification-loop | pre-existing security finding, tracked privately | medium | details in the local assessment | defer |
| 10 | ecc-verification-loop | pre-existing security finding, tracked privately | low | details in the local assessment | defer |
| 11 | blind-hunter | Paging by date skips same-day rows, with no tiebreaker | medium | Paging as 5; the tiebreaker as 2. | defer |
| 12 | blind-hunter | pre-existing security finding, tracked privately | medium | details in the local assessment | defer |
| 13 | blind-hunter | Old form posts the next day after 19:00, its deferral is untracked, and its Save button never submits | low | As 1; the Save button is `type="button"` with no handler (L142), so the form cannot submit; both are now in `deferred-work.md`. | defer |
| 14 | blind-hunter | The guard's refusal names no part of the connection string | low | As 7; the unit test asserts that host, port, user and database are absent. | patch |
| 15 | blind-hunter | The guard sets no connect timeout | low | A host that drops packets would stall `globalSetup`; nobody points the int run at one, and the fix adds an option. | rejected |
| 16 | blind-hunter | An aborted run leaves the fixture owner, so later runs refuse | low | That refusal is the guard working; the recovery is a fresh throwaway database. | rejected |
| 17 | blind-hunter | `isBusinessDate` accepts any four-digit year | low | Only year 0000 fails in Postgres (patched as 6); a plausible-year range is a product rule nobody set. | patch |
| 18 | blind-hunter | `scheduledDate` does not check its year | low | No caller yet, and NaN still throws; the fix adds a guard. | rejected |
| 19 | blind-hunter | The date rule misses wrapped and concatenated arguments, and ternary values | medium | `new Date(tx?.transaction_date)` and `new Date(tx.transaction_date + "T05:00:00Z")` passed lint and no type check catches them; the argument side is now one descendant form with 32 tested forms. A ternary value is refused by the `BusinessDate` type. | patch |
| 20 | blind-hunter | Zone independence is never tested outside UTC | medium | CI's runner is UTC; a block now loads the module in America/Bogota, asserts the 300-minute offset, and fails when `timeZone: "UTC"` is removed. | patch |
| 21 | blind-hunter | CI's zone test cannot fail when the server's zone is UTC | medium | It now asserts `pg_settings` reports `TimeZone` as `UTC` with source `client`. | patch |
| 22 | blind-hunter | Schema drift is checked by hand only | low | The migration test now checks the renamed index; a CI drift step lies outside this run's ruled `ci.yml` edit and is in `deferred-work.md`. | patch |
| 23 | blind-hunter | The migration test checks only `auth_user`'s stamps, and not two same-day rates | low | The migration touches no other better-auth table; no code writes `FxRate`, and the Code Map records the collision and its recovery. | rejected |
| 24 | blind-hunter | `groupByDate` copies arrays | low | As 3. | patch |
| 25 | blind-hunter | Sprint status and spec status differ | false | The skill moves the story to review at the end, and the spec is committed with the change. | rejected |
| 26 | security-audit | A `DATABASE_URL` with its own `options` replaces the UTC session option | maybe-false | pg lays URL parameters over the config; whether any deployed URL carries `options` is in no file. Medium if true. | defer |
| 27 | security-audit | Year 0000 answers 500 | low | As 6. | patch |
| 28 | security-audit | pre-existing security finding, tracked privately | medium | details in the local assessment | defer |
| 29 | security-audit | pre-existing security finding, tracked privately | medium | details in the local assessment | defer |
| 30 | security-audit | pre-existing security finding, tracked privately | medium | details in the local assessment | defer |
| 31 | security-audit | pre-existing security finding, tracked privately | medium | details in the local assessment | defer |
| 32 | security-audit | pre-existing security finding, tracked privately | medium | details in the local assessment | defer |
| 33 | security-audit | Paging by date skips same-day rows | medium | As 5. | defer |
| 34 | security-audit | Old form's UTC default date | low | As 1. | defer |
| 35 | verification-gap | `formatDate`'s zone test runs only in UTC | medium | As 20. | patch |
| 36 | verification-gap | The UTC session test passes when the server is UTC | medium | As 21. | patch |
| 37 | verification-gap | Nothing checks that the int project runs the guard | low | Dropping the `globalSetup` line is unlikely, and the int tests touch only their fictional rows and scratch schema; the fix adds provide and inject plumbing. | rejected |
| 38 | verification-gap | Cursor paging is untested | low | As 5. | defer |
| 39 | verification-gap | The page's today is untested | low | The old screen has no tests and Epic 3 replaces it; the line is the spec's. | rejected |
| 40 | verification-gap | The migration's all-or-nothing behavior is untested | low | The planning probe proved it under `prisma migrate deploy`; an applied migration never changes. | rejected |
| 41 | verification-gap | Schema and migration agree only by a manual check | low | As 22. | patch |
| 42 | verification-gap | Paging loses rows at a page boundary | medium | As 5. | defer |
| 43 | edge-case-hunter | Paging skips the rest of a date cut by a page | medium | As 5. | defer |
| 44 | edge-case-hunter | No tiebreaker in `orderBy` | low | As 2. | patch |
| 45 | edge-case-hunter | pre-existing security finding, tracked privately | medium | details in the local assessment | defer |
| 46 | edge-case-hunter | Old form's UTC default date | low | As 1. | defer |
| 47 | edge-case-hunter | Year 0000 and implausible years pass the validator | low | As 17. | patch |
| 48 | edge-case-hunter | A `DATABASE_URL` with its own `options` replaces the UTC option | maybe-false | As 26. | defer |
| 49 | edge-case-hunter | `scheduledDate` does not check its year | low | As 18. | rejected |
| 50 | edge-case-hunter | `colombianHolidays` reads year 0 or NaN as the current year | low | No caller passes such a year; the fix adds a guard. | rejected |
| 51 | edge-case-hunter | The guard sets no connect timeout | low | As 15. | rejected |
| 52 | edge-case-hunter | The guard's refusal names no part of the connection string | low | As 7. | patch |
| 53 | edge-case-hunter | An aborted run locks out later runs | low | As 16. | rejected |
| 54 | edge-case-hunter | An old business date holding a time of day converts by its UTC date | false | That is the owner's ruling: each stored calendar date is kept, read in UTC. | rejected |
| 55 | edge-case-hunter | Two same-day `FxRate` rows abort the migration | low | As 23. | rejected |
| 56 | edge-case-hunter | The date rule misses `?.`, `!`, `as` and `String()` arguments | medium | As 19. | patch |
| 57 | edge-case-hunter | Claim: the old form still posts the UTC date | low | As 1; the API, `lib/db` and the DATE column keep a posted Bogotá date (int tests at 19:30 and 21:00). | defer |
| 58 | edge-case-hunter | Claim: generated Prisma types still type a DATE field as `Date` | false | The owner accepted this gap at the checkpoint. | rejected |

## Design Notes

Columns (business date to `DATE`, instant to `TIMESTAMPTZ(3)`, both read as UTC wall times): `Transaction.transacted_at` to `transaction_date`; `FxRate.date` to `rate_date`, its default dropped and its unique index renamed `FxRate_from_to_rate_date_key`; `Subscription.last_charged` and `next_expected` to `last_charged_date` and `next_expected_date`; `CashFlowPoint.date` to `point_date`; `Budget.start_date` and `end_date` keep their names. The 13 instants keep theirs: `created_at` (7 tables), `updated_at` (5), `Transaction.imported_at`, `BankAccount.last_synced_at`. Schema: `@db.Date` and `@db.Timestamptz(3)`.

Migration (as probed): a header comment, then `BEGIN;`; five `RENAME COLUMN`s; `ALTER INDEX "FxRate_from_to_date_key" RENAME TO "FxRate_from_to_rate_date_key"`; `ALTER COLUMN "rate_date" DROP DEFAULT`; then per table each instant `SET DATA TYPE TIMESTAMPTZ(3) USING "<col>" AT TIME ZONE 'UTC'` and each business date `SET DATA TYPE DATE USING "<col>"::DATE`; `COMMIT;`.

`lib/db`: `toDateColumn(date)` is ``new Date(`${date}T00:00:00.000Z`)``, `fromDateColumn(column)` is `column.toISOString().slice(0, 10)` cast to `BusinessDate`; `new PrismaPg({ connectionString, options: "-c TimeZone=UTC" })`.

Lint selector, one message ("Outside lib/db a *_date value is a BusinessDate from lib/core/dates, never a JavaScript Date (AD-8)."), over names matching `/_date$/`: a `new Date()` as the value of a property (named or string key), an assignment, a declarator, a default or a class field, bare or inside one `wrapper`; a `*_date` identifier or member (named or string key) as an argument of `new Date()` or a `Date.*()` call, or inside a template literal passed to `new Date()`; a `Date` type in the annotation of a `*_date` identifier, property signature or class field.

`scheduledDate(year, month, day, holidays, shift = "previous"): BusinessDate` with `type Shift = "previous" | "next"` and `holidays: ReadonlySet<BusinessDate>`: `RangeError` unless `day` is an integer 1 to 31 and `month` 1 to 12; clamp `day` to the month's length; then step one day at a time in the shift's direction while the date is a Saturday, a Sunday or in `holidays`.

Holiday fixture, cited in the test. 2026: the Ministerio de Hacienda's official list (https://sedeelectronica.minhacienda.gov.co/SedeElectronica/info/inicio.do?formAction=btDiasInhabiles&target=print, read 2026-12-03): 01-01, 01-12, 03-23, 04-02, 04-03, 05-01, 05-18, 06-08, 06-15, 06-29, 07-13, 07-20, 08-07, 08-17, 10-12, 11-02, 11-16, 12-08, 12-25. 2027, no official list yet: Ley 51 de 1983 art. 1 (https://apps.procuraduria.gov.co/normograma/compilacion/docs/ley_0051_1983.htm) fixes 1 Jan, 1 May, 20 Jul, 7 Aug, 8 Dec, 25 Dec and Holy Thursday and Good Friday, and moves the rest to the following Monday; Ley 2578 de 2026 art. 6 (Diario Oficial 53.510, https://sidn.ramajudicial.gov.co/SIDN/NORMATIVA/TEXTOS_COMPLETOS/7_LEYES/LEYES%202026/Ley%202578%20de%202026.pdf) adds 9 July under that rule; Good Friday, Easter and Ascension from https://aa.usno.navy.mil/api/observances/christian?year=2027; Corpus Christi and Sagrado Corazón at their 2026 distance from Easter (64 and 71 days to the Monday). Result: 01-01, 01-11, 03-22, 03-25, 03-26, 05-01, 05-10, 05-31, 06-07, 07-05, 07-12, 07-20, 08-07, 08-16, 10-18, 11-01, 11-15, 12-08, 12-25. The same derivation reproduces the official 2026 list exactly. Weekdays were computed in code.

Scheduled-date cases (holidays from the fixture): 31 Feb 2026 gives Fri 27 Feb (next: Mon 2 Mar); 31 Feb 2028 gives Tue 29 Feb; 31 Apr 2026 gives Thu 30 Apr; Sun 31 May 2026 gives Fri 29 May (next: Mon 1 Jun); Mon 12 Jan 2026 (Reyes) gives Fri 9 Jan (next: Tue 13 Jan); Good Friday 3 Apr 2026 gives Wed 1 Apr (next: Mon 6 Apr); Sun 1 Mar 2026 gives Fri 27 Feb; Fri 1 Jan 2027 (a holiday) gives Thu 31 Dec 2026; Sun 31 Dec 2028 shifted next crosses Mon 1 Jan 2029 (fixed by Ley 51 art. 1) to Tue 2 Jan 2029.

Integration test records (fictional, removed after the run): owner `int-owner-2-3` ("Valeria Prueba", `valeria.prueba@example.test`); a savings account "Ahorros de prueba" at "Entidad de prueba" in COP; two DEBIT transactions of COP 12.500 ("Almuerzo de prueba" entered 2026-03-10 19:30 Bogotá, `2026-03-11T00:30:00Z`; "Cena de prueba" at 21:00, `2026-03-11T02:00:00Z`). Each: `bogotaDate` gives `2026-03-10`, `createTransaction` writes it, `transaction_date::text` and `listTransactions` read `2026-03-10`. One more test: `show timezone` answers `UTC`.

## Verification

**Commands:**
- `pnpm typecheck`, `pnpm test:coverage`, `pnpm lint --max-warnings 5`, `pnpm build`: each exits 0; lint shows the five accepted warnings.
- Against `docker run --rm` of `postgres:17-alpine` with `TZ=America/Bogota` on `127.0.0.1:55432`: `pnpm exec prisma migrate deploy`, then `pnpm test:int` passes; `prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --exit-code` exits 0; fictional old-shape rows migrate intact; `pnpm test:int` refuses with `DATABASE_URL` unset and against a database holding an owner.
- In a fresh `git clone -c core.longpaths=true` under a short scratch folder: `pnpm install --frozen-lockfile --store-dir <scratch>/pnpm-store`, then `pnpm build`: each exits 0.
