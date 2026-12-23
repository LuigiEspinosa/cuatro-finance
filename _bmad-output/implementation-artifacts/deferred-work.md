# Deferred work

- source_spec: `_bmad-output/implementation-artifacts/spec-secure-buildable-baseline.md`
  summary: Resolve the two lint warnings that `eslint-config-next` 16.4.5 raises on existing code.
  evidence: `react-hooks/incompatible-library` flags `form.watch()` in `app/(app)/accounts/AddAccountModal.tsx` and `app/(app)/accounts/[id]/AddTransactionModal.tsx`. Fixing them changes form re-render behavior, which the maintenance spec rules out. The owner accepted them as warnings on 2026-11-26; `pnpm lint` still exits 0. The compiler warnings have no runtime effect while React Compiler stays off. Story 2.7 removed the shared client's post-sign-in redirect with its `@next/next/no-location-assign-relative-destination` warning, and the TOTP step's two exits now go to the accepted return address by a full page load kept on purpose (AD-4), which the rule no longer reports because the destination is a prop; the lint cap dropped from 5 to 2.
- source_spec: `_bmad-output/implementation-artifacts/spec-secure-buildable-baseline.md`
  summary: Make a clean-checkout `pnpm install --frozen-lockfile && pnpm build` one of the gates once CI or a deploy job exists.
  evidence: `pnpm build` now runs `prisma generate` first, but no gate builds a tree that lacks the git-ignored `generated/prisma`. AGENTS.md's pre-push checks and both verification-loop layers leave build out on purpose, and there is no CI.
- source_spec: `_bmad-output/implementation-artifacts/spec-secure-buildable-baseline.md`
  summary: Remove `@testing-library/react` and `@testing-library/jest-dom`, or bring back a DOM test environment when component tests are planned.
  evidence: No tracked file imports either package, Vitest runs with `environment: "node"`, and `jsdom` is gone. The maintenance spec kept every other dependency where it was.
- source_spec: `_bmad-output/implementation-artifacts/spec-secure-buildable-baseline.md`
  summary: Bring README.md in line with the repository.
  evidence: It names Next.js 15, a `test:e2e` script, a `docker compose exec pnpm` service and a `prisma/seed/demo.ts` script, none of which exist, plus a GitHub Actions deploy although there is no CI. It also never lists `pnpm lint`. All of this predates the maintenance spec.
- source_spec: `_bmad-output/implementation-artifacts/spec-secure-buildable-baseline.md`
  summary: Make the Prisma CLI, the seed and Next.js read the same env files with the same precedence.
  evidence: `prisma.config.ts` loads only `.env`, through `dotenv/config`. README's setup creates `.env.local`, which Next.js prefers and `prisma/seed/admin.ts` loads without override. So with only `.env.local`, `prisma migrate deploy` sees no `DATABASE_URL`, and with both files, `prisma db seed` takes the values from `.env`. The maintenance spec kept `dotenv/config` on purpose.
- source_spec: `_bmad-output/implementation-artifacts/spec-secure-buildable-baseline.md`
  summary: Extend the money-arithmetic lint rule to member expressions, compound assignment and division.
  evidence: Its selectors in `eslint.config.mjs` only match a bare identifier operand of `+`, `-` and `*`, so `account.balance_centavos + x`, `+=` and `/` pass unflagged. No such code exists today.
- source_spec: `_bmad-output/implementation-artifacts/spec-secure-buildable-baseline.md`
  summary: Bound the page size of every list to a positive integer range (FR-9).
  evidence: details in the local assessment. FR-9 lands in Story 2.9.
- source_spec: `_bmad-output/implementation-artifacts/spec-secure-buildable-baseline.md`
  summary: Align the `package.json` version with the CHANGELOG's latest release.
  evidence: `package.json` says 0.2.0, while the CHANGELOG's latest section is [0.3.0], dated 2026-03-31.
- source_spec: `_bmad-output/implementation-artifacts/spec-secure-buildable-baseline.md`
  summary: Decide whether `.env.development` should be ignored like `.env` and `.env.production`.
  evidence: No `.gitignore` rule has matched `.env.development`, before or after the maintenance spec. `.env`, `.env.production`, `.env.test` and the `.local` variants are all ignored, and `.env.example` is the tracked template.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-1-remove-the-unused-testing-library-packages.md`
  summary: Put the clean-checkout frozen-lockfile install and build on the normal check path, so a committed lockfile that no longer installs cannot pass the pre-push checks.
  evidence: Story 1.1's verification-gap review found that `pnpm typecheck`, `pnpm test` and `pnpm lint` never install or read the lockfile, so only the hand-run clean-checkout check catches it. Epic 2's continuous checks are planned to run it on every push, the gate the clean-checkout entry above already defers.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-1-remove-the-unused-testing-library-packages.md`
  summary: pre-existing security finding, tracked privately
  evidence: details in the local assessment
- source_spec: `_bmad-output/implementation-artifacts/spec-1-1-remove-the-unused-testing-library-packages.md`
  summary: Word Story 1.3's criterion and AD-32's advisory exception the way NFR-6 does, so only the version a known advisory names as its fix may skip the 7-day hold.
  evidence: NFR-6 defines a known advisory as one the package manager's audit of production dependencies reports at high or above, while Story 1.3's criterion in `epics.md` and AD-32 in the architecture spine say "a version an advisory names as its fix". Story 1.1's review corrected the same wording in `epic-1-context.md`, which Story 1.3's build loads in place of the PRD.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-hold-every-new-dependency-version-for-7-days.md`
  summary: Record an accepted advisory's NFR-6 response outside the repository, never through `pnpm audit --ignore` or `--ignore-unfixable`, which store the accepted ids in `pnpm-workspace.yaml`.
  evidence: pnpm 10.34.7's audit command writes those ids through its settings writer, and `pnpm-workspace.yaml` is committed, while NFR-6 keeps the recorded response outside the public repository. Story 1.3's review raised it because the file's new comment names `pnpm audit --prod`; the rule belongs with NFR-6's deploy check.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-hold-every-new-dependency-version-for-7-days.md`
  summary: Add a test, run by `pnpm test`, that reads pnpm's effective config at the repository root and asserts that `minimumReleaseAge` is 10080 and that every `minimumReleaseAgeExclude` entry is an exact `name@version` (NFR-6, AD-32).
  evidence: Story 1.3's verification-gap review found that no gate reads the setting: typecheck, the four test files, lint and the frozen-lockfile clean checkout all pass with or without it, and that story's boundaries ruled out test files. `__tests__/repo-config.test.ts` already loads real repository config, and Epic 2's continuous checks would then run the case on every push.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-hold-every-new-dependency-version-for-7-days.md`
  summary: pre-existing security finding, tracked privately
  evidence: details in the local assessment
- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-hold-every-new-dependency-version-for-7-days.md`
  summary: pre-existing security finding, tracked privately
  evidence: details in the local assessment
- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-hold-every-new-dependency-version-for-7-days.md`
  summary: pre-existing security finding, tracked privately
  evidence: details in the local assessment
- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-hold-every-new-dependency-version-for-7-days.md`
  summary: Decide whether NFR-6's advisory exception also admits the same-version sibling packages a fix release needs, each as an exact `minimumReleaseAgeExclude` entry under the same advisory id, and word AD-32 and Story 1.3's criterion to match.
  evidence: `next` 16.4.5 pins `@next/env` and its eight `@next/swc-*` builds at 16.4.5, and they publish together, so the hold would refuse them while the rule admits only the version the advisory names. Story 1.3's comment states the rule as NFR-6, AD-32 and the story's criterion word it, so the change starts in the planning record.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-2-u1-next-js-16-4-6-and-react-19-3-1.md`
  summary: Give each framework upgrade a check that runs the upgraded app before Story 3.5's journey harness exists: a request served by the built app, or the build's route list and logged errors compared with the previous commit's.
  evidence: U1's typecheck and its four node-environment test files never load React or Next.js, and the clean-checkout build compiles request-time routes without serving them and is judged by exit code (AGENTS.md), so a runtime regression from an upgrade step passes every current check.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-2-u1-next-js-16-4-6-and-react-19-3-1.md`
  summary: Move `@types/react` and `@types/react-dom` to React 19.3's declarations under the 7-day hold, since no upgrade step names them.
  evidence: U1 moved `react` and `react-dom` to 19.3.1 while the lockfile keeps `@types/react` 19.2.14 and `@types/react-dom` 19.2.3, so typecheck checks React usage against 19.2 declarations; the owner ruled they move only if a gate needs it, and every gate passed.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-2-u1-next-js-16-4-6-and-react-19-3-1.md`
  summary: Decide whether NFR-6's advisory exception also admits a package the fix release requires at a different version and publishes with it, as `react-dom` requires `scheduler`.
  evidence: NFR-6 and AD-32 admit only the packages the fix release pins at its own version, and React moves `scheduler` at its own version number (`react-dom` 19.3.1 requires `scheduler` `^0.28.0`), so such a package would wait out the 7-day hold while the fix itself could enter at once.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-1-continuous-checks-on-every-push-to-main.md`
  summary: Lower the `--max-warnings` cap in `.github/workflows/ci.yml` in the same commit that replaces the code carrying an accepted lint warning, so the cap always equals the warnings still accepted (NFR-10, AD-27).
  evidence: The lint gate counts warnings and cannot tell which ones they are, so once an accepted warning is gone a new one keeps the count at five and passes. The owner ruled the count cap at Story 2.1's plan checkpoint with this entry as its safeguard, and four of Story 2.1's review layers raised the swap.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-1-continuous-checks-on-every-push-to-main.md`
  summary: Before the first `*.int.test.ts` that writes, make the `int` project refuse any database but a throwaway one, and have AGENTS.md's `test:int` line say the database must be throwaway.
  evidence: Vitest does not load `.env`, so `pnpm test:int` runs against whatever database the shell's `DATABASE_URL` names; Story 2.1's one integration test only reads (`select 1`), and AD-27 runs integration tests against CI's service or Compose.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-1-continuous-checks-on-every-push-to-main.md`
  summary: Decide whether owner ruling 10's registry-only check extends to dependency overrides and the lockfile, for example a test that every `pnpm-lock.yaml` resolution is a registry integrity (NFR-6, AD-32).
  evidence: Story 2.1's criterion scopes the check to `package.json`'s dependency fields, so overrides and lockfile resolutions need the owner's ruling; no override exists today.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-1-continuous-checks-on-every-push-to-main.md`
  summary: When the first server action lands, name its file convention (`actions.ts` beside each page) in the spine's Consistency Conventions or AGENTS.md, or widen NFR-10's server-action coverage glob to the name chosen.
  evidence: Story 2.1 counts server actions as `app/**/actions.ts`, as ruled, and a category with no files passes; the spine says only "server actions beside each page", so an action in a file with another name would sit outside the 80 percent threshold.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-1-continuous-checks-on-every-push-to-main.md`
  summary: Decide how unit and integration coverage combine before a feature module's lines are reached only by `*.int.test.ts` files (NFR-10).
  evidence: `pnpm test:coverage` runs the unit project alone, so lines only an integration test reaches count as uncovered toward the module's 80 percent; the stories under `lib/access` (2.7, 2.10) are the first likely to meet it.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-1-continuous-checks-on-every-push-to-main.md`
  summary: Name CI's exact commands in AGENTS.md's pre-push line: `pnpm test:coverage` and `pnpm lint --max-warnings 5`, in place of `pnpm test` and `pnpm lint`.
  evidence: Pushes go straight to `main`, so a missed coverage threshold or an extra warning surfaces only in CI after `main` has moved, while NFR-10 asks the gates to pass before every push as well; the workflow defers fixes to agent-context files.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-1-continuous-checks-on-every-push-to-main.md`
  summary: Tell agents in AGENTS.md to confirm that a push's CI run passed (for example `gh run list --branch main --limit 1`) before reporting a story done, and what to do when `main` goes red.
  evidence: Story 2.1 moves the clean-checkout build into CI, so a story's build is now proven only by its run, and AGENTS.md says nothing about reading that result; the workflow defers fixes to agent-context files.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-1-continuous-checks-on-every-push-to-main.md`
  summary: Confirm that a failed run's email reaches the owner (FR-17): the account's Settings, Notifications, System, Actions set to Email on a watched repository, proven by the first failed run or one made on purpose.
  evidence: GitHub sends the Actions notice to the user who triggered the run, under that account's setting, which no file in the repository can show; Story 2.1 adds no notifier of its own, as ruled.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-1-continuous-checks-on-every-push-to-main.md`
  summary: pre-existing security finding, tracked privately
  evidence: details in the local assessment
- source_spec: `_bmad-output/implementation-artifacts/spec-2-2-lint-rules-for-money-arithmetic-and-module-boundaries.md`
  summary: Delete each Story 2.2 lint exclusion in `eslint.config.mjs` when its story retires the file: `app/api/auth/**` with Story 2.7; `lib/db/accounts.ts` and `lib/db/transactions.ts` with Story 2.8, or with Story 2.5 if it rewrites them first; `prisma/seed/admin.ts` with Story 2.14; the old screens, the old JSON API, `app/layout.tsx`, the old component folders and the currency display's money exclusion across Epic 3.
  evidence: An excluded file sits outside the layer and dynamic import checks, so code rewritten in place under its line (the accounts repository path is also the target `lib/db/<module>` path) stays exempt until someone deletes the line; the rewriting story deletes it in the same change, and a committed check that each exclusion still matches a failing file would make that automatic.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-2-lint-rules-for-money-arithmetic-and-module-boundaries.md`
  summary: Decide whether NFR-1's money rule widens to operand forms outside the ruled set: two stacked wrappers, `??` and `||`, ternary branches, `await`, call results and method reads, nested indexes, `$` prefixed names and template literal keys.
  evidence: Review probes showed `(tx.fee ?? 0n) + x` and `(tx.amount as unknown as bigint) + 1n` draw no report; the owner ruled identifiers and member expressions inside at most one wrapper, so a wider set needs a ruling.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-2-lint-rules-for-money-arithmetic-and-module-boundaries.md`
  summary: Decide whether lint refuses bitwise and shift operators, `~`, and `Number()`, `parseFloat()` and `parseInt()` on money names outside `lib/money` (AD-13: no float holds money).
  evidence: `amount | 0` and `Number(balance)` draw no report; the ruled operator set covers arithmetic, compound assignment, increment and decrement, and unary minus and plus only.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-2-lint-rules-for-money-arithmetic-and-module-boundaries.md`
  summary: Story 2.4 exports the money formatters as named `format*` functions, Story 2.3 names its module `lib/core/dates` with `format*` date formatters, and AD-6's errors live in `lib/core/errors`.
  evidence: Story 2.2's finer limits let entry adapters and components take only those names and paths from the domain core, and today's `lib/money.ts` exports one `money` object, so no new screen or component can import a money formatter until Story 2.4 lands.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-2-lint-rules-for-money-arithmetic-and-module-boundaries.md`
  summary: Decide whether lint limits the database driver packages `pg` and `@prisma/adapter-pg` to `lib/db`, as it limits the Prisma client's values to `lib/db` and `lib/access` (AD-1).
  evidence: Both are installed, and AD-1 names only the Prisma client, so a value import of either outside `lib/db` draws no report today.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-3-bogota-dates-and-one-business-day-calendar.md`
  summary: The old JSON API's transaction list pages by `transaction_date` with `lt`, so when a page ends partway through a date the rest of that date's rows never appear; the API that replaces it pages on a unique key such as (`transaction_date`, `id`).
  evidence: The old form already wrote every entry of one day at that day's UTC midnight, so the skip predates Story 2.3, which only renames the cursor's column; no client in the repository reads `nextCursor`, and AD-5 retires the old API in Epic 3.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-3-bogota-dates-and-one-business-day-calendar.md`
  summary: The old add-transaction form has no date input and defaults its date to the browser's UTC date, so after 19:00 in Bogotá it proposes the next day, and its Save button is `type="button"` with no handler, so the form never submits; Epic 3's entry form replaces it (FR-11).
  evidence: `app/(app)/accounts/[id]/AddTransactionModal.tsx` L53 and L142; Story 2.3's spec rules the default date out of scope, and below the form the API, `lib/db` and the `DATE` column keep a posted Bogotá date (its int tests at 19:30 and 21:00).
- source_spec: `_bmad-output/implementation-artifacts/spec-2-3-bogota-dates-and-one-business-day-calendar.md`
  summary: Confirm that no deployed `DATABASE_URL` carries its own `options` parameter, since pg lets it replace the `-c TimeZone=UTC` that `lib/db.ts` sets (AD-8); if one may, merge the setting into the URL's options or check `current_setting('TimeZone')` at startup.
  evidence: Unverified, medium if true: pg 8.20.0 lays the parsed URL's parameters over the explicit config, and adapter-pg reads and writes `timestamptz` correctly only in a UTC session; CI's URL has no `options`, and its int test asserts that the session zone's source is `client`.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-3-bogota-dates-and-one-business-day-calendar.md`
  summary: Add `pnpm exec prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --exit-code` after `prisma migrate deploy` in CI's integration job, so a migration that leaves the database apart from `schema.prisma` fails CI before Stories 2.5 and 2.6 reshape more tables.
  evidence: Story 2.3 ran that drift check by hand on its throwaway database (exit 0, no difference), and its migration test checks the converted columns and the renamed index, but its run limited the `ci.yml` edit to the migration step.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-3-bogota-dates-and-one-business-day-calendar.md`
  summary: pre-existing security finding, tracked privately
  evidence: details in the local assessment
- source_spec: `_bmad-output/implementation-artifacts/spec-2-4-the-money-layer-ratified-with-exact-parsing-and-crypto-precision.md`
  summary: A fetched crypto quantity at or above 10^15 or a fetched USD price at or above 10^9 fails its job visibly: the rates and prices stories call `lib/money`'s `withinBound` in their fetch jobs (AD-13).
  evidence: Story 2.4 built the check and its tests; no fetch job exists yet, so the job half of that acceptance criterion waits for the story that writes the job.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-4-the-money-layer-ratified-with-exact-parsing-and-crypto-precision.md`
  summary: The old dashboard's net worth sums every account's `balance_centavos` whatever its currency and shows the total as COP; Epic 3's dashboard converts each balance before summing (R-2, NFR-1).
  evidence: `app/(app)/dashboard/page.tsx` L15 sums across accounts; Story 2.4 only renamed its call to `sum`.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-4-the-money-layer-ratified-with-exact-parsing-and-crypto-precision.md`
  summary: The old currency display formats every currency but USD with `formatCOP`, so an EUR, BTC, ETH or USDT amount reads as COP rounded to the peso; the amount display that replaces it shows each amount with its own code and scale (R-1).
  evidence: `components/atoms/CurrencyDisplay/CurrencyDisplay.tsx` L28 and L29 send the default arm to `formatCOP`; before Story 2.4 the same amounts showed the peso sign, and the owner kept the old screens to the importer edits.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-4-the-money-layer-ratified-with-exact-parsing-and-crypto-precision.md`
  summary: EXPERIENCE.md shows a UVR balance with 6 decimal places while `formatUVR` keeps the old screens' 2 to 6; the story that first shows a UVR balance on the new design moves it to 6 (R-8).
  evidence: Story 2.4's owner ruling left the old screens' UVR line unchanged, and EXPERIENCE.md's Money display section sets the 6.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-4-the-money-layer-ratified-with-exact-parsing-and-crypto-precision.md`
  summary: Decide whether the money rule's coercion selector also refuses `.toNumber()`, `new Number()` and a money value reached through a call, such as `Number(fromCentavos(balance))` (AD-13: no float holds money).
  evidence: Story 2.4's ruling names `Number()`, `parseFloat()` and `parseInt()` on a money name, which is what the rule refuses; review probes showed the other forms draw no report, and no shipped code uses them.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-4-the-money-layer-ratified-with-exact-parsing-and-crypto-precision.md`
  summary: pre-existing security finding, tracked privately
  evidence: details in the local assessment
- source_spec: `_bmad-output/implementation-artifacts/spec-2-4-the-money-layer-ratified-with-exact-parsing-and-crypto-precision.md`
  summary: pre-existing security finding, tracked privately
  evidence: details in the local assessment
- source_spec: `_bmad-output/implementation-artifacts/spec-2-4-the-money-layer-ratified-with-exact-parsing-and-crypto-precision.md`
  summary: pre-existing security finding, tracked privately
  evidence: details in the local assessment
- source_spec: `_bmad-output/implementation-artifacts/spec-2-5-the-ledger-s-tables-reshaped.md`
  summary: Print each transaction's sign from its direction, so a debit reads minus and a credit plus (EXPERIENCE.md's sign rule); until the story that rebuilds Movimientos (3.8), the old transaction row prints every amount with a plus.
  evidence: `components/molecules/TransactionRow/TransactionRow.tsx` passes `amount_centavos`, a magnitude since Story 2.5 (AD-13), to the currency display with its sign shown; Story 2.5's boundary kept the old row unedited, and debits typed through the old form already printed a plus.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-5-the-ledger-s-tables-reshaped.md`
  summary: Answer the old transactions route through `jsonResponse`, as its sibling routes do, or retire it with Story 3.8: it replies through `NextResponse.json`, which throws on a bigint, so adding a transaction saves it and answers 500, and a list holding rows fails.
  evidence: Reproduced: `Response.json` throws "Do not know how to serialize a BigInt"; the reply in `app/api/accounts/[id]/transactions/route.ts` predates Story 2.5, which left it as it was.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-5-the-ledger-s-tables-reshaped.md`
  summary: An edit through the old account form keeps every field the form does not show, the AFC and UVR mortgage settings included (FR-12).
  evidence: Reproduced on zod 4.3.6: the update schema in `lib/validators/accounts.ts` fills both settings' `.default(false)` when the form leaves them out, so a rename sets both false; it behaved the same before Story 2.5, whose boundary kept the old screens' behavior, and Story 3.9 rebuilds the edit.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-5-the-ledger-s-tables-reshaped.md`
  summary: Story 6.3's transfer command refuses a transaction already in a transfer, since AD-3's constraint binds each side column alone and one transaction could otherwise be the from side of one transfer and the to side of another.
  evidence: Planned in Story 2.5's Design Notes; the review confirmed that the two unique indexes on `transfers` allow it.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-5-the-ledger-s-tables-reshaped.md`
  summary: The commands that write opening values (Stories 3.7 and 10.8) keep at most one per account outside rejected ones, since no constraint holds it and the balance query adds every opening value in force.
  evidence: Planned in Story 2.5's Design Notes; the migration and the old account form each write exactly one.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-5-the-ledger-s-tables-reshaped.md`
  summary: Decide whether the coercion rule also refuses `Number`, `parseFloat` or `parseInt` passed as a callback, as in `amounts.map(Number)`, and a `toNumber` reached through a template literal key or by destructuring (AD-13).
  evidence: The owner's ruling names a coercion with a money name inside its argument and every `toNumber` use; the review showed that the callback forms hold no argument and that the member selector sees neither a template key nor a destructured name; no shipped code uses any of them.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-5-the-ledger-s-tables-reshaped.md`
  summary: Before the ledger tables migration runs on a kept database, revoke at its provider any bank link that its header check counts, since the migration drops the local link id and token.
  evidence: Whether a kept row holds a live link is a data question that the header check's bank sync line answers (medium if one does, unverified); no code in the repository talks to the provider.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-5-the-ledger-s-tables-reshaped.md`
  summary: Make every Storybook fixture value fictional, as the privacy rule requires.
  evidence: Two fixture files that Story 2.5 edits keep values from before the rule, on lines the story left unchanged; the owner rules on the cleanup.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-5-the-ledger-s-tables-reshaped.md`
  summary: Page the old transaction list stably: it pages by date alone, so rows sharing a date at a page boundary never return, and it parses its cursor with `new Date`; Story 2.9's stable lists (AD-12) replace both.
  evidence: Unchanged by Story 2.5, which kept `listTransactions`' paging in `lib/db/ledger.ts`; two review layers traced both.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-5-the-ledger-s-tables-reshaped.md`
  summary: pre-existing security finding, tracked privately
  evidence: details in the local assessment
- source_spec: `_bmad-output/implementation-artifacts/spec-2-5-the-ledger-s-tables-reshaped.md`
  summary: pre-existing security finding, tracked privately
  evidence: details in the local assessment
- source_spec: `_bmad-output/implementation-artifacts/spec-2-6-rates-prices-and-planning-tables-reshaped.md`
  summary: Prove again, once Story 2.14 writes the fictional seed, that the migrations apply cleanly to an empty database and that the seed loads over them: given an empty throwaway database, when every migration applies and the fictional seed loads, then both exit 0.
  evidence: Story 2.6's acceptance line names the fictional seed, which Story 2.14 creates; Story 2.6 proved the line on an empty database and on fictional rows in today's shape (its replay int test), and Story 2.14's criteria do not carry it.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-6-rates-prices-and-planning-tables-reshaped.md`
  summary: Key one live asset price per asset, date and source, one live UVR value per date, and one live holiday override per date with the commands that write them, in Stories 10.2, 6.4 and 14.5.
  evidence: Story 2.6 keys only the TRM's validity (AD-3) and the budget month (AD-9), whose rules the plan fixes; when a fetched price outranks a manual one (FR-21), how an official UVR replaces a manual one (FR-23), and how an override changes (FR-41) are those stories' rules.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-6-rates-prices-and-planning-tables-reshaped.md`
  summary: In Stories 6.1, 6.4, 10.2 and 10.3, each command that stores a TRM, price or UVR value refuses one past its column's scale of 2, 18 or 6 decimals.
  evidence: Postgres rounds a NUMERIC value to its column's scale on write without an error; probed on postgres:17-alpine, 4000.125 written to a NUMERIC(20,2) TRM rate reads back as 4000.13 (AD-13: a fetched value is stored only when it fits its column's precision).
- source_spec: `_bmad-output/implementation-artifacts/spec-2-6-rates-prices-and-planning-tables-reshaped.md`
  summary: Reconcile AD-2's list of global reference tables with the epics, which name the holiday override table one: add it to AD-2's list, or the owner rules it owner-scoped and a later story adds its owner_id.
  evidence: AD-2 lists TRMs, asset prices, UVR values, job state, the outbox, backup runs and manifests, and restore checks; Story 2.6's criteria and Story 14.5 call the holiday override table a global reference table, and Story 2.6 built it without owner_id as the owner ruled at its plan checkpoint; AD-3's single owner row leaves no harm meanwhile.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-7-one-guard-at-every-entry-point.md`
  summary: In Story 3.4, Salir and the redirect to Iniciar sesión leave the signed-in screens by a document navigation, so Back and a restored history entry show Iniciar sesión (FR-3, AD-4).
  evidence: EXPERIENCE.md's Session ended state and AD-4 require it, and Story 2.7's post-sign-in navigation is a document navigation for the same reason; details in the local assessment.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-7-one-guard-at-every-entry-point.md`
  summary: Story 2.7 meets Story 3.6's first two criteria on today's sign-in screens, so Story 3.6 keeps only the browser auth client's removal and the journey acceptance.
  evidence: The return address (AD-4) had to cross the TOTP step, so Story 2.7 moved the TOTP redirect from the shared client's callback into the sign-in form; signing in now lands on the accepted address or the default screen, and the shared client's accepted redirect warning is gone, with the lint cap dropped from 5 to 2.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-7-one-guard-at-every-entry-point.md`
  summary: pre-existing security finding, tracked privately
  evidence: details in the local assessment
- source_spec: `_bmad-output/implementation-artifacts/spec-2-7-one-guard-at-every-entry-point.md`
  summary: pre-existing security finding, tracked privately
  evidence: details in the local assessment
- source_spec: `_bmad-output/implementation-artifacts/spec-2-7-one-guard-at-every-entry-point.md`
  summary: pre-existing security finding, tracked privately
  evidence: details in the local assessment
- source_spec: `_bmad-output/implementation-artifacts/spec-2-7-one-guard-at-every-entry-point.md`
  summary: In Epic 3's rebuilt screens, a press on a signed-in link shows a pending state while the server answers, since link prefetch stays off (AD-4).
  evidence: With prefetch off every signed-in navigation waits on the server, and Next 16.4.6's useLinkStatus gives a Link its pending state; Story 2.7's edits to the old screens stop at what the guard, the caching rules, and the return address force.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-7-one-guard-at-every-entry-point.md`
  summary: Story 3.5's journey harness covers the sign-in forms: the step to TOTP carrying the return address, and the exit to it by a document navigation after a code or a backup code (AD-4).
  evidence: No DOM test tooling exists and no dependency may be added, so Story 2.7 tests the sign-in pages' hand-off of both addresses and not the forms themselves.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-7-one-guard-at-every-entry-point.md`
  summary: pre-existing security finding, tracked privately
  evidence: details in the local assessment
- source_spec: `_bmad-output/implementation-artifacts/spec-2-8-one-write-path-with-its-audit.md`
  summary: Stories 4.3 and 13.2 create the app's and the worker's login roles as members of `cuatro_finance_runtime`, owning no table, run the migrations under a role of their own, and confirm the connected role at deployment (AD-30).
  evidence: Story 2.8's migration creates the group role, with no login and no password, and its grants; the logins and their passwords belong to each host. A migration role without CREATEROLE needs the group created before the migration runs.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-8-one-write-path-with-its-audit.md`
  summary: Stories 8.4 and 12.3 set `lib/db.ts`'s `timeLimitMs` from the measured worst case of the range undo and the import confirmation, and Story 13.6 confirms it on the host (NFR-9).
  evidence: Story 2.8 set 30 seconds per attempt from its own batch: on a development machine, posting 5.000 rows took about 3 seconds and voiding them one by one 6 to 10.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-8-one-write-path-with-its-audit.md`
  summary: Story 2.9 gives every text, id and digit string a command takes an upper length, and answers text PostgreSQL cannot store (a NUL character or an unpaired surrogate) with `invalid_input` and its recorded refusal (FR-10, FR-55).
  evidence: Reproduced on postgres 17: a JSONB column refuses both with SQLSTATE 22P05 or 22P02, so the call throws and nothing is written. The old schemas, whose fields the commands kept, behaved the same.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-8-one-write-path-with-its-audit.md`
  summary: Story 2.10's security event table revokes UPDATE from `cuatro_finance_runtime` in its own migration, as does every later insert-only table (AD-3, AD-30).
  evidence: Story 2.8's default privileges give each later table SELECT, INSERT and UPDATE, which the domain tables need; `write.int.test.ts` shows where to assert an insert-only table's grants.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-8-one-write-path-with-its-audit.md`
  summary: The trigger paths of the security review layer in `_bmad/custom/bmad-build.toml` and `_bmad/custom/bmad-code-review.toml` name each module's `commands.ts` in place of `lib/validators/`, and `lib/access/` in place of `lib/auth.ts`.
  evidence: Story 2.8 moved the write schemas into `lib/accounts/commands.ts` and `lib/ledger/commands.ts`, and Story 2.7 moved the auth code, so a change to those files alone would not start that layer.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-8-one-write-path-with-its-audit.md`
  summary: Story 3.5's journey harness submits the rebuilt account and transaction forms and sees each write apply.
  evidence: No DOM test tooling exists and no dependency may be added, so Story 2.8 tests the four routes with the bodies the old forms send, read by hand, and not the forms themselves.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-8-one-write-path-with-its-audit.md`
  summary: pre-existing security finding, tracked privately
  evidence: details in the local assessment
- source_spec: `_bmad-output/implementation-artifacts/spec-2-8-one-write-path-with-its-audit.md`
  summary: Settle whether Node 24.15.0 itself makes a Vitest worker die now and then during `pnpm test:int` on the Windows development machine ("Worker exited unexpectedly", exit code 0xC0000409).
  evidence: Seen in 7 of about 190 full runs while Story 2.8 was built, with no message and no Node report. An instrumented run caught one: the worker ran `rates-and-planning-tables-migration.int.test.ts`, which Story 2.8 does not change and which loads only `pg`, one second in, with a 13 MB heap and no native module. 90 runs of the code before the story showed none, which that rate leaves possible. nodejs/node issue 62991 reports native crashes of 24.15.0 on Windows that 24.14.1 does not show, with another exit code; the same loop on another Node 24 version would settle it. CI runs on Linux. Run the suite again after such a crash, on a fresh throwaway database.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-9-owner-scoped-reads-bounded-and-stable-lists-and-bad-input-answered.md`
  summary: Story 11.4 builds the escaped LIKE with its feed text filter, as the one exception to the `textFilter` lint entry, so a wildcard in the searched text matches only itself (AD-1, AD-14).
  evidence: Story 2.9's owner ruling took the lint entry alone, since no text filter exists yet; a probe on PostgreSQL 17 with Prisma 7.10.1 showed `contains` passing its text to LIKE as a pattern, while a backslash-escaped parameter in a parameterized LIKE matched literally.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-9-owner-scoped-reads-bounded-and-stable-lists-and-bad-input-answered.md`
  summary: Tests of the old screens' Story 2.9 edits: each old form shows the `message` of the `{ error: { code, message } }` body its route answers, and the old dashboard, accounts page and account page read their paged lists (200 accounts, an account's first 50 transactions); or Epic 3's screens in their place.
  evidence: The repositories' and routes' int tests cover the body and the paging, but no render harness exists and the story admitted no dependency, so only reading checks the four `setError` lines and the three pages' calls (spec triage rows 18 and 19).
- source_spec: `_bmad-output/implementation-artifacts/spec-2-9-owner-scoped-reads-bounded-and-stable-lists-and-bad-input-answered.md`
  summary: pre-existing security finding, tracked privately
  evidence: details in the local assessment
- source_spec: `_bmad-output/implementation-artifacts/spec-2-9-owner-scoped-reads-bounded-and-stable-lists-and-bad-input-answered.md`
  summary: pre-existing security finding, tracked privately
  evidence: details in the local assessment
- source_spec: `_bmad-output/implementation-artifacts/spec-2-10-attempt-limits-counted.md`
  summary: Story 2.13's config module takes over the `APP_ENV` read in `lib/access/attempts.ts` and requires it at startup in every process, and `.env.example` documents it; until then every process that serves sign-in sets `APP_ENV` to development, ci, drill or production.
  evidence: Story 2.10 reads `APP_ENV` in `lib/access` and fails closed as the owner ruled, so each counted sign-in and TOTP attempt answers 500 while it is unset; only `vitest.config.ts` sets it, and the story kept `.env.example` out (spec triage rows 7, 14, 18, 26, 34 and 40).
- source_spec: `_bmad-output/implementation-artifacts/spec-2-10-attempt-limits-counted.md`
  summary: pre-existing security finding, tracked privately
  evidence: details in the local assessment
- source_spec: `_bmad-output/implementation-artifacts/spec-2-10-attempt-limits-counted.md`
  summary: pre-existing security finding, tracked privately
  evidence: details in the local assessment
- source_spec: `_bmad-output/implementation-artifacts/spec-2-10-attempt-limits-counted.md`
  summary: security finding, tracked privately
  evidence: details in the local assessment
- source_spec: `_bmad-output/implementation-artifacts/spec-2-10-attempt-limits-counted.md`
  summary: Story 4.5 queues the always-on alert for repeated failed attempts from each attempt refused past a limit, in the refusal's own transaction beside its call and kept rows (FR-64, AD-3).
  evidence: Story 2.10 keeps a refused attempt and its LIMITED event with the call in `runWrite`'s refusal transaction, and AD-3 runs post-write effects inside an applied write's transaction, so the alert needs its own place there.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-11-the-logger-and-the-privacy-canary.md`
  summary: Epic 3's entry points (pages, layouts, server actions) answer an unexpected error themselves and log it through `lib/log` by its event and code (NFR-7, AD-31).
  evidence: Story 2.11 left the old screens as they are (owner ruling, 2026-12-21).
- source_spec: `_bmad-output/implementation-artifacts/spec-2-11-the-logger-and-the-privacy-canary.md`
  summary: pre-existing security finding, tracked privately
  evidence: details in the local assessment
- source_spec: `_bmad-output/implementation-artifacts/spec-2-11-the-logger-and-the-privacy-canary.md`
  summary: pre-existing security finding, tracked privately
  evidence: details in the local assessment
- source_spec: `_bmad-output/implementation-artifacts/spec-2-11-the-logger-and-the-privacy-canary.md`
  summary: security finding, tracked privately
  evidence: details in the local assessment; unverified, medium if true
- source_spec: `_bmad-output/implementation-artifacts/spec-2-12-the-access-check-and-the-security-headers.md`
  summary: `.env.example` documents `ACCESS_TEAM_DOMAIN` and `ACCESS_AUD`, required in production only, with their held or minted marks (AD-19, AD-30).
  evidence: Story 2.12 added both to the config module; the file's read was denied in that session, so Story 2.13's `.env.example` acceptance carries them.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-12-the-access-check-and-the-security-headers.md`
  summary: A screen rendering `next/image` for a local file sets `unoptimized` (AD-19).
  evidence: Next's image optimizer fetches the file back through the middleware with no request headers, so production's Access check refuses it; no screen renders one at Story 2.12.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-12-the-access-check-and-the-security-headers.md`
  summary: Epic 3's rebuilt forms set zod's `jitless` config on the client, so zod's eval probe raises no CSP violation report (AD-19).
  evidence: Story 2.12's CSP blocks eval; zod 4 probes it with a caught `Function("")` and parses without eval, so `/login` reports one violation while it works (owner ruling, 2026-12-21).
- source_spec: `_bmad-output/implementation-artifacts/spec-2-12-the-access-check-and-the-security-headers.md`
  summary: NFR-10's counted paths take in `lib/config/**`, `middleware.ts` and `instrumentation.ts`, which hold AD-19's and AD-30's checks, once the owner rules it, for example when Story 2.13 extends the config module.
  evidence: Story 2.12 added the three with unit tests and no threshold, its checkpoint ruling no `vitest.config.ts` edit, so a deleted case among their tests fails no gate (review triage row 6).
- source_spec: `_bmad-output/implementation-artifacts/spec-2-12-the-access-check-and-the-security-headers.md`
  summary: security finding, tracked privately
  evidence: details in the local assessment; unverified, medium if true
- source_spec: `_bmad-output/implementation-artifacts/spec-2-13-one-config-module-and-its-secrets.md`
  summary: Story 2.14's provisioning command gets its own schema in `lib/config`, validated when it starts (AD-30).
  evidence: Story 2.13 built the app process's schema only; the command does not exist yet.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-13-one-config-module-and-its-secrets.md`
  summary: Story 4.1's worker gets its own schema in `lib/config`, over the variables AD-30 gives it, validated when it starts (AD-30).
  evidence: Story 2.13 built the app process's schema only; `worker/` does not exist yet.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-13-one-config-module-and-its-secrets.md`
  summary: Story 13.2's deploy gate commands get their own schema in `lib/config` (AD-28, AD-30).
  evidence: Story 2.13 built the app process's schema only; the commands do not exist yet.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-13-one-config-module-and-its-secrets.md`
  summary: Story 4.1's runner filters the job list's release field against `appConfig().release` from its first entry (AD-25).
  evidence: Story 2.13 added `RELEASE` to the config module; no job list exists yet.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-13-one-config-module-and-its-secrets.md`
  summary: Story 7.3's tool registration filters the tool list's release field against `appConfig().release` from its first entry (AD-25).
  evidence: Story 2.13 added `RELEASE` to the config module; no tool list exists yet.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-13-one-config-module-and-its-secrets.md`
  summary: Story 14.1's Release 2 route group, navigation, sections, links, review item and alert types, and post-write effects read `appConfig().release` (AD-25).
  evidence: Story 2.13 added `RELEASE` to the config module; no Release 2 code exists yet.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-13-one-config-module-and-its-secrets.md`
  summary: The first field stored through `lib/crypto` brings AD-30's shape: associated data binding table, column and record id, a key id stored with each value, a versioned field key list with its config variable and restore-set entry, and the field's export form.
  evidence: Story 2.13 kept `lib/crypto` available with its key passed by the caller and no field.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-13-one-config-module-and-its-secrets.md`
  summary: Story 2.14's split of the admin seed reads the app's config: through `lib/access/auth` the seed needs every app variable in `.env.example`, and its prerequisites comment names variables the app no longer reads.
  evidence: Story 2.13 left `prisma/seed/**` alone (review triage rows 25, 29 and 40).
- source_spec: `_bmad-output/implementation-artifacts/spec-2-13-one-config-module-and-its-secrets.md`
  summary: NFR-10's counted paths take in `lib/crypto/**` at 100 percent of lines and branches once the owner rules it (FR-7).
  evidence: Story 2.13 moved `lib/crypto` into its own folder beside the counted `lib/config` and `lib/log`; its checkpoint ruled the `vitest.config.ts` edits, so a deleted case among its tests fails no gate (review triage row 13).
- source_spec: `_bmad-output/implementation-artifacts/spec-2-13-one-config-module-and-its-secrets.md`
  summary: The privacy canary also looks for the auth secret list's values and the decrypted TOTP secret in every line it captures (NFR-7).
  evidence: Story 2.13 made the auth secret a list read through the config; its sought set dates from Story 2.11 (review triage row 14).
- source_spec: `_bmad-output/implementation-artifacts/spec-2-14-one-way-to-load-the-environment-the-owner-provisioning-command-and-a-truthful-readme.md`
  summary: Story 4.5's outbox queues the always-on Recuperación de acceso desde el servidor alert in `provision_owner`'s write, the provisioning command's record (AD-3, FR-48).
  evidence: No outbox exists yet; Story 2.14's acceptance defers the alert to Epic 4.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-14-one-way-to-load-the-environment-the-owner-provisioning-command-and-a-truthful-readme.md`
  summary: Story 4.11's TOTP recovery command ends every session and trusted device (better-auth's `deleteUserSessions` and the owner's trust-device verification rows), and every grant once Epic 7's grant table exists (AD-3).
  evidence: The provisioning command runs only while no user row exists, so no session, trusted device or grant exists for it to end; better-auth keys a trusted device to the user id in its verification table.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-14-one-way-to-load-the-environment-the-owner-provisioning-command-and-a-truthful-readme.md`
  summary: Story 9.1 applies the category and rule seed in `provision_owner`, the owner's first write (AD-2, FR-30).
  evidence: No seed list exists yet; Story 9.1's acceptance names the provisioning command's first write.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-14-one-way-to-load-the-environment-the-owner-provisioning-command-and-a-truthful-readme.md`
  summary: Story 13.1's deploy passes each service's host env file to it as its process environment (Compose `env_file`), never as a file in the app's folder, the migration step reading the migration role's credential the same way; its runbook names how the owner runs `pnpm provision-owner` in the app's container with the app's env file, the image carrying what the command needs (AD-26, AD-28, AD-30, deferred item 5).
  evidence: No deploy, image or production Compose file exists; under `APP_ENV=production` every process refuses to start beside an env file, and the command runs through `tsx`, a devDependency today (review triage rows 15 and 31).
- source_spec: `_bmad-output/implementation-artifacts/spec-2-14-one-way-to-load-the-environment-the-owner-provisioning-command-and-a-truthful-readme.md`
  summary: Story 13.1's production start runs the app in the folder Next reads its env files from, the folder its start check reads (AD-30).
  evidence: Unverified: it holds for `next start` as the package script runs it; a run of the deploy's own start command with a fictional env file beside the app, expecting one refused start, settles it (review triage row 2).

## Resolution ledger

The entries above stay as written. Each line below names a settled entry by its source story and the opening of its summary, and what settled it.

### 2026-12-23, from the Epic 1 retrospective

- Story 1.1, "Put the clean-checkout frozen-lockfile install and build on the normal check path": settled by Story 2.1, CI's build job (`00597c8`).
- Story 1.1, "Word Story 1.3's criterion and AD-32's advisory exception the way NFR-6 does": settled by `cf03a0d` and `d4782b1`.
- Story 1.3, "Add a test, run by `pnpm test`, that reads pnpm's effective config": settled by Story 2.1, `__tests__/repo-config.test.ts` (`00597c8`).
- Story 1.3, "Decide whether NFR-6's advisory exception also admits the same-version sibling packages": settled by owner ruling 9 (`2cb998d`).
- Story 1.2, "Decide whether NFR-6's advisory exception also admits a package the fix release requires at a different version": settled by owner ruling 11 (`ff41b8a`).
