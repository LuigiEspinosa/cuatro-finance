---
title: "Story 2.14: One way to load the environment, the owner provisioning command, and a truthful README"
type: 'feature'
created: '2026-12-23'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '7c9ff849b343946a93cf984655e88e41b88a4d6c'
context: ['{project-root}/AGENTS.md']
---

<frozen-after-approval reason="human-owned intent: do not modify unless human renegotiates">

## Intent

**Problem:** FR-2 requires exactly one account: self sign-up unavailable in every environment, a second account refused by a constraint allowing at most one owner row (AD-3), and the owner created only by a host provisioning command that reads its secrets from an interactive prompt, never from arguments or the environment, logs nothing, runs through `runWrite` under a provisioning actor, writes a security event entry and ends every session and grant (AD-16, AD-3), a path the README documents. Deferred item 5 and AD-30 require the Prisma CLI, the seed and Next.js to read the same env files with the same precedence, production reading only the process environment; the Seeds convention splits the admin seed into that command and a fictional seed for development and CI only. Deferred items 4 and 8 require a README describing only what the repository holds, every check run before a push with lint included, and a package version matching the CHANGELOG's latest release, whose new entry states what the repository holds.

**Approach:** better-auth refuses sign-up in every environment, and one migration adds the one-owner index and the provisioning event kind. A provisioning command in the access module creates the owner through better-auth's adapter and records the provisioning through `runWrite`, behind a host entry that prompts. One loader in `lib/config` reads Next's env files in Next's order for the Prisma CLI, the seed and the command, and production reads only the process environment. A fictional seed replaces the admin seed, and the README, a new CHANGELOG entry and the package version describe the result.

## Boundaries & Constraints

**Always:** Fictional values only: the protagonist, emails, passwords and secrets are made up, built at run time wherever the secret scan would flag a literal, and `.env.example` holds placeholders only. Migrations and int tests run only against a throwaway `docker run --rm` container from an image already on this machine, `postgres:18.7-trixie` for CI's major, or CI's service. A refusal or a start check names a variable, a code or a file, never a value. Lint stays at error with the two accepted warnings under the `--max-warnings 2` cap; NFR-10's thresholds hold; no file holds a dash or an emoji. better-auth, Next.js, Prisma and Node behavior comes from the installed packages and a run, never from memory.

**Never:** A dependency added or a pnpm setting changed (the one ruled removal is `dotenv`). An edit to the old screens, `epic-2-context.md`, an existing `deferred-work.md` entry, the CHANGELOG's existing entries, `middleware.ts`, `instrumentation.ts`, `lib/log/**`, `lib/db.ts`, `.github/workflows/ci.yml`, `ops/credentials.md`, or any `sprint-status.yaml` line but this story's. The Recuperación de acceso desde el servidor alert (Story 4.5's outbox), the grant table (Epic 7), the category and rule seed list (Story 9.1), the served better-auth path list and the trusted-device skip (Story 3.5), the deploy, its image and its Compose files (Story 13.1). A push.

**Decisions (owner, 2026-12-23, every checkpoint item as recommended):**
- Git, for this run: one local commit with a Conventional Commit subject and no push; the orchestrator pushes and watches CI. The story stays at review in `sprint-status.yaml`, and nothing else in that file changes.
- Size: the spec stays whole.
- Sign-up: better-auth's `disableSignUp` alone, proven in each of the four environments over HTTP and on the server call (Design Notes 1).
- One owner row: the unique index `auth_user_one_owner` on `((true))` in migration `20261223120000_one_owner`, beside the PROVISIONING event kind; a second account gets better-auth's 400 `EMAIL_PASSWORD_SIGN_UP_DISABLED` at sign-up, `refused` from the command, and 23505 on any direct insert, which the command answers as `refused` (Design Notes 2).
- FR-4's proofs: the index stays on for every int file except while one of the four multi-owner files holds its owners, lifted and restored by one `roles.ts` helper; `centavos-bound.int` takes the int lock (Design Notes 8).
- The provisioning command: `lib/access/provision.ts` with its host entry `prisma/provision-owner.ts`, run as `pnpm provision-owner`; its own schema `provisioningConfig()`, which better-auth also reads; the app's database login; the email and a hidden password typed twice at a terminal, refused with no terminal; a password of at least 15 code points and at most 128 UTF-16 units (ruled after implementation, below); nothing logged; better-auth's adapter writes the owner's rows, then `runWrite` records the provisioning, with compensation and a named failure case; no session deletion code; grants (Epic 7), the alert (Story 4.5), the category and rule seed (Story 9.1) and the host invocation in production (Story 13.1) carried by deferred entries (Design Notes 3 to 5, 15).
- The fictional seed: Design Notes 7 and 9; no `ci.yml` edit.
- Env loading: Node's `process.loadEnvFile` over Next's files in Next's order, proven equal to Next's own loader; production reads no file and refuses beside one; the deploy's env source carried to Story 13.1; `dotenv` removed (Design Notes 6).
- README, the AGENTS.md pitfall line and version 0.4.0: Design Notes 10 to 12.
- Coverage: `lib/crypto/**` and `lib/access/provision.ts` at 100 percent of lines and branches; no lint entry (Design Notes 13, 14).

**Decisions after implementation (owner, 2026-12-23, every item as recommended):**
- The password's upper bound is 128 UTF-16 units, not code points: better-auth 1.7.28's sign-in refuses a longer password (`api/routes/sign-in.mjs` L319, `utils/password.mjs` L10 to L14), so a longer one would make an owner who cannot sign in. The lower bound stays 15 code points.
- The seed's refusal cases live in its int file: its imports load the generated Prisma client, which CI's unit project runs without.
- `dotenv` leaves through its `package.json` line and its lockfile importer entry, as pnpm writes them; `dotenv` 17.3.1 stays as a dependency of other packages, and the clean-checkout install proves the lockfile.
- The loader keeps its `turbopackIgnore` comment, so the build traces no env file.
- The provisioning int test lives in the root `__tests__/`, with no lint exemption for its output spies.
- `lib/access/attempts.ts`'s comment on the one owner row follows the index.
- `.env.example` says no value holds a `$`, which Next.js expands and the other tools do not.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Provisioning, fresh database | a terminal; an email, then a password typed twice | one `auth_user` row and its credential account, one PROVISIONING security event with its audit call under the provisioning actor; one result line, exit 0; no log line | N/A |
| Provisioning, an owner present | any | refused before any prompt; nothing written; exit 1 | N/A |
| Provisioning, no terminal | stdin is not a TTY | refused before reading anything; exit 1 | N/A |
| Provisioning, a bad answer | a malformed email, a password outside the rule, or two entries that differ | refused naming the field and never the value; nothing written; exit 1 | N/A |
| Provisioning, a bad config | a variable of the command's schema missing or malformed | refused naming the variable; exit 1 | N/A |
| Sign-up | POST `/api/auth/sign-up/email` or `auth.api.signUpEmail`, under each `APP_ENV` | 400 with `EMAIL_PASSWORD_SIGN_UP_DISABLED`; no row written | N/A |
| A second owner row | a second `auth_user` insert by any path | refused by `auth_user_one_owner`, SQLSTATE 23505 | the command answers `refused` |
| Fictional seed | `APP_ENV` development or ci, a migrated database | the fictional owner and ledger; exit 0 | drill, production, missing or unknown: refused before any database work; exit 1 |
| Env files | Next's files in one folder, keys repeated across them and the process environment | each key from the process environment first, then `.env.<mode>.local`, `.env.local` (not in test), `.env.<mode>`, `.env` | a missing file is skipped |
| Production | `APP_ENV` production with any env file the process would read beside it | the app and every tool refuse to start, naming the file | N/A |

</frozen-after-approval>

## Code Map

Base `7c9ff84`; CI passed every job on `ab7ffb0` (run 50906762689) and on `7c9ff84`.

**Plan.** `epics.md` L830 to L848 (this story), L955 to L976 (Story 3.5: the README's sign-in and TOTP steps, AD-16's served paths and trusted-device skip), L1196 (Story 4.5, the outbox), L1330 (Story 4.11, TOTP recovery, the other host command), L1612 (Story 7.4, grants), L1819 to L1835 (Story 9.1: the seed applied in the owner's first write when the provisioning command creates the owner), L2621 (Story 13.1, deploys). `prd.md` L270 FR-2, L288 FR-4, L373 FR-14, L410 FR-63, L599 FR-30, L1041 NFR-10; `addendum.md` L208, L209, L212 (deferred items 4, 5, 8). Spine L101 (AD-2: the seed in the owner's first write), L103 to L121 (AD-3: the provisioning actor, better-auth's adapter as the one named exception, both host commands audited, the security event, ending every session and grant, the alert, "at most one owner row" among the SQL constraints), L213 to L219 (AD-16), L291 (AD-26), L311 (AD-28: the deploy gate holds FR-63's check on `auth_` migrations; four Epic 2 migrations already name `auth_` tables), L339 to L343 (AD-30: one schema per process, the provisioning command's included; the migration role's credential reaches only the migration step; production reads only the process environment), L402 to L403 (Seeds, Documentation), L572 (`prisma/` holds the fictional seed and the owner provisioning command).

**Access and config.**
- `lib/access/auth.ts` L13 to L15 comments; L16 to L66 `create()`: `appConfig()` at L19 for `publicAddress` and `authSecrets`; `emailAndPassword` L27 to L32; logger at level error through `lib/log` L61; `onAPIError.throw` L64. L72 to L83: `auth` (`handler`, `api`, `options`, `$context`), made at first use.
- `lib/access/guard.ts` L34, L49: a session whose user has no TOTP goes to `/setup-mfa`.
- `lib/access/ingress.ts` L147 to L158 `configured()`: the start check, `config_invalid` per failing variable; called from `instrumentation.ts` L7. `middleware.ts` L43 runs on the Node.js runtime, and `ingress.ts` already imports `node:crypto`.
- `lib/access/attempts.ts` L126 to L136, L151: security events written through `runWrite` under a system actor. `lib/core/errors.ts` L2 to L10: the codes; `Refusal` L13 to L17. `lib/core/strings.ts` L4 to L13 `errorStrings`: each code's fixed es-CO string. `lib/log` `errorCode(error)`: an error's code, never its message.
- `lib/config/index.ts`: `isCredential` L23 to L26, `publicAddress` L34 to L40, `authSecrets` L45 to L55, `databaseAddress` L59 to L70, `everywhere` L77 to L86, the union L87 to L98, `appConfig()` L103 to L111; the header L3 to L6. Tests: `lib/config/__tests__/index.test.ts`, `lib/config/__tests__/env.ts` (`stubProduction(changes)`: a complete fictional production config made at run time, a database password from `randomBytes` included).

**Write path and schema.**
- `lib/db.ts`: `Actor` L172 (`kind: Lowercase<ActorKind>`; `PROVISIONING` exists in `prisma/schema.prisma` L393 to L399); `Command` L173 to L178; `runWrite` L226: a SERIALIZABLE transaction whose first insert is the audit call with `owner_id` set to the actor's owner (L230, L270), a foreign key to `auth_user`, so the owner row must exist before `runWrite` starts; a refusal records its call in a second transaction (L239 to L254); `Write.create` L116 sets `owner_id` from the actor; `Write.read` L100 is the transaction typed for reads; `audited` L36 to L43 (`securityEvent`, kept); `db` L26 is the writing client typed for reads, which better-auth's adapter writes through. `lib/ops/effects.ts`: `installEffects()`, the one list each process installs before `runWrite` runs.
- `prisma/schema.prisma`: L280 to L283, the comment style for a constraint the schema cannot hold; `model User` L299; `SecurityEventKind` L446 to L452; `security_events` L479 to L490 (`owner_id`, `kind`, `outcome` ACCEPTED, REFUSED or LIMITED, unique nullable `attempt_id`, `occurred_at`); every `auth_*` table's `userId` cascades. Migration `20261220200000_attempt_limits` shows the header comment and BEGIN and COMMIT style; `20261220120000_write_path_audit` grants the runtime role SELECT, INSERT, UPDATE, DELETE on the auth tables and SELECT, INSERT on audit calls and changes and `security_events`.
- Probe, 2026-12-23, `postgres:18.7-trixie`, Prisma 7.10.1: `CREATE UNIQUE INDEX "auth_user_one_owner" ON "auth_user" ((true))` passes the drift check (`No difference detected`, exit 0), and a second row gets 23505 naming the index. The drift check neither needs nor guards the index: an int test must.

**better-auth 1.7.28** (`node_modules/.pnpm/better-auth@1.7.28_*/node_modules/better-auth/dist`): `api/routes/sign-up.mjs` L145 to L148: with `disableSignUp`, `APIError` BAD_REQUEST `EMAIL_PASSWORD_SIGN_UP_DISABLED`, a 400 over HTTP, thrown by `auth.api.signUpEmail`, before any database read. No other user-creating endpoint is reachable without a social provider. `db/internal-adapter.mjs` L188 to L217 `createUser` never reads the option. Sign-up's own steps: lowercase email (L158), length 8 to 128 (`context/create-context.mjs` L185 to L188, checked only by the endpoint), `ctx.password.hash`, a duplicate check, `createUser({ email, name, emailVerified: false })`, `linkAccount({ userId, providerId: "credential", accountId: user.id, password })` (L223 to L246). `deleteUser`, `deleteUserSessions(userId)` (internal-adapter L584 to L591); trusted devices are verification rows whose value holds the user id (`plugins/two-factor/index.mjs` L40 to L51). The Prisma adapter writes one call at a time with `transaction` false. At level error, `createUser` and `linkAccount` log nothing.

**Tests that hold owners.** `lib/db/__tests__/roles.ts`: the advisory lock `20261220` taken at import on the `turn` client and released by the last `afterAll`, `migrationUrl`, `admin` (migration role), `removeOwners`, the runtime role set through `DATABASE_URL`. `__tests__/throwaway-database.ts`: refuses a database holding any `auth_user` row. Several owners at once through `admin.user.createMany`: `lib/db/__tests__/ledger.int.test.ts` L37 to L42, L190 to L195 (6 cross-owner expectations); `accounts.int.test.ts` L29 to L36 (3); `write.int.test.ts` L51 to L56, L718 to L723 (13); `app/api/accounts/__tests__/routes.int.test.ts` L52 to L57 (two owners, 3). One user each, under the lock: `__tests__/privacy-canary.int.test.ts` L101, `lib/access/__tests__/attempts.int.test.ts` L113, `secrets.int.test.ts` L74, `session.int.test.ts` L76 (`internalAdapter.createUser`), `lib/__tests__/two-factor-enrollment.int.test.ts` L37 (`signUpEmail`). `lib/db/__tests__/centavos-bound.int.test.ts` L7 (its client), L44 to L72: an owner inserted into the public `auth_user` inside a rolled-back transaction, without the lock. The migration tests insert owners only into scratch schemas replayed from migrations before their own.

**Seed and repository config.** `prisma/seed/admin.ts` (40 lines): `.env.local` through dotenv, a dynamic import of `lib/access/auth`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`, `signUpEmail`. `prisma.config.ts` (16 lines): `import "dotenv/config"` (`.env` only), seed `tsx prisma/seed/admin.ts`, `process.env.DATABASE_URL`. `__tests__/repo-config.test.ts` L30 to L40: loads the config without `DATABASE_URL` (mocking `dotenv/config`) and checks the seed script exists. `eslint.config.mjs` L441 to L445: the `prisma/**` tree (feature modules, `lib/core` errors, strings and dates, the services; static imports only; console and stdout allowed, `prisma/` being outside `loggedTrees` L290); L497: the admin seed's exclusion. `__tests__/lint-rules.test.ts` L366 to L371 (a `prisma/seed` file may not import `@/lib/db`), L479 (a virtual import string), L576 to L579 (console and stdout allowed under `prisma/`, virtual path `prisma/seed/admin.ts`). `lib/accounts/commands.ts` L69 `createAccount`, `lib/ledger/commands.ts` L31 `createTransaction`: commands accepting the session actor kind.

**Env loading.** `@next/env` 16.4.6 (`node_modules/.pnpm/@next+env@16.4.6/node_modules/@next/env/dist/index.js`): mode `test` when `NODE_ENV=test`, otherwise the dev flag (`next dev` development; `next build` and `next start` production); order `.env.<mode>.local`, `.env.local` (skipped in test), `.env.<mode>`, `.env`; the first file wins and the process environment wins over every file, an exported empty value included; it caches the environment of its first call; not resolvable from the repository root, resolvable from next's own folder. Prisma 7.10.1's CLI loads no env file; `prisma.config.ts` runs in the CLI's process through c12 and jiti; `prisma db seed` runs the seed command without a shell, inheriting the CLI's environment. `dotenv` 17.3.1 is a devDependency whose only importers are `prisma.config.ts` and the admin seed. Node 24.15.0 `process.loadEnvFile(path)` never overwrites a set variable and throws on a missing file (typed in `@types/node` 20.19.37). tsx loads no env file; `tsx/cli` resolves to its CLI script.

**README, version, CI.** `package.json`: version 0.2.0; scripts `dev`, `build`, `start`, `test`, `test:watch`, `test:coverage`, `test:int`, `typecheck`, `lint`, `storybook`, `build-storybook`; `tsx` a devDependency; engines node 24.x, pnpm >=10.34.7; packageManager pnpm 10.34.7. `CHANGELOG.md`: latest `## [0.3.0] - 2026-3-31`, each entry a path, a spaced hyphen, then its text, kept as written. `README.md` (191 lines): Features, Tech Stack, Architecture, Local Development, Deployment, Environment Variables, Auth Flow, Account + Transaction Flow. `docker-compose.yml`: `postgres:16-alpine`, `redis:7-alpine`, `caddy:2-alpine`; the app is not among them. `.github/workflows/ci.yml`: `check` (typecheck, test:coverage, `lint --max-warnings 2`, build), `integration` (`postgres:18-trixie`; migrate deploy, the drift check, `test:int`), `secret-scan` (gitleaks); no deploy workflow. `AGENTS.md` L39: the README pitfall line. `vitest.config.ts` L6 to L20 thresholds, `coverage.include` their keys; `lib/crypto/**` measured at 100 percent of statements, branches, functions and lines by its 28 tests. `.env.example`: Story 2.13's, the admin pair at L31 to L33. `LICENSE` exists.

**Old screens.** `app/(auth)/login`, `setup-mfa`, `verify-mfa`; no sign-up screen. No web platform capability or motion changes: no guide applies.

## Tasks & Acceptance

**Execution:**
- [x] `lib/config/files.ts` (new), `lib/config/load-env.ts` (new), `lib/config/__tests__/files.test.ts` (new): the loader and its proofs (Design Notes 6).
- [x] `lib/config/index.ts`, `lib/config/__tests__/index.test.ts`: `provisioningConfig()` and its cases (Design Notes 3).
- [x] `prisma/schema.prisma`, `prisma/migrations/20261223120000_one_owner/migration.sql` (new): the index and PROVISIONING (Design Notes 2).
- [x] `lib/access/auth.ts`: sign-up off and `create()` on the provisioning schema (Design Notes 1, 3). `lib/access/__tests__/sign-up.test.ts` (new): the server call refused per environment.
- [x] `lib/access/provision.ts` (new), `lib/access/__tests__/provision.test.ts` (new), `__tests__/provision.int.test.ts` (new): the command, its dialogue and their proofs (Design Notes 4, 5).
- [x] `lib/access/ingress.ts`, `lib/access/__tests__/ingress.test.ts`: production refused beside an env file (Design Notes 6). `lib/access/attempts.ts`: its comment on the one owner row.
- [x] `app/api/auth/__tests__/route.int.test.ts`: sign-up refused over HTTP per environment (Design Notes 1).
- [x] `prisma/provision-owner.ts` (new), `prisma/seed/fictional.ts` (new), `prisma/seed/admin.ts` (deleted), `prisma.config.ts`: the entries and the split (Design Notes 4, 6, 7).
- [x] `__tests__/fictional-seed.int.test.ts` (new): the seed's refusals and its run (Design Notes 9).
- [x] `lib/db/__tests__/roles.ts`, the four multi-owner int files, `lib/db/__tests__/centavos-bound.int.test.ts`, `lib/__tests__/two-factor-enrollment.int.test.ts`: Design Notes 8.
- [x] `package.json`, `pnpm-lock.yaml`: the version, the `provision-owner` script, `dotenv`'s `package.json` line and lockfile importer entry removed (Design Notes 6, 12).
- [x] `eslint.config.mjs`, `__tests__/lint-rules.test.ts`, `__tests__/repo-config.test.ts`, `vitest.config.ts`: Design Notes 7, 13, 14.
- [x] `README.md`, `CHANGELOG.md`, `AGENTS.md`, `.env.example`: Design Notes 6, 10 to 12.
- [x] Main session, not delegated: the gates, the throwaway database runs, the real seed and provisioning runs, the served build checks, the clean-checkout check, the Security sweep, `deferred-work.md` (Design Notes 15), `sprint-status.yaml`, the local commit.

**Acceptance Criteria:**
- Given the final tree, when `pnpm typecheck`, `pnpm test:coverage` (also with `generated/prisma` set aside), `pnpm lint --max-warnings 2` and `pnpm build` run, then each exits 0 with the two accepted warnings and every threshold met, `lib/crypto/**` and `lib/access/provision.ts` at 100 percent of lines and branches.
- Given a fresh throwaway `postgres:18.7-trixie` database, when `prisma migrate deploy`, the drift check and `pnpm test:int` run, then twelve migrations apply, no difference is found, and every int test passes.
- Given a fresh throwaway database, when `prisma migrate deploy` and then `prisma db seed` run, then both exit 0 and the fictional owner and her ledger exist.
- Given another fresh throwaway database, when the real `prisma/provision-owner.ts` runs with a fictional owner, then it exits 0 with one result line and no log line; run again, it refuses with exit 1 and writes nothing; with no terminal, it refuses before reading.
- Given the build served under `APP_ENV=ci` against that database with values made for the run, when a sign-up request is posted, then it answers 400 with `EMAIL_PASSWORD_SIGN_UP_DISABLED`; when the provisioned owner signs in, then the sign-in answers and the next screen is TOTP setup.
- Given the build started under `APP_ENV=production` with values made for the run and an env file beside it, then it exits 1 with one `config_invalid` line per env file, coded by its name (`env_local` for `.env.local`); without the file, it starts.
- Given a clean checkout in a short scratch folder with its own store, when the frozen-lockfile install and the build run, then both exit 0.
- Given `git diff --stat` and `git status`, then only the files in Execution, `deferred-work.md` and `sprint-status.yaml` changed.

## Implementation Notes

- Built on `7c9ff84` by one implementation agent; its edits matched the ruled file list. Its five departures, each ruled by the owner after implementation (Decisions above): the password's upper bound in UTF-16 units; the seed's refusal cases in its int file; `dotenv` removed by its two edits, since `pnpm remove` wanted a package missing from the local store and fetching it would install outside the allowed folders; the loader's `turbopackIgnore` comment, without which the build traced the project, env files included, into its server output; and the provisioning int test's output spies, now in the root `__tests__/` with no exemption. The main session then moved that file, followed `lib/access/attempts.ts`'s comment and added `.env.example`'s `$` line, as ruled.
- Beyond the Design Notes: the prompt reads lines as they arrive (readline's async iterator), since a `question()` never settles when the input ends and typed-ahead answers would be lost, and echo stops once the email's line is in, so a pasted password never shows; Ctrl+C closes the interface, which ends the prompt; `createUser` takes `{ method: "email-password" }`, better-auth 1.7's source argument; `centavos-bound.int`'s second client also connects as the migration role, which alone may create its scratch schema; the start check looks in `process.cwd()`, where `next start` runs.
- Gates before review, run by the main session: `pnpm typecheck` exits 0; `pnpm test:coverage` 30 files and 1659 tests, every threshold met, `lib/access/provision.ts` at 64 of 64 lines and 40 of 40 branches and `lib/crypto/index.ts` at 17 of 17 and 2 of 2, also with `generated/prisma` set aside; `pnpm lint --max-warnings 2` the two accepted warnings; `pnpm build` exits 0 with no warning and no `BetterAuthError` line, and its 16 server trace files hold no env file. On a new `postgres:18.7-trixie` container, twelve migrations apply, the drift check finds no difference, and `pnpm test:int` passes 18 files and 175 tests, leaving no owner and the index in place; its two `auth_request_failed` lines coded `ConfigError` come from `attempts.int`'s two cases that fail closed under an unset or unknown `APP_ENV`.

- Review pass 1's patches, by the implementation agent: `allEnvFiles` lists every mode's env files, and both the tools' loader and the app's start check refuse a production start beside any of them, the start check writing one `config_invalid` line per file coded by its name (A); the README's Environment, Development and throwaway check wording, and `.env.example`'s "escaped or not" (B); the seed checks the provisioning config after `APP_ENV`, writes its sign-in as soon as the owner exists, and ends any rejection with its one line (C); the cleanup deletes only the user row, in one statement (D); the host entry run twice by `__tests__/provision.int.test.ts` (E); `liftOwnerLimit`'s message (F); `errorCode(error) ?? "unknown"` (G); the seed run's `spawnSync` timeout and its config case (H); `session.test` pinning better-auth to the provisioning schema (I); `ProvisioningConfig` as a `Pick` (J); `it.each` over the four environments in `sign-up.test` and `route.int` (K). Prisma's `migrate reset` refused to run for the agent, as an AI agent, without the user's consent, so the README's "runs no seed" rests on the installed CLI's help and code.
- Final tree, run by the main session: `pnpm typecheck` exits 0; `pnpm test:coverage` 30 files and 1666 tests, every threshold met, `lib/access/provision.ts` at 64 of 64 lines and 42 of 42 branches and `lib/crypto/index.ts` at 17 of 17 and 2 of 2, also with `generated/prisma` set aside; `pnpm lint --max-warnings 2` the two accepted warnings; `pnpm build` exits 0 with no warning and no `BetterAuthError` line, no server trace holding an env file. On a new `postgres:18.7-trixie` container, twelve migrations apply, the drift check finds no difference, and `pnpm test:int` passes 18 files and 178 tests, leaving no owner and the index in place.
- Real runs on fresh `postgres:18.7-trixie` databases, every value made for the run: `prisma migrate deploy` then `prisma db seed` exit 0, leaving one owner, two accounts, four transactions and one PROVISIONING event. The real `prisma/provision-owner.ts`: with no terminal it refuses before reading; with stdin marked a terminal by a scratch preload and fictional answers typed at each prompt, it exits 0 with its one result line, the password never shown, leaving one user, one credential account, one PROVISIONING event and one `provision_owner` call under the provisioning actor; run again, it refuses before any prompt.
- The build served under `APP_ENV=ci` against that database: a sign-up POST answers 400 `EMAIL_PASSWORD_SIGN_UP_DISABLED`; the owner's sign-in answers 200; `/dashboard` with that session answers 307 to `/setup-mfa`, and with none to `/login`; Playwright on the cached Chromium, nothing installed, signs in through `/login` and lands on `/setup-mfa` with no console error. The first served attempt lost its server, with no log line, while the harness held it inside a subshell; started directly, the same checks passed in three runs.
- The clean checkout, in a short scratch folder cloned with `core.longpaths` and its own store, the staged change applied: the frozen install exits 0, accepting the lockfile, and the build exits 0 with no `BetterAuthError` line. In that clone, a production start with values made for the run beside a fictional `.env.local` exits 1 with one line, `config_invalid` coded `env_local`; without the file it starts and serves, with no such line.

## Spec Change Log

## Review Triage Log

Pass 1 (2026-12-23). Layers: blind-hunter, edge-case-hunter, verification-gap, ponytail-review, ecc-verification-loop (READY on its gates), security-audit (no confirmed security finding; one correctness finding, row 1; one lead, row 2); emil-review-animations skipped, as the change holds no `.tsx` or `.css` file. Each claim was checked against the code, better-auth 1.7.28, Next.js 16.4.6, Prisma 7.10.1 and the frozen block. No finding calls for a loopback: every patch is small, adds no public surface, and lies outside the frozen block. Groups: A, the production refusal reads every mode's env files and names each one; B, the README's and `.env.example`'s wording; C, the seed checks its config, catches its errors and prints the sign-in first; D, the cleanup deletes only the user row; E, the host entry run by a test; F, `liftOwnerLimit`'s message; G, `errorCode`'s fallback; H, the seed run's timeout; I, better-auth pinned to the provisioning schema; J and K, Ponytail's shrinks.

| # | Layer | Finding | Verdict | Evidence | Route |
|---|-------|---------|---------|----------|-------|
| 1 | security-audit | The cleanup after a failed provisioning removes the credential before the user row, so a user delete refused by a row naming the owner leaves an owner with no credential | low | Confirmed: better-auth 1.7.28's `deleteUser` runs separate statements with the adapter's transaction off, and audit calls, attempts and security events keep the owner by RESTRICT; one user row delete, its credential by cascade, is a direct correction | patch (D) |
| 2 | security-audit | Whether Story 13.1's production start runs the app in the folder Next reads its env files from, where the start check looks (AD-30) | maybe-false | Holds for `next start` as the package script runs it; a run of the deploy's own start command settles it | defer |
| 3 | security-audit | The README says every tool refuses beside an env file under production | low | As row 5 | patch (A) |
| 4 | security-audit | better-auth's own password floor stays at 8 | false | The reviewer's hardening note, no defect: the owner's rule binds where the owner is made, and better-auth's other password endpoints need the owner's session with TOTP | reject |
| 5 | blind-hunter | Under production the tools refuse only beside their own mode's files and the app only beside the production files | low | Confirmed by the reviewer's run beside `.env.production`; one helper over every mode's files, used by both, is a direct correction and makes the docs true | patch (A) |
| 6 | blind-hunter | The app's refusal names no file | low | Confirmed against the frozen I/O matrix, which requires the refusal to name the file: one `config_invalid` line per file, coded by its name | patch (A) |
| 7 | blind-hunter | A `$` in a value reads differently in Next and in Node, escaped or not; refuse such values | low | Confirmed by the reviewer's run; the owner ruled the documented rule, and enforcing it adds a parse and a branch, so only the sentence changes, to "escaped or not" | patch (B) |
| 8 | blind-hunter | "The same env files" holds for `next dev`; `next build` and `next start` read the production files | low | Confirmed; with the documented `.env.local` every mode but test reads the same, and the README's qualifier is a direct correction | patch (B) |
| 9 | blind-hunter | A failure after the owner's rows exist can leave an unusable owner: an unguarded cleanup, or Ctrl+C after the prompt ends mid-write | low | The credential half is row 1's fix; a masked error or an interrupt between two statements on a fresh install is rare, and guarding either adds a branch or a signal handler; row 11's reset step covers recovery | patch (D) |
| 10 | blind-hunter | A `runWrite` refusal after the owner's rows exist prints "nada cambió" or the reload string | low | `runWrite` refuses only when its transaction sees a second user row, which the index rules out, and answers conflict only after three serialization failures on a fresh database; a distinct line needs a new result | reject |
| 11 | blind-hunter | No path for a development database that already holds a user | low | Confirmed: two users refuse the migration, and one makes both owner paths refuse; a README reset step is a direct correction, and production starts empty | patch (B) |
| 12 | blind-hunter | The seed checks no config and catches nothing, so a bad setup ends in a raw stack | low | Confirmed by the reviewer's run; a config check and one catch into its line | patch (C) |
| 13 | blind-hunter | Five int files make an owner unlike the command's | false | better-auth gates nothing on the email's verification here, and the provisioning int test signs the provisioned owner in | reject |
| 14 | blind-hunter | No test proves either entry point loads the env files first | low | As row 34 | patch (E) |
| 15 | blind-hunter | The host command runs through `tsx`, a devDependency | low | True; Design Notes 15's Story 13.1 entry carries what the image needs | defer |
| 16 | blind-hunter | "Env file" means both a host's per-service file and a file beside the app | low | The README's production sentence gains how a host file reaches the process; `ops/credentials.md` changes only with a credential | patch (B) |
| 17 | blind-hunter | The throwaway checks can now reach the development database when the shell sets no `DATABASE_URL` | low | Confirmed: `prisma.config.ts` reads `.env.local`; the int tests still refuse a database holding an owner; the README shows the shell forms | patch (B) |
| 18 | blind-hunter | `liftOwnerLimit`'s advice after an interrupted run is wrong | low | Confirmed: `migrate deploy` does not bring back a dropped index | patch (F) |
| 19 | edge-case-hunter | Answers typed before the first prompt are echoed while the owner count runs | low | What a person types before the first prompt is the email, which the prompt echoes anyway; the password prompts follow the email's line, once the interface holds the terminal; a fix adds terminal handling | reject |
| 20 | edge-case-hunter | As row 10 | low | As row 10 | reject |
| 21 | edge-case-hunter | A cleanup that rejects masks the original error | low | As row 9; after row 1's fix a refused delete keeps a working owner | reject |
| 22 | edge-case-hunter | `errorCode` answers undefined for a thrown value that is not an object | low | Confirmed; the fallback is a direct correction | patch (G) |
| 23 | edge-case-hunter | A seed failing after the owner is made leaves a password never printed | low | Confirmed; printing the sign-in first is a direct reorder | patch (C) |
| 24 | edge-case-hunter | As row 12 | low | As row 12 | patch (C) |
| 25 | edge-case-hunter | As row 5, for the tools | low | As row 5 | patch (A) |
| 26 | edge-case-hunter | As row 7 | low | As row 7 | patch (B) |
| 27 | edge-case-hunter | The app's start check lists only production's files, so `next dev` under a production config passes it | low | Confirmed; row 5's every-mode helper covers it | patch (A) |
| 28 | edge-case-hunter | The index stays dropped when a file's cleanup throws or a run dies; recreate it in the global setup | low | A throwaway database is made per run, and recreating it there adds logic; row 18's message names the remedy | reject |
| 29 | edge-case-hunter | The migration fails on a database holding two users; guard it with a clearer message | low | Postgres's own error already names the index; production starts empty; row 11's step covers a development database | reject |
| 30 | edge-case-hunter | `spawnSync` blocks, so a hung seed never meets the test's timeout | low | Confirmed; a `spawnSync` timeout is a direct correction | patch (H) |
| 31 | edge-case-hunter | As row 15 | low | As row 15 | defer |
| 32 | edge-case-hunter | As row 8 | low | As row 8 | patch (B) |
| 33 | edge-case-hunter | As row 6 | low | As row 6 | patch (A) |
| 34 | verification-gap | The host entry `prisma/provision-owner.ts` runs in no automated test | medium | Filed with its search and demonstrations: a dropped `installEffects()` or a moved first import passes every gate | patch (E) |
| 35 | verification-gap | No test pins better-auth to the provisioning schema | medium | Filed with its demonstration: a return to `appConfig()` passes every test | patch (I) |
| 36 | verification-gap | The start check's production mode is tested only beside a file every mode reads | medium | Filed with its demonstration | patch (A) |
| 37 | verification-gap | Other: the README's "naming it", and the tools' production list | low | As rows 5 and 6 | patch (A) |
| 38 | ponytail-review | `ProvisioningConfig` retypes `AppConfig`'s fields | low | Confirmed; a `Pick` is the same type | patch (J) |
| 39 | ponytail-review | `sign-up.test`'s hand-built map of environment stubs | low | Confirmed; `it.each` over the names with `stubProduction` | patch (K) |
| 40 | ponytail-review | `route.int`'s copy of that map | low | As row 39 | patch (K) |
| 41 | ecc-verification-loop | Coverage, the int tests and the drift check unverified | false | The main session ran them: every threshold met, no drift, 175 int tests passed (Implementation Notes) | reject |
| 42 | ecc-verification-loop | Two failure paths report the wrong outcome | low | As rows 9 and 10 | reject |
| 43 | ecc-verification-loop | The README overstates the production refusal | low | As row 5 | patch (A) |
| 44 | ecc-verification-loop | The migration fails on a crowded database | low | As row 11 | patch (B) |
| 45 | ecc-verification-loop | The fictional seed is not atomic | low | As rows 11 and 23 | patch (C) |
| 46 | ecc-verification-loop | A failed restore in `liftOwnerLimit` hides its cause | low | As row 18 | patch (F) |

## Design Notes

**1. Sign-up off.** `lib/access/auth.ts`: the `emailAndPassword` block becomes `{ enabled: true, disableSignUp: true }` under `// FR-2: one owner, made by the provisioning command; sign-up is unavailable in every environment.` Its two stale comments and `autoSignIn` (which acts only after a sign-up) go, and so does L15's social provider note (FR-8 and AD-16 add no sign-in method).
- Proof per environment, `lib/access/__tests__/sign-up.test.ts` (unit): for development, ci, drill (a fictional database address whose password, made at run time, meets the credential rule) and production (`stubProduction()`), with `vi.resetModules()` and `lib/access/auth` imported afresh, `auth.api.signUpEmail` with a fictional body rejects with code `EMAIL_PASSWORD_SIGN_UP_DISABLED` and status 400. If better-auth's hooks reach the database before the refusal, the case moves to the int file below.
- `app/api/auth/__tests__/route.int.test.ts`: for each of the four environments (the same stubs; the client in `lib/db` keeps the throwaway's address it read at load), a POST to `/api/auth/sign-up/email` carrying `Origin` equal to the configured address and a fictional body answers 400 with that code, and `auth_user` holds no row.

**2. The one owner row.** `prisma/migrations/20261223120000_one_owner/migration.sql`:

```sql
-- FR-2, AD-3: at most one owner row, and AD-16's provisioning command's security event kind.
BEGIN;

-- Every row has the same key, so the table holds one row at most. Prisma's schema cannot hold this
-- index and its drift check passes over it, so an int test proves it.
CREATE UNIQUE INDEX "auth_user_one_owner" ON "auth_user" ((true));

-- Added inside this transaction and used by no statement in it.
ALTER TYPE "SecurityEventKind" ADD VALUE 'PROVISIONING';

COMMIT;
```

- `prisma/schema.prisma`: above `model User`, `// better-auth's user. At most one row, the owner's (FR-2), is the migration's unique index auth_user_one_owner (AD-3), which Prisma's schema cannot hold.`; `SecurityEventKind` gains `PROVISIONING`, its comment `// What a security event records (AD-3): the result of each kind of attempt, and the owner's provisioning (AD-16).`
- Read the SQL before applying it. A database holding two users refuses this migration; the throwaway ones hold none.

**3. The provisioning schema.** `lib/config/index.ts`: `provisioningConfig(): ProvisioningConfig`, `ProvisioningConfig = Pick<AppConfig, "env" | "publicAddress" | "authSecrets">`. Its schema is the app's union with `RELEASE`, `ACCESS_TEAM_DOMAIN` and `ACCESS_AUD` left out (for example each member's `.omit()`): `APP_ENV`, `BETTER_AUTH_URL`, `BETTER_AUTH_SECRETS` and `DATABASE_URL` under the same environment rules, and the three refused names. Parsed on every call, a failure throwing `ConfigError` with the failing names. The header says the provisioning command's schema lives here and better-auth reads it; the worker's (Story 4.1) and the deploy gate commands' (Story 13.2) still arrive with them.
- `lib/access/auth.ts` `create()`: `const { publicAddress, authSecrets } = provisioningConfig();` with `// AD-30: better-auth reads only the provisioning command's variables; the app's start check validates the rest.`
- Cases: per environment a complete provisioning config parses with `RELEASE` and the Access pair absent; each of its variables missing or malformed, and a credential short where its rule binds, refused naming it; the three refused names refused.

**4. The provisioning command.** `lib/access/provision.ts`, AD-16's host command; the access module owns the auth tables and the security events.
- `provisionOwner(email: string, password: string): Promise<Provisioned>`, `Provisioned = { ok: true; ownerId: string } | { ok: false; code: ErrorCode; field?: "email" | "password" }`; no value ever in a result:
  1. The email trimmed and lowercased must pass `z.email().max(254)`, else `invalid_input` on `email`; the password must hold at least 15 code points (`[...password].length`) and at most 128 UTF-16 units (`password.length`, better-auth's sign-in limit), else `invalid_input` on `password`.
  2. `db.user.count()` above 0: `refused`.
  3. `const context = await auth.$context`; the hash from `context.password.hash(password)`.
  4. `context.internalAdapter.createUser({ email, name: "Titular", emailVerified: false })`: AD-3's named exception. A unique violation (the index or the email, from a run racing this one) answers `refused`; read the driver's code from the error as `lib/db`'s `mustRetry` does.
  5. In one `try`: `linkAccount({ userId, providerId: "credential", accountId: userId, password: hash })`, then `runWrite({ kind: "provisioning", ownerId: userId }, provision, {})`. A throw deletes the user row it made in one statement (`context.adapter.delete({ model: "user", where: [{ field: "id", value: userId }] })`), its credential by cascade, and rethrows; a refused delete keeps both, and its error is the one that goes on. A result that is not ok returns its code: its call is recorded under the owner, so the rows stay (the failure case below).
  6. `{ ok: true, ownerId }`.
- `provision`: `name: "provision_owner"`, `actors: ["provisioning"]`, `input: z.strictObject({})`; its `run` refuses `refused` unless `write.read.user.count()` is exactly 1, then `write.create("securityEvent", [{ kind: "PROVISIONING", outcome: "ACCEPTED", occurred_at: write.at }])`, its one audited change. The category and rule seed joins this write with Story 9.1.
- The failure case: a process killed between steps 4 and 5, or a `runWrite` answering `refused` or `conflict` after recording its call, leaves the owner's rows without their PROVISIONING event; a rerun refuses since an owner exists, and a fresh install starts again from an empty database.
- `provisionFromTerminal(input: NodeJS.ReadableStream & { isTTY?: boolean }, output: NodeJS.WritableStream): Promise<number>`, the exit code. It writes only to `output`, never calls `lib/log`, and never writes the email or the password:
  1. `provisioningConfig()`; a `ConfigError` writes `La configuración no es válida: <NAMES>.` and returns 1.
  2. Not a TTY: `Este comando necesita una terminal interactiva; no se leyó nada.`, 1.
  3. An owner exists: `Ya existe una cuenta de titular; no se creó otra.`, 1.
  4. `node:readline/promises` with `terminal: true` over an output that drops writes while a hidden answer is typed: `Correo del titular: ` echoed; `Contraseña: ` and `Repite la contraseña: ` hidden, a newline written after each. An aborted prompt (Ctrl+C, end of input): `No se creó ninguna cuenta.`, 1.
  5. The two entries differ: `Las contraseñas no coinciden; no se creó ninguna cuenta.`, 1.
  6. `provisionOwner`: ok writes `Se creó la cuenta del titular. Inicia sesión y configura TOTP.`, 0; `invalid_input` on `email` writes `El correo no es válido; no se creó ninguna cuenta.`; on `password`, `La contraseña debe tener entre 15 y 128 caracteres; no se creó ninguna cuenta.`; any other code, `errorStrings[code]`; a throw, `No se creó ninguna cuenta (<code>).` with `errorCode(error) ?? "unknown"` from `lib/log`; each 1.
- `prisma/provision-owner.ts`, the host entry, in this order: `import "@/lib/config/load-env";` (Design Notes 6, before `lib/db` reads `DATABASE_URL`), the command's import, `installEffects()` from `lib/ops/effects`, then `provisionFromTerminal(process.stdin, process.stdout)` and `process.exit` with its code. Its header comment names FR-2, AD-16 and `pnpm provision-owner`.
- `package.json`: `"provision-owner": "tsx prisma/provision-owner.ts"`. It connects with the app's database login in `DATABASE_URL`, never the migration role's (AD-30). After it, the owner signs in at `/login`, and the guard sends the session to `/setup-mfa`.

**5. Tests of the command.**
- `lib/access/__tests__/provision.test.ts` (unit, `lib/db` and `lib/access/auth` mocked, the `runWrite` mock running the command's `run` over a fake handle): every line and branch of `lib/access/provision.ts`, the dialogue over `PassThrough` streams with `isTTY` set: no terminal, owner present, a bad config, a bad email, a password of 14 code points, of 129, and of 128 code points that are 129 UTF-16 units refused, and of 15 (an astral character counted once) and of 128 taken, different entries, an aborted prompt, success, a refused and a thrown write, the race's unique violation, the compensation on a failed link or a thrown `runWrite`; no line holds the email or the password, and the password is never echoed.
- `__tests__/provision.int.test.ts`, outside the trees that write only through `lib/log`, so its output spies need no lint exemption (the lock first, effects installed, a fictional email, a password made at run time): a run creates one `auth_user` row, its credential account whose password is a hash, one `security_events` row (PROVISIONING, ACCEPTED, the owner's) and one audit call (`actor_kind` PROVISIONING, `command` provision_owner, `inputs` empty) with its one change; no `auth_session` row and no `auth_verification` row whose value holds the owner's id; better-auth's `auth.api.signInEmail` with the password answers; a second run is refused and writes nothing; a direct second `auth_user` insert as the migration role is refused with 23505 naming `auth_user_one_owner`; spies on `process.stdout.write` and `process.stderr.write` see nothing during a run; `removeOwners` after.
- In that file, before the in-process cases, the host entry `prisma/provision-owner.ts` run with `process.execPath`, `tsx/cli` and `--tsconfig`, with a timeout, from a temporary folder, `NODE_ENV` unset and `DATABASE_URL` only in that folder's `.env.local`, written at run time and removed after: with stdin a pipe it exits 1 with exactly the no-terminal line and writes no `auth_user` row; with stdin marked a terminal through a `data:` import in `NODE_OPTIONS` and each answer written once its prompt shows, it exits 0 with the one result line, never shows the password, and leaves one PROVISIONING event, so a pass proves the first import and `installEffects()`.
- `lib/access/__tests__/session.test.ts`: better-auth built under `stubProduction({ RELEASE: undefined, ACCESS_TEAM_DOMAIN: undefined, ACCESS_AUD: undefined })` resolves `auth.$context` with `options.baseURL` equal to `https://finanzas.example.test`, pinning it to the provisioning schema.

**6. One way to load the environment.**
- `lib/config/files.ts`:

```ts
// Deferred item 5, AD-30: the env files Next.js reads in a mode, in its order (@next/env): the first
// file that sets a variable wins, the process environment wins over every file, and the test mode
// skips .env.local. Only the files that exist in the folder.
export const envFiles = (folder: string, mode: "development" | "production" | "test"): string[] =>
  [`.env.${mode}.local`, ...(mode === "test" ? [] : [".env.local"]), `.env.${mode}`, ".env"].filter((name) => existsSync(join(folder, name)));

// The Prisma CLI, the fictional seed and the provisioning command read the files next dev reads (the
// test files under NODE_ENV=test, as Next does). Production reads only the process environment, so a
// production process refuses to run beside one of them, whether APP_ENV came from the process or a file.
export function loadEnvFiles(folder = process.cwd()): void { ... }
```

  `loadEnvFiles` loads each found file with `process.loadEnvFile` unless the process's `APP_ENV` is production, then throws an `Error` naming the files when `APP_ENV` is production and `allEnvFiles(folder)` finds any: every env file of every mode that exists, the development, production and test lists in that order and each file once.
- `lib/config/load-env.ts`: `loadEnvFiles();` with a comment: the first import of a process that reads env files itself, so `lib/db` reads `DATABASE_URL` after them.
- `prisma.config.ts`: `import { loadEnvFiles } from "./lib/config/files";` then `loadEnvFiles();` before `defineConfig`, with a deferred item 5 comment; the `dotenv/config` import and the two generated header lines go; seed `tsx prisma/seed/fictional.ts`.
- `lib/access/ingress.ts` `configured()`: once `appConfig()` parses with `env` production, `allEnvFiles(process.cwd())` non-empty writes one `log("config_invalid", { code })` per file, its code the file's name with the leading dot dropped and every other dot an underscore (`.env.production.local` gives `env_production_local`), and returns false, under an AD-30 comment.
- `.env.example`: the header becomes

```
# Copy to .env.local and fill the values there: Next.js, the Prisma CLI, the fictional seed and the
# provisioning command read the same env files in Next's order, the process environment first. Never
# commit a value. No value holds a $: Next.js expands $NAME references and the other tools do not.
# AD-30: lib/config checks each process's variables when it starts and refuses a start when one is
# missing or malformed, naming the variable and never its value; lib/db reads DATABASE_URL itself.
# Each variable is marked held (kept in the restore set) or minted (made again on a restore, at the
# console named), AD-29. Production reads only the process environment and refuses to start beside an
# env file. A start is refused while BETTER_AUTH_SECRET, AUTH_SECRET or BETTER_AUTH_TRUSTED_ORIGINS is set.
```

  and the admin pair with its comment goes.
- `dotenv` removed: its `package.json` line and its lockfile importer entry, the edit `pnpm remove` writes (it stays in the lockfile as `c12`'s and `@dotenvx/dotenvx`'s dependency); the clean-checkout frozen install proves the lockfile. The loader's `process.loadEnvFile` path carries a `turbopackIgnore` comment, so the build traces no env file through it.
- `lib/config/__tests__/files.test.ts`, fictional files in a `mkdtempSync` folder, `process.env` restored after each case:
  - Precedence: a key set in every file of the development set takes `.env.development.local`'s value, then `.env.local`'s, `.env.development`'s and `.env`'s as each is removed; a key set in the process environment, also as an empty string, keeps it; under `NODE_ENV=test`, `.env.local` is not read; a missing file is skipped.
  - Next's loader: resolved with `createRequire` from next's own `package.json` folder (no dependency), given the same folder in development and in test mode, with its first-call environment reset between cases through its own exports, yields the same value for every key.
  - Production: `APP_ENV` production in the process with a file present throws naming it and loads nothing; production set only by a file throws after loading; production with no file loads nothing and throws nothing.
  - `load-env.ts` with `./files` mocked calls `loadEnvFiles` once.
- `lib/access/__tests__/ingress.test.ts`: under `stubProduction()` with `process.cwd` pointed at a folder holding `.env.local`, `configured()` is false with one `config_invalid` line coded `env_local`, and true once the file goes; the same pair beside `.env.production`, `.env.production.local` and `.env.development` alone, each with its one named line.

**7. The fictional seed.** `prisma/seed/fictional.ts`, run by `prisma db seed`:
- First import `@/lib/config/load-env`; then `provisionOwner`, `createAccount`, `createTransaction` and `installEffects`; `randomBytes` from `node:crypto`.
- `APP_ENV` other than development or ci writes `La semilla ficticia corre solo con APP_ENV development o ci; no se escribió nada.` and exits 1 before any database work.
- `installEffects()`; `provisionOwner("valeria.prueba@example.test", password)` with `password = randomBytes(18).toString("base64url")`, 24 characters made at run time.
- Under `{ kind: "session", ownerId }`, as the int fixtures do:
  - `createAccount`: `{ name: "Ahorros de Valeria", institution: "Entidad de prueba", type: "SAVINGS", currency: "COP", balance_centavos: "325000000" }` and `{ name: "Tarjeta de Valeria", institution: "Entidad de prueba", type: "CREDIT_CARD", currency: "COP", balance_centavos: "-84750000" }`.
  - `createTransaction`: savings CREDIT `Ingreso de prueba` `280000000` on 2026-12-01; savings DEBIT `Mercado de prueba` `18650000` on 2026-12-03; card DEBIT `Restaurante de prueba` `9800000` on 2026-12-05; savings DEBIT `Servicios de prueba` `21430000` on 2026-12-10.
- After the `APP_ENV` check, `provisioningConfig()`: a `ConfigError` writes `La configuración no es válida: <NAMES>.` and exits 1. The sign-in, `Titular ficticia: valeria.prueba@example.test` and `Contraseña: <password>`, is written as soon as the owner exists, so a developer can sign in even if the ledger stops partway. A result that is not ok, or any rejection, writes `La semilla no se completó (<code>).` (`errorCode(error) ?? "unknown"` for a rejection) and exits 1; success exits 0.
- `prisma.config.ts` names it; `prisma/seed/admin.ts` is deleted.

**8. FR-4's proofs and the lock.**
- `lib/db/__tests__/roles.ts` gains:

```ts
// AD-3: at most one owner row. A file proving owner scope (FR-4) holds several fictional owners, so it
// lifts the index under its lock, and the index comes back as it was after that file's own cleanup.
export async function liftOwnerLimit(): Promise<void>
```

  It reads `indexdef` from `pg_indexes` for `auth_user_one_owner` through `turn`, drops the index, and registers an `afterAll` that runs that definition again; without the index it says to start a new throwaway database with the migrations applied. A file calls it with top-level `await` right after its imports, before its own hooks, so its cleanup runs first and the lock is released last.
- `ledger.int`, `accounts.int`, `write.int` and `routes.int` each call it once.
- `centavos-bound.int` imports `{ migrationUrl }` from `./roles` first, taking the lock, and its client connects with `migrationUrl`.
- `two-factor-enrollment.int` makes its user with better-auth's `createUser` and `linkAccount` over `password.hash`, as the other int files' fixtures do, instead of `signUpEmail`.

**9. Tests of the seed.**
- `__tests__/fictional-seed.int.test.ts`, the lock first, `prisma/seed/fictional.ts` run with `process.execPath` and `tsx/cli` from a folder holding no env file: under `APP_ENV` drill, production and unset it exits 1 with its one line, no other output and no row written (the int project, since the seed's imports load the generated client, which CI's unit project runs without); under the test's environment it exits 0 and the owner, her two accounts and four transactions exist; `removeOwners` after.
- Its run carries a `spawnSync` timeout below the test's own, and under an empty `BETTER_AUTH_SECRETS` the seed exits 1 with `La configuración no es válida: BETTER_AUTH_SECRETS.` and writes no row.

**10. README.md**, rewritten in English from what exists, no dash and no emoji, sections in this order:
1. Cuatro Finance: a personal finance app for Colombia with one owner; the screens predate the plan in `_bmad-output/planning-artifacts` and are rebuilt from Epic 3.
2. Stack, from `package.json`: Next.js 16.4.6 (App Router), React 19.3.1, TypeScript 5, Prisma 7 with the pg adapter on PostgreSQL, better-auth 1.7.28 (email and password with TOTP), Zod 4, Vitest 4, Node 24, pnpm 10.34.7.
3. Development: Node 24 and corepack's pnpm; `pnpm install`; `docker compose up -d postgres`; copy `.env.example` to `.env.local` and fill it; `pnpm exec prisma migrate deploy`; either `pnpm exec prisma db seed` (the fictional owner, whose sign-in it prints) or `pnpm provision-owner`; `pnpm dev`; sign in at `http://localhost:3000/login` and set up TOTP when asked.
4. Environment: the one loading rule (Design Notes 6), every variable documented in `.env.example`, credentials and rotation in `ops/credentials.md`.
5. The owner account: sign-up is unavailable; `pnpm provision-owner` runs in a terminal, asks for the email and the password twice, never reads them from arguments or the environment, needs 15 to 128 characters, refuses once an owner exists, and logs nothing; then sign in and set up TOTP.
6. Scripts: one row per `package.json` script.
7. Checks before a push: `pnpm typecheck`, `pnpm test:coverage`, `pnpm lint --max-warnings 2`, `pnpm build`; against a throwaway database, `pnpm exec prisma migrate deploy`, the drift check `pnpm exec prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --exit-code`, and `pnpm test:int`; CI runs them on every push to main with a secret scan.
8. Services: Compose defines PostgreSQL 16, the app's database in development, and Redis and Caddy, which the app does not use; CI's integration job runs PostgreSQL 18.
9. Deploys: none exist yet.
10. License: `LICENSE`.

The detailed sign-in and TOTP steps are Story 3.5's (FR-14).

After review: the Environment section says its order is the one `next dev` reads, that `next build` and `next start` read `.env.production.local` and `.env.production` in place of the development files, and that `.env.local` serves every mode but test and `.env` every mode; its production sentence says the app and every tool refuse to start beside any env file, naming it, and that each service's env file on the host reaches it as its process environment. Development says both owner paths refuse once an owner exists, and that `pnpm exec prisma migrate reset` empties a development database and applies every migration again (Prisma 7.10.1's reset runs no seed). The throwaway checks set the throwaway's `DATABASE_URL` in the shell, which wins over `.env.local`, in one bash and one PowerShell form.

**11. AGENTS.md:** delete L39, the Known pitfalls line about the README.

**12. The version.** `package.json` `"version": "0.4.0"`. `CHANGELOG.md` gains above `## [0.3.0]`:

```markdown
## [0.4.0] - <the commit date, YYYY-MM-DD>

This entry aligns the package version with the CHANGELOG and states what the repository holds; each
entry below it stays as its release wrote it.

- Next.js 16.4.6 and React 19.3.1, Prisma 7 on PostgreSQL, better-auth 1.7.28 with TOTP, on Node 24 and pnpm 10.34.7.
- Checks on every push to main: typecheck, unit tests at their coverage thresholds, lint, a build from a clean checkout, integration tests against PostgreSQL 18, and a secret scan.
- A money layer with exact parsing, Bogotá dates and one business-day calendar, and lint rules for money arithmetic and module boundaries.
- The ledger, rates and planning tables reshaped, one guard at every entry point, one write path with its audit, owner-scoped reads, and attempt limits.
- One logger with its privacy canary, the Access check and the security headers, and one config module per process.
- Sign-up is unavailable: `pnpm provision-owner` creates the one owner account, and a fictional seed serves development and CI.
- Next.js, the Prisma CLI, the seed and the provisioning command read the same env files; production reads only the process environment.
- The screens predate the plan and are rebuilt from Epic 3.
```

**13. Coverage.** `vitest.config.ts`, after the `instrumentation.ts` line:

```ts
  // FR-7: the authenticated cipher, every line and branch.
  "lib/crypto/**": { lines: 100, branches: 100 },
  // FR-2, AD-16: the provisioning command and its prompt.
  "lib/access/provision.ts": { lines: 100, branches: 100 },
```

`lib/config/**` already counts `files.ts` and `load-env.ts` at 100 percent.

**14. Lint.** `eslint.config.mjs` L497 deleted; no new entry: the `prisma/**` tree governs the new entries. `__tests__/lint-rules.test.ts`: L576's virtual path becomes `prisma/seed/fictional.ts`, and L479's import string `../prisma/seed/fictional`. `__tests__/repo-config.test.ts`: `vi.doMock("../lib/config/files", ...)` replaces the `dotenv/config` mock, the case asserting that loading the config calls `loadEnvFiles` and that the named seed exists.

**15. `deferred-work.md` entries**, each with `source_spec` this spec:
- Story 4.5's outbox queues the always-on Recuperación de acceso desde el servidor alert in `provision_owner`'s write (AD-3, FR-48). Evidence: no outbox exists; Story 2.14's acceptance defers the alert to Epic 4.
- Story 4.11's TOTP recovery command ends every session and trusted device (better-auth's `deleteUserSessions` and the owner's trust-device verification rows), and every grant once Epic 7's table exists (AD-3). Evidence: the provisioning command runs only while no user row exists, so none can exist for it to end.
- Story 9.1 applies the category and rule seed in `provision_owner`, the owner's first write (AD-2, FR-30). Evidence: no seed list exists yet.
- Story 13.1's deploy passes each service's host env file to it as its process environment (Compose `env_file`), never as a file in the app's folder, the migration step reading the migration role's credential the same way; its runbook names how the owner runs `pnpm provision-owner` in the app's container with the app's env file, the image carrying what it needs (`tsx` is a devDependency today) (AD-26, AD-28, AD-30, deferred item 5). Evidence: no deploy, image or production Compose file exists.

## Verification

**Commands:**
- `pnpm typecheck`, `pnpm test:coverage` (also once with `generated/prisma` set aside), `pnpm lint --max-warnings 2`, `pnpm build`: each exits 0, the two accepted warnings, every threshold met.
- Against a throwaway `postgres:18.7-trixie` container: `pnpm exec prisma migrate deploy`, `pnpm exec prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --exit-code`, `pnpm test:int`: each exits 0.
- On a fresh throwaway database: `pnpm exec prisma migrate deploy` then `pnpm exec prisma db seed`, both exit 0.
- The clean-checkout frozen-lockfile install and build in a short scratch folder cloned with `git clone -c core.longpaths=true`, with its own store: both exit 0.

**Manual checks:**
- No terminal exists in this session's shells: `prisma/provision-owner.ts` run as is refuses before reading (its real no-terminal case). The interactive run uses a scratch preload, kept out of the repository, that marks stdin as a terminal, pipes fictional answers into the real entry against another fresh throwaway database, and then runs it again to see the refusal; the owner may also run `pnpm provision-owner` in a terminal.
- The build served under `APP_ENV=ci` with values made for the run: the sign-up POST answers 400 with the code; the provisioned owner's sign-in answers and leads to `/setup-mfa`. Under `APP_ENV=production` with values made for the run, a start beside `.env.local` exits 1 with one `config_invalid` line coded `env_local`, and without it starts.
