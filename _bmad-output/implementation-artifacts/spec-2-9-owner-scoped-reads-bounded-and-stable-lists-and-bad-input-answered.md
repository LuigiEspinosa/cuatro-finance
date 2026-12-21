---
title: "Story 2.9: Owner-scoped reads, bounded and stable lists, and bad input answered"
type: 'feature'
created: '2026-12-20'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '7b65d66da08003a6bbce30b0d347e69a2d8b05ed'
context: ['{project-root}/AGENTS.md']
---

<frozen-after-approval reason="human-owned intent: do not modify unless human renegotiates">

## Intent

**Problem:** FR-4, FR-9, FR-10 and A-14, with AD-1, AD-2, AD-6 and AD-12, require that every read of an owned record be scoped to its owner, a missing record and another owner's answering one and the same `not_found`; that every list be bounded and page stably by keyset; that route handlers answer the closed error codes as `{ error: { code, message } }`; and that a malformed request get a 400 with a reason.

**Approach:** The repositories in `lib/db` take the owner scope on every read and page each list by keyset, with the one page size parse and the opaque cursor in `lib/core`. Route handlers answer each code with its status and its fixed string from `lib/core/strings`. `runWrite` refuses text the database cannot store, each command bounds every text, id and digit string, and lint holds raw SQL to its template form and text filters to escaped patterns.

## Boundaries & Constraints

**Always:** Every read takes the owner scope from the guard's actor, never from input or a cursor (AD-2, AD-12). Every name and number in a test is fictional, and each expected value is written by hand (NFR-10). Migrations and int tests run only against a throwaway `docker run --rm` container from `postgres:17-alpine` (`TZ=America/Bogota`) or CI's service. Lint stays at error with the two accepted warnings, NFR-10's thresholds hold, and no file holds a dash or emoji.

**Never:** A dependency, a pnpm setting, a migration, or an edit to `package.json`, `pnpm-lock.yaml`, `ci.yml`, `lib/access/**` or `epic-2-context.md`. A screen, a server action, a tool, or a text filter. Edits to the old screens beyond those the Code Map names, or to existing `deferred-work.md` entries. A push.

**Decisions (owner, 2026-12-20):**
- Git, for this run: one local commit with a Conventional Commit subject and no push; the orchestrator pushes and watches CI. The story stays at review in `sprint-status.yaml`, and nothing else in that file changes.
- Size: the spec stays whole, the lists included.
- Owner scope: voided records are left out of every read and answer the same `not_found`, as does an id `storable` refuses; `hasTransactions` keeps counting voided ones (FR-12). A later read keeps the scope by the `ownerScope` lint entry in every tree's list, beside a cross-owner int case per read today (Design Notes 1).
- Errors: one fixed string per code, so the old forms lose the account's two specific texts; a body that is not JSON gets its own reason. The statuses and strings are Design Notes 2's table as reviewed.
- Bad input and lists: Design Notes 3 and 4 as written.
- Text filters: the rule only; Story 11.4 builds the escaped LIKE with its filter, and a new `deferred-work.md` entry records it.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Scoped read | a missing id, another owner's record, or a voided one | one and the same `not_found`, 404 | N/A |
| Unstorable id | an address id holding a NUL or an unpaired surrogate | `not_found`, 404 | N/A |
| Page size | none, `abc`, `2.5`, `0`, `-3`, `201`, `200`, `7` | 50, 50, 50, 1, 1, 200, 200, 7 | N/A |
| Next page | the previous page's `nextCursor` | the rows after it by sort key, then id; `position` and `total` counted at this load | N/A |
| Bad cursor | not base64url JSON, an unknown key, a wrong type, another account's cursor | nothing read | `invalid_input`, 400 |
| Stable pass | transactions sharing a date and an instant, others added or voided between pages | each at most once; each present for the whole pass exactly once | N/A |
| Malformed body | a POST or PATCH body that is not JSON | nothing written | `invalid_input`, 400, with the reason |
| Unstorable text | a NUL or an unpaired surrogate in any string a command takes | nothing written | `invalid_input`; the call records the input's size only (FR-55) |
| Too long | an id over 25 characters, a digit string over 13 digits, a text over its maximum | nothing written | `invalid_input`, recorded |
| Error body | any refusal, or a refused read | `{ error: { code, message } }` with the code's status and fixed string | N/A |

</frozen-after-approval>

## Code Map

Base `7b65d66`; CI passed on it.

- `lib/core/errors.ts`: the closed `ErrorCode` set and `Refusal`. Unchanged.
- `lib/core/strings.ts`, `lib/core/paging.ts`, `lib/core/text.ts`: new (AD-24's strings module; Design Notes 2 to 4).
- `lib/db.ts` `runWrite`: parses with `command.input.strict()`, then `refuse("invalid_input", { issues })`, which records `input_bytes` only. The storable walk follows the parse.
- `lib/db/accounts.ts`: `listAccounts(ownerId, page)` and `findAccount(id, ownerId)` as Design Notes 1 and 4; `loadAccount`, `insertAccount`, `editAccount` unchanged. The comment above `findAccount` goes.
- `lib/db/ledger.ts`: `listTransactions(ownerId, accountId, page)` and `findTransaction(id, ownerId)` as Design Notes 1 and 4; `hasTransactions` keeps counting voided ones (FR-12); `balanceQuery` and `balances` unchanged.
- `lib/accounts/commands.ts`, `lib/ledger/commands.ts`: the bounds of Design Notes 3.
- `app/api/accounts/refusal.ts`: becomes the old API's error answers (Design Notes 2). `route.ts`, `[id]/route.ts`, `[id]/transactions/route.ts`: bodies through `jsonBody`, catches through `answer`, the lists through the paged repositories. All four are outside the layer trees (`layerExclusions`) and outside coverage.
- `app/(app)/accounts/page.tsx`, `app/(app)/dashboard/page.tsx`: `(await listAccounts(actor.ownerId, { limit: 200 })).items`. `app/(app)/accounts/[id]/page.tsx`: `(await listTransactions(actor.ownerId, id)).items`.
- `AddAccountModal.tsx`, `[id]/AddTransactionModal.tsx`, `[id]/EditAccountModal.tsx` (twice): `setError(data.error?.message ?? <its fallback>)`. The first two hold the two accepted warnings; add none.
- `app/api/auth/[...all]/route.ts`: better-auth's catch-all. better-call 1.4.6 answers a JSON body it cannot parse with its own 400 and `Invalid JSON in request body`, so it needs only a test (AD-6).
- `eslint.config.mjs`: the tree list at L462 to L472 reaches every tree block; the five other lists at L503, L508, L513, L518, L523; the raw SQL block at L542 already refuses `$queryRawUnsafe`, `$executeRawUnsafe` and `Prisma.raw` in every file.
- `__tests__/lint-rules.test.ts`: `governed()` L187 is each tree's case set; `outside` L349 covers the five other lists; `known` L62 lists the messages.
- `vitest.config.ts`: 80 percent of lines for `lib/core/**` and the feature modules together; `lib/db` and `app/api/accounts/**` are not counted.
- Tests that change: `lib/db/__tests__/{accounts,ledger,write}.int.test.ts`, `app/api/accounts/__tests__/routes.int.test.ts`, `lib/{accounts,ledger}/__tests__/commands.test.ts`. New: `lib/core/__tests__/{strings,text,paging}.test.ts`, `app/api/auth/__tests__/route.int.test.ts`. Int files import `lib/db/__tests__/roles.ts` first; fixtures and cleanup go through its `admin`.

## Tasks & Acceptance

**Execution:**
- [x] `lib/core/strings.ts`, `lib/core/text.ts`, `lib/core/paging.ts`, with their unit tests: Design Notes 2 to 4, the pure rules, counted by coverage.
- [x] `lib/db.ts`, `lib/accounts/commands.ts`, `lib/ledger/commands.ts`: the storable walk and the bounds of Design Notes 3.
- [x] `lib/db/accounts.ts`, `lib/db/ledger.ts`: the scoped, paged reads of Design Notes 1 and 4.
- [x] `app/api/accounts/**`, the three old pages, the three old forms: the Code Map's edits.
- [x] `eslint.config.mjs`, `__tests__/lint-rules.test.ts`: the entries of Design Notes 1 and 5, each proven in every tree.
- [x] Int tests: every matrix row that needs a database, one malformed body per JSON route (better-auth's included), and the FR-10 pass of Design Notes 4.
- [x] Main session, not delegated: the gates, the throwaway database run, the served build, the Security sweep, `deferred-work.md`, `sprint-status.yaml`, the local commit.

**Acceptance Criteria:**
- Given the final tree, when `pnpm typecheck`, `pnpm test:coverage` (also with `generated/prisma` set aside), `pnpm lint --max-warnings 2` and `pnpm build` run, then each exits 0 with the two accepted warnings and every threshold met.
- Given a fresh throwaway database, when `prisma migrate deploy`, the drift check and `pnpm test:int` run, then ten migrations apply, no difference is found, every int test passes, and no owner or audit row remains.
- Given `git diff --stat` and `git status`, then only the ruled files changed.

## Implementation Notes

- Built on `7b65d66` by one implementation agent, then its review patches; no loopback.
- Beyond the Design Notes as approved: each route's catch keeps `if (err instanceof Response) return err;` before `return answer(err)`, since the guard-first rule requires that line first; `jsonBody` turns only a JSON syntax error into the 400; the A-14 refines stay beside the 13-digit patterns; the two list routes read their size and cursor from `request.nextUrl`.
- The review's patches: the owner scope entry holds a read of an owned table to an object literal argument with no spread, whose `where` is an object literal with no spread and `owner_id` as a direct key with a plain value, and keeps owned relations out of reads of tables without `owner_id` through `include`, `select` or `_count`; the lint-rules test derives those relations from `prisma/schema.prisma` (FR-4, AD-2). A7's repeat lookup in `lib/db.ts` reads the owner's call by `owner_id` and key, with its first change, in place of the change table with its call. The text filter entry also refuses Prisma's Json string filters, the tilde operators and the `regexp_` functions (AD-1, AD-14). Each repository proves FR-9's bound over 201 rows and that a bad cursor reaches no list query, and each JSON route has its own test of a body that is not JSON.
- Final tree: 1014 unit tests at 100 percent on all four measures, also without the generated client; on a new container, ten migrations, no drift, 136 int tests and no row left; the build exits 0, and served with a secret made for the run, `/dashboard` redirects to `/login` and an unauthenticated `/api/accounts` answers 401.
- One local int run lost a Vitest worker after all its tests had passed, in the two-factor enrollment file this story does not touch (the flake Story 2.8 deferred); the rerun on a new container passed.

## Spec Change Log

## Review Triage Log

Pass 1 (2026-12-20). Layers: blind-hunter, edge-case-hunter, verification-gap, ponytail-review, ecc-verification-loop (PASS on its gates), emil-review-animations (Approve), security-audit (no finding in this change). The lint claims were checked against the layers' ESLint probes and the schema, the A-14 claims against `lib/money`, and the rerun claim by running the new test alone. No finding calls for a loopback: the patches are small, lie outside the frozen block and add no public surface. Groups: A, the owner scope entry's anchoring; B, owned relations in reads of tables without `owner_id`; C, one moment per page; D, the text filter's forms; E, a bad cursor reads nothing; F, FR-9's bound at the repositories; G, one test per JSON route.

| # | Layer | Finding | Verdict | Evidence | Route |
|---|-------|---------|---------|----------|-------|
| 1 | emil-review-animations | A refused submit in the old forms moves no focus, and its alert appears rather than changes | low | On unchanged lines; the frozen block keeps the old screens as they are beyond the Code Map, and Epic 3's forms carry AD-21 and AD-22's pattern | reject |
| 2 | ponytail-review | `answer` keeps a branch for a thrown Response, which each route's catch already returns | false | The branch keeps `answer` whole for a thrown Response, as Design Notes 2 has it; no caller diverges | reject |
| 3 | ponytail-review | `refusal(result)` is a one-line alias of `errorResponse` | false | Design Notes 2 names it, and its four call sites read as refusals; no caller diverges | reject |
| 4 | ponytail-review | `jsonBody`'s try and catch could be a `.catch` | false | The same behavior in the same few lines | reject |
| 5 | ponytail-review | The starting balance's A-14 refine cannot fail behind the 13-digit pattern | false | True today and harmless: it keeps `lib/money`'s bound in force should A-14 tighten | reject |
| 6 | ponytail-review | The amount's A-14 half cannot fail behind the 13-digit pattern | false | As row 5; its zero half still refuses `0` | reject |
| 7 | ponytail-review | Both lists assemble their page in the same few lines | low | Two lists; a shared helper would add `lib/core` surface for six lines | reject |
| 8 | ponytail-review | The route's cursor test repeats the ledger's | false | Only the route test pins the 400 body for another account's cursor at the transactions route | reject |
| 9 | ponytail-review | The write path's too-long test repeats the commands' unit tests | false | Only it proves each too-long refusal is recorded with the input's size, the matrix's "recorded" | reject |
| 10 | ponytail-review | `refusalOf` could be `toThrow` | false | The same assertion | reject |
| 11 | ponytail-review | The strings' unit test repeats the route test's table | false | The unit suite pins the strings without a database; the route test pins the statuses | reject |
| 12 | ecc-verification-loop | The owner scope entry holds `owner_id` as a direct key of each read's own `where`, with a plain value (FR-4, AD-2) | medium | Confirmed by the layers' ESLint probes; the lint-rules test proves each form | patch (A) |
| 13 | ecc-verification-loop | Each page's rows and counts come from one moment | low | Separate statements may differ by a row written between them; one owner, the next load corrects it, and a snapshot read needs a transaction the reader does not offer | reject (C) |
| 14 | ecc-verification-loop | The starting balance's A-14 refine cannot fail | false | As row 5 | reject |
| 15 | ecc-verification-loop | Intended changes: same-date order by id, voided rows left out, fixed strings, 200 accounts | false | Each is the spec's or the owner's ruling (Design Notes 1, 2 and 4) | reject |
| 16 | verification-gap | FR-9's bound is pinned only in `pageSize`'s unit test | medium | Filed with its demonstration; each repository gets a case over 201 rows | patch (F) |
| 17 | verification-gap | The owner scope case covers four of the eight read methods | medium | Filed with its demonstration; the case gains `findUnique`, `findUniqueOrThrow`, `findFirstOrThrow` and `aggregate` | patch (A) |
| 18 | verification-gap | No test reads the new error body in the old forms | low | Filed: no render harness exists, the frozen block admits no dependency, and Epic 3 replaces the forms | defer |
| 19 | verification-gap | No test exercises the old pages' paged calls | low | As row 18; Epic 3 replaces the screens | defer |
| 20 | verification-gap | The owner scope entry holds each read to its own `where`, and keeps owned relations out of reads of tables without `owner_id` (FR-4, AD-2) | medium | Confirmed by the layer's ESLint probe; the lint-rules test derives those relations from the schema | patch (A, B) |
| 21 | security-audit | The owner scope entry holds each read to its own `where` (FR-4, AD-2) | medium | As row 12 | patch (A) |
| 22 | security-audit | The storable walk checks keys as well as values (FR-10) | false | Strict schemas accept only their own keys, so the walk meets no free-form key | reject |
| 23 | security-audit | pre-existing security finding, tracked privately | tracked privately | details in the local assessment | defer |
| 24 | security-audit | Rows sorted by an editable key may move between pages | low | The owner's ruling in Design Notes 4: a renamed account may move, a transaction's date has no edit command yet, and AD-12's pass start instant comes with Epic 3's screens | reject |
| 25 | edge-case-hunter | Each page's rows, counts and balances come from one moment | low | As row 13 | reject (C) |
| 26 | edge-case-hunter | The old screens read one page of 200 accounts | low | The owner's ruling in Design Notes 4, marked in each screen with its ceiling | reject |
| 27 | edge-case-hunter | The guard's 401 keeps a plain string, so the forms show their fallback | low | The owner's ruling in Design Notes 2: the 401 is no code of the set, and `lib/access` stays out of this story | reject |
| 28 | edge-case-hunter | The owner scope entry holds a plain `owner_id` in each read's own `where` (FR-4, AD-2) | medium | As row 12 | patch (A) |
| 29 | edge-case-hunter | The owner scope entry holds every way a read reaches a table (FR-4, AD-2) | low | The owner ruled the entry on delegate calls beside a cross-owner int case per read (Design Notes 1); every read today is such a call | reject |
| 30 | edge-case-hunter | The owner scope entry keeps owned relations out of reads of tables without `owner_id` (FR-4, AD-2) | medium | As row 20 | patch (B) |
| 31 | edge-case-hunter | Raw SQL reads of owned tables keep the owner scope (FR-4, AD-2) | low | Raw reads compose `Prisma.sql` fragments, and each carries its cross-owner int case, as the balance query does (Design Notes 1) | reject |
| 32 | edge-case-hunter | The text filter entry covers every pattern match operator in raw SQL (AD-1, AD-14) | low | Confirmed against PostgreSQL's documented operators | patch (D) |
| 33 | edge-case-hunter | The text filter entry covers keys, modes and tags held in variables (AD-1) | low | Unlikely in everyday code, and each form needs a selector of its own | reject |
| 34 | edge-case-hunter | The text filter entry covers Prisma's Json string filters (AD-1, AD-14) | maybe-false | Whether Prisma builds them with LIKE is unverified; grouped with row 32, whose list leaves them out | patch (D) |
| 35 | edge-case-hunter | The raw form entry covers `Prisma.join` and `Prisma.sql` reached another way (AD-1) | low | Unlikely in everyday code, and each form needs a selector of its own | reject |
| 36 | edge-case-hunter | A renamed account may repeat or be skipped across pages | low | As row 24 | reject |
| 37 | blind-hunter | The owner scope entry holds each read to its own `where` (FR-4, AD-2) | medium | As row 12; esquery 1.7 takes a relative `:has` one level deep, so the patch anchors with child selectors | patch (A) |
| 38 | blind-hunter | The owner scope entry holds every way a read reaches a table, raw reads included (FR-4, AD-2) | low | As rows 29 and 31 | reject |
| 39 | blind-hunter | The text filter entry covers PostgreSQL's regex matches (AD-1, AD-14) | low | As row 32 | patch (D) |
| 40 | blind-hunter | AD-1's sort-key allowlist has no lint entry | false | AD-1 gives lint the unsafe raw query methods; each list's sort is a fixed literal in its repository (Design Notes 4) | reject |
| 41 | blind-hunter | The old forms no longer name the refused field | low | The owner ruled one fixed string per code (AD-6, Design Notes 2) | reject |
| 42 | blind-hunter | The guard's 401 keeps its own body | low | As row 27 | reject |
| 43 | blind-hunter | `jsonBody` takes any JSON value, and two routes spread it | low | Every such body is still refused as `invalid_input` and writes nothing; the old forms send objects, and a narrower parse adds a branch | reject |
| 44 | blind-hunter | pre-existing security finding, tracked privately | tracked privately | details in the local assessment | defer |
| 45 | blind-hunter | Seven catches repeat `answer`'s first line | false | The guard-first rule requires that line first in each route's catch | reject |
| 46 | blind-hunter | One test covers the three JSON routes' bodies that are not JSON | low | AD-6 asks one test per JSON route, so each gets its own case; better-auth's catch-all is one route, and pinning better-call's reason is what its test is for | patch (G) |
| 47 | blind-hunter | A bad cursor's "nothing read" is claimed in a route test's title and asserted nowhere | low | The route reads the account before the list: the title drops the claim, and each repository's case asserts that a bad cursor reaches no list query | patch (E) |
| 48 | blind-hunter | The reads take the owner first in the lists and last in the finds | low | A swapped call fails its tests, and reordering the finds touches every caller | reject |
| 49 | blind-hunter | The accounts list sorts on editable columns without a pass start instant | low | As row 24 | reject |
| 50 | blind-hunter | Each page's rows and counts come from one moment | low | As row 13 | reject (C) |
| 51 | blind-hunter | The spec, the story's status and the deferred entries are missing from the diff | false | They are the main session's last task; the frozen block bars edits to existing deferred entries | reject |
| 52 | blind-hunter | The int tests passed only on a rerun | false | The row the dead worker left was a user only the two-factor enrollment file creates, which this story does not touch; the new auth test passed alone three times out of three | reject |

## Design Notes

**1. Owner scope (FR-4, AD-2).** Every read in `lib/db` filters by `owner_id` in each query and leaves voided records out, so a missing, another owner's, or a voided record is one `not_found` (Story 2.8: a deleted account is gone from every read; `loadAccount` already answers a voided one so). `findAccount` and `findTransaction` throw `Refusal("not_found")`, and answer it also to an id `storable` refuses. Later reads keep the scope by one lint entry in every tree's list, beside a cross-owner int case per read today:

```js
const ownerScope = {
  selector: 'CallExpression[callee.property.name=/^(?:findUnique|findUniqueOrThrow|findFirst|findFirstOrThrow|findMany|count|aggregate|groupBy)$/][callee.object.property.name=/^(?!(?:category|trmRate|assetPrice|uvrValue|holidayOverride|user|session|account|verification|twoFactor|auditChange)$)/]:not(:has(Property[key.name="owner_id"]))',
  message: "A read of an owned table names owner_id in its query (FR-4, AD-2).",
};
```

The exempt delegates are the tables without `owner_id`; a new table is governed until named there. A `where` built elsewhere trips it, so each query writes its scope inline.

**2. Errors (AD-6, AD-24).** `lib/core/strings.ts` holds each code's fixed es-CO string, keyed by code, and the malformed body's reason. `refusal.ts` holds the statuses and exports `errorResponse(code, message?)`, `refusal(result)`, `jsonBody(request)`, which throws the 400 as a `Response`, and `answer(error)`: a thrown `Response` (the guard's 401, a body's 400) returns as is, a `Refusal` answers its code, anything else rethrows. Each handler's catch becomes `return answer(error)`. The guard's 401 keeps its body: it is no code of the set, and `lib/access` stays out of this story.

| Code | Status | String |
| --- | --- | --- |
| `invalid_input` | 400 | Revisa los datos: alguno no es válido. |
| `not_found` | 404 | No encontramos ese registro. |
| `conflict` | 409 | Este registro cambió desde que abriste la página. Recárgala e inténtalo de nuevo. |
| `refused` | 409 | No se puede hacer ese cambio; nada cambió. |
| `ambiguous` | 409 | Hay más de un registro que coincide; elige uno. |
| `needs_acknowledgement` | 409 | Esta acción necesita tu confirmación. |
| `scope_missing` | 403 | Este acceso no tiene permiso para esa acción. |
| `limit_reached` | 429 | Llegaste a un límite; intenta de nuevo más tarde. |
| a body that is not JSON (`invalid_input`) | 400 | La solicitud no trae un JSON válido. |

**3. Bad input (FR-10, FR-55, A-14).** `storable(text)` in `lib/core/text.ts` is `!/[\0\p{Cs}]/u.test(text)`: no NUL and no unpaired surrogate. After the schema accepts, `runWrite` walks the parsed input and refuses each string that fails it as `invalid_input`, with its path, before any query, so every command gets it and its call records the input's size only. Bounds, by field:

| Field | Bound | Evidence |
| --- | --- | --- |
| `id`, `account_id` | at most 25 characters | `cuid()` ids (Consistency Conventions); Prisma 7's `cuid()` is cuid v1, 25 characters |
| `balance_centavos` | an optional minus sign, then 1 to 13 digits | A-14's 99.999.999.999,99 is 13 digits of centavos |
| `amount_centavos` | 1 to 13 digits | the same |
| `name`, `institution` | 1 to 100, kept | the shipped schema; the plan gives none |
| `description` | 1 to 500, kept | A-14's 500 characters |
| `notes` | at most 1000, kept | the shipped schema; the plan gives none |
| `uvr_balance`, `transaction_date`, `version`, the enums | kept | already bounded |

**4. Lists (FR-9, FR-10, AD-12).** `lib/core/paging.ts` exports `pageSize(raw)`: an integer, or text of digits with an optional sign, is brought into 1 to 200, and anything else, an absent size included, is 50; `writeCursor(values)`, base64url of the JSON; `readCursor(text, schema)`, which parses under the list's strict schema and throws `Refusal("invalid_input")` on any failure or on a string `storable` refuses; and `Page<T> = { items, nextCursor, position, total }`. Each list parses its size inside the repository, so no caller can exceed 200; reads `size + 1` rows to know whether a next cursor exists; and counts `total` over its filter and `position` as `total` minus the rows from the cursor on, both at each load.

| List | Filter | Sort, its allowlist's one entry | Cursor |
| --- | --- | --- | --- |
| `listAccounts(ownerId, page)` | owner, live | institution, name, id ascending: the old screens' order | `{ institution, name, id }` |
| `listTransactions(ownerId, accountId, page)` | owner, account, live | `transaction_date`, id descending | `{ account, date, id }`; another account's is `invalid_input` |

GET `/api/accounts` and GET `/api/accounts/[id]/transactions` read `limit` and `cursor` from the address and answer `{ accounts | transactions, nextCursor, position, total }`; GET `/api/accounts/[id]` keeps `{ account, transactions }` with the first 20. The old accounts page and dashboard read one page of 200, with a `ponytail:` comment naming that ceiling; the account page reads the first 50. An account renamed between pages may move, and a transaction's date changes only by a later edit command: FR-10 asks for adds and voids, and AD-12's pass start instant comes with Epic 3's screens.

The FR-10 int test pages GET `/api/accounts/[id]/transactions` two at a time through seven transactions that share a date and an instant. Between pages, one is added on that date and one on an earlier date, and one unseen and one seen are voided. Each id appears at most once, every transaction present for the whole pass exactly once, and the voided unseen one never.

**5. Raw SQL and text filters (AD-1).** Prisma's `contains`, `startsWith` and `endsWith` pass their text to LIKE as a pattern (probed on Postgres 17.12 with Prisma 7.10.1: `contains: "_"` matched every row), while a backslash-escaped pattern in a parameterized LIKE matched literally. Two entries join every list where `rawWrite` stands:
- `rawForm`, the forms that make raw text into SQL: `sql(...)` or `Prisma.sql(...)` called, `new Prisma.Sql(...)`, and `Prisma.join` given a separator, with the message of `rawSql`.
- `textFilter`: a `contains`, `startsWith` or `endsWith` key, `mode: "insensitive"`, and LIKE, ILIKE or SIMILAR TO in a raw SQL template: "A text filter escapes pattern wildcards; Story 11.4 builds the escaped LIKE (AD-1, AD-14)."

**6. Lint and coverage.** `ownerScope` joins only the tree list, since tests read across owners; `rawForm` and `textFilter` join all six lists. `governed()` gains a case for each entry, and `outside` a case per list for the two raw entries. `lib/core`'s three new files are unit-tested whole; the commands' bounds join their unit tests. The forms' edit follows `accessibility/accessible-error-announcement` (Baseline widely available), changing only the text read.

## Verification

**Commands:**
- `pnpm typecheck`, `pnpm test:coverage`, `pnpm lint --max-warnings 2`, `pnpm build`: each exits 0; lint lists only the two accepted warnings.
- `pnpm exec vitest run --project unit` with `generated/prisma` set aside: every unit file passes, as in CI's coverage job.
- On a fresh `docker run --rm` `postgres:17-alpine` (`TZ=America/Bogota`): `pnpm exec prisma migrate deploy`, `pnpm exec prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --exit-code`, `pnpm test:int`: each exits 0; no row of `auth_user` or `audit_calls` remains.
- `pnpm start` on a spare port against that container: `/dashboard` redirects to `/login`, and the log shows no startup error.
