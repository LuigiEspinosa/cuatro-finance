# Review: simplicity

Lens: write the minimum that works. Read in full: ARCHITECTURE-SPINE.md and its .memlog.md (owner rulings taken as settled). Read where a mechanism cites them: the PRD (FR-7, FR-10, FR-15 to FR-19, FR-55, FR-65, NFR-3 to NFR-13, A-13, A-14), addendum sections 3.6 and 4, the UX spines' notes for this step and the details the spine restates, and the code at 2bf73cd.

**Verdict:** Most of the spine's weight traces to a PRD or UX rule or an owner ruling. Three things should go or change: one service that no target table uses, one lint sentence that contradicts four other ADs, and an undo rule that collides with table ownership. Four further places are thin enough that each story would build its own heavier mechanism.

Counts: 3 high, 7 medium, 9 low.

## High

### S-H1 (AD-30, AD-29, Design Paradigm, capability map): cut field encryption and its key

- **Cut:** `lib/crypto` as a cross-cutting service, the field encryption key in AD-29's restore set and the config module, and AD-30's field encryption sentence. No table in the target design holds a field-encrypted value. An account number keeps only its last four digits (FR-18, AD-30), better-auth encrypts stored TOTP secrets with the auth secret, and the bank-sync columns leave (addendum 3.6, S8-09).
- **Still holds:** FR-7 binds the one stored encrypted value that remains, better-auth's TOTP secret, whose cipher (XChaCha20-Poly1305 through `@noble/ciphers`) verifies the full tag on decrypt; one test asserting FR-7's full-tag check keeps it tested. AD-29's restore check already decrypts a TOTP secret with the auth secret.
- **Risk:** a later feature that needs field encryption brings it back from git history at that point. The cut also removes a secret the owner must keep in the password manager for a restore, which lowers data-loss exposure.

### S-H2 (AD-1): replace "every arrow, an undrawn one forbidden" with a few forbidden edges

- **Cut:** the sentence that lints every arrow in the diagram and forbids any arrow it does not draw. Read literally, it forbids things other ADs require. Server actions, route handlers, and tools use AD-6's error codes in `lib/core`. Screens and tools import `lib/core/strings` (AD-24). The worker derives Bogotá periods from the one date module (AD-8, AD-15). better-auth's hooks in `lib/auth` call the access module's attempt command (AD-16), an edge from a cross-cutting service into a feature module. Modules call each other's commands and queries (AD-2). The diagram draws none of these edges, so the first lint story either breaks them or adds exceptions one at a time.
- **Replace with:** one `no-restricted-imports` block per tree that forbids only the edges the Prevents clause names:
  - Prisma client values outside `lib/db` and the auth owner;
  - `lib/core` and `lib/money` importing anything outside the domain core, or any I/O module;
  - `lib/db` importing a feature module;
  - `app/`, `worker/`, and `components/` importing `lib/db`;
  - components importing a feature module.

  Entry adapters may import the core's errors, strings, dates, and money formatters by path.
- **Still holds:** AD-1's Prevents (no query, money arithmetic, or business rule in a page, tool, or job). Queries stay unreachable from adapters, and AD-13's NFR-1 rule still refuses money arithmetic outside `lib/money`.
- **Risk:** a page could call a pure compute function on inputs it gathered itself. Limiting adapters to those four core paths keeps the compute engine reachable only through modules.

### S-H3 (AD-2, AD-7): name undo's restore as one generic write, not a command per owning module

- **Thin spot to fix:** AD-2 lets only a table's owner write it. AD-7 makes undo restore any field of any table. The `undo` module owns only undo previews. Together these make every module with editable records (ledger, accounts, import, categorization, planning, rates, and settings among them) build and test a restore command per table, and make the undo module map each audit change back to one of them.
- **Simplify:** state that undo applies the recorded before values through one generic restore in the write path. This is a third named exception to AD-2, beside better-auth's adapter and the attempt counter, and it runs inside the same `runWrite` with the version checks and post-write effects. Only FR-55's named special cases get command-specific undo code: a merge split, both sides of a transfer, a whole import, a USD re-lock under R-2, and a void with a likely duplicate.
- **Still holds:** FR-55 and A-10 (field-level restore, refusal when a field has moved, undo as an undoable write), and AD-2's Prevents for every other write.
- **Risk:** a blind field restore would skip invariants that span records, such as an archived account taking no new transaction (FR-12) or a currency fixed once an account has transactions (FR-5). List those cross-record checks in AD-7 so the generic restore runs them.

## Medium

### S-M1 (AD-3 step 7): one static, ordered effects list instead of self-registration

- **Simplify:** the four post-write effects (planning, import, review, alerts) sit in one file at the module layer, in a fixed order, and are handed to `runWrite` once at startup. `runWrite` refuses to run before the list is set, and modules do not register themselves on import.
- **Still holds:** the Block 6 ruling (each effect is its owning module's code and runs in the same transaction) and AD-1's direction (`lib/db` imports no module).
- **Why:** with registration on import, which effects a process runs depends on what that process happened to import. The worker or the MCP route could post a transaction and skip fulfilment or the reconciliation refresh, with no error. The order would also depend on import order, but the effects are not independent: a fulfilled occurrence silences its alert (AD-34), so planning has to run before alerts.
- **Risk:** none beyond one file to edit when Release 2 adds an effect.

### S-M2 (Design Paradigm, AD-4, AD-16): fold `lib/auth` into the access module and house the guard there

- **Merge:** the better-auth instance moves from the cross-cutting `lib/auth` into `lib/access`, which already owns better-auth's tables, and the one guard (AD-4) lives there too. Cross-cutting services shrink to `lib/config` and `lib/log`. Because every screen write is a server action (AD-5), the browser-side auth client also leaves with the old screens.
- **Why:** the instance's hooks call the access module's attempt command and the connection module's grant record. The guard needs connection's grant re-check (AD-17). A cross-cutting service may import neither. The spine also never says where the guard lives, so the screen guard and the tool guard could end up in two places.
- **Still holds:** FR-2, FR-3, FR-64, NFR-4, NFR-5, and AD-4's single guard. AD-1's Prisma exception moves with the instance.
- **Risk:** every entry adapter imports `lib/access`, which it already must do for the guard.

### S-M3 (AD-15): one retry rule in the runner

- **Thin spot:** every minute, the runner starts each job whose period has no success, so a failing job retries every minute. While storage is down, the daily backup would dump, encrypt, and upload every minute, and each fetch job would call its source every minute. Each job story would then add its own backoff.
- **Add one rule:** after a failure, the runner waits before the next try. The wait doubles from 5 minutes and is capped at the smaller of 1 hour and the job's own period, using the consecutive failure count the job table already holds.
- **Still holds:** catch-up after downtime (a job with no recent failure still runs at once), FR-20's last good value, NFR-11's twice-the-interval failure, and FR-48's 5 minutes (a per-minute job such as the outbox drain keeps retrying each minute).
- **Risk:** a job may recover up to an hour later than it could have. The backup's 26-hour alert is unaffected.

### S-M4 (AD-28 step 3): define the gated migration mechanically, with no mark

- **Thin spot:** "a migration marked as touching auth or money tables" names no way of marking one. A story would invent one, and a forgotten mark would skip the gate silently.
- **Simplify:** nearly every owned table holds an amount or an input a figure rests on, so treat every pending migration as touching money tables. Then pick one of two:
  - deploy.sh runs the on-demand restore check itself, on a fresh backup, before migrating (the monthly check already runs unattended);
  - if the owner reads FR-15's "manual" as a check a person starts, deploy.sh keeps the refusal, now for every pending migration.

  For the FR-63 drill gate, auth tables are the ones better-auth owns, detected by the `auth_` prefix the conventions already fix.
- **Still holds:** FR-15's restore check before a migration that touches auth or money tables, FR-63's drill before an auth migration, and NFR-13.
- **Risk:** more restore checks run. Each takes about a minute on a small database, and the gate can no longer be skipped by leaving out a mark.

### S-M5 (AD-28, AD-32): one pull path for every image

- **Simplify:** on each run, deploy.sh pulls every Compose service's image and recreates only what changed. The separately described monthly re-pull of `postgres` and `cloudflared` goes.
- **Why:** as written, a Trivy finding in the `postgres` or `cloudflared` image triggers an app rebuild that moves the tag, but only the monthly upkeep refreshes those two images. NFR-13's "again after an advisory" path for them is therefore unclear.
- **Still holds:** NFR-13 (every service rebuilt monthly and after an advisory), the health wait and rollback, and NFR-6's audit gate.
- **Risk:** a deploy may restart the database when its tag has moved upstream. deploy.sh records each service's running digest before it pulls, so rollback restores all of them.

### S-M6 (AD-27): take Lighthouse off the per-push gate and place NFR-9's run on the host

- **Cut:** NFR-9's Lighthouse scores as a blocking CI gate on every push.
  - The accessibility 100 is already covered by the axe engine on every screen a journey visits, since Lighthouse's accessibility audits are axe rules.
  - The performance score on a shared runner moves by several points between runs, which makes a flaky blocking gate for one person pushing to `main`.
  - NFR-9's server-time target is measured "on the target host", with the host size and the fixture recorded. No CI run can give that, and the spine places the measurement nowhere.
- **Replace with:** one script run on the host at each release and at the 15.000-transaction mark. It records the p95 server times and both Lighthouse scores in `ops/release-record.md`, as a recorded measurement like FR-50's checks.
- **Still holds:** NFR-9 (both measures, recorded per run) and NFR-3 through the axe gate. It also removes a Lighthouse runner the Stack table never names.
- **Risk:** a performance regression shows at the next release rather than the next push.

### S-M7 (AD-8, Stack): a rule table instead of `date-holidays`

- **Cut:** the new `date-holidays` dependency (not installed today). Colombia's public holidays are six fixed dates, seven moved to the following Monday, and five Easter-relative dates (two in Holy Week, three moved to Monday). That is about 40 lines of pure code with an Easter computation, inside `lib/core`'s business-day calendar.
- **Still holds:** NFR-10's check against Ley 51 de 1983 for two years, Holy Week included, which is needed whatever supplies the dates. FR-41's overrides cover anything the table gets wrong or any change in the law.
- **Risk:** an error in the Easter computation, which that required fixture catches. The cut keeps one package out of NFR-6's advisory and 7-day rules.

## Low

### S-L1 (AD-6): no app code for FR-10's malformed JSON

Once the old JSON API retires with the old screens (AD-5), the only routes that take a JSON body are better-auth's and the MCP endpoint, whose libraries answer a body that is not valid JSON themselves. FR-10: each answers malformed JSON with a 400 and a reason; keep one test per route, and write a parser only if a test shows a library answering otherwise. **Still holds:** FR-10. **Risk:** none once the tests exist.

### S-L2 (AD-4, addendum U6): delete the proxy instead of renaming it

AD-4 already makes the per-entry guard the check, and AD-19's Access sits in front of every screen path. An early-redirect proxy therefore adds a file whose path matcher is a third copy of the public path list, beside AD-5's route handlers and AD-19's Bypass applications, and all three must stay in step. U6's purpose, clearing the build warning, also holds when the file goes. **Still holds:** FR-2, FR-3, NFR-4, and AD-4's return-address rule, since the guard redirects. **Risk:** with no early redirect, the guard is the first check a screen request meets, so every screen entry calls the guard before it reads any data (AD-4), behind AD-19's Access.

### S-L3 (AD-31): the self-check is three fetches, not an MCP client

The check reads two discovery documents, asserts AD-16's metadata fields, and expects a 401 with the resource metadata challenge from one unauthenticated POST. That is three `fetch` calls in a worker job, with no MCP client package in the worker. **Still holds:** NFR-11 (the check stops before authorization and holds no grant). **Risk:** none. The journey checks' scripted MCP client stays in `e2e/`.

### S-L4 (Deferred): settle the two runtime picks now, by the ladder

- Worker runtime: `tsx`, already a dev dependency, moves to dependencies, with no bundle step.
- Backup upload client: B2's native API over `fetch` with `node:crypto`'s SHA-1 (authorize, upload, list, download), with no rclone binary and no S3 SDK. The bucket's default retention applies Object Lock, so no per-object header is needed.

**Still holds:** FR-15 and AD-29. **Risk:** a bug in the hand-written client, which the monthly restore check (download, restore, compare) catches.

### S-L5 (Feature modules, AD-14): merge `reports` into `compute`

Neither module owns a table, and both gather inputs in force for the domain core's functions: one spending function serves the report, the budget, and the forecast alike. Two modules gathering the same inputs is the drift AD-14 exists to prevent. **Still holds:** FR-13, FR-45 to FR-47, and AD-14. **Risk:** none.

### S-L6 (AD-1, data layer): a pass-through query is a re-export

Where a module's query only forwards to its repository in `lib/db`, the module re-exports the repository function instead of wrapping it. **Still holds:** AD-1 (adapters still call the module) and AD-2 (the owner scope still comes from the guard as an argument). **Risk:** none.

### S-L7 (AD-25): one gate per kind, not one per page

Release 2 screens sit in one route group whose layout answers not found while `RELEASE` is 1. The job list and the tool list carry a release field that the runner and the tool registration filter on. Navigation, sections, links, and item and alert types read the same config value. **Still holds:** AD-25 and PRD section 9.3. **Risk:** none.

### S-L8 (AD-16, AD-20, AD-21, AD-22): point to the UX spines instead of restating them

The UX spines already fix several details the spine restates:

- the code field's keyboard and autocomplete (EXPERIENCE.md, otp-field);
- the QR code's quiet zone and whole-pixel sizing (DESIGN.md);
- the exact viewport meta (EXPERIENCE.md).

AD-20's enumerated scan list belongs in the adoption story's test file. Keep each AD's invariant and a pointer. **Still holds:** every one of those rules, now kept in one place. **Risk:** none, since a second copy can only drift.

### S-L9 (AD-23): drop the per-commitment guide citation

Requiring each browser-feature commitment to name a git-ignored guide and its Baseline status is paperwork that no check enforces. AD-23's tier list and the three-engine journey checks already hold the policy. **Still holds:** AD-23's tiers. **Risk:** a story could use a Newly available feature without feature detection. The Firefox or WebKit journey check catches that wherever the feature is missing.

## Left alone (owner rulings or UX rules, not reopened)

- the in-house job runner over pg-boss;
- a separate `scratch-db` container;
- the R2 fallback;
- three engines in the journey checks;
- undo previews, review items, and import batches as records with state (also UX A8);
- `CONNECTION_ENABLED`;
- the yearly drill reminder workflow;
- the settings module;
- keyset paging with a counted position (also UX Paging);
- paging inside a long call's inputs (EXPERIENCE.md, Conexiones y registro);
- expand-first migrations, which are also what make AD-28's rollback to the previous digest safe.
