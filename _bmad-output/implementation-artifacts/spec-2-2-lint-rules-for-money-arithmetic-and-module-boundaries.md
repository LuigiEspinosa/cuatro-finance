---
title: 'Story 2.2: Lint rules for money arithmetic and module boundaries'
type: 'chore'
created: '2026-12-03'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '907a862beb5ec1b0caff7cb711432a5dcc12163f'
context: ['{project-root}/AGENTS.md', '{project-root}/_bmad-output/implementation-artifacts/epic-2-context.md']
---

<frozen-after-approval reason="human-owned intent: do not modify unless human renegotiates">

## Intent

**Problem:** Lint refuses `+`, `-` and `*` only on bare identifiers whose name holds `amount`, `balance` or `centavos`, and nothing enforces AD-1's layer order, the Prisma client boundary, or the unsafe raw query methods. NFR-1, PRD section 10 item 8, deferred item 6, AD-1 and AD-13 require all of these in lint before any story adds money arithmetic.

**Approach:** Extend the `no-restricted-syntax` money block, add a per-tree `no-restricted-imports` allowlist generated from one table of AD-1's trees, `import/no-cycle` across the feature modules, and `no-restricted-properties` for the raw query methods, every new rule at error. Shipped code that predates the plan passes through per-rule exclusions naming the story that retires it, and one committed test shows each rule firing for the right reason and staying quiet where allowed.

**Decisions (owner, 2026-12-03, all as recommended at the plan checkpoint):**
- Money (NFR-1, AD-13): names are AD-13's ten words (amount, balance, centavos, payment, principal, price, quantity, rate, cost, fee), singular or plural, each matched as a whole word of the name in camelCase, PascalCase, snake_case or SCREAMING_SNAKE_CASE. Operands: an identifier, or a member expression by property name, string key, or indexed money array, each also inside one `!`, `as`, `satisfies`, type assertion or `?.`. Operators: binary `+ - * ** / %`, compound `+= -= *= /= %= **=`, increment and decrement, unary minus and plus. `lib/money.ts` and `lib/money/**` are exempt: the money block ignores them, and the money layer's own block holds only the dynamic import check.
- Imports (AD-1): core `no-restricted-imports`, one block per tree from one table, case-sensitive regex patterns. In governed trees outside tests a climbing `../` import is refused, so cross-tree imports use `@/`; `lib/money.ts`, `lib/db.ts` and `lib/crypto.ts` also refuse `./`, and `lib/connection` refuses `./tools`. A `no-restricted-syntax` selector refuses dynamic `import()` of an `@/`, `../` or computed path in governed trees. Repositories live at `lib/db/<owning module>` (file or folder), and a module refuses another module's. The finer limits hold now: entry adapters take from the domain core only `lib/core/{errors,strings,dates}` and `format*` names from `lib/money`; components only `lib/core/strings` and `format*` names from `lib/money` and `lib/core/dates`; type imports are exempt from both. The arrows bind type imports too, the Prisma client and the finer limits excepted. Prisma client values only in `lib/db` and `lib/access`. `import/no-cycle` on the 14 modules, tools and tests excluded, with `ignoreExternal` and `disableScc`. `no-restricted-properties` refuses `$queryRawUnsafe` and `$executeRawUnsafe` on any object and `Prisma.raw`.
- Trees the diagram does not draw: today's old `lib` files get no limits of their own and no governed tree may import them; `prisma/` takes the entry adapters' allowlist; `middleware.ts` and `proxy.ts` take the screens'; stories follow their folder; tests take no layer limits but keep the Prisma value rule (outside `lib/db` and `lib/access`) and the money rule (outside `lib/money`); config files and `.storybook/` keep the money and Prisma value rules only.
- Exclusions from the layer and dynamic import checks, one comment each: `app/(app)/accounts/**`, `app/(app)/dashboard/**`, `app/(app)/layout.tsx`, `app/(auth)/login/**`, `app/(auth)/setup-mfa/**`, `app/(auth)/verify-mfa/**`, `app/api/accounts/**` and `app/layout.tsx` until Epic 3 replaces them (AD-5); `components/atoms/**`, `components/molecules/**`, `components/ui/**` and `components/layout/**` until they leave with their screens in Epic 3 (AD-21); `app/api/auth/**` until Story 2.7 moves better-auth's server instance into `lib/access`; `lib/db/accounts.ts` and `lib/db/transactions.ts` until Story 2.8 makes `lib/validators` command schemas; `prisma/seed/admin.ts` until Story 2.14 splits the seed. From the money rule, `components/atoms/CurrencyDisplay/**` until Epic 3. A `deferred-work.md` entry lists the lines each story deletes.
- Proof: `__tests__/lint-rules.test.ts` lints fictional snippets at virtual paths with the repository config, and a temp-folder fixture of two fictional modules importing each other proves the cycle rule.
- The spec stays whole. One local commit, not pushed; the story ends at `review` in `sprint-status.yaml`, nothing else there changed.

## Boundaries & Constraints

**Always:** Every new rule at `error`. One table drives the trees, and every block a file matches sets that rule's complete list for it, so no block switches off another rule or another tree's limits. Every regex pattern sets `caseSensitive: true`. Lint messages name only functions `lib/money.ts` exports today. The new blocks follow the Storybook configs. The five accepted warnings stay, and `pnpm lint --max-warnings 5` reports them and no error. Fictional names and numbers in every test. No dash or emoji in any file, lint messages and comments included.

**Never:** A new npm dependency, a pnpm setting, or a `minimumReleaseAgeExclude` entry. Warning severity, a higher warning cap, an `eslint-disable` comment, or an exclusion beyond the ruled list. A change to any shipped source file, `package.json`, `AGENTS.md` or the workflow. Writing outside `eslint.config.mjs`, the new test file, this spec, the story's line in `sprint-status.yaml`, `deferred-work.md` appends and the re-entry assessment append. A push.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Money outside the layer | `tx.amount_centavos + fee` in a screen, module, test or config file | money error naming `money.add()` | N/A |
| Money inside the layer | the same line in `lib/money.ts` or under `lib/money/` | no money report; the layer's import limits still apply | N/A |
| Arrow not drawn | a screen imports `@/lib/db/...` | allowlist error for screens | N/A |
| Prisma type | `import type` from `generated/prisma` anywhere | no report | N/A |
| Prisma value | a value import from `generated/prisma` or `@prisma/client` outside `lib/db` and `lib/access` | Prisma error | N/A |
| Climbing import | `../x` in a governed tree outside tests | error: use the `@/` alias | N/A |
| Dynamic import | `import('@/lib/db')` in a governed tree, the money layer included | error | `./` stays allowed |
| Module cycle | two feature modules import each other | `import/no-cycle` error | type-only imports never count |
| Raw query | `$queryRawUnsafe`, `$executeRawUnsafe` or `Prisma.raw` anywhere | error | N/A |
| Shipped code | the final tree | 5 accepted warnings, no error | N/A |

</frozen-after-approval>

## Code Map

- `eslint.config.mjs`: `defineConfig` over eslint-config-next's core-web-vitals and typescript configs, `globalIgnores` (L11 to L24), the money block (L25 to L43: `no-restricted-syntax`, three selectors `BinaryExpression[operator='+'] > Identifier[name=/amount|balance|centavos/]` for `+`, `-`, `*`), then the Storybook configs. eslint-config-next registers the `import` and `@typescript-eslint` plugins for every file, the node and typescript import resolvers (`@/*` from `tsconfig.json`), and `@typescript-eslint/no-require-imports` at error, so `require()` cannot bypass the import rule.
- `lib/money.ts`: exports one object, `money`, with `fromCentavos`, `toCentavos`, `add`, `subtract`, `multiply`, `percentage`, `convertToCOP`, `formatCOP`, `formatUSD`, `formatUVR`, `isPositive`, `isZero`, `max`, `min`, `sum`; no division function exists today.
- ESLint 9.39.4: core `no-restricted-imports` checks static imports, re-exports and `import x = require()`, never `import()`; its patterns take `regex` (case-insensitive unless `caseSensitive`), `allowTypeImports`, `allowImportNamePattern`. esquery 1.7 regex literals cannot hold `/`, so a slash operator is matched as a string attribute.
- eslint-plugin-import 2.32.0 (through eslint-config-next): `import/no-cycle` skips type-only imports and crashes on a virtual file unless `disableScc: true`.
- Prisma client importers: 14 files, 12 type-only; the two value imports sit in `lib/db.ts` and `lib/db/accounts.ts`. Nothing imports `@prisma/client` directly. `generated/prisma` is git-ignored, linted locally under its own `eslint-disable` header, absent in CI's lint job.
- Shipped code under the rules without exclusions: 30 files, 50 errors, all inside the ruled exclusions; with them, 0 errors.
- Tests: `__tests__/repo-config.test.ts` is the precedent for repository config tests at the root; Vitest's unit project collects `__tests__/*.test.ts`.
- Baseline on 907a862: `pnpm lint --max-warnings 5` exits 0 with the five accepted warnings in 8.9 to 9.4 s.

## Tasks & Acceptance

**Execution:**
- [x] `eslint.config.mjs`: remove the money block; after the Storybook configs add the money selectors, the dynamic import selectors, the tree table with its generated blocks, the Prisma, raw query and cycle blocks, and the exclusions with their comments (Design Notes).
- [x] `__tests__/lint-rules.test.ts`: the virtual-snippet cases per tree and the cycle fixture (Design Notes).
- [x] By the orchestrator: the local gates, lint's run time before and after, a scratch run showing each excluded file fails without its exclusion, the Security sweep, the `deferred-work.md` entry, `sprint-status.yaml`, and the local commit.

**Acceptance Criteria:**
- Given the final tree, when `pnpm typecheck`, `pnpm test:coverage`, `pnpm lint --max-warnings 5` and `pnpm build` run, then each exits 0 and lint reports exactly the five accepted warnings.
- Given each governed tree and the money layer, when the test lints a forbidden snippet there, then the expected rule reports it, and an allowed snippet draws no report from the new rules.
- Given any lint message naming a `money.*()` function, then that function exists on today's `money` export.

## Implementation Notes

- The table reads the diagram by node: a tree may import its own node, so `lib/money` and `lib/core` import each other. The cross-cutting services are three trees, each importing only itself and the domain core, as ruled and as AD-1 says (the orchestrator split a shared services tree after reading the diff).
- Each file pattern of a tree gets its own block (31), every one setting both rules' complete lists. `prisma/` takes the entry adapters' finer limits along with their allowlist.
- The climbing pattern and the dynamic import selector refuse a `..` segment anywhere in the path (`./../x` included), and the Prisma pattern takes any run of `./` and `../` before `generated/prisma`: each a superset of the Design Notes pattern.
- Review fixes: `middleware.ts` and `proxy.ts` are single-file trees too. A single file's `./` refusal and `lib/connection`'s `./tools` refusal also bind `import()`, so the matrix's "`./` stays allowed" holds in folder trees only. Prisma client values loaded through `import()` are refused wherever the static rule is.
- The cycle fixture has a `@/` pair, resolved through its own `tsconfig.json` by pointing the TypeScript import resolver at it in that instance's settings (the resolver otherwise reads the tsconfig in the process's cwd), and a `../` pair. Next's root given to that instance is the repository root, since a folder with no `app/` draws a console warning.
- Orchestrator checks on the final tree (2026-12-03): `pnpm typecheck`, `pnpm test:coverage` (273 tests, `lib/money.ts` at 100 percent), `pnpm lint --max-warnings 5` (0 errors, the five accepted warnings) and `pnpm build` (the 8 expected BetterAuthError lines) exit 0. Lint took 8.9 to 9.4 s on 907a862 on 2026-12-02; on 2026-12-03, timed alternately on the final tree, the old config took 10.5 to 12.0 s and the new one 10.2 to 11.9 s, so the rules add no measurable time. In scratch, the config with its 17 exclusions removed reports 50 errors in 30 files, each exclusion covering at least one of them and none left uncovered.

## Spec Change Log

## Review Triage Log

Pass 1 (2026-12-03). Layers: blind-hunter, edge-case-hunter, verification-gap, ponytail-review, ecc-verification-loop (READY). Design Review and Security Audit skipped: the diff holds no `.tsx` or `.css` under `app/` or `components/` and none of the audit's trigger paths. No intent_gap or bad_spec, so no loopback; the patches went back to the implementation subagent. D1 to D5 are the `deferred-work.md` entries this pass appends, in that order. Before the layers ran, the orchestrator split a shared services tree to match the ruling.

| # | Layer | Finding | Verdict | Evidence | Route |
|---|-------|---------|---------|----------|-------|
| 1 | blind-hunter | Dynamic `./` imports in the single-file trees, and `lib/connection`'s dynamic `./tools`, pass | medium | The dynamic selector refused only `@/`, `..` and computed paths; the single-file and `./tools` limits now bind `import()`, and the `lib/money.ts` case expects the refusal. | patch |
| 2 | blind-hunter | Prisma client values load through `import()` | medium | `import("@prisma/client")` passed in trees and the client's `@/` path passed outside them; one selector built from the Prisma pattern now sits in every syntax list outside `lib/db` and `lib/access`. | patch |
| 3 | blind-hunter | `Prisma.raw` under an alias is not matched | low | `no-restricted-properties` matches the object `Prisma` by name; no code renames it, and the fix adds a selector to every syntax list. | rejected |
| 4 | blind-hunter | Money operands inside `??`, a ternary, `await`, two wrappers or a template key, and `Number()`, escape the rule | medium | Each draws no report, but the owner ruled the operand and operator sets with one wrapper; widening them needs a ruling. | defer (D2, D3) |
| 5 | blind-hunter | The name heuristic's false positives are neither tested nor recorded | low | `rateLimitMs * 2` and `paymentCount + 1` are refused, the trade-off ruled at the checkpoint; the operand test now asserts both. | patch |
| 6 | blind-hunter | The test drops parse errors, so expected-empty cases can pass vacuously | medium | `reports()` kept only the four rules' messages; it now keeps fatal and rule-less ones, so a broken snippet fails its case. | patch |
| 7 | blind-hunter | The cycle test proves only the `../` form | medium | Governed modules must import through `@/`; a `@/` pair resolved through a fixture `tsconfig.json` now draws one cycle report each. | patch |
| 8 | blind-hunter | No test locks in that the arrows refuse type imports | low | A screen's `import type` from `@/lib/db/ledger` now expects the screens message. | patch |
| 9 | blind-hunter | The `deferred-work.md` entry the config cites is missing, and deferred item 6 stays open | low | The entry is an orchestrator task, appended as D1 before the commit; the log is append-only, so item 6 waits for the Epic 2 retrospective, as in Story 2.1. | rejected |
| 10 | blind-hunter | Exclusions sit on paths the target reuses, and nothing makes them expire | medium | `lib/db/accounts.ts` is also the accounts module's repository path, so a rewrite in place stays exempt until its line goes; the owner ruled comments and a `deferred-work.md` entry, and an expiry check is new surface. | defer (D1) |
| 11 | blind-hunter | Entry adapters and components cannot use the `format*` allowance before Story 2.4 | low | Today's `lib/money.ts` exports one `money` object, so the allowance has no name to match yet. | defer (D4) |
| 12 | blind-hunter | `sprint-status.yaml` says `in-progress` while the spec says review | false | Step 3 sets `in-progress`; step 5 moves the story to `review` before the commit. | rejected |
| 13 | edge-case-hunter | `middleware.ts` or `proxy.ts` reaches other trees with `./lib/...` | medium | Both are single-file trees now, refusing `./` statically and through `import()`. | patch |
| 14 | edge-case-hunter | A single file reaches other trees through `import("./db")` | medium | Same root as row 1. | patch |
| 15 | edge-case-hunter | `import("@prisma/client")` in a tree, or any `import()` of the client outside | medium | Same root as row 2. | patch |
| 16 | edge-case-hunter | `pg` and `@prisma/adapter-pg` values are not limited to `lib/db` | low | AD-1 names only the Prisma client, so the ruled boundary does not cover the driver packages. | defer (D5) |
| 17 | edge-case-hunter | An operand inside two wrappers | low | Same as row 4. | defer (D2) |
| 18 | edge-case-hunter | An operand inside `??`, `||`, a ternary branch or `await` | medium | Same as row 4. | defer (D2) |
| 19 | edge-case-hunter | Bitwise and shift operators and `~` on money | low | The ruled operator set excludes them. | defer (D3) |
| 20 | edge-case-hunter | Nested indexes and method reads of money arrays | low | Same as row 4. | defer (D2) |
| 21 | edge-case-hunter | `$` prefixed names and template literal keys | low | Same as row 4. | defer (D2) |
| 22 | edge-case-hunter | `Prisma.raw` under an alias or through a client's `Prisma` member | low | Same as row 3. | rejected |
| 23 | edge-case-hunter | `lib/connection` imports `././tools/x` | low | The pattern anchored one `./`; it now takes any run of them. | patch |
| 24 | edge-case-hunter | A module imports another module's repository with a `.js` extension | low | The repository pattern ended at `/` or the end; it now also ends at an extension. | patch |
| 25 | edge-case-hunter | Code lands as `lib/config.ts`, `lib/log.ts`, `lib/core.ts` or `lib/<module>.ts` | low | The Structural Seed places each in a folder, so no story makes such a file, and the fix adds single-file handling for each. | rejected |
| 26 | edge-case-hunter | A root file in `app/` imports `./mcp/...` | low | No route file imports a route module, and the fix adds a pattern to the screens tree. | rejected |
| 27 | edge-case-hunter | Tests named `*.spec.ts` or `*.test.mts` get layer limits | low | The tests glob read `*.test.{ts,tsx}`; it now reads `*.test.*`, while `*.spec.*` is outside the Tests convention. | patch |
| 28 | edge-case-hunter | Inline `import("...")` types cross AD-1's arrows | low | A type reference carries no runtime dependency, none exists, and the fix needs a per-tree selector. | rejected |
| 29 | edge-case-hunter | A parse failure passes an expected-empty case | medium | Same as row 6. | patch |
| 30 | edge-case-hunter | Claim: governed files reach old lib files and other trees without `@/` | medium | Same roots as rows 1 and 13. | patch |
| 31 | edge-case-hunter | Claim: the arrows bind type imports, but inline import types are not checked | low | Same as row 28. | rejected |
| 32 | edge-case-hunter | Claim: Prisma client values only in `lib/db` and `lib/access`, but `import()` passes | medium | Same as row 2. | patch |
| 33 | edge-case-hunter | Claim: tests take no layer limits, but a `*.spec.ts` does | low | Same as row 27. | patch |
| 34 | verification-gap | The cycle rule is tested only through `../` imports | medium | Filed with its probe; same fix as row 7. | patch |
| 35 | verification-gap | The relative forms of the Prisma value pattern are never exercised | low | Filed with its probe; cases in a module test and `vitest.config.ts` now expect the refusal. | patch |
| 36 | verification-gap | Rate, cost, singular quantity and centavos are never tested as refused names | low | Filed with its probe; the operand fixture now holds them. | patch |
| 37 | verification-gap | `/=`, `%=` and `**=` are never exercised | low | Filed with its probe; the operand fixture now holds them. | patch |
| 38 | verification-gap | A dynamic import climbing behind `./` is never exercised | low | Filed with its probe; a `./../db` load now expects the dynamic refusal. | patch |
| 39 | verification-gap | Other: the `deferred-work.md` entry and the review status are pending | false | Both are orchestrator tasks done before the commit. | rejected |
| 40 | ponytail-review | Pattern objects write `caseSensitive: true` by hand | low | A new pattern could drop the setting the spec requires; one `restrict()` helper now builds every pattern. | patch |
| 41 | ponytail-review | The generated allowlist pattern repeats the same keys | low | Same root as row 40. | patch |
| 42 | ponytail-review | `singleFiles` has one caller | false | No harm named; the name says which files refuse `./`, a list that grew in review. | rejected |
| 43 | ponytail-review | `createRequire` reads React's package file only for its version | low | React exports `version`; the test now imports it. | patch |
| 44 | ecc-verification-loop | The `deferred-work.md` entry is not yet added | false | Same as row 39. | rejected |
| 45 | ecc-verification-loop | The story sits at `in-progress` | false | Same as row 12. | rejected |
| 46 | ecc-verification-loop | The dynamic import message is wider than the rule, and bare-package Prisma loads pass | low | The message named only `./` paths while packages are allowed; it now names both, and row 2 covers the loads. | patch |
| 47 | ecc-verification-loop | `pnpm test:coverage`, `pnpm lint --max-warnings 5` and `pnpm build` were not observed by the layer | false | The orchestrator ran all four on the final tree: each exits 0, with 273 tests and the five warnings. | rejected |

## Design Notes

Blocks, in order after the Storybook configs. A base block for every file but the money layer and `components/atoms/CurrencyDisplay/**` sets `no-restricted-syntax` to the money selectors. A block for every file but `lib/db.ts`, `lib/db/**` and `lib/access/**` sets `no-restricted-imports` to the Prisma pattern. One block per tree (files from the table, ignoring tests and the exclusions) sets `no-restricted-imports` to its complete list (climbing, the Prisma pattern unless `lib/db` or `lib/access`, its allowlist, its finer limits or repository limit) and `no-restricted-syntax` to the money selectors plus the dynamic import selectors, the money layer's block to the dynamic import selectors alone. Nested and single-file trees get their own blocks (`lib/connection` ignores `lib/connection/tools/**`; `app/**` ignores `app/mcp/**`).

Allowlist pattern per tree: `^@/(?!(?:<allowed addresses>)(?:/|$))`, addresses `app` (without `app/mcp`), `app/mcp`, `lib/connection/tools`, `worker`, `prisma`, `lib/<module>` (without `lib/connection/tools`), `lib/money`, `lib/core`, `lib/db`, `lib/config`, `lib/log`, `lib/crypto`, `components`, `generated/prisma`. Prisma pattern: `^(?:(?:@/|\./|(?:\.\./)+)generated/prisma|@prisma/client)(?:/|$)` with `allowTypeImports`.

Messages (examples): "Money arithmetic belongs in lib/money (NFR-1): add amounts with money.add() or money.sum()."; "Screens import only feature modules, components, the domain core, lib/config, lib/log and lib/crypto (AD-1)."; "Only lib/db and lib/access import Prisma client values; use import type here (AD-1)."; "Raw SQL runs only through the parameterized template form of $queryRaw or $executeRaw (AD-1)."

Test: one ESLint instance at the repository root, `lintText` at virtual paths, each case asserting the exact set of reports from the four rules, keyed by rule and message. Per governed tree a money case, a forbidden import, a Prisma value import and a raw query call; the money layer quiet on arithmetic but refusing a cross-tree and a dynamic import; `lib/db` and `lib/access` quiet on Prisma values; tests and config files. The cycle fixture writes two fictional modules importing each other, and two files importing each other inside `lib/core`, to `os.tmpdir()`, lints them with the repository config from that folder (React's version and Next's root given to that instance only), expects the cycle on the modules and none in the core, and removes the folder.

## Verification

**Commands:**
- `pnpm typecheck`: exit 0.
- `pnpm test:coverage`: exit 0, the new test included, every threshold met.
- `pnpm lint --max-warnings 5`: exit 0, the five accepted warnings, no error.
- `pnpm build`: exit 0.
