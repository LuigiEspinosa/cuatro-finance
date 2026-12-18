---
title: "Story 2.6: Rates, prices, and planning tables reshaped"
type: 'feature'
created: '2026-12-18'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: 'c1d43b747b22b3a5dcba2ad46f7ec9c456dadfb4'
context: ['{project-root}/AGENTS.md']
---

<frozen-after-approval reason="human-owned intent: do not modify unless human renegotiates">

## Intent

**Problem:** The rates and planning tables predate the plan. `"FxRate"` holds one rate per currency pair and date at six decimals, with no validity range, no source, and nothing keeping one TRM in force per date; no table holds asset prices, UVR values, or holiday overrides; `"Budget"` has no owner, offers weekly and custom periods, and keys nothing by month; `"Subscription"` and the transactions' `subscription_id` and `is_subscription` stand in for Release 2's recurring events; and `"CashFlowPoint"` stores a forecast that AD-9 computes on read. R-2, FR-20, AD-2, AD-3, AD-9, AD-13, the Structural Seed's ownership table, and addendum 3.6 require global rates tables whose every row records its source, TRMs by validity range under an exclusion constraint, and owner-scoped budget limit rows per category and month.

**Approach:** One hand-written migration converts `"FxRate"` in place into the rates module's `trm_rates`, each USD to COP row becoming a manual TRM for its one date, so the transactions' `trm_id` key follows it; adds `asset_prices`, `uvr_values`, and `holiday_overrides` as global reference tables without `owner_id`; replaces `"Budget"` with the planning module's `budget_limits`; retires `"Subscription"` with the transactions' link, and `"CashFlowPoint"`; and refuses the rows it cannot convert, as Story 2.5 refused debts. No code reads the new tables yet; an int test proves the conversion, each refusal, and each constraint.

## Boundaries & Constraints

**Always:** The migration runs inside one `BEGIN`/`COMMIT`, and a refused row leaves every table as it was. Every name and number in a test is fictional, and each expected value is written out by hand, never produced by the code under test (NFR-10). The rates tables carry no `owner_id` (AD-2), and every TRM, asset price, UVR value, and holiday override row records its source (AD-13, Structural Seed). Each new `*_centavos` column carries A-14's CHECK named `<table>_<column>_check` (AD-3). Migrations and int tests run only against a throwaway `docker run --rm` container from `postgres:17-alpine` (`TZ=America/Bogota`), or CI's service, and a test pinning a refused `RESTRICT` key accepts SQLSTATE 23503 and 23001. Lint keeps the five accepted warnings under `--max-warnings 5`, and NFR-10's thresholds hold. No dash or emoji in any file, the migration included.

**Never:** A dependency, a pnpm setting, a `minimumReleaseAgeExclude` entry, an edit to `package.json` or `pnpm-lock.yaml`, a Postgres extension, or a Prisma preview feature. A repository, command, query, job, or screen for the new tables: the TRM fetch, locks, re-locks, and bands (Stories 6.1, 6.2, 10.3), assets and prices (Stories 10.1, 10.2), the UVR job (Story 6.4), holiday overrides in use (Story 14.5), recurring events (Story 14.2), and budgets (Story 15.1) build them. `Category` or better-auth's tables changed, beyond back relations. Edits to the old screens beyond the fixture the reshaping forces, to `epic-2-context.md`, or to existing `deferred-work.md` entries. Writing outside the ruled file list. A push.

**Decisions (owner, 2026-12-18, before planning):**
- Git, for this run: one local commit with a Conventional Commit subject and no push; the orchestrator pushes and watches CI. The story stays at review in `sprint-status.yaml`, and nothing else in that file changes.

**Decisions (owner, 2026-12-18, at the plan checkpoint, each as recommended):**
- The spec stays whole.
- The rates tables are Design Notes' four, with `RateSource` (`FETCHED`, `MANUAL`): `trm_rates` converted in place from `"FxRate"` (`rate NUMERIC(20,2)`, `valid_from_date` and `valid_to_date` both included, in force while `superseded_at` and `voided_at` are null, one per date by a GiST exclusion that needs no extension); `asset_prices` (`asset_code`, `usd_price NUMERIC(38,18)`); `uvr_values` (`rate NUMERIC(20,6)`); `holiday_overrides` (`is_holiday`); no natural key on the last three until their stories.
- `budget_limits` keys a plain `category_id` to the global `"Category"` with `ON DELETE RESTRICT`, holds `month_date` on the 1st and `limit_centavos`, one live row per owner, category, and month, and no threshold column (Story 15.1); Story 9.1 scopes `Category`.
- Old rows: USD to COP rates with at most 2 decimals and above zero become manual TRMs for their one date; every other rate, every budget row, and every subscription row is refused; the subscription mark and the forecast rows are dropped and counted.
- The acceptance line: this story proves the empty database and fictional rows in today's shape, and a `deferred-work.md` entry hands Story 2.14 the line to prove again with the real seed.
- Shipped files: the Tasks below; `lib/db/budgets.ts`, `lib/db/fx-rates.ts` and `lib/db/subscriptions.ts` are deleted; no repository and no lint change.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Empty database | a fresh throwaway | every migration applies, and the drift check finds no difference | N/A |
| Kept rates | `f-1` 4.100,25 on 2026-03-02 and `f-2` 4.099,99 on 2026-03-03, USD to COP; a USD transaction locked to `f-1` | two `trm_rates` rows with those ids and values, each valid from and to its own date, `MANUAL`, version 1, in force; the transaction keeps `trm_id` `f-1`, its key now on `trm_rates` | N/A |
| Dropped data | a transaction marked `is_subscription`; a forecast point | gone with their column and table | N/A |
| Refused rows | a budget row; a subscription row; a EUR to COP rate; a USD to COP rate of 4.100,125; one of 0 | the migration fails as a whole and every table stays as it was | `prisma migrate resolve --rolled-back 20261218160000_rates_and_planning_tables` before a retry |
| One TRM in force | a TRM row whose validity range overlaps a row in force | refused (R-2, AD-3) | SQLSTATE 23P01 |
| Superseded or voided | the same row once the first is superseded, or voided | accepted, the first kept out of force (AD-13) | N/A |
| TRM ranges | a manual TRM over two dates; a fetched one over three; a range ending before it starts; a rate of 0 | refused (a manual TRM covers exactly one date, AD-13); accepted; refused; refused | SQLSTATE 23514 |
| Source | a TRM, asset price, UVR value, or holiday override without its source | refused | SQLSTATE 23502 |
| Budget limits | a month on the 15th; a second live limit for one owner, category, and month; the same once the first is voided; 10.000.000.000.000 centavos; deleting a category that holds a limit | refused; refused; accepted; refused; refused | 23514; 23505; N/A; 23514; 23503 or 23001 |
| Values | a price or UVR value of 0; a price of 0,000000000000000001; a UVR value of 389,123456 | refused; the same text; the same text | 23514 |
| Forecast | the precomputed forecast table | gone (AD-9) | N/A |

</frozen-after-approval>

## Code Map

- `prisma/schema.prisma` (359 lines): `BudgetPeriod` L39 to L43 (goes); `Confirmation` L68 to L72 (`RateSource` follows it); `Category` L151 to L159 (`budgets` L157 becomes `budget_limits`); `Transaction` L161 to L202 (`trm` L176 retargets to `TrmRate`; `is_subscription`, `subscription_id`, `subscription` L185 to L187 go); `Budget` L220 to L232, `FxRate` L234 to L243, `Subscription` L245 to L257 and `CashFlowPoint` L259 to L272 give way to the five new models; `User` L274 to L298 gains `budgetLimits` after `transfers` L294.
- `prisma/migrations/`: seven migrations, the last `20261218150000_ledger_tables`, whose L97 points `transactions_trm_id_fkey` at `"FxRate"`. Today's names: `FxRate_pkey`, unique index `FxRate_from_to_rate_date_key`, `rate DECIMAL(20,6)`, `rate_date DATE` without a default (`20261204023552_bogota_dates`); `Budget_pkey`, `Budget_category_id_fkey` (`ON DELETE SET NULL`), `Budget_limit_centavos_check`; `Subscription_pkey`, `Subscription_amount_centavos_check`; `CashFlowPoint_pkey`, `CashFlowPoint_projected_balance_centavos_check` (its `scheduled_income` and `scheduled_expenses` are bigint without a CHECK); `transactions_subscription_id_fkey`. Prisma's own diff would drop and recreate `"FxRate"`, so the SQL is hand-written.
- `lib/db/budgets.ts`, `lib/db/fx-rates.ts`, `lib/db/subscriptions.ts`, `lib/db/categories.ts`: three-line empty objects with no importer (only `graphify-out/` names them); `categories.ts` stays with `Category`.
- `components/molecules/TransactionRow/TransactionRow.stories.tsx`: `base` L12 to L38 is typed `Omit<Transaction, "transaction_date">` from the generated client, so its `is_subscription` L29 and `subscription_id` L30 fail typecheck once the columns go.
- `lib/db/__tests__/centavos-bound.int.test.ts` L9 to L18: the column list and its count comment; the test compares it with every bigint `*_centavos` column in `public` and its CHECK named `<table>_<column>_check`.
- `lib/db/__tests__/ledger-tables-migration.int.test.ts` L10 to L17: the replay pattern to follow (a scratch schema, the earlier migrations by `readdirSync` and a name prefix, a `pg` client with `search_path`). It, `bogota-dates-migration.int.test.ts` and `centavos-bound.int.test.ts`'s kept case replay only migrations before their own, so this story leaves them alone. `__tests__/throwaway-database.ts` refuses a database holding an owner, so cases on `public` insert their owner inside a transaction they roll back (`centavos-bound.int.test.ts` L46 to L76).
- `eslint.config.mjs` L11 to L13 (`moneyName`, AD-13's ten words as whole words) and L75 (`dateName`, `/_date$/`) already govern `rate`, `usd_price`, `limit_centavos`, and every new `*_date` in every tree (`price_date` reads as both, harmless since no code does arithmetic on a business date); no edit there or in `__tests__/lint-rules.test.ts`.
- `.github/workflows/ci.yml` L60 to L64: deploy, drift check, `pnpm test:int` on `postgres:18-trixie`; no edit.
- No shipped code reads or writes the five old tables or the subscription link: in git history only the generated client, removed in `16fff4e`, named them, and `prisma/seed/admin.ts` writes none. `components/layout/Sidebar.tsx` L10 links `/budgets`, a page that does not exist (no edit); `README.md` (Story 2.14's) and `CHANGELOG.md` keep their mentions.
- Probed on a throwaway `postgres:17-alpine` (`TZ=America/Bogota`, Prisma 7.10.1): the SQL in Design Notes applies after the seven, leaving `plpgsql` the only extension; the drift check against the schema in Design Notes reports "No difference detected", since Prisma ignores the partial unique index and the exclusion constraint it does not model; in scratch schemas, fictional rows in today's shape convert as Design Notes says, each refused kind fails the migration and leaves every old table and row, and each constraint case refuses or accepts as the matrix says. A value past a `NUMERIC` column's scale is rounded on write (4000.125 stored as 4000.13), never refused.

## Tasks & Acceptance

**Execution:**
- [x] `prisma/schema.prisma`: the enum and models in Design Notes.
- [x] `prisma/migrations/20261218160000_rates_and_planning_tables/migration.sql`: the SQL in Design Notes, byte for byte.
- [x] `components/molecules/TransactionRow/TransactionRow.stories.tsx`: delete the `is_subscription` and `subscription_id` lines; nothing else changes.
- [x] `lib/db/budgets.ts`, `lib/db/fx-rates.ts`, `lib/db/subscriptions.ts`: deleted.
- [x] `lib/db/__tests__/centavos-bound.int.test.ts`: the list becomes Design Notes' five columns, and its comment says 5.
- [x] `lib/db/__tests__/rates-and-planning-tables-migration.int.test.ts`: new, as Design Notes.
- [x] Main session, not delegated: the gates, `prisma migrate deploy`, the drift check and `pnpm test:int` against the throwaway container, the `deferred-work.md` entries in Design Notes, the Security sweep, `sprint-status.yaml`, the local commit.

**Acceptance Criteria:**
- Given the final tree, when `pnpm typecheck`, `pnpm test:coverage`, `pnpm lint --max-warnings 5` and `pnpm build` run, then each exits 0, lint reports exactly the five accepted warnings, and every NFR-10 threshold holds.
- Given a fresh throwaway database, when `prisma migrate deploy`, the drift check and `pnpm test:int` run, then eight migrations apply, the drift check finds no difference, every int test passes, and `pg_extension` holds only `plpgsql`.
- Given the migrated database, when its columns are read, then `trm_rates`, `asset_prices`, `uvr_values` and `holiday_overrides` carry a NOT NULL `source` and no `owner_id`, and `budget_limits` carries a NOT NULL `owner_id`.
- Given `git diff --stat` and `git status`, then only the ruled files changed, and `package.json`, `pnpm-lock.yaml`, `eslint.config.mjs`, `lib/db.ts` and `lib/rates/` are untouched.

## Implementation Notes

- Dispatch (one subagent, every task but the main session's), interrupted once when the session closed and resumed from its transcript; the tree it left then held only the schema and the migration, and it finished the rest. The diff against the baseline changes exactly the ruled files; the migration equals the SQL in Design Notes byte for byte; `package.json`, `pnpm-lock.yaml`, `eslint.config.mjs`, `lib/db.ts` and `lib/rates/` are untouched. Its choices where the spec was silent: a comment above `RateSource` saying why it stands apart from `Source`; the five refusal cases each rebuild one scratch schema, `kept_rows_2_6`, from nothing, as Story 2.5's test does; the missing source cases also expect the error to name the `source` column.
- Final tree, main session: `pnpm typecheck` 0; `pnpm test:coverage` 0 (10 files, 599 tests; statements, branches, functions and lines at 100 percent of the counted paths); `pnpm lint --max-warnings 5` 0 (0 errors, the five accepted warnings, none in a file this story touches); `pnpm build` 0 (the 8 expected `BetterAuthError` lines). On a fresh `postgres:17-alpine` with `TZ=America/Bogota`: `prisma migrate deploy` 0 (8 migrations), the drift check 0 ("No difference detected"), `pnpm test:int` 0 (7 files, 40 tests, each listed as passed in the verbose run, the 10 new ones included), `pg_extension` holding only `plpgsql`, and no owner or scratch schema left.
- Matrix audit: every row has a passing test. Empty database: the deploy and drift check above. Kept rates, dropped data and forecast: the conversion cases. Refused rows: the five kept database cases. TRM in force, superseded or voided, TRM ranges, source, budget limits and values: the constraint case on `public`. The three `deferred-work.md` entries in Design Notes are appended.
- Review pass 1 patches (step-03 subagent, re-engaged; its edits stayed inside `rates-and-planning-tables-migration.int.test.ts`): the kept database refusals add a USD to EUR rate and a negative USD to COP rate, so the guard's `"to"` branch and its `<= 0` branch each have a case (7 refusals); while the first limit is live, a limit for a second category in the same month and one for the same category the next month are accepted, and one for an owner that does not exist is refused (23503 `budget_limits_owner_id_fkey`), the past bound case moving to June; the two enum assertions read only `BudgetPeriod` and `RateSource`. One more `deferred-work.md` entry (triage row 28). Final tree, main session: `pnpm typecheck` 0; `pnpm test:coverage` 0 (10 files, 599 tests, 100 percent of the counted paths); `pnpm lint --max-warnings 5` 0 (0 errors, the five accepted warnings); `pnpm build` 0 (8 `BetterAuthError` lines); on a fresh `postgres:17-alpine` with `TZ=America/Bogota`, `prisma migrate deploy` 0 (8 migrations), the drift check 0 ("No difference detected"), `pnpm test:int` 0 (7 files, 42 tests; the 12 in this story's file each listed as passed), `pg_extension` holding only `plpgsql`, no owner or scratch schema left. The Security and Privacy sweep of every new or changed line found no dash, emoji, credential, institution name, or weakness detail.

## Spec Change Log

## Review Triage Log

Pass 1 (2026-12-18). Layers: blind-hunter, edge-case-hunter, verification-gap, ponytail-review, ecc-verification-loop (READY), emil-review-animations (skipped: no UI surface), security-audit (no confirmed security finding). No intent_gap or bad_spec, so no loopback; the step-03 subagent applies the patches. Claims about stored values were reproduced on the throwaway database before their verdict.

| # | Layer | Finding | Verdict | Evidence | Route |
|---|-------|---------|---------|----------|-------|
| 1 | blind-hunter | A budget limit may be negative | low | No writer exists before Story 15.1, whose command schema states each amount's sign (AD-13), as the size bound migration's header records; the design bounds every `*_centavos` column by A-14 alone. | reject |
| 2 | blind-hunter | The comment says Prisma's schema cannot hold a partial index, and CI's drift check may fail on it | false | The drift check on the final tree with the locked Prisma 7.10.1 reported "No difference detected" (exit 0); the schema holds a partial index only under a preview feature this repository does not enable, so the comment holds here. | reject |
| 3 | blind-hunter | The one live limit case never accepts a row differing in one key, and the owner key has no case | medium | Confirmed by reading the case: every insert shares owner, category and month, so an index on two of the three columns passes it, and no case touches `budget_limits_owner_id_fkey`. | patch |
| 4 | blind-hunter | The refusal cases miss the guard's `"to" <> 'COP'` branch and a negative rate | medium | As 21; a rate of 0 alone also passes a guard written as `= 0`. | patch |
| 5 | blind-hunter | An EUR rate has nowhere to go | false | Nothing converted an EUR amount before this story, since no shipped code read or wrote `"FxRate"`; the PRD's money is COP and USD (NFR-1), and a kept EUR row is refused for the owner to fix by hand. | reject |
| 6 | blind-hunter | `asset_code` is unconstrained text | low | No writer exists; Story 10.1 fixes the asset codes and Story 10.2's command stores prices, its key deferred by this story. | reject |
| 7 | blind-hunter | The holiday override comments contradict each other, and `source` accepts `FETCHED` | low | "The owner's" follows AD-8 and FR-41 on who makes an override, not an owner column; the Structural Seed gives every rates row a source, and limiting it to `MANUAL` guards a state no path produces. | reject |
| 8 | blind-hunter | Relation fields mix snake_case and camelCase | false | Each follows its model: domain models use snake_case fields (Consistency Conventions), and better-auth's `User` carries camelCase back relations, as `financialAccounts` and `accountTerms` do. | reject |
| 9 | blind-hunter | `sprint-status.yaml` reads in-progress during review | false | The skill moves the story to review at its last step, before the commit. | reject |
| 10 | edge-case-hunter | NaN passes the positivity CHECKs and the conversion guard | low | Reproduced: a `NUMERIC(20,2)` column stores `NaN`, and `NaN > 0` holds; no writer exists, and AD-13's strict schemas refuse a value that is not positive, so only a hand-written row reaches it. | reject |
| 11 | edge-case-hunter | A row written to an old table after the guard is dropped or converted | low | Real only for another session writing these tables during the deploy; no code writes any of them. | reject |
| 12 | edge-case-hunter | CI's drift check fails on the partial unique index | false | As 2. | reject |
| 13 | edge-case-hunter | A negative `limit_centavos` is stored | low | As 1. | reject |
| 14 | edge-case-hunter | A `month_date` of infinity passes its CHECK | low | Reproduced; Prisma's `DateTime` and the `BusinessDate` type cannot carry an infinite date, so no path writes one. | reject |
| 15 | edge-case-hunter | A fetched TRM with an infinite or far range blocks every later TRM | low | Reproduced for infinity, which Prisma cannot write; Story 6.1's command stores a fetched TRM only for the range its publisher states. | reject |
| 16 | edge-case-hunter | A COP transaction may carry a `trm_id` | low | No writer sets `trm_id` before Story 6.2, whose command locks USD transactions only. | reject |
| 17 | edge-case-hunter | A holiday override may record `FETCHED` | low | As 7. | reject |
| 18 | edge-case-hunter | `asset_code` takes any text or case | low | As 6. | reject |
| 19 | edge-case-hunter | The `"to" <> 'COP'` refusal has no case | medium | As 21. | patch |
| 20 | edge-case-hunter | `budget_limits_owner_id_fkey` has no case | medium | As 3. | patch |
| 21 | verification-gap | The guard's `"to" <> 'COP'` branch is untested | medium | Filed with its demonstration: removing that branch keeps every test green, so a USD to EUR rate would convert into a TRM unnoticed. | patch |
| 22 | verification-gap | `sprint-status.yaml` reads in-progress | false | As 9. | reject |
| 23 | ponytail-review | The conversion case lists every enum and label | low | The spec asks only that `RateSource` exist and `BudgetPeriod` go, and the drift check covers the rest of the schema. | patch |
| 24 | ponytail-review | The refusal cases list every enum | low | As 23. | patch |
| 25 | ecc-verification-loop | A budget limit accepts zero or a negative value (an observation; verdict READY) | low | As 1. | reject |
| 26 | security-audit | A budget limit can be negative | low | As 1. | reject |
| 27 | security-audit | The guard reads the old tables without a lock | low | As 11. | reject |
| 28 | security-audit | Holiday overrides should carry `owner_id` | low | No harm under AD-3's single owner row, and Story 2.6's criteria, Story 14.5 and the owner's checkpoint ruling make the table global; AD-2's list of global reference tables omits it, a planning inconsistency this story did not cause. | defer |
| 29 | security-audit | Once Story 9.1 scopes categories, a limit may name another owner's category | low | AD-3's single owner row leaves no other owner's category, and every command loads its targets scoped by `owner_id` (AD-2). | reject |

## Design Notes

**Tables** (Structural Seed: rates owns TRMs by validity range, asset prices, UVR values, and holiday overrides, global reference tables, each row with its source, absorbing `"FxRate"`; planning owns budget limits, absorbing `"Budget"`, while `"Subscription"` becomes Release 2's recurring events; ops removes `"CashFlowPoint"`). Models PascalCase on snake case plural tables through `@@map`. Every new table carries `version INTEGER NOT NULL DEFAULT 1`, `voided_at TIMESTAMPTZ(3)` (AD-7: a table a command creates rows in has a voided state) and `created_at`. New enum `RateSource` (`FETCHED`, `MANUAL`), apart from the ledger's provenance `Source`, since a rate's source is fetched or manual (AD-13). `BudgetPeriod` goes; `Currency` stays with accounts and transactions.
- `trm_rates` (model `TrmRate`, from `"FxRate"` in place, ids kept): `rate NUMERIC(20,2)`, COP per USD as published (AD-13's 2 decimals; precision 20 as the plan's rates, addendum 3.6); `valid_from_date`, `valid_to_date`, both ends included, as the TRM dataset's `vigenciadesde` and `vigenciahasta` (architecture memlog L60); `source`; `superseded_at`, set when an official TRM replaces a manual one, which stays as a superseded row (AD-13). In force means `superseded_at` and `voided_at` both null. CHECKs: `rate > 0`, `valid_from_date <= valid_to_date`, a manual row covering one date. `EXCLUDE USING gist (daterange(...) WITH &&)` over rows in force keeps one TRM per date with no extension: GiST's built-in range class serves `&&`, and `btree_gist` would only be needed for a scalar `=` column such as a currency pair, which a COP per USD table lacks. The rename keeps `transactions_trm_id_fkey` (a key references the table, not its name), now on `trm_rates`.
- `asset_prices` (`AssetPrice`): `asset_code TEXT` (the code an asset shows, as in XYZ 0,0125, Story 10.1), `price_date`, `usd_price NUMERIC(38,18)` (AD-13), `source`; CHECK `usd_price > 0`.
- `uvr_values` (`UvrValue`): `value_date`, `rate NUMERIC(20,6)`, COP per UVR (AD-13's 6 decimals; precision 20 as `accounts.uvr_balance`; named `rate`, an AD-13 word, so NFR-1's lint governs it), `source`; CHECK `rate > 0`.
- `holiday_overrides` (`HolidayOverride`): `override_date`, `is_holiday` (true adds a holiday on that date, false removes a public one, FR-41), `source`.
- `budget_limits` (`BudgetLimit`): `owner_id` (foreign key to `auth_user`), `category_id` (foreign key to `"Category"`, `ON DELETE RESTRICT`: a category with a limit is merged or archived, never deleted, FR-30), `month_date` (the month's first day, AD-8's budget month), `limit_centavos` with A-14's CHECK; one live row per owner, category, and month by a partial unique index (AD-9). `"Category"` has no `owner_id` until Story 9.1, where categorization absorbs it and the seed reaches the owner's first write (AD-2, FR-30); until then the limit row's own `owner_id` carries its scope, and AD-3's single owner row leaves no other owner's category to reach.
- Prices, UVR values, and overrides have no natural key yet: when a fetched price outranks a manual one (FR-21), how an official UVR replaces a manual one (FR-23), and how an override changes (FR-41) belong to Stories 10.2, 6.4, and 14.5, which add the key with their commands.

**Old rows** (no shipped code wrote any of these tables, so a row means only what a rule maps): a USD to COP rate with at most 2 decimals and above zero becomes a manual TRM for its one date, version 1, stamped with the migration's instant; any other rate is refused (another pair, more decimals than a published TRM, or not above zero); a budget row is refused (no owner, weekly and custom periods, an optional category, and an end date FR-33's carry forward has no place for); a subscription row is refused (its home, Story 14.2's recurring events, does not exist yet); the transactions' `subscription_id` is null on every row once subscriptions are refused, and their `is_subscription` mark is dropped and counted (no code reads it, and Release 2's detection rereads the ledger, FR-42); forecast points are dropped and counted (derived, AD-9). Dropped with them: `"FxRate"`'s `from` and `to` (USD and COP on every kept row); `"Budget"`'s `name`, `category_id`, `period`, `limit_centavos`, `alert_pct`, `start_date`, `end_date`, `created_at`, `updated_at`; `"Subscription"`'s `merchant_name`, `amount_centavos`, `currency`, `frequency_days`, `last_charged_date`, `next_expected_date`, `is_flagged`, `created_at`, `updated_at`; `"CashFlowPoint"`'s `point_date`, `projected_balance_centavos`, `scheduled_income`, `scheduled_expenses`, `confidence`, `created_at`; and the constraints and index named in the Code Map.

**Migration** `20261218160000_rates_and_planning_tables`, as probed:

```sql
-- Story 2.6: rates, prices, and planning tables reshaped (R-2, FR-20, AD-2, AD-3, AD-9, AD-13).
-- "FxRate" becomes the rates module's TRM table, converted in place, and the asset price, UVR value
-- and holiday override tables join it as global reference tables without owner_id (AD-2). Today's
-- budget table gives way to owner-scoped budget limit rows per category and month, the subscription
-- records and the transactions' subscription link retire, to return as recurring events in Release 2
-- (AD-34), and the precomputed forecast table goes (AD-9).
--
-- Before deploying to a kept database, run this read only check; each line counts what the migration
-- refuses, converts, or drops:
--   SELECT 'budget rows, refused', count(*) FROM "Budget"
--   UNION ALL SELECT 'subscription rows, refused', count(*) FROM "Subscription"
--   UNION ALL SELECT 'rates other than USD to COP, refused', count(*) FROM "FxRate" WHERE "from" <> 'USD' OR "to" <> 'COP'
--   UNION ALL SELECT 'USD to COP rates with more than 2 decimals or not above zero, refused', count(*) FROM "FxRate" WHERE "from" = 'USD' AND "to" = 'COP' AND ("rate" <> round("rate", 2) OR "rate" <= 0)
--   UNION ALL SELECT 'USD to COP rates, become manual TRMs for their one date', count(*) FROM "FxRate" WHERE "from" = 'USD' AND "to" = 'COP' AND "rate" = round("rate", 2) AND "rate" > 0
--   UNION ALL SELECT 'transactions marked as a subscription, mark dropped', count(*) FROM "transactions" WHERE "is_subscription"
--   UNION ALL SELECT 'forecast points, dropped', count(*) FROM "CashFlowPoint";
-- A refused line above 0 means fix those rows first. Run anyway, this migration fails inside its
-- transaction, leaves every table as it was, and needs
-- prisma migrate resolve --rolled-back 20261218160000_rates_and_planning_tables before a retry.

-- One transaction: a failing statement leaves every table as it was.
BEGIN;

-- No shipped code wrote a budget, a subscription or a rate, so no rule says what such a row means
-- beyond a USD to COP rate as published.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM "Budget") OR EXISTS (SELECT 1 FROM "Subscription")
    OR EXISTS (SELECT 1 FROM "FxRate" WHERE "from" <> 'USD' OR "to" <> 'COP' OR "rate" <> round("rate", 2) OR "rate" <= 0) THEN
    RAISE EXCEPTION 'Budget, Subscription or FxRate rows this migration cannot convert exist: fix them by hand first, as this migration''s header says';
  END IF;
END $$;

CREATE TYPE "RateSource" AS ENUM ('FETCHED', 'MANUAL');

-- trm_rates: "FxRate" renamed in place, so the transactions' trm_id key follows it.
ALTER TABLE "FxRate" RENAME TO "trm_rates";
ALTER TABLE "trm_rates" RENAME CONSTRAINT "FxRate_pkey" TO "trm_rates_pkey";
DROP INDEX "FxRate_from_to_rate_date_key";
ALTER TABLE "trm_rates" RENAME COLUMN "rate_date" TO "valid_from_date";
ALTER TABLE "trm_rates" ADD COLUMN "valid_to_date" DATE,
ADD COLUMN "source" "RateSource",
ADD COLUMN "superseded_at" TIMESTAMPTZ(3),
ADD COLUMN "version" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN "voided_at" TIMESTAMPTZ(3),
ADD COLUMN "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- No shipped code fetched a rate, so every old row was entered by hand: a manual TRM covering its
-- one date, which the official TRM replaces when it arrives (R-2, AD-13).
UPDATE "trm_rates" SET "valid_to_date" = "valid_from_date", "source" = 'MANUAL';

ALTER TABLE "trm_rates" ALTER COLUMN "valid_to_date" SET NOT NULL,
ALTER COLUMN "source" SET NOT NULL,
ALTER COLUMN "rate" SET DATA TYPE DECIMAL(20,2),
DROP COLUMN "from",
DROP COLUMN "to";

ALTER TABLE "trm_rates" ADD CONSTRAINT "trm_rates_rate_check" CHECK ("rate" > 0),
ADD CONSTRAINT "trm_rates_valid_dates_check" CHECK ("valid_from_date" <= "valid_to_date"),
ADD CONSTRAINT "trm_rates_manual_date_check" CHECK ("source" = 'FETCHED' OR "valid_from_date" = "valid_to_date");
-- No date falls in two TRM rows in force; a superseded or voided row is out of force (R-2, AD-3).
ALTER TABLE "trm_rates" ADD CONSTRAINT "trm_rates_in_force_excl" EXCLUDE USING gist (daterange("valid_from_date", "valid_to_date", '[]') WITH &&) WHERE ("superseded_at" IS NULL AND "voided_at" IS NULL);

-- asset_prices: an asset's USD price on a date (FR-21, AD-13).
CREATE TABLE "asset_prices" (
    "id" TEXT NOT NULL,
    "asset_code" TEXT NOT NULL,
    "price_date" DATE NOT NULL,
    "usd_price" DECIMAL(38,18) NOT NULL,
    "source" "RateSource" NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "voided_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "asset_prices_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "asset_prices_usd_price_check" CHECK ("usd_price" > 0)
);

-- uvr_values: the COP value of one UVR on a date (FR-23, R-8, AD-13).
CREATE TABLE "uvr_values" (
    "id" TEXT NOT NULL,
    "value_date" DATE NOT NULL,
    "rate" DECIMAL(20,6) NOT NULL,
    "source" "RateSource" NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "voided_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "uvr_values_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "uvr_values_rate_check" CHECK ("rate" > 0)
);

-- holiday_overrides: the owner's added or removed public holiday on a date (FR-41, AD-8).
CREATE TABLE "holiday_overrides" (
    "id" TEXT NOT NULL,
    "override_date" DATE NOT NULL,
    "is_holiday" BOOLEAN NOT NULL,
    "source" "RateSource" NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "voided_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "holiday_overrides_pkey" PRIMARY KEY ("id")
);

-- budget_limits: owner-scoped limit rows per category and month, stored only where set or
-- confirmed (FR-33, AD-9).
CREATE TABLE "budget_limits" (
    "id" TEXT NOT NULL,
    "owner_id" TEXT NOT NULL,
    "category_id" TEXT NOT NULL,
    "month_date" DATE NOT NULL,
    "limit_centavos" BIGINT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "voided_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "budget_limits_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "budget_limits_limit_centavos_check" CHECK ("limit_centavos" BETWEEN -9999999999999 AND 9999999999999),
    CONSTRAINT "budget_limits_month_date_check" CHECK (EXTRACT(DAY FROM "month_date") = 1)
);
-- One live row per owner, category and month (AD-9), a partial index Prisma's schema cannot hold (AD-3).
CREATE UNIQUE INDEX "budget_limits_owner_id_category_id_month_date_key" ON "budget_limits"("owner_id", "category_id", "month_date") WHERE "voided_at" IS NULL;
ALTER TABLE "budget_limits" ADD CONSTRAINT "budget_limits_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "auth_user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "budget_limits" ADD CONSTRAINT "budget_limits_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Today's budget table (refused above while it holds a row) and its period enum go.
DROP TABLE "Budget";
DROP TYPE "BudgetPeriod";

-- The subscription records retire (refused above while they hold a row), and with them the
-- transactions' link, null on every row, and its mark.
ALTER TABLE "transactions" DROP COLUMN "subscription_id",
DROP COLUMN "is_subscription";
DROP TABLE "Subscription";

-- The precomputed forecast goes: the forecast is computed on request (AD-9).
DROP TABLE "CashFlowPoint";

COMMIT;
```

**Schema** (`prisma/schema.prisma`), probed with the SQL above: `enum RateSource { FETCHED MANUAL }` after `Confirmation`; `TrmRate` (`rate Decimal @db.Decimal(20, 2)`, `valid_from_date` and `valid_to_date` `DateTime @db.Date`, `source RateSource`, `superseded_at DateTime? @db.Timestamptz(3)`, `version`, `voided_at`, `created_at`, `transactions Transaction[]`, `@@map("trm_rates")`); `AssetPrice` (`usd_price Decimal @db.Decimal(38, 18)`), `UvrValue` (`rate Decimal @db.Decimal(20, 6)`) and `HolidayOverride` as the SQL; `BudgetLimit` (`owner User @relation(fields: [owner_id], references: [id])`, `category Category @relation(fields: [category_id], references: [id])`, `month_date DateTime @db.Date`, `limit_centavos BigInt`, `@@map("budget_limits")`, no `@@unique`, since the key is partial); `Transaction.trm` becomes `TrmRate?` (its `onDelete: Restrict` kept) and loses the three subscription fields; `Category.budgets` becomes `budget_limits BudgetLimit[]`; `User` gains `budgetLimits BudgetLimit[]`. A comment above each new model says what a row is, with its ids; `TrmRate`'s says when a row is in force and that the exclusion constraint lives in the migration.

**Int test** `lib/db/__tests__/rates-and-planning-tables-migration.int.test.ts` (fictional owner `int-owner-2-6-*`, "Valeria Prueba"; every expected value written out by hand):
- Conversion, in scratch schema `old_shape_2_6` after the earlier migrations: an owner, a USD account, rates `f-1` 4100.250000 on 2026-03-02 and `f-2` 4099.990000 on 2026-03-03, a USD transaction locked to `f-1` and marked `is_subscription`, an unmarked one, and a forecast point; then the migration. `trm_rates` holds `f-1` (`4100.25`, 2026-03-02 to 2026-03-02) and `f-2` (`4099.99`, 2026-03-03 to 2026-03-03), each `MANUAL`, version 1, not superseded or voided; the marked transaction keeps `trm_id` `f-1`, and `transactions_trm_id_fkey` references `trm_rates`; `subscription_id`, `is_subscription`, `"Budget"`, `"Subscription"`, `"CashFlowPoint"`, `"FxRate"` and `BudgetPeriod` are gone; `RateSource` holds `FETCHED` and `MANUAL`; the four rates tables have `source` NOT NULL and no `owner_id`, and `budget_limits` has `owner_id`.
- Refusals, each in its own kept scratch schema: a budget row, a subscription row, a EUR to COP rate, a USD to COP rate of 4100.125000, and one of 0 each fail the migration with SQLSTATE P0001; after the rollback, as `prisma migrate deploy` finds it, the old tables, the refused row, and no `RateSource` remain.
- Constraints, on the migrated `public` inside one transaction rolled back at the end, each case behind its own savepoint: an overlapping TRM in force (23P01 `trm_rates_in_force_excl`); the same row once the first is superseded, and once it is voided (accepted); a manual TRM over two dates (23514 `trm_rates_manual_date_check`); a fetched one over three dates (accepted); a range ending before it starts (23514 `trm_rates_valid_dates_check`); a rate of 0 (23514 `trm_rates_rate_check`); a TRM, price, UVR value, and override without a source (23502); a budget month on the 15th (23514 `budget_limits_month_date_check`); a second live limit for one owner, category, and month (23505); the same once the first is voided (accepted); a limit of 10.000.000.000.000 centavos (23514 `budget_limits_limit_centavos_check`); deleting a category that holds a limit (23503 or 23001); a price of 0 (23514 `asset_prices_usd_price_check`); a UVR value of 0 (23514 `uvr_values_rate_check`); a price of 0.000000000000000001 and a UVR value of 389.123456, each read back as the same text.
- `centavos-bound.int.test.ts`: the five columns `transactions.amount_centavos`, `transactions.cop_amount_centavos`, `opening_values.opening_balance_centavos`, `opening_values.cost_centavos`, `budget_limits.limit_centavos`.

**`deferred-work.md` entries** (appended, `source_spec` this spec): Story 2.14 proves again, with the real fictional seed, that the migrations apply cleanly to an empty database and the seed loads over them, the acceptance line this story proved on an empty database and on fictional rows in today's shape; the natural keys of prices, UVR values, and holiday overrides come with the commands of Stories 10.2, 6.4, and 14.5; each command storing a TRM, price, or UVR value refuses one past its column's scale (2, 18, 6 decimals), since Postgres rounds a `NUMERIC` value on write without an error (AD-13: fits its column's precision), Stories 6.1, 6.4, 10.2, and 10.3.

**Visible changes:** none on the old screens; the old JSON API's transactions drop `is_subscription` and `subscription_id`. No web platform guide applies (no dialog, form, or validation UI), and no motion changes.

## Verification

**Commands:**
- `pnpm typecheck`, `pnpm test:coverage`, `pnpm lint --max-warnings 5`, `pnpm build`: each exits 0; lint shows the five accepted warnings.
- Against `docker run --rm` of `postgres:17-alpine` with `TZ=America/Bogota` on `127.0.0.1:55432`: `pnpm exec prisma migrate deploy` (8 migrations), then `pnpm exec prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --exit-code` exits 0, then `pnpm test:int` passes, then `select extname from pg_extension` returns only `plpgsql`.
- `git status --short` and `git diff --stat`: only the ruled files changed.
