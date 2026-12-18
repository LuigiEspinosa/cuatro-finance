---
title: "Story 2.7: One guard at every entry point"
type: 'feature'
created: '2026-12-18'
status: 'done'
route: 'dispatch'
review_loop_iteration: 1
baseline_commit: 'f27de54a287e9f4d3582ec803e0b58e4c42b1573'
context: ['{project-root}/AGENTS.md']
---

<frozen-after-approval reason="human-owned intent: do not modify unless human renegotiates">

## Intent

**Problem:** FR-2, FR-3, NFR-4, AD-4 and AD-27 require that every page, layout, server action, and route handler start with one guard in `lib/access` that yields the actor `runWrite` takes; that a session whose TOTP step has not completed load no screen and call no route; that a session end after 30 minutes with no authenticated request and 24 hours after its creation in any case, and load nothing once ended or signed out; that signed-in responses carry `Cache-Control: no-store`, render dynamically, sit in no framework cache, and never prefetch; and that signing in after a session ended return the owner to the address they were on, accepted only when it starts with one `/` not followed by `/` or `\`.

**Approach:** better-auth's server instance moves into `lib/access`, beside one guard that reads the session (which slides its 30-minute window), refuses it past 24 hours or without TOTP, and yields the actor; lint makes the guard the first statement of every entry point. The middleware never decides access: it only carries what a Server Component cannot. The sign-in screens carry the return address through the TOTP step, and an int test proves the window at minute 29, minute 31, and hour 24.

## Boundaries & Constraints

**Always:** The guard is the only check (AD-4). Exempt from it: the sign-in screens `app/(auth)/**`, better-auth's handler `app/api/auth/**`, and the root layout `app/layout.tsx`, which wraps the sign-in screens. Every name, address, and number in a test is fictional; passwords and the better-auth secret are generated per run, so no value shaped like a secret is committed. Int tests run only against a throwaway `docker run --rm` container from `postgres:17-alpine` (`TZ=America/Bogota`) or CI's service, and delete every row they create. Lint stays at error with no error, NFR-10's thresholds hold, and no file holds a dash or emoji.

**Never:** A dependency, a pnpm setting, or an edit to `package.json` or `pnpm-lock.yaml`. A migration or schema change. better-auth's `nextCookies()` plugin. Story 3.4's idle warning, keep-alive action, remaining-seconds header, `BroadcastChannel`, and Salir; Story 2.14's sign-up switch and provisioning command; AD-6's error vocabulary; the `proxy.ts` rename (U6). Edits to the old screens beyond those the guard, the caching rules, and the return address force; to `epic-2-context.md`; or to existing `deferred-work.md` entries beyond the accepted warnings' entry. Writing outside the ruled file list. A push.

**Decisions (owner, 2026-12-18, before planning):**
- Git, for this run: one local commit with a Conventional Commit subject and no push; the orchestrator pushes and watches CI. The story stays at review in `sprint-status.yaml`, and nothing else in that file changes.

**Decisions (owner, 2026-12-18, at the plan checkpoint, each as recommended):**
- The spec stays whole.
- The guard: `lib/access/guard.ts` exports `guard()` for pages, layouts, and server actions and `guardRoute(request)` for route handlers, both yielding `SessionActor = { kind: "session"; ownerId: string }` from one internal check. `guard()` sends an ended session to `/login?returnTo=<address>`, or to `/login` when no address is accepted, and a session without TOTP to `/setup-mfa`; `guardRoute` throws a 401 with the old JSON API's body `{ error: "Unauthorized" }`.
- The window: `session: { expiresIn: 1800, updateAge: 0, cookieCache: { enabled: false } }` and no `nextCookies()`. The guard's `getSession` slides the row; the middleware re-issues a present session cookie on every guarded request with better-auth's own name and attributes and Max-Age 1800; the guard refuses a session 24 hours after its `createdAt` and deletes its row.
- Caching: the middleware sets `Cache-Control: no-store` on every guarded response; dynamic rendering follows from the guard reading `headers()` while `cacheComponents` stays off; three `no-restricted-syntax` selectors join every list: a `Link` without `prefetch={false}`, a `"use cache"` directive, and an `unstable_cache`, `cacheLife`, or `cacheTag` import from `next/cache`. No build check.
- The return address: the parameter is `returnTo`. The middleware forwards each request's path and query in the `x-return-to` request header and never redirects. The login and verify-mfa pages read the parameter through `acceptReturnAddress`, which also refuses a control character; `LoginForm` handles `twoFactorRedirect` with `router.push`; `VerifyMFAForm` leaves by `window.location.assign` to the accepted address or `/dashboard`. The three redirect warnings go, and the cap drops from 5 to 2 in `.github/workflows/ci.yml`, `AGENTS.md`, and the accepted warnings' `deferred-work.md` entry.
- The move: `lib/access/auth.ts`, `lib/access/session.ts` (edge-safe), and `lib/access/guard.ts`; `lib/auth.ts` deleted; `lib/api-auth.ts` keeps only `jsonResponse`; `lib/auth-client.ts` keeps `twoFactorClient()` without its callback; the `app/api/auth/**` lint exclusion goes; the custom rule `access/guard-first` in its own block; no lint rule for the move; `vitest.config.ts` unchanged, with unit tests carrying `lib/access`'s coverage.
- Two new `deferred-work.md` entries: Story 3.4 makes Salir and the redirect to Iniciar sesión leave the signed-in screens by a document navigation, so Back and a restored history entry show Iniciar sesión (FR-3, AD-4); Story 2.7 meets Story 3.6's first two criteria on today's sign-in screens, so Story 3.6 keeps the browser auth client's removal and the journey acceptance.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Signed in | a session with TOTP completed | the actor; the session's expiry moves to now plus 30 minutes | N/A |
| Ended | no cookie, an unknown or expired token, signed out, or the TOTP step pending | a page, layout, or action redirects to `/login?returnTo=<address>` | a route handler answers 401 `{ error: "Unauthorized" }` |
| Past 24 hours | a session created 24 hours ago or more | refused as ended, and its row deleted | as ended |
| TOTP not set up | a session of an owner without TOTP | a page, layout, or action redirects to `/setup-mfa` | a route handler answers 401 |
| Window | a session created at minute 0 | a request at minute 29 is accepted, and one at minute 31 after it; a request at minute 31 with none since creation is refused | as ended |
| Hour 24 | a request every 29 minutes | accepted until the 24th hour, refused at it | as past 24 hours |
| Return address | after one decode: `/accounts/cuenta-1?desde=2026-03-01` | accepted as is, filters included | N/A |
| Return address | missing, `accounts`, `https://example.test`, `//example.test`, `/\example.test`, a control character, `%2F%2Fexample.test` | refused: sign-in lands on `/dashboard` | N/A |

</frozen-after-approval>

## Code Map

- `lib/auth.ts` (35 lines): the better-auth instance, which moves to `lib/access/auth.ts`; `session` L26 to L31 holds only `cookieCache.enabled: false`, no plugin is `nextCookies()`, and `export type Auth` L34 has no importer.
- `lib/api-auth.ts`: `requireAuth` L7 to L19 and `SessionUser` L4 go; `jsonResponse` L21 to L30 stays for the old JSON API, which retires with the old screens (AD-1, AD-5).
- `lib/auth-client.ts` L7 to L11: `twoFactorClient({ onTwoFactorRedirect })`, the redirect at L9.
- `middleware.ts` (23 lines): rewritten; it imports only `lib/access/session.ts`, so it stays on the Edge runtime.
- Guard importers: `app/(app)/layout.tsx` L9 to L20; `app/(app)/dashboard/page.tsx` L11 to L14; `app/(app)/accounts/page.tsx` L8 to L11; `app/(app)/accounts/[id]/page.tsx` L16 to L17 and L23; `app/page.tsx` L4 to L5; `app/api/accounts/route.ts` L10, L21; `app/api/accounts/[id]/route.ts` L13, L28, L50; `app/api/accounts/[id]/transactions/route.ts` L13, L35 (each handler keeps its `try` and `catch`, the guard first inside the `try`). Moved-file importers: `app/api/auth/[...all]/route.ts` L1, `prisma/seed/admin.ts` L9.
- Links, six on signed-in screens: `app/(app)/dashboard/page.tsx` L36, L46; `app/(app)/accounts/[id]/page.tsx` L33; `components/layout/Sidebar.tsx` L30, L46; `components/molecules/AccountCard/AccountCard.tsx` L67. No story file imports `next/link`, nothing calls `router.prefetch`, and `router.push` never prefetches.
- Sign-in: `app/(auth)/login/page.tsx`; `LoginForm.tsx` L34 to L44 (`signIn.email` with `callbackURL: "/dashboard"`); `app/(auth)/verify-mfa/page.tsx`; `VerifyMFAForm.tsx` L43 and L62; `setup-mfa` unchanged.
- `eslint.config.mjs`: `layerExclusions` L268; the `no-restricted-syntax` lists at L334, L339, L344, L349, L354 and the tree blocks L295 to L303.
- `__tests__/lint-rules.test.ts`: `known` L46 to L50, `rules` L55, `governed` L83 to L102, `outside` L236 to L288.
- `vitest.config.ts` L11 already counts `lib/access/**` at 80 percent of lines, and Vitest adds the test globs to `coverage.exclude`, so test files never count; no edit.
- Lint cap: `.github/workflows/ci.yml` L19 to L21, `AGENTS.md` L24, `deferred-work.md` L3 to L5.
- `__tests__/throwaway-database.ts` refuses a database holding an owner when the run starts; `lib/db/__tests__/accounts.int.test.ts` L10 to L32 shows the owner setup and removal to follow.
- The last local build prerendered `/`, `/login`, `/setup-mfa`, and `/verify-mfa`; every guarded route reads `headers()` once the guard is in.
- `next.config.ts` (8 lines): an empty config; it gains the `no-store` header for `/api/auth/:path*`, the one signed-in path the middleware leaves to better-auth.
- `generated/prisma` is git-ignored, and CI's `test:coverage` job installs and runs the unit project without `prisma generate`, so no unit test may load `@/lib/db`'s client.

## Tasks & Acceptance

**Execution:**
- [x] Loopback 1 KEEP: re-apply the saved implementation (Spec Change Log, entry 1), then change only what follows.
- [x] `lib/access/session.ts`: the window `session` options, `baseURL`, `advanced = { useSecureCookies: process.env.NODE_ENV === "production" }`, `sessionCookie = getCookies({ baseURL, advanced, session }).sessionToken`, and the address header name `x-return-to`: one edge-safe source for the server instance and the middleware.
- [x] `lib/access/auth.ts`: `git mv` from `lib/auth.ts`; imports `@/lib/db` and `./session`; passes `advanced`, `session` with the `twoFactorVerified` additional field (`input: false`, default false), and the `session.create.before` hook in Design Notes; drops `export type Auth`.
- [x] `lib/access/guard.ts`: as Design Notes.
- [x] `middleware.ts`: forward the address, re-issue a present session cookie, set `no-store`; the matcher's exclusions are whole path segments, as Design Notes; no redirect.
- [x] `next.config.ts`: `Cache-Control: no-store` on `/api/auth/:path*` (AD-4).
- [x] The guard importers and Links in Code Map: the guard first; `actor.ownerId` for `session.user.id`; `prefetch={false}` on each Link.
- [x] `app/api/auth/[...all]/route.ts`, `prisma/seed/admin.ts`: the new import path. `lib/api-auth.ts`: `jsonResponse` only. `lib/auth-client.ts`: `twoFactorClient()`.
- [x] Sign-in files in Code Map: the return address, as Design Notes; `LoginForm` keeps its submit control busy through the step to TOTP with React's `useTransition`; both `VerifyMFAForm` exits carry the AD-4 comment.
- [x] `eslint.config.mjs`: delete the `app/api/auth/**` exclusion; the caching selectors in Design Notes in every `no-restricted-syntax` list; the `access/guard-first` block as Design Notes.
- [x] `__tests__/lint-rules.test.ts`: each selector form in every tree (the JSX ones in each `.tsx` tree), the guard rule's cases as Design Notes, and better-auth's route now governed; repeated outside cases built by one map per group.
- [x] `lib/access/__tests__/guard.test.ts`: the guard with better-auth mocked: each refusal, the session's own TOTP step and window, the 24-hour bound at one millisecond either side, the re-read after a 401 or a 500, an outage passing through, `guardRoute`'s 401, and one case per return address rule.
- [x] `lib/access/__tests__/session.test.ts`: with `@/lib/db` mocked, the real instance's session settings and marker hook, the middleware's cookie equal to better-auth's own (also with only a fallback base URL variable set), the middleware's response, its matcher through `unstable_doesMiddlewareMatch` with near-miss paths, and `next.config.ts`'s header; its comment says a Next upgrade may move its two Next imports.
- [x] `app/(auth)/__tests__/return-address.test.ts`: with `@/lib/access/auth` mocked, the sign-in pages' hand-off.
- [x] `lib/access/__tests__/session.int.test.ts`: as Design Notes, each case signing in its own sessions.
- [x] `.github/workflows/ci.yml`, `AGENTS.md`: the cap from 5 to 2, which the accepted warnings' `deferred-work.md` entry already records.
- [x] Main session, not delegated: the gates (`pnpm test:coverage` also with `generated/prisma` set aside), the throwaway database run, the `deferred-work.md` entries, the Security sweep, `sprint-status.yaml`, the local commit.

**Acceptance Criteria:**
- Given the final tree, when `pnpm typecheck`, `pnpm test:coverage`, `pnpm lint --max-warnings 2` and `pnpm build` run, then each exits 0, lint reports only the two remaining accepted warnings, and every NFR-10 threshold holds.
- Given a fresh throwaway database, when `prisma migrate deploy`, the drift check and `pnpm test:int` run, then eight migrations apply, the drift check finds no difference, every int test passes, and no owner remains.
- Given `git diff --stat` and `git status`, then only the ruled files changed, and `package.json`, `pnpm-lock.yaml`, everything under `prisma/` but `seed/admin.ts`, and `vitest.config.ts` are untouched.

## Implementation Notes

- Dispatch (one subagent, every task but the main session's). Its diff changed exactly the ruled files; `vitest.config.ts`, `package.json`, `pnpm-lock.yaml`, and everything under `prisma/` but `seed/admin.ts` are untouched. Its choices where the spec was silent: the guard rule also reports any `actions.ts` export that is not a function literal, since every export there is a server action; `session.test.ts` imports `next/dist/server/node-environment-baseline` first, as Next's own server does, so Next's matcher helper runs under Vitest; `callbackURL` stays `/dashboard`, where an owner without TOTP meets the guard's setup redirect.
- Main session, after reading the diff: the guard treats better-auth's 401 from a slide whose row went after its read (a sign-out, or the 24-hour end in a layout and page guarding in parallel) as ended, where it would otherwise answer 500, with three unit cases; the guard rule takes `guardRoute` in a route handler and `guard` elsewhere, with two lint cases; the sign-in pages compute the TOTP step's address and the final target, so the forms only navigate and `app/(auth)/__tests__/return-address.test.ts` covers the hand-off; the return-address cases gained the empty value and the encoded forms decoded once through `URLSearchParams`; the int test asserts the minute-29 expiry (minute 59) and a request without a session cookie; two comments' ids corrected to AD-4.
- Gates on the tree after those changes: `pnpm typecheck` 0; `pnpm test:coverage` 0 (13 files, 729 tests; statements, branches, functions and lines at 100 percent of the counted paths, `lib/access` 26 of 26 lines); `pnpm lint --max-warnings 2` 0 (0 errors, the two accepted warnings); `pnpm build` 0 (every guarded route dynamic, only `/setup-mfa` and `/_not-found` static; 11 `BetterAuthError` default-secret lines, up from 8, since `/`, `/login` and `/verify-mfa` now load the auth instance). On a fresh `postgres:17-alpine` with `TZ=America/Bogota`: `prisma migrate deploy` 0 (8 migrations), the drift check 0 ("No difference detected"), `pnpm test:int` 0 (8 files, 49 tests; the 7 in this story's file each listed as passed), no `auth_*` row left. better-auth warns once that no base URL is set, which server calls without a callback address do not need.
- Matrix audit: every row has a passing test. Signed in: the guard's actor case and the int test's minute-59 expiry. Ended: the unit redirect and 401 cases, the slide race, and the int test's no cookie, pending, idle, sign-out, and deleted row. Past 24 hours: the unit bound at one millisecond either side and the int test's 24:00. TOTP not set up: the unit setup redirect and 401, and the int test before setup. Window and hour 24: the int test. Return address: the unit acceptance cases and the sign-in pages' hand-off.
- The security-audit review layer's trigger paths in `_bmad/custom/bmad-build.toml` and `bmad-code-review.toml` still name `lib/auth.ts`, not `lib/access/`; they sit outside this story's files, so the owner decides.
- Loopback 1 (review pass 1): the code was saved to the scratch patch that Spec Change Log entry 1 names and reverted to the baseline; the re-derivation starts from that patch.
- Loopback 1 re-derivation (one fresh subagent): it re-applied the saved patch with `git apply`, then made the amended changes; its diff changes only the ruled files, `next.config.ts` now among them. Its choices where the spec was silent: route handler files of all four extensions count; `guardRoute` must receive the handler's own first parameter; the `next/link` check also refuses a namespace import, an `import()` and a re-export, and any `.prefetch` member; an actions file's exported classes, enums and constants are reported; the int test's first case covers both TOTP setup and the pre-setup session, since the fictional owner sets TOTP up once. Main session, on that tree: `pnpm typecheck` 0; `pnpm test:coverage` 0 (13 files, 771 tests, 100 percent of the counted paths, `lib/access` 33 of 33 lines), and the same with `generated/prisma` set aside; `pnpm lint --max-warnings 2` 0 (0 errors, the two accepted warnings); `pnpm build` 0 (same route table, 11 default-secret lines); on the throwaway `postgres:17-alpine`, `pnpm test:int` 0 (8 files, 50 tests; the 8 in this story's file each listed as passed), no `auth_*` row left. Matrix audit as before, the TOTP step per session and the window per sign-in form added to Ended.
- Review pass 2 patches (the step-03 subagent, re-engaged): every pass 2 patch row, with one choice the item left open: the route catch check keeps its `ReturnStatement` test, since a `throw` of the caught value has the same argument shape. Extra lint cases pin a run from a subfolder, each new entry kind, the `"use server"` placements (one outside the three trees), a sibling route beside better-auth's handler, and the `throw`, `finally` and `NextResponse` catches. Final tree, main session: `pnpm typecheck` 0; `pnpm test:coverage` 0 (13 files, 821 tests; statements, branches, functions and lines at 100 percent of the counted paths, `lib/access` 33 of 33 lines), and the same with `generated/prisma` set aside; `pnpm lint --max-warnings 2` 0 (0 errors, the two accepted warnings); `pnpm build` 0 (every guarded route dynamic, only `/setup-mfa` and `/_not-found` static; 9 default-secret lines, since the sign-in pages no longer load the auth instance). On a fresh `postgres:17-alpine` with `TZ=America/Bogota`: `prisma migrate deploy` 0 (8 migrations), the drift check 0 ("No difference detected"), `pnpm test:int` 0 (8 files, 51 tests; the 9 in this story's file each listed as passed), no `auth_*` row left.

## Spec Change Log

- **Loopback 1** (2026-12-18, review pass 1). Triggering findings: triage rows 32, 43, 45 and 42, with 12, 21, 22, 24, 25, 26, 34, 44, 49 and 51 (bad_spec). Amended: Design Notes (the guard's acceptance and its re-read, the session's TOTP mark, the cookie flag, the guard rule's reach and exemptions, the caching selectors, the middleware's segments and `next.config.ts`'s header, unit tests without the generated client, the int test's cases), Tasks, Code Map and Verification; the patch rows 1, 3 to 8, 14, 15, 27, 29, 31 and 39 ride along. Known-bad state avoided: a guard whose acceptance departs from FR-2's TOTP step per session or NFR-4's slid window, an error page where the matrix wants a refusal, and a CI coverage job that cannot load two unit files. KEEP: re-apply the saved implementation with `git apply C:\Users\NumCuatro\AppData\Local\Temp\claude\s\996844121127\scratchpad\keep-2-7-loop1.patch` (30 files, checked to apply on the baseline; a file-by-file copy sits beside it in `keep-2-7-loop1-files`), then change only what this entry amends. Everything else in it worked and must survive: the file list, the guard's API and refusal targets, the window settings, the middleware's forwarding, cookie re-issue and `no-store`, the sign-in pages' address hand-off, the int test's flows and fictional owner, every lint-rules case that still holds, and the cap edits.

## Review Triage Log

Pass 1 (2026-12-18). Layers: blind-hunter, edge-case-hunter, verification-gap, ponytail-review, ecc-verification-loop (READY), emil-review-animations (Approve), security-audit. Each claim about better-auth or Next was checked against the installed source, and the CI claim was reproduced. The bad_spec rows trigger loopback 1 (Spec Change Log, entry 1), whose amendment also carries the patch rows so none is lost when the code is re-derived; the defer rows are appended to `deferred-work.md`.

| # | Layer | Finding | Verdict | Evidence | Route |
|---|-------|---------|---------|----------|-------|
| 1 | emil-review-animations | The sign-in submit control turns active again while the router opens the TOTP step | low | Confirmed: in Next 16 `router.push` returns at once, so the submit resolves before the step loads; React's `useTransition` keeps the control busy | patch |
| 2 | emil-review-animations | A press on a signed-in link shows no pending state now that prefetch is off | low | Prefetch off is AD-4's settled cost, and a pending state edits the old screens beyond what this story forces | defer |
| 3 | ponytail-review | The guard rule's `meta.type` and `meta.schema` are unneeded | low | ESLint 9.39 needs neither for a rule without options or fixes | patch |
| 4 | ponytail-review | The guard rule walks scopes by hand | low | The scope manager's resolved reference gives the same definition | patch |
| 5 | ponytail-review | The type declaration regex is unneeded | low | A type export has no declarators, so the declarator loop already skips it | patch |
| 6 | ponytail-review | The unit test's 401 helper takes four lines | low | A `catch` that returns the thrown value does it in one | patch |
| 7 | ponytail-review | The int test's refusal helper takes four lines | low | As 6 | patch |
| 8 | ponytail-review | Eight outside lint cases repeat two snippets | low | One map per group gives the same cases | patch |
| 9 | ecc-verification-loop | The guard rule checks a route handler's catch (AD-4) | medium | As 22 | bad_spec |
| 10 | ecc-verification-loop | The guard rule sees server actions in every file (AD-4) | medium | As 44 | bad_spec |
| 11 | ecc-verification-loop | The prefetch and cache selectors cover every import form (AD-4) | low | As 25 and 26 | bad_spec |
| 12 | ecc-verification-loop | The middleware names the session cookie as better-auth does, whatever sets the base URL (NFR-4) | medium | Confirmed against better-auth's base URL resolution; both sides now read one explicit flag | bad_spec |
| 13 | ecc-verification-loop | Every guarded path runs the middleware (AD-4) | low | As 24 | bad_spec |
| 14 | ecc-verification-loop | `session.test.ts` leans on two Next imports an upgrade may move | low | Its comment now says so | patch |
| 15 | ecc-verification-loop | The 24-hour int case reuses another case's session | low | Confirmed by reading: alone, it has no session | patch |
| 16 | ecc-verification-loop | The spec is untracked, and the new entries need the sweep | false | The commit stages the spec by path, and the sweep is a standing step before it | reject |
| 17 | blind-hunter | pre-existing security finding, tracked privately | private | details in the local assessment | defer |
| 18 | blind-hunter | A session counts only once its own TOTP step completed (FR-2) | medium | As 32 | bad_spec |
| 19 | blind-hunter | pre-existing security finding, tracked privately | private | details in the local assessment | defer |
| 20 | blind-hunter | The guard rule reads every entry file kind (AD-4) | low | As 49 | bad_spec |
| 21 | blind-hunter | Only the named sign-in screens are exempt from the guard rule (AD-4) | medium | Confirmed: the spine puts Autorizar acceso, which takes the guard, in the same route group | bad_spec |
| 22 | blind-hunter | The guard rule requires a route handler's catch to return the guard's 401 (AD-4) | medium | Confirmed by linting fictional handlers; the amended rule requires it | bad_spec |
| 23 | blind-hunter | The guard rule reads every function a page or layout exports (AD-4) | low | As 51 | bad_spec |
| 24 | blind-hunter | The middleware's exclusions are whole path segments (AD-4) | low | Confirmed by reading the matcher; the amended matcher has near-miss cases | bad_spec |
| 25 | blind-hunter | No framework cache in any import form (AD-4) | low | Confirmed: Next 16.4.6 also exports the two `unstable_` aliases; the amended selectors cover each form | bad_spec |
| 26 | blind-hunter | No prefetch through any import of `next/link` or a router call (AD-4) | low | Confirmed by reading the selector; the amended selectors cover both | bad_spec |
| 27 | blind-hunter | A new `deferred-work.md` entry carries a mechanism and a dependency path | medium | Confirmed against the Security rule; its evidence now names the requirement, details in the local assessment, and Design Notes drop the same sentence | patch |
| 28 | blind-hunter | The edited summary names eslint-config-next 16.4.5 | low | The entry names the version under which the owner accepted the warnings; this story changed only the count | reject |
| 29 | blind-hunter | The sign-in forms' navigation has no test, and one exit lacks its comment | low | No DOM test tooling exists and none may be added (deferred as 40); the comment goes on the backup code exit | patch |
| 30 | blind-hunter | The return address admits any path on this site | low | AD-4's acceptance rule is the ruled one; a crafted link lands the signed-in owner on an address of their own | reject |
| 31 | blind-hunter | `session.test.ts` leans on two Next imports | low | As 14 | patch |
| 32 | security-audit | A session counts only once its own TOTP step completed (FR-2) | medium | Confirmed against better-auth 1.5.6's TOTP setup; the amended guard reads the TOTP step from the session itself | bad_spec |
| 33 | security-audit | pre-existing security finding, tracked privately | private | details in the local assessment | defer |
| 34 | security-audit | better-auth's signed-in responses carry `no-store` too (AD-4) | low | Confirmed; `next.config.ts` now sets it | bad_spec |
| 35 | security-audit | A session ends after 30 idle minutes however it was signed in (NFR-4) | medium | As 43 | bad_spec |
| 36 | security-audit | The guard rule, the selectors, and the matcher cover every form | low | As 20, 22, 24, 25 and 26 | bad_spec |
| 37 | security-audit | pre-existing security finding, tracked privately | private | details in the local assessment | defer |
| 38 | security-audit | pre-existing security finding, tracked privately | private | details in the local assessment | defer |
| 39 | verification-gap | The guard's other-failure case rejects with an error better-auth never raises | medium | Filed with its demonstration; the amended cases use better-auth's own error | patch |
| 40 | verification-gap | No test runs LoginForm's step to TOTP | medium | No DOM tooling, and no dependency may be added; Story 3.5's journey harness covers the sign-in | defer |
| 41 | verification-gap | No test runs VerifyMFAForm's exits | medium | As 40 | defer |
| 42 | verification-gap | CI's coverage job fails: two unit files load the generated client | high | Reproduced: with `generated/prisma` set aside, both files fail to load | bad_spec |
| 43 | verification-gap | A session ends after 30 idle minutes whatever settings created it (NFR-4) | medium | Confirmed against better-auth's refresh condition; the amended guard requires the slid window | bad_spec |
| 44 | verification-gap | The guard rule sees server actions in every file (AD-4) | medium | Filed with its lint demonstration | bad_spec |
| 45 | edge-case-hunter | A session whose row goes mid-request ends instead of answering 500 | medium | Confirmed: the Prisma adapter updates by unique token, and getSession answers the throw as a 500 | bad_spec |
| 46 | edge-case-hunter | A session counts only once its own TOTP step completed (FR-2) | medium | As 32 | bad_spec |
| 47 | edge-case-hunter | A session ends after 30 idle minutes however it was signed in (NFR-4) | medium | As 43 | bad_spec |
| 48 | edge-case-hunter | A route handler's guard sits in a leading try that returns its 401 (AD-4) | medium | As 22 | bad_spec |
| 49 | edge-case-hunter | The guard rule reads every entry file kind (AD-4) | low | Confirmed by reading the rule's file list | bad_spec |
| 50 | edge-case-hunter | The guard rule sees server actions in every file (AD-4) | medium | As 44 | bad_spec |
| 51 | edge-case-hunter | The guard rule reads a page's or layout's function exports in every form (AD-4) | low | Confirmed by reading the rule | bad_spec |
| 52 | edge-case-hunter | No prefetch through any import of `next/link` or a router call (AD-4) | low | As 26 | bad_spec |
| 53 | edge-case-hunter | No framework cache in any import form (AD-4) | low | As 25 | bad_spec |
| 54 | edge-case-hunter | The middleware names the session cookie as better-auth does (NFR-4) | medium | As 12 | bad_spec |
| 55 | edge-case-hunter | The middleware's exclusions are whole path segments (AD-4) | low | As 24 | bad_spec |
| 56 | edge-case-hunter | A return address of several kilobytes | low | Unlikely: a request carrying one already sits near the header limit | reject |
| 57 | edge-case-hunter | Claim: a session counts only once its own TOTP step completed (FR-2) | medium | As 32 | bad_spec |
| 58 | edge-case-hunter | Claim: 30 idle minutes however a session was signed in (NFR-4) | medium | As 43 | bad_spec |
| 59 | edge-case-hunter | pre-existing security finding, tracked privately | private | details in the local assessment | defer |
| 60 | edge-case-hunter | Claim: the middleware's exclusions are whole path segments (AD-4) | low | As 24 | bad_spec |
| 61 | edge-case-hunter | Claim: better-auth's signed-in responses carry `no-store` (AD-4) | low | As 34 | bad_spec |
| 62 | edge-case-hunter | Claim: the middleware's cookie follows better-auth's own (NFR-4) | medium | As 12 | bad_spec |

Pass 2 (2026-12-18), after loopback 1. Layers: blind-hunter, edge-case-hunter, verification-gap, ponytail-review, ecc-verification-loop (READY), emil-review-animations (Approve), security-audit. Each claim was checked against the code or the installed packages. No intent_gap or bad_spec, so no loopback: the patch rows go back to the step-03 subagent, and the defer row is appended to `deferred-work.md`.

| # | Layer | Finding | Verdict | Evidence | Route |
|---|-------|---------|---------|----------|-------|
| 63 | emil-review-animations | The TOTP form clears its busy state before it leaves | low | Not caused by this story: the old exit did the same, and Story 3.5 rebuilds the form under EXPERIENCE.md's busy rules | reject |
| 64 | ponytail-review | `session.ts` exports a `baseURL` the cookie no longer needs | low | `advanced` sets the prefix, and no cross-subdomain cookie is used | patch |
| 65 | ponytail-review | The route catch check repeats node type tests its comparisons imply | low | Each comparison holds only on the node type it tests | patch |
| 66 | ponytail-review | The pure return-address check loads the server instance into the sign-in pages | low | It moves to the edge-safe `session.ts`, and the page test drops its mock | patch |
| 67 | ponytail-review | The int test's cookie jar could be better-auth's `setCookieToHeader` | low | The jar's eleven lines state the browser's Max-Age 0 removal the pending case relies on; the helper keeps an empty value instead | reject |
| 68 | ecc-verification-loop | Only better-auth's handler file is exempt from the guard rule (AD-4) | low | Confirmed by reading the ignores; the amended ignore names the handler file | patch |
| 69 | ecc-verification-loop | The cap entry should say why two warnings stopped | low | As 83 | patch |
| 70 | ecc-verification-loop | A code comment names a gap instead of the required behavior | low | As 82 | patch |
| 71 | verification-gap | No fixture tests the value part of the prefetch selector | medium | Filed with its demonstration | patch |
| 72 | verification-gap | No case tests that a route catch checks `Response` | medium | Filed with its demonstration | patch |
| 73 | verification-gap | No int case signs in with a backup code | medium | Filed with its demonstration | patch |
| 74 | blind-hunter | A session better-auth never slides counts only within the window (NFR-4) | medium | Confirmed against better-auth's fixed expiry for a sign-in without remember-me; the hook now marks only a session within the window | patch |
| 75 | blind-hunter | The guard rule reads Next's other request-time server files (AD-4) | low | Confirmed by reading the rule's kinds; the amended kinds add them | patch |
| 76 | blind-hunter | Only better-auth's handler file is exempt from the guard rule (AD-4) | low | As 68 | patch |
| 77 | blind-hunter | Every function an actions file can serve starts with the guard (AD-4) | low | Confirmed by reading the directive check; the amended rule takes the directive only where the guard is checked | patch |
| 78 | blind-hunter | A route handler's refusal reaches the client whatever follows its try (AD-4) | low | Confirmed by reading the route check; a `finally` block is now reported | patch |
| 79 | blind-hunter | No signed-in screen prefetches through a framework form (AD-4) | low | Confirmed: next/form prefetches by default in Next 16.4.6; it is refused, and signed-in screens use a native form (AD-21) | patch |
| 80 | blind-hunter | No attribute spread can undo `prefetch={false}` (AD-4) | low | Confirmed by linting; a spread on `Link` is now reported | patch |
| 81 | blind-hunter | The guard rule's paths do not depend on ESLint's working directory (AD-4) | medium | Confirmed by linting from a subfolder; paths now come from the config's folder | patch |
| 82 | blind-hunter | A code comment states the required behavior, not a gap | low | Confirmed against the Security rule; the comment now states AD-4's requirement | patch |
| 83 | blind-hunter | The cap entry says why two of the three warnings stopped | low | Confirmed: the TOTP exits keep a deliberate full page load the rule cannot read; the entry now says so | patch |
| 84 | blind-hunter | The session int cases depend on the first case's TOTP setup | low | Vitest runs a file's cases in order, and the first case states the owner's setup; a second fictional owner buys little | reject |
| 85 | blind-hunter | No framework cache setting enters `next.config.ts` (AD-4) | low | Confirmed: only its headers were asserted; the test now pins its whole shape | patch |
| 86 | blind-hunter | The pure return-address check sits in the guard module | low | As 66 | patch |
| 87 | blind-hunter | A full page load reads and slides the session once per guard call | low | Two small updates of one row per load; a per-request memo keyed on Next's headers object is a later optimization | reject |
| 88 | blind-hunter | The page hand-off test reads the element tree | low | Story 3.5 rebuilds these pages, and Next forbids a page file's extra exports | reject |
| 89 | security-audit | pre-existing security finding, tracked privately | private | details in the local assessment | defer |
| 90 | security-audit | A session the guard refuses as ended is deleted (FR-2, NFR-4) | medium | Confirmed; the guard now deletes it | patch |
| 91 | security-audit | A session better-auth never slides counts only within the window (NFR-4) | low | As 74 | patch |
| 92 | security-audit | The guard rule reads Next's other request-time server files (AD-4) | low | As 75 | patch |
| 93 | security-audit | The `"use server"` check covers every linted file (AD-4) | low | Confirmed for files outside the three trees, now covered; the named sign-in files and the root layout stay exempt, since a sign-in action runs before any session | patch |
| 94 | security-audit | Only better-auth's handler file is exempt from the guard rule (AD-4) | low | As 68 | patch |
| 95 | security-audit | A route handler's refusal reaches the client whatever follows its try (AD-4) | low | As 78; a catch that falls through after returning the 401 leaves no refusal unanswered, so that part is rejected | patch |
| 96 | security-audit | The guard rule's paths do not depend on ESLint's working directory (AD-4) | low | As 81 | patch |
| 97 | security-audit | pre-existing security finding, tracked privately | private | carried: details in the local assessment | defer |
| 98 | security-audit | pre-existing security finding, tracked privately | private | carried: details in the local assessment | defer |
| 99 | edge-case-hunter | The guard rule's paths do not depend on ESLint's working directory (AD-4) | medium | As 81 | patch |
| 100 | edge-case-hunter | The guard rule reads Next's other request-time server files (AD-4) | low | As 75 | patch |
| 101 | edge-case-hunter | Every function an actions file can serve starts with the guard (AD-4) | low | As 77 | patch |
| 102 | edge-case-hunter | The `"use server"` check covers every linted file (AD-4) | low | As 93 | patch |
| 103 | edge-case-hunter | Only better-auth's handler file is exempt from the guard rule (AD-4) | low | As 68 | patch |
| 104 | edge-case-hunter | No attribute spread can undo `prefetch={false}` (AD-4) | low | As 80 | patch |
| 105 | edge-case-hunter | No signed-in screen prefetches through a destructured router method (AD-4) | low | Confirmed by linting; a destructured `prefetch` is now reported | patch |
| 106 | edge-case-hunter | No signed-in screen prefetches through a framework form (AD-4) | low | As 79 | patch |
| 107 | edge-case-hunter | pre-existing security finding, tracked privately | private | details in the local assessment | defer |
| 108 | edge-case-hunter | pre-existing security finding, tracked privately | private | carried: details in the local assessment | defer |
| 109 | edge-case-hunter | The return address survives a sign-in of an owner without TOTP | false | An owner without TOTP reaches no signed-in address, since the guard sends their session to setup, so no return address precedes that sign-in; after setup EXPERIENCE.md leads on to Resumen | reject |
| 110 | edge-case-hunter | Claim: lint makes the guard the first statement of every entry point (AD-4) | low | As 75, 77, 81, 93 and 68 | patch |
| 111 | edge-case-hunter | pre-existing security finding, tracked privately | private | details in the local assessment | defer |
| 112 | edge-case-hunter | pre-existing security finding, tracked privately | private | carried: details in the local assessment | defer |
| 113 | edge-case-hunter | Claim: the return address survives a sign-in without TOTP | false | As 109 | reject |

## Design Notes

**Session window** (better-auth 1.5.6). `getSession` refreshes when `expiresAt - expiresIn + updateAge <= now`, so with `updateAge: 0` every call writes `expiresAt = now + expiresIn`, in a Server Component too, where its Set-Cookie is dropped; with `nextCookies()` a Server Component skips the refresh entirely (`dist/api/routes/session.mjs:221-224`, `dist/integrations/next-js.mjs:25-39`). The cookie's Max-Age is always `expiresIn` (`dist/cookies/index.mjs:126-131`), and `getCookies()` from `better-auth/cookies` gives its name and attributes (`:45-55`). An expired row is deleted and null returned (`session.mjs:196-205`); deleting by token is idempotent. With TOTP on, sign-in deletes the new session and sets only a 10-minute `two_factor` cookie, and `verifyTOTP` creates the session (`plugins/two-factor/index.mjs:165-211`); the session column `twoFactorVerified` is never read or written by better-auth. `createdAt` and `expiresAt` come from JavaScript `Date` (`dist/db/internal-adapter.mjs:142-161`). Database hooks receive the calling endpoint's context, `path` included (`dist/db/with-hooks.mjs:8, 17`), and `createSession` applies an additional field's default after any override. The Prisma adapter updates a session by its unique token, so the slide of a row deleted after its read throws and `getSession` answers a 500 (`session.mjs:270-273`). An unset base URL is resolved through several environment variables before the cookies are named (`dist/utils/url.mjs:51`), so both sides name the cookie from one explicit `advanced.useSecureCookies`.

**Next 16.4.6.** A cookie and `Cache-Control` set on `NextResponse.next()` reach the final response, the header even over a route handler's own; headers passed with `NextResponse.next({ request: { headers } })` reach `headers()` (`dist/server/lib/router-utils/resolve-routes.js:415-466`, `dist/server/send-response.js:59-64`). Layouts get no pathname or query, and middleware never sees `_rsc` (`dist/server/web/adapter.js:147-163`). Next sends `no-store` on dynamic pages, their RSC payloads, and server actions, and no `Cache-Control` on route handlers (`dist/server/lib/cache-control.js:12-20`, `dist/build/templates/app-route.js:276-279`). `prefetch={false}` stops viewport, hover, and touch prefetch, and no global switch exists (`dist/client/app-dir/link.js:106, 321, 337`). `@next/next/no-location-assign-relative-destination` reports only a destination it resolves to a relative string, never a prop.

**The guard** (`lib/access/guard.ts`):

```ts
// A slide that lost its row answers 401 or 500: a re-read without the slide tells a gone row
// (null) from an outage, which still throws.
const read = (requestHeaders: Headers) =>
  auth.api.getSession({ headers: requestHeaders }).catch((error: unknown) => {
    if (!(error instanceof APIError) || (error.statusCode !== 401 && error.statusCode !== 500)) throw error;
    return auth.api.getSession({ headers: requestHeaders, query: { disableRefresh: true } });
  });
// An ended session's row goes, so no later request slides it.
const end = async (token: string) => {
  await (await auth.$context).internalAdapter.deleteSession(token);
  return "ended" as const;
};

async function check(requestHeaders: Headers): Promise<SessionActor | "ended" | "totp-setup"> {
  const found = await read(requestHeaders); // slides the window
  if (!found) return "ended";
  if (Date.now() - found.session.createdAt.getTime() >= dayMs) return end(found.session.token);
  if (found.user.twoFactorEnabled !== true) return "totp-setup"; // keeps its row: the setup runs on it
  // FR-2: this session passed the TOTP step itself. NFR-4: its expiry is the slid 30-minute window.
  if (found.session.twoFactorVerified !== true || found.session.expiresAt.getTime() > Date.now() + session.expiresIn * 1000) return end(found.session.token);
  return { kind: "session", ownerId: found.user.id };
}
```

The mark comes from `lib/access/auth.ts`: `databaseHooks.session.create.before` sets `twoFactorVerified` true only for a session that `/two-factor/verify-totp` or `/two-factor/verify-backup-code` creates with its expiry within the window, so a session better-auth never slides (a sign-in without remember-me keeps a fixed day) stays unmarked. The session's existing `twoFactorVerified` column is declared as an additional field with `input: false`, so no endpoint writes it. A session from before this change carries the default and ends once.

`acceptReturnAddress(value)`, in the edge-safe `lib/access/session.ts` so the sign-in pages never load the server instance, returns `value` only when `value[0]` is `/`, `value[1]` is neither `/` nor `\`, and `/\p{Cc}/u` finds no control character (browsers drop a tab or newline inside an address, so `/`, tab, `/host` would read as `//host`), else `null`. It runs once on the decoded parameter. The guard encodes the address with `URLSearchParams`.

**The lint rule** `access/guard-first`, in its own block over every linted file (tests ignored), exempting by name the sign-in screens (`app/(auth)/layout.tsx` and the login, setup-mfa and verify-mfa pages), better-auth's handler file `app/api/auth/[...all]/route.ts`, and the root layout `app/layout.tsx`; it takes paths relative to the config's folder. Entry files are, under `app/`, pages, layouts, templates, defaults, not-found, global-not-found, forbidden and unauthorized files, the metadata files (opengraph-image, twitter-image, icon, apple-icon, sitemap, robots, manifest) and route handlers, each in `.js`, `.jsx`, `.ts` or `.tsx`, and `actions` files (`.js`, `.ts`). Every exported function's first statement, past a `"use server"` directive, is `await guard()`, assigned or bare; in a route handler it is `await guardRoute(request)` on the handler's own request, as the first statement of a leading `try` with no `finally` whose `catch` starts by returning its caught value when that is a `Response`. The callee resolves, through the scope manager's reference, to that name imported from `@/lib/access/guard`. Also reported: `export default Page`; an export list, a re-export, or `export *`; a route method, a page's or layout's `generateMetadata`, `generateViewport` or `generateStaticParams`, or any export of an `actions` file, that is not a function literal; and a `"use server"` directive anywhere but as an `app/**/actions` file's first statement or first in an exported function the rule checks. The rule's `meta` holds only its messages. Today it would report 12 functions in 8 files.

**The caching selectors** join every `no-restricted-syntax` list: a `Link` without `prefetch={false}`, a spread attribute on `Link`, a default import of `next/link` under another name, any `.prefetch` member and a destructured `prefetch`, and every import form of `next/form` (signed-in screens use a native form, AD-21); a `"use cache"` directive; and from `next/cache` an `unstable_cache`, `cacheLife`, `cacheTag`, `unstable_cacheLife` or `unstable_cacheTag` import, a namespace or default import, an `import()`, or a re-export (AD-4).

**The middleware and its cache header.** The matcher's exclusions are whole path segments, so `/login-history` and `/api/authors` would still run it. `next.config.ts` gives every response under `/api/auth/:path*` `Cache-Control: no-store` (AD-4); the middleware stays off that path, so better-auth's own Set-Cookie is the only one there, and `session.test.ts` pins `next.config.ts` to that `headers` alone.

**Unit tests run without the generated client**, as CI's coverage job does: `session.test.ts` mocks `@/lib/db`, and the sign-in pages load only the edge-safe `session.ts`.

**The int test** (`session.int.test.ts`). It sets `BETTER_AUTH_SECRET` from `node:crypto` before a dynamic import of `lib/access`, fakes only `Date`, and creates Valeria Prueba through better-auth's internal adapter with a per-run password. It drives `guardRoute` with the cookies better-auth set: two password sessions before setup (both refused), TOTP enabled through `enableTwoFactor` and `verifyTOTP` on the first (accepted), the second still refused, unmarked, then gone (FR-2); codes come from the server-only `generateTOTP` on the secret decrypted with `symmetricDecrypt`; a sign-in finished with a backup code (accepted, marked); no session cookie (refused); the second step pending (refused); signed in at minute 0, then minute 29 and minute 31 (accepted, the expiry slid to minute 59); a second session idle to minute 31 (refused, row gone); a session refreshed every 29 minutes (accepted at 23:41, refused at 24:00, row gone); sign-out (refused); a row deleted under its cookies (refused, so no cookie cache answers); a sign-in without remember-me, unmarked with a fixed day, refused at 23:45 with its row gone (NFR-4). `afterAll` deletes the user, whose sessions, accounts, and TOTP row go with it, and its verification rows.

**Guides:** `performance/improve-next-page-load-performance` (Speculation Rules, Limited availability, Chromium only; the guide states no Baseline line): this story adds no speculation rules.

## Verification

**Commands:**
- `pnpm typecheck`, `pnpm test:coverage`, `pnpm lint --max-warnings 2`, `pnpm build`: each exits 0; lint lists only the two remaining accepted warnings.
- `pnpm exec vitest run --project unit` with `generated/prisma` set aside: every unit file loads and passes, as in CI's coverage job.
- On a fresh `docker run --rm` `postgres:17-alpine` (`TZ=America/Bogota`): `pnpm exec prisma migrate deploy`, `pnpm exec prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --exit-code`, `pnpm test:int`: each exits 0; no row of `auth_user` remains.
