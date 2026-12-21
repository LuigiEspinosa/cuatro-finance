---
title: "Story 2.13: One config module and its secrets"
type: 'feature'
created: '2026-12-21'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '31ebbf5d084e755783e338754e7fba07db9ea1b8'
context: ['{project-root}/AGENTS.md']
---

<frozen-after-approval reason="human-owned intent: do not modify unless human renegotiates">

## Intent

**Problem:** AD-30 and the Consistency Conventions' Config row require every process to read one strict config: `APP_ENV` (development, ci, drill or production, never inferred from `NODE_ENV` or a missing value), the public address with no part of sign-in falling back to a local address (FR-16), a versioned auth secret list and the process's credentials, each at least 32 random characters and never committed (FR-6, A-13), and `RELEASE` (AD-25); a process refuses to start when a value its schema requires is missing or malformed. `.env.example` documents every variable with its held or minted mark and the credential table lives in `ops/` (AD-29, AD-30). Decrypting a stored encrypted value rejects any value whose authentication tag is not full length, tested on the stored TOTP secret, and `lib/crypto` has no production key or config variable until a field uses it (FR-7, AD-30).

**Approach:** The app's schema in `lib/config` grows to every variable the app needs, and `register()`'s start check refuses a start naming each failing variable and never its value. better-auth takes the address and the secret list from that module at its first use, the attempt source reads the environment through it, the browser client takes the page's own origin, and `lib/crypto` takes its key from its caller and refuses a tag that is not full length. The other processes' schemas arrive with the stories that create them.

## Boundaries & Constraints

**Always:** Fictional values only: secrets, keys, passwords, TOTP secrets and addresses are made up for the test, built at run time wherever the secret scan would flag a literal, and `.env.example` holds placeholders only. A refusal names the variable and never its value. Int tests run only against a throwaway `docker run --rm` container from an image already on this machine (`postgres:17-alpine`, `TZ=America/Bogota`) or CI's service. Lint stays at error with the two accepted warnings under the `--max-warnings 2` cap; NFR-10's thresholds hold; no file holds a dash or emoji. better-auth and Next.js behavior comes from the installed packages.

**Never:** A dependency, a pnpm setting, a migration, or an edit to `package.json` or `pnpm-lock.yaml`. An edit to the old screens, `prisma/seed/**`, `prisma.config.ts`, `epic-2-context.md`, an existing `deferred-work.md` entry, `middleware.ts`, `instrumentation.ts`, `lib/db.ts`, `lib/log/**`, `.github/workflows/ci.yml` or `eslint.config.mjs`. Loading an env file (Story 2.14), the provisioning command (Story 2.14), `CONNECTION_ENABLED` (Story 7.7). A push.

**Decisions (owner, 2026-12-21, every checkpoint item as recommended):**
- Git, for this run: one local commit with a Conventional Commit subject and no push; the orchestrator pushes and watches CI. The story stays at review in `sprint-status.yaml`, and nothing else in that file changes.
- Size: the spec stays whole.
- Schemas: the app process's only; the provisioning command's (Story 2.14), the worker's (Story 4.1) and the deploy gate commands' (Story 13.2) arrive with them, each carried by a `deferred-work.md` entry (Design Notes 1, 11).
- The config parses on every `appConfig()` call and no module parses it at load; better-auth is made at its first use behind an `auth` object of the same shape (Design Notes 1, 3). Reads that stay: Design Notes 10.
- A credential is at least 32 characters and at least 120 bits by better-auth's estimate; the rule binds on every secret list entry in every environment and on the database password under production and drill (Design Notes 1).
- The auth secret list: `BETTER_AUTH_SECRETS`, parsed by the config, newest first; no legacy secret, so a database holding values made under the single secret re-enrolls TOTP or is reset; rotation and the 30-day retention in `ops/credentials.md` (Design Notes 2, 9).
- The public address: `BETTER_AUTH_URL`, exactly an origin, `https` and not a local host in production; the browser client takes the page's own origin (Design Notes 5).
- `lib/crypto`: moved to `lib/crypto/index.ts`, its key a parameter, a tag of any other length than 16 bytes refused; AD-30's target shape waits for the first field (Design Notes 6).
- `RELEASE`: `1` or `2`, required in every environment, held as `appConfig().release`, read by nothing yet (Design Notes 1, 11).
- `.env.example` and `ops/credentials.md`: Design Notes 9.
- Coverage counts `lib/config/**`, `middleware.ts` and `instrumentation.ts` at 100 percent of lines and branches; no lint entry; no `ci.yml` edit (Design Notes 8).

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| A complete config | `APP_ENV` and every variable its environment requires, well formed | the app starts; better-auth takes the configured origin as its base URL and the list's first entry as current | N/A |
| A missing or malformed variable | `APP_ENV` missing or unknown, or a variable its environment requires absent or failing its format | one `config_invalid` line per failing variable, its name in lowercase as the code and never its value, then exit 1 | while `APP_ENV` fails, it alone is named |
| A short credential | a secret list entry, or under production or drill the database password, under 32 characters or under 120 bits by the estimate | refused at start as above | N/A |
| Production's public address | `http`, a path, a trailing slash, a local host name or an IP address | refused at start as above | N/A |
| A rotated secret list | `2:<new>,1:<old>` | the newest signs and encrypts; a value under version 1 still decrypts; every open session and trusted device ends | N/A |
| A cut tag | a stored TOTP secret, or a `lib/crypto` value, whose tag is 1 to 16 bytes short | refused | `lib/crypto` throws `CryptoError`; better-auth's verification fails |
| The browser client | any served origin | sign-in requests go to the page's own origin | N/A |
| `RELEASE` | `1` or `2` | `appConfig().release`; nothing filters on it yet | any other value refused at start |

</frozen-after-approval>

## Code Map

Base `31ebbf5`; CI passed every job on `1ecce21` and `31ebbf5`.

- `lib/config/index.ts`: Story 2.12's app schema, a zod 4.6.7 discriminated union over `APP_ENV`, production alone requiring `ACCESS_TEAM_DOMAIN` (`^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.cloudflareaccess\.com$`) and `ACCESS_AUD` (`^[0-9a-f]{64}$`); `appConfig()` parses `process.env` on every call and throws `ConfigError(variables)`, its message `The config does not parse: <names>.`. Tests: `lib/config/__tests__/index.test.ts` (stubs per case, `vi.unstubAllEnvs()` after each).
- `lib/access/ingress.ts` L147 to L158 `configured()`: `log("config_invalid", { code: name.toLowerCase() })` per failing variable; `instrumentation.ts` L7 exits 1 when it returns false. A log code must match `^[a-z]+(?:_[a-z]+)*$` (`lib/log/index.ts` L14 to L15), so a variable name holds letters and underscores only. `next build` never calls `register()`; Next prints Ready, then holds requests until `register()` ends.
- `middleware.ts` L19 to L21: `appConfig()` per request; `settings.env` and `settings` go to `securityHeaders` and `accessRefusal`, which read `env` and, in production, `access`.
- `lib/access/attempts.ts` L105 to L122 `sourceOf`: switches on `process.env.APP_ENV` (`deferred-work.md` L253). Its tests stub `APP_ENV` per case (`attempts.test.ts`; `attempts.int.test.ts` L73, L98, L266, L306, L316).
- `lib/access/auth.ts` L15 to L20: `betterAuth({ baseURL: process.env.BETTER_AUTH_URL, secret: process.env.BETTER_AUTH_SECRET, ... })` at module load. Importers: `app/api/auth/[...all]/route.ts` (`toNextJsHandler(auth)`, which reads `auth.handler` only per request: `better-auth/dist/integrations/next-js.mjs` L7 to L10), `lib/access/guard.ts` (`auth.api.getSession`, `auth.$context`), `prisma/seed/admin.ts` (`auth.api.signUpEmail`), and tests (`auth.api`, `auth.options`, `auth.$context`).
- `lib/access/session.ts` L14: `useSecureCookies` from `NODE_ENV`; the session cookie's name is fixed when the module loads (`getCookies`). `lib/access/ingress.ts` L137: `'unsafe-eval'` under `NODE_ENV` development (`next dev`). `next start` sets `NODE_ENV` production under every `APP_ENV`.
- `lib/auth-client.ts` L5: the browser client's `baseURL` from `NEXT_PUBLIC_BETTER_AUTH_URL`; its importers are the three old sign-in forms, which call it only from event handlers.
- `lib/db.ts` L14 to L21: the Prisma client made at module load from `process.env.DATABASE_URL`. `prisma.config.ts` L14 and `prisma/seed/admin.ts` read their own variables (Story 2.14). The runtime role `cuatro_finance_runtime` is `NOLOGIN` (migration `20261220120000`); `lib/db/__tests__/roles.ts` rewrites `DATABASE_URL` to run the app's client as it.
- `lib/crypto.ts`: AES-256-GCM through `node:crypto`, its key read from `ENCRYPTION_KEY` at load, imported by no shipped code; tests `lib/__tests__/crypto.test.ts`; `vitest.config.ts` L25 to L27 sets a test key. The Structural Seed places it as `lib/crypto/`. Lint governs both `lib/crypto.ts` and `lib/crypto/**` (`eslint.config.mjs` L468; `__tests__/lint-rules.test.ts` L407, L408 and L440 test virtual paths). Node 24.15.0: `createDecipheriv(..., { authTagLength: 16 })` refuses a tag of any other length with `ERR_CRYPTO_INVALID_AUTH_TAG`.
- `vitest.config.ts` L5 to L15: thresholds, `coverage.include` their keys; L24 to L30 `env`; projects `unit` and `int` with `extends: true`. Measured at the base, `lib/config/index.ts` and `middleware.ts` cover 100 percent of all four measures and `instrumentation.ts` 75 percent of branches (L4, the Edge runtime).
- `.github/workflows/ci.yml`: the build gate runs with no environment; the int job's service is `postgres:18-trixie` with `DATABASE_URL: postgresql://ci:ci@localhost:5432/ci`. Int tests post to `http://localhost/api/auth/...` with no `Origin`, except `__tests__/privacy-canary.int.test.ts`, which stubs `BETTER_AUTH_URL` to `http://localhost:3000` and sends it as its `Origin`. `session.int`, `attempts.int`, `route.int` and the canary stub `BETTER_AUTH_SECRET` before importing `lib/access/auth`; `lib/__tests__/two-factor-enrollment.int.test.ts` imports it statically.
- better-auth 1.7.28, secrets (`dist/context/create-context.mjs` L70 to L82, `dist/context/secret-utils.mjs` L13 to L51): the `secrets` option is `[{ version, value }]`; index 0 is current whatever its version: it signs (`ctx.secret`) and encrypts (`secretConfig.currentVersion`). An empty list, a bad or duplicate version or an empty value throw; the current value under 32 characters or under 120 bits by `estimateEntropy` (length times log2 of the distinct characters) only warns.
- better-auth's cipher (`dist/crypto/index.mjs` L14 to L58): XChaCha20-Poly1305 from `@noble/ciphers` 2.4.0, the key SHA-256 of the secret; with a list it writes `$ba$<version>$<hex>` and decrypts by the value's version (`keys.get(version)`), so a value with no version, made under a single secret, decrypts under no listed version. The tag is the last 16 bytes, compared before decrypting (`@noble/ciphers` `chacha.js` L342 to L365).
- better-auth's two-factor plugin passes `ctx.context.secretConfig` to every encrypt and decrypt of the TOTP secret and the backup codes, stored encrypted by default (`dist/plugins/two-factor/index.mjs` L59 to L62, L190 to L195; `totp/index.mjs` L102 to L105, L153 to L156; `backup-codes/index.mjs` L18 to L58). Signed cookies (session, two-factor, trust device) use `ctx.context.secret` alone (`dist/cookies/index.mjs` L170 to L177). Passwords are scrypt with a random salt and no secret.
- better-auth's base URL (`dist/utils/url.mjs` L69 to L87): the option first, then six environment names, forwarded headers only with `trustedProxyHeaders`, the request's origin, then `window.location.origin`; `trustedOrigins` is the base URL's origin plus configured ones (`dist/context/helpers.mjs` L60 to L86). The browser client resolves once at construction (`dist/client/config.mjs` L45): with no `baseURL`, `window.location.origin` in a browser, a relative `/api/auth` during a server render. `betterAuth()` starts its init at construction (`dist/auth/full.mjs` L25 to L27); Next logs a rejected init without exiting.
- Next.js 16.4.6 inlines `process.env.NEXT_PUBLIC_*` into client code from the build's own environment only (`next/dist/lib/static-env.js` L38 to L52); AD-26 builds one image per commit in CI.
- Later owners (`epics.md`): the provisioning command Story 2.14 (L830); the worker and its job list's release field Story 4.1 (L1120, L1126); the tool list's release field Story 7.3 (L1602); `CONNECTION_ENABLED` Story 7.7; the deploy gate commands Story 13.2; the Release 2 route group and switch Story 14.1 (L2750 to L2753).
- `.env.example`: 15 variables; no shipped code reads eight of them: Redis's address, an open-banking provider's three, an email key, an exchange-rate key, a demo flag and a market-data key. `ops/` does not exist and is not ignored.

## Tasks & Acceptance

**Execution:**
- [x] `lib/config/index.ts`, `lib/config/__tests__/index.test.ts`, `lib/config/__tests__/env.ts`: Design Notes 1, 2 and 5's schema, and 8's helper and config cases.
- [x] `lib/access/auth.ts`, `lib/access/__tests__/session.test.ts`: Design Notes 3, and 8's session cases.
- [x] `lib/access/attempts.ts`, `lib/access/__tests__/attempts.test.ts`, `lib/access/__tests__/attempts.int.test.ts`: Design Notes 4 and 8.
- [x] `lib/auth-client.ts`: Design Notes 5.
- [x] `lib/crypto/index.ts` and `lib/crypto/__tests__/index.test.ts`, moved with `git mv` from `lib/crypto.ts` and `lib/__tests__/crypto.test.ts`: Design Notes 6 and 8.
- [x] `lib/access/__tests__/secrets.int.test.ts`: Design Notes 7.
- [x] `lib/access/__tests__/session.int.test.ts`, `app/api/auth/__tests__/route.int.test.ts`, `__tests__/privacy-canary.int.test.ts`, `__tests__/middleware.test.ts`, `__tests__/instrumentation.test.ts`: Design Notes 8.
- [x] `vitest.config.ts`: Design Notes 8.
- [x] `.env.example`, `ops/credentials.md`: Design Notes 9.
- [x] `lib/access/__tests__/ingress.test.ts` and `lib/__tests__/auth-client.test.ts`: Implementation Notes.
- [ ] Main session, not delegated: the gates, the throwaway database run, the served build and Playwright checks, the Security sweep, `deferred-work.md` (Design Notes 11), `sprint-status.yaml`, the local commit.

**Acceptance Criteria:**
- Given the final tree, when `pnpm typecheck`, `pnpm test:coverage` (also with `generated/prisma` set aside), `pnpm lint --max-warnings 2` and `pnpm build` run, then each exits 0 with the two accepted warnings and every threshold met, `lib/config/**`, `middleware.ts` and `instrumentation.ts` at 100 percent of lines and branches.
- Given a fresh throwaway database, when `prisma migrate deploy`, the drift check and `pnpm test:int` run, then eleven migrations apply, no difference is found, and every int test passes, the rotation and FR-7 cases included.
- Given the build served under `APP_ENV=ci` against the throwaway database with every required value made for the run, when it starts, then the sign-in screen loads and its form's request goes to the served origin and answers; when each required variable is dropped, malformed or (a credential) shortened in turn, then the start writes one `config_invalid` line naming that variable and no value, and exits 1.
- Given the build served under `APP_ENV=production` with every required value made for the run, when the public address or the secret list is dropped, malformed or shortened, then the start refuses the same way; with both well formed it starts.
- Given `git diff --stat` and `git status`, then only the files in Execution, `deferred-work.md` and `sprint-status.yaml` changed.

## Implementation Notes

- Built on `31ebbf5` by one implementation agent. Its edits matched the ruled file list but one: `lib/access/__tests__/ingress.test.ts`, whose two `AppConfig` literals take the new fields and whose production `configured()` case stubs through `stubProduction`. Beyond the Design Notes: the drill cases in `attempts.test` and `attempts.int` also stub through `stubProduction`, since drill holds the database password rule; production also refuses `localhost.`, with its trailing dot; the crypto test builds its four-byte character at run time and its sample token names no provider.
- The main session added `lib/__tests__/auth-client.test.ts` for the I/O matrix's browser client row: with the page's origin stubbed and no server variable, a sign-in goes to that origin; with no window, during a server render, it stays relative. Both cases fail against a client given an address.
- Gates before review, run by the main session: `pnpm typecheck` exits 0; `pnpm test:coverage` 26 files and 1532 tests, every threshold met, also with `generated/prisma` set aside; `pnpm lint --max-warnings 2` the two accepted warnings; `pnpm build` exits 0 and prints no `BetterAuthError` line (nine at the base), only the middleware convention notice. On a new `postgres:17-alpine` container, eleven migrations apply, the drift check finds no difference, and `pnpm test:int` passes 16 files and 163 tests.
- The build served as the runtime role with values made for the run. Under `APP_ENV=ci` a complete config started and `/login` answered 200; `APP_ENV` (dropped, unknown), `RELEASE` (dropped, `3`), `BETTER_AUTH_URL` (dropped, a path), `BETTER_AUTH_SECRETS` (dropped, no version, an entry of 31 characters) and `DATABASE_URL` (dropped, another scheme) each exited 1 with exactly one `config_invalid` line naming the variable and no value in the output. Under `APP_ENV=production` a complete config started, and `BETTER_AUTH_URL` (dropped, `http`, a local host), `BETTER_AUTH_SECRETS` (dropped, an entry of 31 characters, versions ascending) and a database password of 31 characters each refused the same way. Playwright on the cached Chromium, nothing installed: `/login`'s form sent one sign-in request, to the served origin, which answered 401; the one CSP report is zod's eval probe (accepted in Story 2.12). A POST to the sign-in endpoint with no `Origin`, as no browser sends one, answers 403: better-auth requires the origin on sign-in and checks it against the configured address (`api/middlewares/origin-check.mjs` L96 to L112).
- Review pass 1's patches, by the implementation agent: a start with `BETTER_AUTH_SECRET`, `AUTH_SECRET` or `BETTER_AUTH_TRUSTED_ORIGINS` set, empty included, is refused naming it (`z.undefined().optional()`, since zod 4.6.7 requires a key whose schema is `z.undefined()` alone), a case per name in each environment and a refused start in `instrumentation.test` (A); `.env.example`'s header says what reads what and its admin pair is development only, and `lib/config`'s header comment says `lib/db` reads `DATABASE_URL` itself (B); `ops/credentials.md` counts the two-factor rows still under the old version before that version leaves the list, names Story 4.10's screen, and sets the database password with psql's `\password` after the env file (C); the https case ties the middleware's session cookie to better-auth's, and `lib/access/session.ts`'s comment gives why the flag is set there, its one change (D); a device trusted under `1:<a>` passes TOTP again under `2:<b>,1:<a>` (E); the auth client test's server render case goes (F); the credential rule counts code points (G); a 32-character credential of 128 bits is accepted (H); the IV and tag sizes are inlined and the repeated production Access case goes (I); the list's values are distinct (M); and, from the Security sweep, `lib/config`'s comment on the three refused variables states the required behavior.
- Final tree, run by the main session: `pnpm typecheck` exits 0; `pnpm test:coverage` 27 files and 1555 tests, every threshold met with `lib/config/**`, `middleware.ts` and `instrumentation.ts` at 100 percent of lines and branches, also with `generated/prisma` set aside; `pnpm lint --max-warnings 2` the two accepted warnings; `pnpm build` exits 0 with no `BetterAuthError` line. On a new `postgres:17-alpine` container, eleven migrations apply, the drift check finds no difference, and `pnpm test:int` passes 16 files and 163 tests. The served build repeated every start and refusal above with the same results, and also refused `BETTER_AUTH_SECRET` (ci), `AUTH_SECRET` and `BETTER_AUTH_TRUSTED_ORIGINS` (production) set, and one value under two versions, each with one `config_invalid` line naming the variable and no value in the output. Playwright again saw one sign-in request, to the served origin, answered 401, and zod's probe alone among CSP reports.

## Spec Change Log

## Review Triage Log

Pass 1 (2026-12-21). Layers: security-audit (no confirmed finding; one lead, row 1), blind-hunter, edge-case-hunter, verification-gap, ponytail-review, ecc-verification-loop (READY on its gates); emil-review-animations skipped, as the change holds no `.tsx` or `.css` file. Each claim was checked against the code, better-auth 1.7.28, the int tests' file lock and the checkpoint's rulings. No finding calls for a loopback: the patches are small, lie outside the frozen block and add no public surface. Groups: A, the config refuses better-auth's own secret and origin variables; B, the wording of `.env.example` and `lib/config`'s header; C, `ops/credentials.md`'s steps; D, the session cookie's name tie; E, the trusted device after a rotation; F, the auth client test's server render case; G, a credential's characters counted as code points; H, a 32-character credential accepted; I, Ponytail's two shrinks; J and K, deferred; L, the seed, carried by Design Notes 11's last entry; M, the list's values held distinct (row 4, routed to patch on a second reading of the rejections against the Security rule).

| # | Layer | Finding | Verdict | Evidence | Route |
|---|-------|---------|---------|----------|-------|
| 1 | security-audit | The config holds the auth secrets and the one trusted origin only while three of better-auth's own environment variables stay unset | medium | Confirmed in better-auth 1.7.28's context setup; the README and the seed's comment still name one of them. A start refused while any is set keeps the list alone and the public address alone (AD-30, FR-16) | patch (A) |
| 2 | security-audit | The spec's Code Map and Design Notes 2 name better-auth's legacy secret with its file and line | low | The fix edits this spec; the Security sweep before the commit rewords them | reject |
| 3 | blind-hunter | As row 1 | medium | As row 1 | patch (A) |
| 4 | blind-hunter | The list takes one value under two versions | low | Confirmed: a rotation whose new entry repeats an old value rotates nothing; the fix is one condition in the list's check | patch (M) |
| 5 | blind-hunter | Production takes a single-label host or a special-use suffix as the public address | low | Confirmed; the owner sets the address once, the tunnel's public hostname, and a wrong one fails at the first sign-in; the fix adds patterns | reject |
| 6 | blind-hunter | `.env.example`'s header and `lib/config`'s header say every read goes through the config, and the admin pair carries no mark under a header saying each is marked | low | Confirmed: `lib/db.ts` and the Prisma CLI read `DATABASE_URL` themselves and the seed reads the admin pair; a direct correction of the wording | patch (B) |
| 7 | blind-hunter | The templates state fewer rules than the schema enforces | low | Confirmed; the documented mint commands meet every rule | reject |
| 8 | blind-hunter | The rotation removes the old entry with no check that no stored value still uses it, and step 4 names screens that arrive with Story 4.10 | medium | Confirmed by `secrets.int`: once its version leaves the list, a TOTP secret under it no longer verifies; a count before the removal, expected 0, and Story 4.10's name fix both. The table is not one of the Consistency Conventions' runbooks, which Story 13.5 writes | patch (C) |
| 9 | blind-hunter | The database row's password would reach psql's history, and the app's new connections fail between setting it and the restart | low | Confirmed for a typed statement; psql's `\password` prompts instead, and writing the env file first shortens the window | patch (C) |
| 10 | blind-hunter | The session test lost the case tying the middleware's cookie name to better-auth's under an https address, and `session.ts`'s comment gives a reason the explicit address removed | low | Confirmed: the remaining equality case runs over http; one assertion and the comment fix it | patch (D) |
| 11 | blind-hunter | The trusted device half of the rotation claim is untested | low | Confirmed: `secrets.int` covers the session cookie alone, and better-auth signs the trust device cookie with the current secret | patch (E) |
| 12 | blind-hunter | The auth client test's server render case runs in a state the app never runs in | low | Confirmed: a server render reads `BETTER_AUTH_URL`, which every start requires; the forms call the client from event handlers only | patch (F) |
| 13 | blind-hunter | No coverage threshold counts `lib/crypto/**` | low | Confirmed, as before this story; the checkpoint ruled the `vitest.config.ts` edits | defer (J) |
| 14 | blind-hunter | The privacy canary does not look for the auth secret list's values or the decrypted TOTP secret | medium | Confirmed: its sought set predates the list (Story 2.11) | defer (K) |
| 15 | blind-hunter | `deferred-work.md` holds none of Design Notes 11's entries | false | The main session writes them before the commit (Tasks, last line) | reject |
| 16 | edge-case-hunter | Production takes other loopback names and special-use suffixes | low | As row 5 | reject |
| 17 | edge-case-hunter | A public address with a trailing dot passes | low | Confirmed; it fails at the first sign-in, and the fix adds a check | reject |
| 18 | edge-case-hunter | A drill served over http on a host other than loopback loses its secure session cookie | low | Confirmed; AD-30 keeps the drill on loopback, and the fix adds a rule that would also refuse http on a LAN under `next dev` | reject |
| 19 | edge-case-hunter | The credential rule counts UTF-16 units, so 16 astral characters count as 32 | low | Confirmed for a database password (the secret list's alphabet is ASCII); counting code points is a direct correction | patch (G) |
| 20 | edge-case-hunter | As row 1, for the trusted origins | medium | As row 1 | patch (A) |
| 21 | edge-case-hunter | `lib/crypto` decodes a hex part leniently | low | Confirmed; a spelling that decodes to the same bytes decrypts to the same text, the tag still checked over those bytes (FR-7), and no field uses `lib/crypto` | reject |
| 22 | edge-case-hunter | `decryptFromString` lets a parse error through as a `SyntaxError` | low | Confirmed, as before this story; no caller, and the fix adds a branch | reject |
| 23 | edge-case-hunter | The new int file runs beside others on one database | false | `lib/db/__tests__/roles.ts`, its first import, holds an advisory lock, so int files run one at a time | reject |
| 24 | edge-case-hunter | Values made under the single secret no longer decrypt | false | The owner's ruling: the list alone; a database holding such values re-enrolls TOTP or is reset | reject |
| 25 | edge-case-hunter | The seed's prerequisites comment names variables the app no longer reads | low | Confirmed; `prisma/seed/**` is Story 2.14's | defer (L) |
| 26 | edge-case-hunter | The acceptance line on shortening a credential under ci reads wider than the rule, which binds the database password under production and drill | low | The fix edits this spec | reject |
| 27 | verification-gap | No test accepts a credential of 32 to 39 characters, so the 32-character floor is pinned from below only | medium | Filed with its search and demonstration; one case at exactly 32 characters pins it for both uses | patch (H) |
| 28 | verification-gap | Other: as row 12 | low | As row 12 | patch (F) |
| 29 | verification-gap | Other: as row 25 | low | As row 25 | defer (L) |
| 30 | verification-gap | Other: as row 1, for the trusted origins | medium | As row 1 | patch (A) |
| 31 | ponytail-review | Drop the key check in `decrypt` | false | Without it a wrong key's `CryptoError` blames the payload; the message is the behavior | reject |
| 32 | ponytail-review | Inline the key check into `encrypt` | false | Two callers stay, row 31 rejected | reject |
| 33 | ponytail-review | Inline the IV and tag sizes, each used once | low | Confirmed; the payload's comments name both sizes | patch (I) |
| 34 | ponytail-review | Share the third copy of the cookie jar helper | low | Confirmed; an extraction across three files, more than a direct correction | reject |
| 35 | ponytail-review | Drop the production case that repeats the per-environment case's Access check | low | Confirmed: the `it.each` over the four environments holds the same `access` with `toEqual` | patch (I) |
| 36 | ecc-verification-loop | `deferred-work.md` unchanged | false | As row 15 | reject |
| 37 | ecc-verification-loop | Observation: as row 12 | low | As row 12 | patch (F) |
| 38 | ecc-verification-loop | Observation: as row 22 | low | As row 22 | reject |
| 39 | ecc-verification-loop | Observation: as row 5 | low | As row 5 | reject |
| 40 | ecc-verification-loop | Observation: as row 25 | low | As row 25 | defer (L) |
| 41 | ecc-verification-loop | Observation: Implementation Notes count 26 files and 1532 tests | false | They report the run before review, which predates the auth client test; the final run is recorded below them | reject |

## Design Notes

**1. The app's schema.** `lib/config/index.ts`, parsed from `process.env` on every `appConfig()` call: the start check, the middleware per request, the attempt source per attempt and better-auth at its first use. No module parses it at load.

```ts
export type AppConfig = {
  release: 1 | 2;
  publicAddress: string;
  authSecrets: { version: number; value: string }[];
} & ({ env: "development" | "ci" | "drill" } | { env: "production"; access: { teamDomain: string; audience: string } });
```

- `APP_ENV`, `ACCESS_TEAM_DOMAIN`, `ACCESS_AUD`: as Story 2.12 left them; a missing or unknown `APP_ENV` is named alone.
- `RELEASE`: exactly `1` or `2` in every environment, returned as a number. `lib/config` is the one reader; nothing filters on it yet.
- `BETTER_AUTH_URL`: Design Notes 5. `BETTER_AUTH_SECRETS`: Design Notes 2.
- `DATABASE_URL`: every environment, a URL whose protocol is `postgres:` or `postgresql:` with a user name, a host and a database name (a path past `/`); under production and drill its password, percent decoded, meets the credential rule. Validated only: `lib/db.ts` keeps its own read (Design Notes 10), so `AppConfig` does not carry it.
- The credential rule: at least 32 characters, and at least 120 bits by better-auth's own estimate, the length times log2 of the number of distinct characters (`secret-utils.mjs` L8 to L12; L41 warns below it), so a repeated or patterned value fails; randomness itself cannot be proven from a value. It binds on every secret list entry in every environment, and on the database password under production and drill only, so CI's service and local throwaways keep their passwords.
- A failure throws `ConfigError` with the failing names, as today; no message holds a value. The schema's comment names AD-30 and the three schemas that arrive later (Stories 2.14, 4.1, 13.2).

**2. The auth secret list.** `BETTER_AUTH_SECRETS`, every environment: entries `<version>:<value>` joined by commas, with no space; a version is a positive integer with no leading zero and at most nine digits; versions strictly descending, so the first entry is the newest; a value holds only `A` to `Z`, `a` to `z`, `0` to `9`, `+`, `/`, `=`, `_` and `-`, and meets the credential rule. Returned as `[{ version, value }]` in the same order and passed to better-auth as `secrets`: its entry at index 0 signs and encrypts (`$ba$<version>$`), and a value under an older listed version decrypts by its version.
- The list alone (owner ruling): no legacy secret in the schema and no `secret` option. A database holding a TOTP secret or backup codes made under a single secret (only a development one: AD-28's first deploy starts from an empty database) re-enrolls TOTP or is reset. After review (triage row 1), a start with `BETTER_AUTH_SECRET`, `AUTH_SECRET` or `BETTER_AUTH_TRUSTED_ORIGINS` set is refused, so the auth secrets come from the list alone and the public address is the one trusted origin (AD-30, FR-16).
- AD-30's confirmation: the two-factor plugin reads through the list (Code Map). A rotation ends every open session and every trusted device, their cookies signed by the current secret alone.

**3. better-auth at its first use.** `lib/access/auth.ts`:

```ts
function create() {
  const { publicAddress, authSecrets } = appConfig();
  return betterAuth({ baseURL: publicAddress, secrets: authSecrets /* , every other option as today */ });
}
let instance: ReturnType<typeof create> | undefined;
const current = () => (instance ??= create());
// next build loads this module with no environment, and register() refuses a start whose config does
// not parse, so better-auth is made at its first use, never when the module loads.
export const auth = {
  handler: (request: Request) => current().handler(request),
  get api() { return current().api; },
  get options() { return current().options; },
  get $context() { return current().$context; },
};
```

- The route file, `lib/access/guard.ts` and `prisma/seed/admin.ts` keep their code. The build no longer makes better-auth, so its `BetterAuthError` lines should not appear: report what it prints.

**4. The attempt source.** `lib/access/attempts.ts` `sourceOf` switches on `appConfig().env`; its default branch goes, since the type names the four environments and an unknown one throws `ConfigError` first; its comment loses the Story 2.13 sentence.

**5. The public address and the client.** `BETTER_AUTH_URL`, every environment: a URL equal to its own origin (`new URL(value).origin === value`: no path, query, fragment, user info, default port or trailing slash, the host in lowercase), its protocol `http:` or `https:`; under production `https:` and a host that is not `localhost`, not a name ending `.localhost`, and not an IP address (after parsing, an IPv4 host is dotted digits and an IPv6 host is bracketed). Passed to better-auth as `baseURL`, so better-auth never derives an address (`utils/url.mjs` L69) and its `trustedOrigins` is that origin.
- `lib/auth-client.ts`: `createAuthClient({ plugins: [twoFactorClient()] })` with no `baseURL`, commented FR-16: the browser takes the page's own origin (`client/config.mjs` L45, `utils/url.mjs` L86). Its three importers stay as they are.

**6. `lib/crypto`.** Moved with `git mv` to `lib/crypto/index.ts`, its test to `lib/crypto/__tests__/index.test.ts`.
- `encrypt(plaintext, key)`, `decrypt(payload, key)`, `encryptToString(plaintext, key)` and `decryptFromString(stored, key)`: `key` a 32-byte `Buffer` from the caller, any other length a `CryptoError`; no environment read and no module-level key.
- FR-7: `createDecipheriv("aes-256-gcm", key, iv, { authTagLength: 16 })`, with `setAuthTag` and the decryption inside the `try`, so a tag of any other length, or one that does not verify, throws `CryptoError`.
- Its comment names AD-30: available with no field; the production key, config variable and restore-set entry arrive with the first field that uses it, with AD-30's shape.

**7. Rotation and FR-7 on the stored TOTP secret.** `lib/access/__tests__/secrets.int.test.ts`, its fixtures built like `session.int.test.ts`'s, one fictional owner removed after; each list is made at run time and each phase imports `lib/access/auth` afresh after `vi.resetModules()`.
- Under `1:<a>`: the owner enrolls TOTP and signs in; the stored TOTP secret starts `$ba$1$`.
- Under `2:<b>,1:<a>`: a code from the stored secret verifies; backup codes regenerated now start `$ba$2$`; the session cookie from before is refused.
- Under `2:<b>` alone: the stored `$ba$1$` secret no longer verifies.
- FR-7: the stored secret with its tag cut by each of 1 to 16 bytes (2 to 32 hex characters off its end) is refused by `verifyTOTP`; the value is restored after.

**8. Tests and coverage.**
- `vitest.config.ts` `env`: `APP_ENV: "ci"`, `RELEASE: "1"`, `BETTER_AUTH_URL: "http://localhost:3000"` and `` BETTER_AUTH_SECRETS: `1:${randomBytes(32).toString("base64url")}` ``, made when the config loads and never a literal; `ENCRYPTION_KEY` and its comment go. The unit project's own `env`: `DATABASE_URL: "postgresql://ficticio@127.0.0.1:1/ninguna"`, which no unit test connects to; the int project takes its database from the shell as before. Check that both projects see the merged `env`.
- `vitest.config.ts` `thresholds`, after the `lib/log/**` entry:

```ts
  // AD-30, AD-19: the config module and the two root files holding the start check and the Access check.
  "lib/config/**": { lines: 100, branches: 100 },
  "middleware.ts": { lines: 100, branches: 100 },
  "instrumentation.ts": { lines: 100, branches: 100 },
```

- `lib/config/__tests__/env.ts` exports `stubProduction(changes: Record<string, string | undefined> = {})`: it stubs a complete fictional production config made at run time (a made-up team domain, an audience from `randomBytes`, `https://finanzas.example.test`, a one-entry list, a `postgresql` address on a made-up host with a password from `randomBytes`, `RELEASE` `1`), then each change, `undefined` dropping one.
- Edits: `session.int`, `attempts.int`, `route.int` and the canary drop their `BETTER_AUTH_SECRET` stubs and the comments on them (the canary keeps its `BETTER_AUTH_URL`); production cases in `attempts.test`, `attempts.int`, `middleware.test` and `instrumentation.test` stub through `stubProduction`; `session.test`'s fallback-variable case goes.
- New cases: `lib/config` (each variable missing, malformed and, for a credential, short, in each environment its rule binds in, each refused naming the variable with the message holding no value; a full config under each environment; `RELEASE`); `session.test` (importing `lib/access/auth` with no `APP_ENV` throws nothing and the first use throws `ConfigError`; `baseURL` and `trustedOrigins` are the configured origin; a three-entry list's current version and secret are the first entry's); `instrumentation.test` (the Edge runtime does nothing; a start refused for each of `RELEASE`, `BETTER_AUTH_URL`, `BETTER_AUTH_SECRETS` and `DATABASE_URL` dropped, one `config_invalid` line naming it); `lib/crypto` (the key parameter; a tag cut by 1 to 16 bytes, or one byte longer, refused; a 31 and a 33 byte key refused; the existing cases kept).
- No lint entry, no `eslint.config.mjs` or `__tests__/lint-rules.test.ts` edit, no `ci.yml` edit.

**9. `.env.example` and `ops/credentials.md`.** `.env.example`, whole:

```
# Copy to .env.local and fill the values there. Never commit a value.
# AD-30: the app's variables, read only through lib/config, which refuses a start when one is missing
# or malformed, naming the variable and never its value. Each is marked held (kept in the restore set)
# or minted (made again on a restore, at the console named), AD-29. Production reads only the process
# environment.

# held. development, ci, drill or production; never inferred.
APP_ENV="development"

# held. 1 until the go/no-go point flips it to 2 (AD-25).
RELEASE="1"

# held. The public address, an origin with no path or trailing slash; in production https and never a
# local host (FR-16).
BETTER_AUTH_URL="http://localhost:3000"

# held. The auth secret list, newest first, version:secret pairs joined by commas with versions
# descending, for example 2:NEWER,1:OLDER. Each secret is at least 32 random characters
# (openssl rand -base64 32). Rotation: ops/credentials.md.
BETTER_AUTH_SECRETS=""

# minted (psql on the host). The app's database connection; in production and drill its password is
# at least 32 random characters (openssl rand -hex 32).
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/DATABASE"

# held. Production only: Cloudflare Access's team domain and the application's audience tag (AD-19).
ACCESS_TEAM_DOMAIN=""
ACCESS_AUD=""

# Development only: the admin seed reads these until Story 2.14 replaces it.
ADMIN_EMAIL=""
ADMIN_PASSWORD=""
```

`ops/credentials.md`, whole:

```markdown
# Credentials

AD-30: each credential the deployment holds, the service it reaches, whether it expires, and its rotation steps. Each is at least 32 random characters, lives in its service's env file on the host (owned by root, outside any checkout, mounted read only into that service alone), and is never committed or written into a backup. A story that adds a credential adds its row.

| Credential | Service | Expires | Rotation steps |
|---|---|---|---|
| The auth secret list, `BETTER_AUTH_SECRETS` | app (and the worker, from Story 4.1) | never | 1. Mint a secret with `openssl rand -base64 32`. 2. Put it first in the list as the next version, keeping every older entry, and store the new list in the restore set. 3. Restart the app: every open session ends, and every trusted device passes TOTP again. 4. Sign in, move TOTP to a new authenticator and regenerate the backup codes (FR-63), which writes both under the new version. 5. Thirty days after step 4, when no backup under retention holds a value made under the old version (AD-29), remove the old entry from the list and from the restore set; until then, keep that date beside the list in the restore set. |
| The app's database login, in `DATABASE_URL` | app | never | 1. Mint a password with `openssl rand -hex 32`. 2. Set it as the app's database login's password with psql on the host. 3. Put it in `DATABASE_URL` in the app's env file. 4. Restart the app. |
```

**10. Reads that stay.** `NODE_ENV` in `lib/access/session.ts` and `lib/access/ingress.ts` (Next's own mode, `next dev` or a built server, set by Next and never a deployment setting; the cookie name is fixed at load). `DATABASE_URL` in `lib/db.ts` (the Prisma client is made at load, which `next build` does with no environment; the app's schema validates the same variable at start, before any request). `prisma.config.ts` and `prisma/seed/admin.ts` (Story 2.14; the seed, through `lib/access/auth`, now needs the app's variables in `.env.local`). `NEXT_RUNTIME` in `instrumentation.ts` (Next's).

**11. `deferred-work.md` entries**, each with `source_spec` this spec:
- Story 2.14's provisioning command gets its own schema in `lib/config`, validated when it starts (AD-30). Evidence: Story 2.13 built the app process's schema only; the command does not exist yet.
- Story 4.1's worker gets its own schema in `lib/config`, over the variables AD-30 gives it, validated when it starts (AD-30). Evidence: as above; `worker/` does not exist yet.
- Story 13.2's deploy gate commands get their own schema in `lib/config` (AD-28, AD-30). Evidence: as above; the commands do not exist yet.
- Story 4.1's runner filters the job list's release field against `appConfig().release` from its first entry (AD-25). Evidence: Story 2.13 added `RELEASE` to the config module; no job list exists yet.
- Story 7.3's tool registration filters the tool list's release field against `appConfig().release` from its first entry (AD-25). Evidence: as above; no tool list exists yet.
- Story 14.1's Release 2 route group, navigation, sections, links, review item and alert types, and post-write effects read `appConfig().release` (AD-25). Evidence: as above; no Release 2 code exists yet.
- The first field stored through `lib/crypto` brings AD-30's shape: associated data binding table, column and record id, a key id stored with each value, a versioned field key list with its config variable and restore-set entry, and the field's export form. Evidence: Story 2.13 kept `lib/crypto` available with its key passed by the caller and no field.
- Story 2.14's split of the admin seed reads the app's config: through `lib/access/auth` the seed needs every app variable in `.env.example`, and its prerequisites comment names variables the app no longer reads. Evidence: Story 2.13 left `prisma/seed/**` alone.

## Verification

**Commands:**
- `pnpm typecheck`, `pnpm test:coverage` (also with `generated/prisma` set aside), `pnpm lint --max-warnings 2`, `pnpm build`: each exits 0, with the two accepted warnings and every threshold met.
- Against a throwaway `postgres:17-alpine` container: `pnpm exec prisma migrate deploy`, `pnpm exec prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --exit-code`, `pnpm test:int`: each exits 0.

**Manual checks:**
- The build served with `next start` against the throwaway database as the runtime role, values made for the run: the acceptance criteria's starts and refusals under `APP_ENV=ci` and `APP_ENV=production`, reading stdout for `config_invalid` lines and the exit code.
- Playwright on the cached Chromium, nothing installed, on the `APP_ENV=ci` build: `/login` loads and its form's sign-in request goes to the served origin.
