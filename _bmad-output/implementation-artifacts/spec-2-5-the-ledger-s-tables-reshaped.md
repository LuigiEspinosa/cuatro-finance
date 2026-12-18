---
title: "Story 2.5: The ledger's tables reshaped"
type: 'feature'
created: '2026-12-18'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: 'decbc1064ba748fc0a0fcad20f9cbb409977225c'
context: ['{project-root}/AGENTS.md']
---

<frozen-after-approval reason="human-owned intent: do not modify unless human renegotiates">

## Intent

**Problem:** The ledger's tables predate the plan. `"Account"` (model `BankAccount`) stores a balance that the old route rewrites after each transaction, scopes rows by `userId`, and keeps four bank sync columns; `"Transaction"` takes whatever currency the request names (the old form always sends COP), carries both a signed amount and a `type` that can disagree on direction, and has a one-sided `TRANSFER` type; no owned table carries a record version or a voided state; and `"Debt"` and `"Investment"` hold balances and terms in records that no shipped code writes. FR-5, FR-18, FR-20, FR-26, FR-65, AD-2, AD-3, AD-7, AD-9, AD-10, AD-13 and addendum 3.6 require owner-scoped, versioned, voidable tables whose balances are computed from the ledger.

**Approach:** One migration converts `"Account"` and `"Transaction"` in place into `accounts` and `transactions`, carries each account's stored balance less its transactions' sum as an opening value marked `MIGRATION`, gives each transaction its account's currency, a direction with a magnitude, a source and a kind, adds `opening_values`, `account_terms` and `transfers`, removes the stored balance and bank sync columns, and retires `"Debt"` and `"Investment"`. `lib/db` gains the ledger's one balance query, which the old screens and the old API read; lint takes the owner's coercion ruling and loses the two repository exclusions.

## Boundaries & Constraints

**Always:** The migration converts in place inside one `BEGIN`/`COMMIT`, and every account's balance after it equals its stored balance before; a refusal leaves every table as it was. Every expected money value in a test is computed outside the code, and the test says how (NFR-10); every name and number is fictional. A `NUMERIC` value crosses `lib/db` as a string (AD-13), so no Prisma Decimal leaves it. New lint entries at `error`, in every tree's complete list as Story 2.2 builds them, each proven in each tree by the lint test; the five accepted warnings stay and `--max-warnings 5` does not change. NFR-10's coverage thresholds hold. Migrations and int tests run only against a throwaway `docker run --rm` container from `postgres:17-alpine` (`TZ=America/Bogota`), or CI's service. No dash or emoji in any file, the migration and lint messages included.

**Never:** A dependency, a pnpm setting, a `minimumReleaseAgeExclude` entry, or an edit to `package.json` or `pnpm-lock.yaml`. An `eslint-disable` comment or a new lint exclusion. Story 2.6's tables reshaped (`FxRate`, `Budget`, `Subscription`, `CashFlowPoint`), beyond the back relation `FxRate` gains for the TRM key; `Category` or better-auth's tables changed, beyond the back relations `User` gains. `runWrite`, the guard, command schemas, archive, cuota purchases, statement entries, grants, import batches, the cleared balance query, a TRM conversion of a balance, crypto buys, sells or fees, or term columns beyond the EA rate and the payment due day. Edits to the old screens beyond the Tasks. Edits to `epic-2-context.md` or to existing `deferred-work.md` entries. Writing outside the ruled file list. A push.

**Decisions (owner, 2026-12-18, before planning):**
- Lint, Story 2.4's coercion entry: refuse `.toNumber()` anywhere outside `lib/money`, since every decimal.js value here is money, a quantity, a rate, or a price; and refuse `Number()`, `new Number()`, `parseFloat()`, and `parseInt()` when a money name sits anywhere inside the argument, as in `Number(fromCentavos(balance))`.
- Git, for this run: one local commit with a Conventional Commit subject and no push; the orchestrator pushes and watches CI. The story stays at review in `sprint-status.yaml`, and nothing else in that file changes.

**Decisions (owner, 2026-12-18, at the plan checkpoint, each as recommended):**
- The spec stays whole.
- Debt and investment rows are refused: the migration stops while `"Debt"` or `"Investment"` holds a row, its header's check counts them, and the owner converts any by hand; both tables retire with `DebType`.
- The domain account model is `FinancialAccount`, on `accounts`.
- Each carried balance is an opening value with the source `MIGRATION`, in force, a source no command writes.
- `lib/db/accounts.ts` attaches to every account it returns a `balance_centavos` from the ledger's balance query, so the old screens and the old API read balances unchanged.
- The account card's sync dot and its label are removed.
- The subscription link on transactions (`subscription_id`, `is_subscription`) stays for Story 2.6.
- The two coercion selectors also apply in the old currency display.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Kept balance | an account storing 5.000.000 centavos whose transactions net 610.000 | the balance query returns 5.000.000; one opening value of 4.390.000, source `MIGRATION`, `IN_FORCE`, dated the earlier of its Bogota creation date and the day before its earliest transaction | N/A |
| Even and empty accounts | a stored balance equal to its transactions' sum; an account with no transaction, created 2026-03-02 04:30 UTC | opening values of 0, the second dated 2026-03-01 | N/A |
| Direction | CREDIT 1.000.000; DEBIT 250.000; DEBIT minus 30.000; CREDIT minus 20.000; TRANSFER 100.000; DEBIT 0 | CREDIT 1.000.000; DEBIT 250.000; CREDIT 30.000; DEBIT 20.000; DEBIT 100.000; DEBIT 0 | N/A |
| Currency | a transaction labelled USD on a COP account; a new transaction from the old form on a USD account | COP; USD | a currency other than its account's refused by `transactions_account_id_currency_fkey` |
| Account currency | the currency of an account that has transactions changed | refused (FR-5) | SQLSTATE 23503 |
| Debt or investment row | a kept database holding one | the migration fails as a whole and every table stays as it was | `prisma migrate resolve --rolled-back 20261218150000_ledger_tables` before a retry |
| Transfer | a side missing; both sides one transaction; a side already used | refused (FR-26) | 23502; 23514 `transfers_sides_check`; 23505 |
| Adjustment | kind `ADJUSTMENT` without a confirmation state; kind `STANDARD` with one | refused | 23514 `transactions_confirmation_check` |
| Balance predicate | opening value 1.000.000 in force; credit 500.000; debit 200.000; voided debit 50.000; `AWAITING_AMOUNT` credit 70.000; awaiting adjustment credit 30.000; in-force adjustment debit 10.000 | 1.290.000 | N/A |
| Aggregate at the bound | 20.000 credits of 9.999.999.999.999 | 199.999.999.999.980.000 | N/A |
| UVR as text | `uvr_balance` 99999999999999.999999 written and read | the same text | N/A |
| Old forms | an amount below zero; type `TRANSFER` | 400 with the schema's reason | N/A |

</frozen-after-approval>

## Code Map

- `prisma/schema.prisma` (286 lines): enums L18 to L63 (`Currency`, `AccountType`, `TransactionType`, `BudgetPeriod`, `DebType`, `SyncMethod`); `BankAccount` L67 to L89 on `"Account"` (`userId`, `currency` default COP, `balance_centavos` L75, `belvo_account_id`, `belvo_link_token`, `sync_method`, `last_synced_at` L76 to L79, `is_afc`, `is_uvr_mortgage`, `uvr_balance` NUMERIC(20,6) L82); `Transaction` L101 to L124 (`currency` default COP L106, `cop_rate` L107, `type` L113, `external_id` L116 with `@@unique([account_id, external_id])` L123); `Debt` L140 to L155; `Investment` L157 to L168; `FxRate` L170; `Subscription` L180; better-auth's models L209 to L286 (`User.bankAccounts` L221).
- `prisma/migrations/`: six migrations, the last `20261204043216_centavos_bound`. Names the reshape renames: `Account_pkey`, `Account_userId_fkey`, `Account_userId_idx`, `Transaction_pkey`, `Transaction_category_id_fkey`, `Transaction_subscription_id_fkey`, `Transaction_amount_centavos_check`, `Transaction_cop_amount_centavos_check`; dropped: `Transaction_account_id_fkey`, `Transaction_account_id_external_id_key` (with its column), and every CHECK on a dropped column. Prisma's own diff drops and recreates every reshaped table, so the SQL is hand-written.
- `lib/db.ts`: `toDateColumn` and `fromDateColumn` L17 to L19, reused; no edit.
- `lib/db/accounts.ts` (70 lines): `listAccounts`, `findAccount` (throws `NOT_FOUND`), `createAccount`, `updateAccount`, `deleteAccount` on `db.bankAccount` by `userId`; builds `Prisma.Decimal` for `uvr_balance`; imports `lib/validators` types, which is why Story 2.2 excludes it.
- `lib/db/transactions.ts` (47 lines): `Transaction` type L7 and `fromColumns` L9 (the AD-8 pattern to follow), `listTransactions` L11 to L27, `createTransaction` L29 to L47 (currency and type from the request); imports `../validators/transactions`.
- `lib/db/debts.ts`, `lib/db/investments.ts`: three-line stubs with no importer.
- `lib/validators/accounts.ts`: `CreateAccountSchema` L10 to L31 (`balance_centavos` L24, the old form's starting balance); `UpdateAccountSchema` L33. `lib/validators/transactions.ts`: the centavos regex L6, `currency` L12, `type` L14; tested by `lib/__tests__/transaction-validator.test.ts` (21 lines).
- `app/api/accounts/[id]/transactions/route.ts`: imports L3 to L6, `findAccount` L38, `createTransaction` L49, the stored balance write L51 to L55. `app/api/accounts/[id]/route.ts` L4 imports `listTransactions`. `app/api/accounts/route.ts` passes `parsed.data` to `createAccount` (no edit). `lib/api-auth.ts` `jsonResponse` serializes a bigint as text.
- `app/(app)/accounts/[id]/page.tsx`: L6 imports `listTransactions`; reads `account.balance_centavos` L56 and `account.uvr_balance.toString()` L67, which still compiles on text. `app/(app)/dashboard/page.tsx` L15 sums `balance_centavos` (no edit). `AddAccountModal.tsx` L76 to L93 posts `balance_centavos` as the starting balance and `AddTransactionModal.tsx` L64 to L74 posts `currency: "COP"` and `type` (no edit to either).
- Type importers of `BankAccount`: `AccountsClient.tsx` L5, L11; `[id]/AccountDetailClient.tsx` L4, L13 (and `Transaction` from `@/lib/db/transactions` L6); `[id]/EditAccountModal.tsx` L8, L28; `AccountCard.tsx` L9, L12; `AccountCard.stories.tsx` L3 (with `decimal.js` L4).
- `components/molecules/AccountCard/AccountCard.tsx` (client): sync helpers L17 to L44, `rtf` L46, `now` L52, sync label L59 to L65, `SyncDot` L72, label L105. `TransactionRow.tsx` reads only fields that stay (no edit); `TransactionRow.stories.tsx` fixture L12 to L29, `type` L40.
- `eslint.config.mjs`: `money` L17; the coercion entry L53 to L57; `moneyLayer` L128 and `moneyExempt` L129 to L132; `layerExclusions` L249 to L266 (the two repository lines L263, L264); `treeBlocks` L269 to L303 (every tree but `lib/money` takes `moneySelectors`); base blocks L327 to L341 (the money layer block L332 to L336 serves both exempt paths).
- `__tests__/lint-rules.test.ts`: `coerce` L20, `known` L44, the per-tree `coercion` snippet L69, `governed()` L80 to L98, `outside` L231 to L281 (L236 names the excluded repository), `coercions` L343 to L355, its test L420 to L422 (5 reports), the names test L428 to L432.
- Int tests: `lib/db/__tests__/transactions.int.test.ts` (67 lines; `db.bankAccount`, `userId`, raw `"Transaction"`); `centavos-bound.int.test.ts` (columns L10 to L22, the bound case on `"Account".balance_centavos` L50 to L76; the kept case L78 to L108 replays only earlier migrations); `bogota-dates-migration.int.test.ts` replays named earlier migrations (no edit); `__tests__/throwaway-database.ts` refuses a database holding an owner.
- `vitest.config.ts` counts `lib/<module>/**` at 80 percent and not `lib/db`, so the query lives in `lib/db` under int tests; no edit. `.github/workflows/ci.yml` L60 to L64: deploy, drift, `pnpm test:int`; no edit.
- Probed on a throwaway `postgres:17-alpine` (`TZ=America/Bogota`, Prisma 7.6.0), with the decisions above: the migration in Design Notes applies after the six, and the drift check against the schema in Design Notes reports no difference; replayed in a scratch schema over the fictional old rows of the matrix, every balance after equals its stored balance before (minus 85.000.000, 5.000.000, 0, 700.000, 12.345) and each opening value matches the hand computation; the pre-deploy check counts each case; a debt row fails the migration and leaves every old table and column; each constraint in the matrix refuses its case. Lint with only the two ruled selectors reports nothing in the 104 shipped files; snippets report 9 coercions and 5 `toNumber` calls, and `Number(count)`, `parseInt(page, 10)`, `new Number(count)`, `Number.isInteger(balance)` stay quiet. `Prisma.sql` exposes `text` with `$n` placeholders and `values`, so a `pg` client runs the repository's own query.

## Tasks & Acceptance

**Execution:**
- [x] `prisma/schema.prisma`: the models and enums in Design Notes.
- [x] `prisma/migrations/20261218150000_ledger_tables/migration.sql`: the SQL in Design Notes.
- [x] `lib/db/ledger.ts` (`git mv` of `lib/db/transactions.ts`): `Transaction`, `listTransactions` as today, `createTransaction(account, data)`, `balanceQuery`, `balances` (Design Notes); no `lib/validators` import.
- [x] `lib/db/accounts.ts`: rewritten as in Design Notes; no `lib/validators` import and no `Prisma.Decimal`.
- [x] `lib/db/debts.ts`, `lib/db/investments.ts`: deleted.
- [x] `lib/validators/accounts.ts`: the update schema takes every create field but the starting balance (FR-5: a balance changes only through transactions). `lib/validators/transactions.ts`: no `currency`; `type` is `DEBIT` or `CREDIT`; the amount is a whole number of centavos without a sign.
- [x] `app/api/accounts/[id]/transactions/route.ts`: imports from `@/lib/db/ledger`; `createTransaction(account, { ...parsed.data, direction: parsed.data.type })`; the balance write and the `lib/money` import go. `app/api/accounts/[id]/route.ts`, `app/(app)/accounts/[id]/page.tsx`: the import path.
- [x] `AccountsClient.tsx`, `AccountDetailClient.tsx`, `EditAccountModal.tsx`, `AccountCard.tsx`: the account type from `@/lib/db/accounts` (and `Transaction` from `@/lib/db/ledger`); `AccountCard.tsx` loses its sync dot and label.
- [x] `AccountCard.stories.tsx`, `TransactionRow.stories.tsx`: fixtures in the new shape (a magnitude with its direction, `uvr_balance` as text, no sync fields); nothing else changes.
- [x] `eslint.config.mjs` and `__tests__/lint-rules.test.ts`: Design Notes.
- [x] Tests: `lib/db/__tests__/ledger.int.test.ts` (`git mv` of `transactions.int.test.ts`), `accounts.int.test.ts`, `ledger-tables-migration.int.test.ts`, `centavos-bound.int.test.ts`, `lib/__tests__/transaction-validator.test.ts` (Design Notes).
- [ ] Main session, not delegated: the gates, `prisma migrate deploy`, the drift check and `pnpm test:int` against the throwaway container, the `deferred-work.md` entries in Design Notes, the Security sweep, `sprint-status.yaml`, the local commit.

**Acceptance Criteria:**
- Given the final tree, when `pnpm typecheck`, `pnpm test:coverage`, `pnpm lint --max-warnings 5` and `pnpm build` run, then each exits 0, lint reports exactly the five accepted warnings, and every NFR-10 threshold holds.
- Given a fresh throwaway database, when `prisma migrate deploy`, the drift check and `pnpm test:int` run, then seven migrations apply, the drift check finds no difference, and every int test passes.
- Given each governed tree, when the lint test feeds it a `toNumber` call and a coercion, then each reports with its message outside `lib/money` and stays quiet inside it, the old currency display included.
- Given `git diff --stat` and `git status`, then only the ruled files changed, `lib/db/accounts.ts` and `lib/db/ledger.ts` lint under the `lib/db` tree with no exclusion, and `package.json` and `pnpm-lock.yaml` are untouched.

## Implementation Notes

- Dispatch (one subagent, every task but the main session's): the files changed are the ruled list; `package.json`, `pnpm-lock.yaml` and `lib/db.ts` are untouched, and the migration equals the SQL in Design Notes byte for byte. Its choices where the spec was silent: the account card's footer renders only for an AFC account, since without the sync label it would be an empty block; `ledger-tables-migration.int.test.ts` also proves that an account without transactions may change its currency; `accounts.int.test.ts` also proves that `updateAccount` passes UVR text through.
- Main session, after the diff review: `__tests__/throwaway-database.test.ts` L8 named `transactions.int.test.ts`, which this story renames, as the home of the owner case; it now names `ledger.int.test.ts`. Matrix audit: the refusal case covered a debt row only, so a check reading `"Debt"` alone would have passed; it now runs once for a debt row and once for an investment row. Every other row has a passing test: kept, even and empty balances, direction, currency, account currency, transfer and adjustment in `ledger-tables-migration.int.test.ts`; the balance predicate, the aggregate at the bound and a USD account's currency in `ledger.int.test.ts`; UVR as text in `accounts.int.test.ts`; the old forms' refusals in `transaction-validator.test.ts`.
- Final tree, main session: `pnpm typecheck` 0; `pnpm test:coverage` 0 (9 files, 597 tests; `lib/money.ts`, `lib/core` and `lib/rates` at 100 percent); `pnpm lint --max-warnings 5` 0 (0 errors, the five accepted warnings); `pnpm build` 0 (the 8 expected `BetterAuthError` lines). On a fresh `postgres:17-alpine` with `TZ=America/Bogota`: `prisma migrate deploy` 0 (7 migrations), the drift check 0 ("No difference detected"), `pnpm test:int` 0 (6 files, 26 tests, each listed as passed), and the database holds no owner and no scratch schema afterwards.
- Review pass 1 patches (step-03 subagent, re-engaged; its edits stayed inside the ruled files and the new `lib/__tests__/account-validator.test.ts`): the replay's scratch session runs in UTC and asserts it, so a-empty and a-synced prove the explicit Bogota conversion; the constraint case also refuses an opening value holding both forms, an EA rate of 100.0001 and a due day of 32, and a third kept database whose carried balance passes the bound fails the migration as a whole; a second balance case holds voided, awaiting and rejected opening values, a rejected adjustment, and RATE_PENDING and AWAITING_SPLIT transactions (1.017.000.000, computed outside the code); `createAccount` runs with only `Date` fixed at 2026-03-11T02:00:00Z and must date its opening value 2026-03-10; another owner's account is refused by `findAccount` and left out of `listAccounts`; a lint case at `lib/db/accounts.ts` expects the lib/db tree's report; the toNumber selector matches the member, so `d.toNumber.call(d)` is refused (6 reports); `moneyExempt` is inlined; the update schema and `updateAccount` take no currency (AD-13), proven by the new test; the three validator type exports without an importer are gone; the card's two rows are `flex items-center`. Final tree, main session: `pnpm typecheck` 0; `pnpm test:coverage` 0 (10 files, 599 tests; `lib/money.ts`, `lib/core` and `lib/rates` at 100 percent); `pnpm lint --max-warnings 5` 0 (0 errors, the five accepted warnings); `pnpm build` 0 (8 `BetterAuthError` lines); on a fresh `postgres:17-alpine` with `TZ=America/Bogota`, `prisma migrate deploy` 0 (7 migrations), the drift check 0 ("No difference detected"), `pnpm test:int` 0 (6 files, 30 tests, each listed as passed), no owner or scratch schema left. Eleven `deferred-work.md` entries record the deferred rows, two of them pre-existing security findings tracked privately.
- After the push (rebased onto the dependency sweep, so Prisma 7.10.1 and vitest 4.1.12): CI's integration job on `postgres:18-trixie` applied the seven migrations and found no drift, then failed one assertion. PostgreSQL 18 reports the FR-5 refusal of an account's currency change, an `ON UPDATE RESTRICT` action, as SQLSTATE 23001 (`restrict_violation`), where 17 reports 23503, the code the I/O matrix names. The refusal holds on both, so the replay test now accepts either code for that constraint.

## Spec Change Log

## Review Triage Log

Pass 1 (2026-12-18). Layers: blind-hunter, edge-case-hunter, verification-gap, ponytail-review, ecc-verification-loop (READY), emil-review-animations (Approve), security-audit (no confirmed security finding). No intent_gap or bad_spec, so no loopback; the step-03 subagent applied the patches. Each claim acted on was first confirmed against the code, and the reply serialization and the settings reset were reproduced.

| # | Layer | Finding | Verdict | Evidence | Route |
|---|-------|---------|---------|----------|-------|
| 1 | blind-hunter | Every debit renders as income in the old transaction row | medium | The row prints `amount_centavos` with its sign and colour, and amounts are now magnitudes; debits typed through the old form already printed a plus, and the frozen boundary keeps the old row unedited, so the story that rebuilds Movimientos takes the sign from the direction. | defer |
| 2 | blind-hunter | The old transactions route fails on its own reply | medium | Reproduced: `Response.json` throws on a bigint, so a saved transaction answers 500 and a list holding rows fails; the reply predates this story, which left it as it was. | defer |
| 3 | blind-hunter | No rule ties a transaction to its account's opening date | false | AD-9's predicate counts every live transaction whatever its date; a date on or before the opening is the owner's choice through Story 3.8's acknowledgement (FR-11, FR-18), import skips such rows (AD-11), and the migration places every old transaction after its opening date. | reject |
| 4 | blind-hunter | The replay's Bogota session hides a cast in the session's zone | medium | As 38. | patch |
| 5 | blind-hunter | `cop_amount_centavos` keeps its old sign, and a relabelled row keeps its COP value | low | No commit ever wrote the column (only the schema, a fixture and the bound CHECK name it), so any value was made by hand; normalizing it adds a guard for a row no path produced. | reject |
| 6 | blind-hunter | Rows with an external id take the source MANUAL | low | No commit in the repository's history writes `external_id`, so such a row was made outside the app, and the header's check counts it before deploying. | reject |
| 7 | blind-hunter | The lossy conversions leave no trace | low | TRANSFER to DEBIT, the relabel and the flip are the owner's ruled mapping (the matrix's Direction and Currency rows), and the header's check counts each before deploying. | reject |
| 8 | blind-hunter | No key ties a row's owner to its account's, or a transfer's sides to their directions | low | Every writer takes a child row's owner from its account, AD-3's one owner constraint rules a mismatch out once it lands, and Story 6.3's transfer command checks the sides; a key adds a constraint for a state no path produces. The constraint test pairs two existing rows only to prove the side columns. | reject |
| 9 | blind-hunter | Three new constraints and the header's third refusal have no test | medium | Confirmed by reading the constraint case: the form, EA rate and due day checks now each refuse a row, and a kept database whose carried balance passes the bound now fails the migration as a whole. | patch |
| 10 | blind-hunter | Nothing limits an account to one opening value in force | low | Real: the balance query adds every opening value in force; the commands that write opening values hold the rule, as Design Notes planned. | defer |
| 11 | blind-hunter | The balance query test leaves out the cases its name promises | medium | As 39. | patch |
| 12 | blind-hunter | The validators do not bound amounts or UVR text to their columns | low | Unchanged by this story; Story 2.8's command schemas parse amounts with `parseAmount` (A-14), Story 6.4 validates the UVR balance (FR-23), and the frozen boundary keeps command schemas out of this story. | reject |
| 13 | blind-hunter | A currency change has no handled path | low | Reachable only through a direct update request, since the old edit form sends name and institution; AD-13 says no command changes an account's currency, so the update schema and `updateAccount` no longer take one, and a test proves the schema drops it. | patch |
| 14 | blind-hunter | pre-existing security finding, tracked privately | tracked privately | details in the local assessment | defer |
| 15 | blind-hunter | `listTransactions` lists rows the balance leaves out | false | No path in this tree voids a transaction, leaves one awaiting an amount, or writes an adjustment; the feed's filters arrive in Epic 11. | reject |
| 16 | blind-hunter | Paging by date drops rows sharing a date, and the cursor is parsed with `new Date` | low | Unchanged by this story, which kept `listTransactions`' paging; Story 2.9's stable lists (AD-12) replace it. | defer |
| 17 | blind-hunter | `findAccount` computes every balance to return one | low | One owner with a few accounts, and the query ran the 20.000-row bound case at once; an account filter adds a parameter for no measured cost. | reject |
| 18 | blind-hunter | Story fixtures keep values from before the privacy rule | medium | Pre-existing lines that this story leaves unchanged in files it edits; the owner rules on making them fictional. | defer |
| 19 | blind-hunter | `toNumber` through `.call` passes the rule | low | The ruling covers every `toNumber` use, so the selector now matches the member, and the snippet adds `d.toNumber.call(d)`. | patch |
| 20 | blind-hunter | `Number` and `parseFloat` passed as callbacks pass the rule | low | `amounts.map(Number)` holds no argument, outside the ruling's words, so a wider rule needs a ruling; no shipped code uses it. | defer |
| 21 | blind-hunter | Sprint status reads in-progress during review | false | The skill moves the story to review at its last step, before the commit. | reject |
| 22 | edge-case-hunter | The edit form clears the AFC and UVR mortgage settings | high | Reproduced on zod 4.3.6: the update schema fills both `.default(false)` values when the form leaves them out, so a rename sets both false, against FR-12; the schema behaved the same before this story, and the frozen boundary keeps the old screens' behavior. | defer |
| 23 | edge-case-hunter | A currency change on an account with transactions answers 500 | low | As 13. | patch |
| 24 | edge-case-hunter | A currency change on an account without transactions relabels its opening balance | low | As 13; before this story the stored balance was relabelled the same way. | patch |
| 25 | edge-case-hunter | A transaction on or before the opening date counts twice | false | As 3. | reject |
| 26 | edge-case-hunter | A crypto opening value's quantity adds nothing to the balance | low | No code writes the quantity form before Story 10.1, whose cost chain (AD-9) computes a crypto holding. | reject |
| 27 | edge-case-hunter | The transaction list holds rows the balance ignores | false | As 15. | reject |
| 28 | edge-case-hunter | A voided account is still listed and counted | false | No path in this tree sets `voided_at` on an account; the undo engine (Epic 8), which first voids a record, brings AD-10's active filter. | reject |
| 29 | edge-case-hunter | A row whose owner differs from its account's drops out of every balance | low | As 8. | reject |
| 30 | edge-case-hunter | A transaction can be one transfer's to side and another's from side | low | Real: AD-3's constraint binds each side column alone; Story 6.3's command refuses a transaction already in a transfer, as Design Notes planned. | defer |
| 31 | edge-case-hunter | `cop_amount_centavos` keeps a sign or a stale value | low | As 5. | reject |
| 32 | edge-case-hunter | A UVR balance past its scale rounds or answers 500 | low | As 12. | reject |
| 33 | edge-case-hunter | An amount past the bound answers 500 | low | As 12. | reject |
| 34 | edge-case-hunter | The old transactions route fails on its own reply | medium | As 2. | defer |
| 35 | edge-case-hunter | `toNumber` through `.call`, `.apply`, `.bind` or destructuring passes | low | As 19 for the member forms; destructuring stays with review. | patch |
| 36 | edge-case-hunter | Every debit renders as a green plus | medium | As 1. | defer |
| 37 | edge-case-hunter | Three validator type exports have no importer | low | Verified by search; deleted. | patch |
| 38 | verification-gap | The replay's Bogota session cannot tell the explicit conversion from a session cast | medium | Filed with its reasoning: in a Bogota session `created_at::date` gives the same dates; the session now runs in UTC and asserts it. | patch |
| 39 | verification-gap | The balance predicate case decides none of the opening value conditions, the pending states or a rejected adjustment | medium | Filed with its demonstration: dropping any of those conditions keeps every total; a second case on its own account now holds them. | patch |
| 40 | verification-gap | `createAccount`'s Bogota date is checked only in the Bogota evening | medium | Filed with its demonstration: a UTC date would pass outside 19:00 to 24:00 Bogota; `Date` is now fixed at 2026-03-11T02:00:00Z and the date must be 2026-03-10. | patch |
| 41 | verification-gap | No lint case keeps `lib/db/accounts.ts` out of the exclusions | low | Filed with its demonstration: restoring its line kept every test green; a case at that path now expects the lib/db tree's report. | patch |
| 42 | verification-gap | No test proves the accounts repository's reads stay with their owner (AD-2) | medium | Filed with its demonstration: every test passed without the owner condition; another owner's account is now refused by `findAccount` and left out of `listAccounts`. | patch |
| 43 | verification-gap | The edit form clears the AFC and UVR mortgage settings | high | As 22. | defer |
| 44 | verification-gap | The transaction row shows every row as a credit | medium | As 1. | defer |
| 45 | ponytail-review | Two validator files export types with no importer | low | As 37. | patch |
| 46 | ponytail-review | The replay test writes one tables query twice | low | Two readable queries in a test file; a helper trims test lines, not the change. | reject |
| 47 | ponytail-review | `moneyExempt` has one use left | low | Inlined into the block's `ignores`. | patch |
| 48 | ecc-verification-loop | An update changing an account's currency answers 500 | low | As 13. | patch |
| 49 | ecc-verification-loop | Renaming an account clears its settings | high | As 22. | defer |
| 50 | ecc-verification-loop | Debits print as income | medium | As 1. | defer |
| 51 | ecc-verification-loop | A backdated transaction lands before a new account's opening date | false | As 3. | reject |
| 52 | ecc-verification-loop | Fixtures keep values from before the privacy rule | medium | As 18. | defer |
| 53 | emil-review-animations | The transaction row takes its sign from the amount | medium | As 1. | defer |
| 54 | emil-review-animations | The card's rows keep spacing classes for removed siblings | low | Both rows are now `flex items-center`, keeping their wrappers. | patch |
| 55 | security-audit | Revoke at the provider any bank link the migration drops | maybe-false | Settled by data: the header check's bank sync line counts such accounts, and none of the repository's code talks to the provider; medium, unverified, if a kept row holds a live link. | defer |
| 56 | security-audit | Renaming an account clears its settings | high | As 22. | defer |
| 57 | security-audit | Adding a transaction saves the row, then answers 500 | medium | As 2. | defer |
| 58 | security-audit | Old COP values keep their sign | low | As 5. | reject |
| 59 | security-audit | Zero and oversized amounts | low | As 12; the old schema accepted a zero amount before this story too. | reject |
| 60 | security-audit | UVR values round on write | low | As 12. | reject |
| 61 | security-audit | FR-5's type rule | low | Unchanged by this story; Story 3.9 shows an account's type as text once it has transactions (FR-5). | reject |
| 62 | security-audit | A currency change relabels the opening balance | low | As 13. | patch |
| 63 | security-audit | pre-existing security finding, tracked privately | tracked privately | details in the local assessment | defer |
| 64 | security-audit | pre-existing security finding, tracked privately | tracked privately | details in the local assessment | defer |
| 65 | security-audit | A child row's owner is not held by a key | low | As 8. | reject |
| 66 | security-audit | The paging cursor is parsed with `new Date` | low | As 16. | defer |
| 67 | security-audit | Fixtures keep values from before the privacy rule | medium | As 18. | defer |

## Design Notes

**Tables** (Structural Seed: the accounts module owns `accounts`, `opening_values`, `account_terms`; the ledger owns `transactions`, `transfers`; Story 2.6 reshapes `FxRate`, `Budget`, `Subscription`, `CashFlowPoint`; Story 9.1 owns `Category`). Every table below carries `owner_id` (foreign key to `auth_user`), `version INTEGER NOT NULL DEFAULT 1` and `voided_at TIMESTAMPTZ(3)`. Models PascalCase on snake case plural tables through `@@map`; new enums `Direction` (`DEBIT`, `CREDIT`), `Source` (`MANUAL`, `GRANT`, `IMPORT`, `MIGRATION`), `TransactionKind` (`STANDARD`, `ADJUSTMENT`), `TransactionState` (`RATE_PENDING`, `AWAITING_AMOUNT`, `AWAITING_SPLIT`), `Confirmation` (`AWAITING`, `IN_FORCE`, `REJECTED`); `TransactionType`, `DebType` and `SyncMethod` go; `Currency`, `AccountType` and `BudgetPeriod` stay.
- `accounts` (model `FinancialAccount`, from `"Account"`): `userId` renamed `owner_id` (cascade kept); `name`, `institution`, `type`, `currency` (its default dropped), `is_afc`, `is_uvr_mortgage`, `uvr_balance` (Story 6.4 settles the UVR fields), `created_at`, `updated_at` kept; `@@unique([id, currency])`, the target of each transaction's key. Dropped: `balance_centavos` (carried into its opening value first), `belvo_account_id`, `belvo_link_token`, `sync_method`, `last_synced_at` (lost: the bank link id, the encrypted link token, the sync method, the last sync instant).
- `transactions` (model `Transaction`, from `"Transaction"`): `id`, `account_id`, `description`, `merchant_name`, `category_id`, `transaction_date`, `imported_at`, `is_duplicate`, `notes`, `cop_amount_centavos` kept; `subscription_id` and `is_subscription` kept for Story 2.6; `currency` without a default and set to its account's, under `FOREIGN KEY (account_id, currency) REFERENCES accounts (id, currency) ON DELETE RESTRICT ON UPDATE RESTRICT`, so no row holds another currency and an account with transactions keeps its currency (FR-5, FR-20); `type` becomes `direction` and `amount_centavos` a magnitude (`>= 0`); new `kind` (`STANDARD` for every old row), `source` (`MANUAL` for every old row: the app's form was its only entry), `state` (`TransactionState`, null for every old row), `trm_id` (foreign key to `"FxRate"`, `ON DELETE RESTRICT`), and FR-65's confirmation columns for an adjustment: `confirmation`, `entered_against_version`, `confirmed_by_id` (foreign key to `auth_user`), `confirmed_at`, with `CHECK ((kind = 'ADJUSTMENT') = (confirmation IS NOT NULL))`; `source` is the adjustment's provenance and `description` its reason (FR-18). `@@index([account_id])` replaces the dropped external id index. Dropped: `cop_rate` (lost: the locked rate value; the COP value stays, and Story 6.2 locks through `trm_id`), `external_id` with its unique index (lost: the old Belvo or import key). `trm_id` points at today's rates table; Story 2.6 reshapes `"FxRate"` into TRM rows by validity range, and the key follows the table when it is altered in place, or Story 2.6 points it at the new table. No row references a rate before Story 6.2 locks one, so Story 2.6 is free in either case.
- `opening_values` (model `OpeningValue`, new): `account_id` (cascade), `opening_date DATE`, `opening_balance_centavos` (signed: the balance at the end of the opening date, a liability's starting debt as its negative), `quantity NUMERIC(38,18)` and `cost_centavos` (a crypto account's opening quantity and COP cost, FR-21, written from Story 10.1), FR-65's `source`, `confirmation`, `entered_against_version`, `confirmed_by_id`, `confirmed_at`, `created_at`; `CHECK` that a row holds an opening balance or a quantity with its cost, never both.
- `account_terms` (model `AccountTerms`, new): `account_id` (cascade), `effective_date DATE`, `ea_rate NUMERIC(7,4)` (0 to 100, A-14), `payment_due_day SMALLINT` (1 to 31), FR-65's columns, `created_at`. Stories 10.4 and 10.6 add their other terms.
- `transfers` (model `Transfer`, new): `from_transaction_id` and `to_transaction_id`, each `NOT NULL`, unique and a foreign key to `transactions`, with `CHECK (from_transaction_id <> to_transaction_id)` (AD-3), `created_at`. Story 6.3 adds the implied rate.
- `"Debt"` and `"Investment"` retire with `DebType`, refused while either holds a row.

**Migration** `20261218150000_ledger_tables`, as probed:

```sql
-- Story 2.5: the ledger's tables reshaped, converted in place (AD-2, AD-3, AD-7, AD-9, AD-10, AD-13).
-- Every account keeps its balance: its stored balance less the sum of its transactions becomes its
-- opening value, marked with the source MIGRATION, so the balance query returns the stored balance.
--
-- Before deploying to a kept database, run this read only check; each line counts what the migration
-- refuses, carries, changes, or drops:
--   SELECT 'debt rows, refused', count(*) FROM "Debt"
--   UNION ALL SELECT 'investment rows, refused', count(*) FROM "Investment"
--   UNION ALL SELECT 'accounts whose opening value would pass the bound, refused', count(*) FROM (SELECT a.id FROM "Account" a LEFT JOIN "Transaction" t ON t.account_id = a.id GROUP BY a.id HAVING abs(a.balance_centavos - coalesce(sum(CASE WHEN t.type = 'CREDIT' THEN t.amount_centavos ELSE -t.amount_centavos END), 0)) > 9999999999999) x
--   UNION ALL SELECT 'accounts whose stored balance differs from their transactions, carried', count(*) FROM (SELECT a.id FROM "Account" a LEFT JOIN "Transaction" t ON t.account_id = a.id GROUP BY a.id HAVING a.balance_centavos <> coalesce(sum(CASE WHEN t.type = 'CREDIT' THEN t.amount_centavos ELSE -t.amount_centavos END), 0)) x
--   UNION ALL SELECT 'transactions in another currency than their account, relabelled', count(*) FROM "Transaction" t JOIN "Account" a ON a.id = t.account_id WHERE t.currency <> a.currency
--   UNION ALL SELECT 'transactions with a negative amount, direction flipped', count(*) FROM "Transaction" WHERE amount_centavos < 0
--   UNION ALL SELECT 'TRANSFER transactions, become debits', count(*) FROM "Transaction" WHERE type = 'TRANSFER'
--   UNION ALL SELECT 'transactions with an external id, dropped', count(*) FROM "Transaction" WHERE external_id IS NOT NULL
--   UNION ALL SELECT 'transactions with a locked rate, rate dropped', count(*) FROM "Transaction" WHERE cop_rate IS NOT NULL
--   UNION ALL SELECT 'accounts with a bank sync value, dropped', count(*) FROM "Account" WHERE belvo_account_id IS NOT NULL OR belvo_link_token IS NOT NULL OR sync_method <> 'MANUAL' OR last_synced_at IS NOT NULL;
-- A refused line above 0 means fix those rows first. Run anyway, this migration fails inside its
-- transaction, leaves every table as it was, and needs
-- prisma migrate resolve --rolled-back 20261218150000_ledger_tables before a retry.

-- One transaction: a failing statement leaves every table as it was.
BEGIN;

-- No shipped code wrote a debt or an investment, so no rule says what a row of either means.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM "Debt") OR EXISTS (SELECT 1 FROM "Investment") THEN
    RAISE EXCEPTION 'Debt or Investment rows exist: convert them by hand first, as this migration''s header says';
  END IF;
END $$;

CREATE TYPE "Direction" AS ENUM ('DEBIT', 'CREDIT');
CREATE TYPE "Source" AS ENUM ('MANUAL', 'GRANT', 'IMPORT', 'MIGRATION');
CREATE TYPE "TransactionKind" AS ENUM ('STANDARD', 'ADJUSTMENT');
CREATE TYPE "TransactionState" AS ENUM ('RATE_PENDING', 'AWAITING_AMOUNT', 'AWAITING_SPLIT');
CREATE TYPE "Confirmation" AS ENUM ('AWAITING', 'IN_FORCE', 'REJECTED');

-- accounts: renamed in place, owned through owner_id, versioned, voidable.
ALTER TABLE "Account" RENAME TO "accounts";
ALTER TABLE "accounts" RENAME COLUMN "userId" TO "owner_id";
ALTER TABLE "accounts" RENAME CONSTRAINT "Account_pkey" TO "accounts_pkey";
ALTER TABLE "accounts" RENAME CONSTRAINT "Account_userId_fkey" TO "accounts_owner_id_fkey";
ALTER INDEX "Account_userId_idx" RENAME TO "accounts_owner_id_idx";
ALTER TABLE "accounts" ALTER COLUMN "currency" DROP DEFAULT,
ADD COLUMN "version" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN "voided_at" TIMESTAMPTZ(3);
-- The target of each transaction's (account, currency) foreign key.
CREATE UNIQUE INDEX "accounts_id_currency_key" ON "accounts"("id", "currency");

-- transactions: renamed in place.
ALTER TABLE "Transaction" RENAME TO "transactions";
ALTER TABLE "transactions" RENAME CONSTRAINT "Transaction_pkey" TO "transactions_pkey";
ALTER TABLE "transactions" RENAME CONSTRAINT "Transaction_category_id_fkey" TO "transactions_category_id_fkey";
ALTER TABLE "transactions" RENAME CONSTRAINT "Transaction_subscription_id_fkey" TO "transactions_subscription_id_fkey";
ALTER TABLE "transactions" RENAME CONSTRAINT "Transaction_amount_centavos_check" TO "transactions_amount_centavos_check";
ALTER TABLE "transactions" RENAME CONSTRAINT "Transaction_cop_amount_centavos_check" TO "transactions_cop_amount_centavos_check";
ALTER TABLE "transactions" DROP CONSTRAINT "Transaction_account_id_fkey";
ALTER TABLE "transactions" ADD COLUMN "owner_id" TEXT,
ADD COLUMN "direction" "Direction",
ADD COLUMN "kind" "TransactionKind",
ADD COLUMN "source" "Source",
ADD COLUMN "state" "TransactionState",
ADD COLUMN "trm_id" TEXT,
ADD COLUMN "confirmation" "Confirmation",
ADD COLUMN "entered_against_version" INTEGER,
ADD COLUMN "confirmed_by_id" TEXT,
ADD COLUMN "confirmed_at" TIMESTAMPTZ(3),
ADD COLUMN "version" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN "voided_at" TIMESTAMPTZ(3);

-- Each old row takes its account's owner and currency. The old route added a CREDIT's amount to the
-- stored balance and subtracted any other type's, so that movement becomes a direction and a
-- magnitude; every old row was entered through the app's form, so its source is MANUAL.
UPDATE "transactions" t SET "owner_id" = a."owner_id",
"currency" = a."currency",
"direction" = CASE WHEN (t."type" = 'CREDIT') = (t."amount_centavos" >= 0) THEN 'CREDIT'::"Direction" ELSE 'DEBIT'::"Direction" END,
"amount_centavos" = abs(t."amount_centavos"),
"kind" = 'STANDARD',
"source" = 'MANUAL'
FROM "accounts" a WHERE a."id" = t."account_id";

ALTER TABLE "transactions" ALTER COLUMN "owner_id" SET NOT NULL,
ALTER COLUMN "direction" SET NOT NULL,
ALTER COLUMN "kind" SET NOT NULL,
ALTER COLUMN "source" SET NOT NULL,
ALTER COLUMN "currency" DROP DEFAULT,
DROP COLUMN "type",
DROP COLUMN "cop_rate",
DROP COLUMN "external_id";
DROP TYPE "TransactionType";

ALTER TABLE "transactions" ADD CONSTRAINT "transactions_amount_centavos_sign_check" CHECK ("amount_centavos" >= 0),
ADD CONSTRAINT "transactions_confirmation_check" CHECK (("kind" = 'ADJUSTMENT') = ("confirmation" IS NOT NULL));
CREATE INDEX "transactions_account_id_idx" ON "transactions"("account_id");
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "auth_user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_account_id_currency_fkey" FOREIGN KEY ("account_id", "currency") REFERENCES "accounts"("id", "currency") ON DELETE RESTRICT ON UPDATE RESTRICT;
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_trm_id_fkey" FOREIGN KEY ("trm_id") REFERENCES "FxRate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_confirmed_by_id_fkey" FOREIGN KEY ("confirmed_by_id") REFERENCES "auth_user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- opening_values: FR-65 rows of the accounts module (AD-10).
CREATE TABLE "opening_values" (
    "id" TEXT NOT NULL,
    "owner_id" TEXT NOT NULL,
    "account_id" TEXT NOT NULL,
    "opening_date" DATE NOT NULL,
    "opening_balance_centavos" BIGINT,
    "quantity" DECIMAL(38,18),
    "cost_centavos" BIGINT,
    "source" "Source" NOT NULL,
    "confirmation" "Confirmation" NOT NULL,
    "entered_against_version" INTEGER,
    "confirmed_by_id" TEXT,
    "confirmed_at" TIMESTAMPTZ(3),
    "version" INTEGER NOT NULL DEFAULT 1,
    "voided_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "opening_values_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "opening_values_opening_balance_centavos_check" CHECK ("opening_balance_centavos" BETWEEN -9999999999999 AND 9999999999999),
    CONSTRAINT "opening_values_cost_centavos_check" CHECK ("cost_centavos" BETWEEN -9999999999999 AND 9999999999999),
    -- An opening balance, or a crypto account's quantity with its COP cost, never both (FR-21).
    CONSTRAINT "opening_values_form_check" CHECK (("opening_balance_centavos" IS NULL) = ("quantity" IS NOT NULL) AND ("quantity" IS NULL) = ("cost_centavos" IS NULL))
);

-- Each account's stored balance less the sum of its transactions, as the balance at the end of the
-- day before its earliest transaction or of its creation date in Bogota, whichever is earlier, so
-- every transaction falls after its opening date.
INSERT INTO "opening_values" ("id", "owner_id", "account_id", "opening_date", "opening_balance_centavos", "source", "confirmation")
SELECT 'c' || md5('opening_values' || a."id"), a."owner_id", a."id",
least((a."created_at" AT TIME ZONE 'America/Bogota')::date, min(t."transaction_date") - 1),
a."balance_centavos" - coalesce(sum(CASE t."direction" WHEN 'CREDIT' THEN t."amount_centavos" ELSE -t."amount_centavos" END), 0),
'MIGRATION', 'IN_FORCE'
FROM "accounts" a LEFT JOIN "transactions" t ON t."account_id" = a."id"
GROUP BY a."id";

ALTER TABLE "opening_values" ADD CONSTRAINT "opening_values_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "auth_user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "opening_values" ADD CONSTRAINT "opening_values_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "opening_values" ADD CONSTRAINT "opening_values_confirmed_by_id_fkey" FOREIGN KEY ("confirmed_by_id") REFERENCES "auth_user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- The stored balance (now carried) and the bank sync columns go.
ALTER TABLE "accounts" DROP COLUMN "balance_centavos",
DROP COLUMN "belvo_account_id",
DROP COLUMN "belvo_link_token",
DROP COLUMN "sync_method",
DROP COLUMN "last_synced_at";
DROP TYPE "SyncMethod";

-- account_terms: dated terms on the liability account itself, FR-65 rows of the accounts module.
CREATE TABLE "account_terms" (
    "id" TEXT NOT NULL,
    "owner_id" TEXT NOT NULL,
    "account_id" TEXT NOT NULL,
    "effective_date" DATE NOT NULL,
    "ea_rate" DECIMAL(7,4) NOT NULL,
    "payment_due_day" SMALLINT NOT NULL,
    "source" "Source" NOT NULL,
    "confirmation" "Confirmation" NOT NULL,
    "entered_against_version" INTEGER,
    "confirmed_by_id" TEXT,
    "confirmed_at" TIMESTAMPTZ(3),
    "version" INTEGER NOT NULL DEFAULT 1,
    "voided_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "account_terms_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "account_terms_ea_rate_check" CHECK ("ea_rate" BETWEEN 0 AND 100),
    CONSTRAINT "account_terms_payment_due_day_check" CHECK ("payment_due_day" BETWEEN 1 AND 31)
);
ALTER TABLE "account_terms" ADD CONSTRAINT "account_terms_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "auth_user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "account_terms" ADD CONSTRAINT "account_terms_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "account_terms" ADD CONSTRAINT "account_terms_confirmed_by_id_fkey" FOREIGN KEY ("confirmed_by_id") REFERENCES "auth_user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- transfers: one record, two non null, distinct, unique sides (FR-26, AD-3).
CREATE TABLE "transfers" (
    "id" TEXT NOT NULL,
    "owner_id" TEXT NOT NULL,
    "from_transaction_id" TEXT NOT NULL,
    "to_transaction_id" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "voided_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "transfers_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "transfers_sides_check" CHECK ("from_transaction_id" <> "to_transaction_id")
);
CREATE UNIQUE INDEX "transfers_from_transaction_id_key" ON "transfers"("from_transaction_id");
CREATE UNIQUE INDEX "transfers_to_transaction_id_key" ON "transfers"("to_transaction_id");
ALTER TABLE "transfers" ADD CONSTRAINT "transfers_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "auth_user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "transfers" ADD CONSTRAINT "transfers_from_transaction_id_fkey" FOREIGN KEY ("from_transaction_id") REFERENCES "transactions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "transfers" ADD CONSTRAINT "transfers_to_transaction_id_fkey" FOREIGN KEY ("to_transaction_id") REFERENCES "transactions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- The debt and investment records retire (refused above while they hold a row).
DROP TABLE "Debt";
DROP TABLE "Investment";
DROP TYPE "DebType";

COMMIT;
```

**Schema** (`prisma/schema.prisma`), probed with the SQL above: `FinancialAccount` (`owner User @relation(fields: [owner_id], references: [id], onDelete: Cascade)`, `currency Currency` without a default, `version Int @default(1)`, `voided_at DateTime? @db.Timestamptz(3)`, relations `transactions`, `opening_values`, `terms`, `@@unique([id, currency])`, `@@index([owner_id])`, `@@map("accounts")`); `Transaction` (`account FinancialAccount @relation(fields: [account_id, currency], references: [id, currency], onDelete: Restrict, onUpdate: Restrict)`, `trm FxRate? @relation(fields: [trm_id], references: [id], onDelete: Restrict)`, named relations `TransactionOwner` and `TransactionConfirmer` to `User`, `transfer_from Transfer? @relation("TransferFrom")`, `transfer_to Transfer? @relation("TransferTo")`, `@@index([account_id])`, `@@map("transactions")`); `OpeningValue`, `AccountTerms` (`ea_rate Decimal @db.Decimal(7, 4)`, `payment_due_day Int @db.SmallInt`) and `Transfer` as the SQL; `FxRate` gains `transactions Transaction[]`; `User` replaces `bankAccounts` with `financialAccounts` and gains the owner and confirmer back relations. Comments that described a dropped column go with it; `amount_centavos` says it is a magnitude whose direction carries the sign (AD-13).

**The balance query** (AD-9), in `lib/db/ledger.ts`, the ledger's repository (the file name puts it under AD-1's `lib/db/<module>` rule, which keeps other modules from importing it):

```ts
export const balanceQuery = (ownerId: string) => Prisma.sql`
  select a."id", (coalesce(o."total", 0) + coalesce(t."total", 0))::bigint as "balance"
  from "accounts" a
  left join (select "account_id", sum("opening_balance_centavos") as "total" from "opening_values"
    where "owner_id" = ${ownerId} and "voided_at" is null and "confirmation" = 'IN_FORCE' group by "account_id") o on o."account_id" = a."id"
  left join (select "account_id", sum(case "direction" when 'CREDIT' then "amount_centavos" else -"amount_centavos" end) as "total" from "transactions"
    where "owner_id" = ${ownerId} and "voided_at" is null and "state" is distinct from 'AWAITING_AMOUNT'
      and ("kind" <> 'ADJUSTMENT' or "confirmation" = 'IN_FORCE') group by "account_id") t on t."account_id" = a."id"
  where a."owner_id" = ${ownerId}`;
// Every account of the owner, its balance in its own currency's minor units.
export async function balances(ownerId: string): Promise<Map<string, bigint>>
```

It carries AD-9's predicate for a current balance in the account's own currency: not voided, not `AWAITING_AMOUNT`, an adjustment only once in force; a `RATE_PENDING` transaction counts at its own amount, since the TRM matters only when a later story converts a balance to COP, and placement by date waits for the first dated query. The bigint cast is the aggregate's text-or-bigint road to `lib/money` (AD-13); 20.000 rows at the bound fit it. `balances` maps the rows by account id. `createTransaction(account: { id; owner_id; currency }, data: { amount_centavos: bigint; direction: Direction; description: string; transaction_date: BusinessDate; notes?: string })` writes `owner_id`, `account_id` and `currency` from the account, `kind: "STANDARD"` and `source: "MANUAL"`.

**`lib/db/accounts.ts`**: exports `type FinancialAccount = Omit<AccountColumns, "uvr_balance"> & { uvr_balance: string | null; balance_centavos: bigint }`, where `uvr_balance` is `row.uvr_balance?.toFixed()` (exact text, never exponent notation) and `balance_centavos` comes from `balances(ownerId)`, never a column. `listAccounts` and `findAccount` scope by `owner_id`; `createAccount(ownerId, data)` creates the account with one nested opening value (`opening_date` today's Bogota date through `bogotaDate`, `opening_balance_centavos` the form's `balance_centavos`, `source: "MANUAL"`, `confirmation: "IN_FORCE"`), one Prisma write; `updateAccount` passes `uvr_balance` text through (Prisma takes text for a Decimal); `deleteAccount` as today, its opening value going by cascade. Input types are declared here, structurally what the validators produce. The old repository paths leave `version` and `voided_at` as they are; `runWrite` (Story 2.8) owns both.

**Visible changes to the old screens and API:** the account cards lose the sync dot and the "manual" label; a transaction stored with a negative amount shows its magnitude, its direction flipped so its account's balance holds; a transaction labelled in another currency than its account shows its account's; a transaction added from the old form on a USD account carries USD; the old transaction form refuses an amount below zero with the schema's reason; every balance shows as before. The JSON API's accounts drop `userId`, the sync fields and nothing else they showed, and gain `owner_id`, `version` and `voided_at`; its transactions drop `type`, `cop_rate` and `external_id` and gain the new columns; `TRANSFER` is refused with 400, and the update schema takes no balance (FR-5). Storybook's debit row shows a magnitude.

**Lint** (owner's ruling; probed): `const coercions` in `eslint.config.mjs`, joined to `moneySelectors` in place of the coercion entry:
- `:matches(CallExpression[callee.name=/^(?:Number|parseFloat|parseInt)$/], CallExpression[callee.object.name='Number'][callee.property.name=/^parse(?:Float|Int)$/], NewExpression[callee.name='Number']):has(${money})` with today's `coerce` message;
- `CallExpression:matches([callee.computed=false][callee.property.name='toNumber'], [callee.computed=true][callee.property.value='toNumber'])` with `No float holds money: every decimal value is money, a quantity, a rate or a price, so only lib/money reads one, never through toNumber (AD-13).`
The money layer block splits in two: `lib/money` keeps `[prismaLoads, driverLoads, dateRule]`, and the old currency display takes `[...coercions, prismaLoads, driverLoads, dateRule]`. The `lib/db/accounts.ts` and `lib/db/transactions.ts` lines leave `layerExclusions`. The lint test adds the `toNumber` message to `known` and the names test, a `governed()` case per tree (`export const shown = (value: { toNumber(): number }) => value.toNumber();`), quiet only in the money layer trees; the coercions snippet adds `new Number(balance)`, `Number(fromCentavos(balance))`, `Number(String(tx.amount).trim())`, five `toNumber` forms (`d.toNumber()`, `d?.toNumber()`, `total?.toNumber?.()`, `d["toNumber"]()`, `fromCentavos(balance).toNumber()`), and the quiet `new Number(count)` and `Number.isInteger(balance)`, so it expects 8 coercions and 5 `toNumber` reports; `outside` gains the currency display's two cases and renames L236 to `lib/db/ledger.ts`, which stays clean.

**Int tests** (fictional owners named `int-owner-2-5-*`, "Valeria Prueba", each removed after its file; amounts computed with Python 3.14's `decimal` at precision 80):
- `ledger-tables-migration.int.test.ts`: scratch schema `old_shape_2_5`, session zone America/Bogota, the earlier migrations by `readdirSync`, the matrix's old rows (the probe's set: five accounts, eleven transactions, one bank sync row), then the migration; `balanceQuery` run through `pg` (its `text` and `values`) returns each stored balance; each opening value's date, amount, source and confirmation; each transaction's direction, magnitude, currency, source and kind; the dropped columns, tables and enum types are gone and the new enum values exist; each constraint case in the matrix; and in a second scratch schema a debt row fails the migration, after which every old table and its rows remain.
- `ledger.int.test.ts`: the AD-8 date cases through the new `createTransaction`; the balance predicate row and the aggregate at the bound (20.000 rows by `generate_series`); another owner's account never appears.
- `accounts.int.test.ts`: `createAccount` writes one opening value as described and `findAccount` and `listAccounts` return its balance; `uvr_balance` 99999999999999.999999 round-trips as the same text.
- `centavos-bound.int.test.ts`: the seven columns `transactions.amount_centavos`, `transactions.cop_amount_centavos`, `opening_values.opening_balance_centavos`, `opening_values.cost_centavos`, `Budget.limit_centavos`, `Subscription.amount_centavos`, `CashFlowPoint.projected_balance_centavos`; the bound case moves to an opening value's `opening_balance_centavos` (constraint `opening_values_opening_balance_centavos_check`).
- `transaction-validator.test.ts` adds an amount below zero and `TRANSFER` refused, and no `currency` in the output.

**`deferred-work.md` entries** (appended, `source_spec` this spec): one transaction may be the from side of one transfer and the to side of another, since AD-3's constraint binds each side column alone, so Story 6.3's transfer command refuses a transaction already in a transfer; at most one opening value per account outside rejected ones is the rule of the commands that write them (Stories 3.7 and 10.8), since no constraint holds it.

No web platform guide applies: the change adds no dialog, popover, form or validation UI, and removes one decorative dot. No motion changes.

## Verification

**Commands:**
- `pnpm typecheck`, `pnpm test:coverage`, `pnpm lint --max-warnings 5`, `pnpm build`: each exits 0; lint shows the five accepted warnings.
- Against `docker run --rm` of `postgres:17-alpine` with `TZ=America/Bogota` on `127.0.0.1:55432`: `pnpm exec prisma migrate deploy`, then `pnpm exec prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --exit-code` exits 0, then `pnpm test:int` passes.
- `git status --short` and `git diff --stat`: only the ruled files changed.
