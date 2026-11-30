# Review: rubric walker

**Verdict:** The spine maps every FR and NFR, ratifies the brownfield code accurately, and follows the template with valid mermaid. It is still not ready for the epics step until nine high findings are fixed: an import diagram its own rules contradict, an unfixed post-write effect and concurrency model, no in-process type for business dates, and five operational gates that cannot be enforced or that stall the deploy. None of them reopens an owner ruling.

Inputs read: `ARCHITECTURE-SPINE.md` (all 546 lines), `.memlog.md` (all 68 lines), the finding rows of the four reconcile files, the skill's spine template and reviewer gate, PRD FR-6, FR-7, FR-15 to FR-17, sections 6 and 9.3, addendum sections 3 to 5, the cuatro-portfolio spine AD-4 to AD-26 and its bot mitigation record, and the code (package.json, the lockfile's resolved versions, the Prisma schema's models, the tracked tree, the Compose file, `pnpm-workspace.yaml`). Web checks: Debian's 2026-07-12 announcement on bookworm security support; Anthropic's crawler documentation (it does not say what user agent connector traffic carries). A reconcile finding is re-raised only where its fix is incomplete (H1, H3).

## Checklist

| # | Checklist item | Adequacy | Basis |
| --- | --- | --- | --- |
| 1 | Fixes the real divergence points for epics and stories, misses none | Partial | The 34 ADs cover the main seams. Missing: effect registration (H2), concurrency (H3), the in-process date type (H4), framework caches (M10), tool write versions (M6), token to grant resolution (M7) |
| 2 | Each Rule is enforceable and prevents its stated divergence | Partial | AD-1's diagram forbids what AD-6, AD-8, and AD-24 require (H1). AD-27's Prevents is not what its Rule does (H5). AD-28's migration mark has no enforcement (H7). AD-32's image rule cannot hold for cloudflared (H8). AD-34's Rule lets a past occurrence shift (M12). Nothing enforces the uniqueness in AD-11 and AD-15 (H3) |
| 3 | Nothing under Deferred lets two units diverge | Partial | The CPU architecture (M5) and the worker runtime (L8) are deferred past the stories that need them. The other entries are safe |
| 4 | Named tech is verified current | Partial | Memlog lines verify most rows. The Debian base is oldstable on LTS (M17), and a few rows have no verification line (L6) |
| 5 | Ratifies the brownfield code and names each change | Adequate | The "today" versions match the lockfile (next 16.4.5, react 19.2.3, prisma 7.6.0, better-auth 1.5.6, zod 4.3.6, vitest 4.1.2, tailwindcss 4.2.2, typescript 5.9.3, pg 8.20.0). The paths, suffixes, retired routes, Compose services, and seed file match the tree. Small gaps in L4 and L10 |
| 6 | Covers FR-1 to FR-65 and NFR-1 to NFR-13 | Adequate | Every id appears in the Capability map. NFR-9's host measurement (L9) and NFR-13's ingress and time-away coverage (H8, H9) are thin |
| 7 | Covers the UX notes for the architecture step | Adequate | All 20 Notes items land after reconcile (tabular figures, the code field keyboard, and the axe engine included) |
| 8 | No AD weakens or contradicts an inherited parent AD | Partial | The AD-16 row drops the parent's condition (M1). Portfolio AD-5, AD-11, AD-13, AD-17(b), and AD-18 bind this Satellite or its zone, and the spine neither inherits nor excludes them (M2, M3) |
| 9 | Every owned dimension is decided, deferred, or open, the operational envelope included | Partial | Deployment, environments, and providers are decided. Operations has gaps: health semantics (H6), whether the schedules survive (H9), retries (M14), capacity (M15), how the host gets the deploy files (M16) |
| 10 | Structure: template sections, valid mermaid, minimal seed, decisions not rationale | Adequate | Every template section is present, no template comment is left, and the three mermaid blocks parse on inspection. There are rationale slips and UX restatements (L1, L2) |

Score: 4 adequate, 6 partial, 0 gap.

## Findings

### Critical

None.

### High

**H1. AD-1: the dependency diagram forbids imports that other ADs require.**
Gap: AD-1 says an arrow not drawn is forbidden and the lint rule enforces the diagram. The diagram has no arrow for these imports:
- Entry adapters to the domain core. AD-24 has screens and tools import `lib/core/strings`, AD-6 shares its error codes across server actions, route handlers, and tools, and the worker needs AD-8's date module for job periods.
- The data layer to the domain core (`runWrite` returns AD-6's codes) and to the cross-cutting services. The layer table says any server layer may import those services.
- `lib/auth` to the data layer, which is AD-1's own stated exception.
- `lib/auth` to feature modules. Attempt counting in `lib/access` and grant creation in `lib/connection` run from the auth server's hooks or the auth route.

The reconcile fix for memlog-code item 9 added the cross-cutting row but not the arrows. As drawn, the first CI story cannot write the lint rule without loosening it ad hoc.
Change: Draw these arrows: screens, tools, and jobs to the domain core; the data layer to the domain core and to the cross-cutting services; `lib/auth` to the data layer. For the hooks, either draw `lib/auth` to the access and connection modules, or name the auth route handler as the entry adapter that calls them. Keep every other arrow forbidden.

**H2. AD-3 step 7: the post-write effect mechanism is unfixed.**
Gap: Modules "register" post-write effects. But `runWrite` lives in `lib/db`, which may not import feature modules, and three processes call it (the app, the MCP route, the worker). The spine does not say where the effect list is assembled, so a process that never loads one module's registration applies writes without that effect. It also leaves several things open:
- The order effects run in. Alerts depend on planning's fulfilment, since AD-34 says a fulfilled occurrence silences its alert.
- Whether a change an effect makes through another owner's command runs that command's own effects, and under which actor.
- Whether effect changes are recorded as audit changes of the same write call. This decides undo: if they are, AD-7's undo restores them directly while the effect also re-runs on the undo (AD-34's reopening, FR-32's closures).

Change: Fix one composition root: one module lists every effect in a fixed order, each process's bootstrap injects it into `runWrite`, and a test asserts that all three entry points see the same list. State that a nested command shares the write call id and actor, runs its effects in the same pass, and records its changes under that call. State once whether undo restores only the command's own changes and lets effects re-derive the rest, or restores everything.

**H3. AD-3 steps 4 and 5, AD-11, AD-15, AD-17: concurrency and constraints are left to the stories.**
Gap: The spine fixes no transaction isolation level and no database constraint, so each invariant that crosses concurrent writers becomes check-then-write in story code:
- AD-3 compares versions in step 5, apart from step 4's single conditional statement.
- AD-11 allows at most one waiting batch per account.
- AD-15 says an alert's natural key is never inserted twice. The reconcile fix for PRD part 2 item 15 named the key but not how it is enforced.
- AD-17 caps write counts per grant per hour and per day.

Each of the four must hold while a screen, a tool, and a job write at the same time. No time limit is set for one `runWrite`, and confirming a 5.000-row import with its effects is the sizing case.
Change: State that:
- the version check is part of the same conditional update, and zero rows updated returns `conflict`;
- AD-11's waiting batch is a partial unique index and AD-15's natural key is a unique constraint;
- the write limit counts under a row lock on the grant (or serializable isolation for that command);
- `runWrite` has a named isolation level and a time limit, sized on the import confirmation.

**H4. AD-8 and the Dates on the wire convention: there is no in-process business date type.**
Gap: The spine fixes the column type (SQL `DATE`) and the wire format, but not the type code holds in memory. Prisma reads a `DATE` column as a JavaScript Date at UTC midnight. Passed through the date module's instant-to-Bogotá conversion, that value becomes the previous day. Stories that treat it as an instant and stories that treat it as a calendar date then disagree by one day, which is the drift AD-8 says it prevents.
Change: Fix one business-date type in `lib/core`, for example a branded `yyyy-mm-dd` string, converted to and from the column only inside `lib/db` repositories. Forbid a JavaScript Date for a `*_date` value outside `lib/db`, and name the lint or type check that holds this.

**H5. AD-27, AD-28, inherited AD-21: "passed every check" has no mechanism.**
Gap: Pushes go straight to `main` with no pull requests, so CI runs after the push. AD-27's Prevents ("a push reaching `main` unchecked") is not something its Rule can do. The real gate is that only a checked commit reaches production, and the spine does not say how "a commit that passed every check" is established. The design must make the image job depend on every gate job, so only a commit that passed every gate is imaged and can be tagged for production. Inherited AD-21 rests on this gate. The monthly rebuild also re-images a commit, and the spine does not say whether the gates rerun on the fresh bases.
Change: State that:
- the image is pushed only by a job that needs every gate job in the same run;
- the deploy workflow refuses a sha without a successful run of every gate;
- the scheduled rebuild either reruns the journey checks before moving the tag or does not.

Reword AD-27's Prevents to "an unchecked commit reaching production".

**H6. AD-28 step 5, AD-31, AD-29, AD-25: the deploy waits on the monitoring health check.**
Gap: The deploy waits for `/health` and rolls back on failure. But `/health` also fails when:
- a backup is stale;
- a restore check is stale or failed;
- the hourly self-check failed;
- a job has no recent success.

Any of these makes every deploy roll back, including the deploy that fixes it, and the unattended monthly and advisory rebuilds roll back while the owner is away. There is also a built-in case: while `CONNECTION_ENABLED` is off (FR-50), `/mcp` answers unavailable, the self-check (which expects 401) fails, `/health` fails, and the deploy rolls back.
Change: Split readiness from monitoring. The deploy waits on a readiness result (database reachable, app serving, worker started and holding its runner), never on backup, restore, self-check, or job staleness. State that the self-check expects the unavailable answer while `CONNECTION_ENABLED` is off.

**H7. AD-28 step 3, AD-29, AD-33 step 5, FR-15: the restore check gate on auth and money migrations cannot be enforced as written.**
Gap: The gate refuses "a migration marked as touching auth or money tables". No AD fixes:
- the mark itself;
- which tables count as money tables;
- a check that a migration touching those tables carries the mark.

So the design must make the mark checkable, so every migration that touches those tables is gated (FR-15). Before launch, the gate has no defined run. AD-33 requires a recorded manual restore check before U2 (step 5). AD-29 defines that check as restoring the newest off-server copy into `scratch-db`, and memlog Block 3 item 5 runs it on the host, which only arrives at step 8. The first deploy applies every migration with no backup and no previous migration, so what the gate does then is undefined.
Change:
- Fix the mark (for example a fixed first-line comment in each migration) and the table list it covers.
- Add a CI check that fails when a migration changes a listed table without the mark.
- State where restore checks and drills run before launch (the local drill stack with a fictional ledger, and which storage), and that the deploy gate accepts those records until the first deploy.
- State whether the first deploy starts from an empty database, and that the gate binds from the first backup after it.

**H8. AD-32, AD-28, Stack: the image rule cannot hold for cloudflared, so NFR-13 never reaches it.**
Gap: AD-32 pins every image to a major and a Debian release and forbids a digest or a floating tag. cloudflared publishes neither a major tag nor a Debian tag. The Stack pins the exact version `2026.11.2`, so the monthly re-pull returns the same image, and the rebuild that the Trivy scan triggers rebuilds only the app image. NFR-13's "every service rebuilt from its patched base at least monthly" therefore never reaches the ingress service, and no rebuild fixes a Trivy finding on postgres or cloudflared either.
Change: Give cloudflared its own named rule. Either an exact version moves by a reviewed commit on a set cadence and on a Trivy finding, within NFR-6's 7-day rule, or its release tag is a named exception. State what the Trivy job does for a postgres or cloudflared finding.

**H9. AD-32, AD-27, NFR-13: the scheduled workflows stop while the owner is away.**
Gap: The monthly rebuild, the weekly Trivy scan, and the yearly drill reminder are scheduled workflows in a public repository. GitHub disables a public repository's scheduled workflows after 60 days with no repository activity. That is the owner-away case NFR-13 covers, and the parent estate has already hit it (portfolio AD-22 records re-enabling its Registry verification schedule). Nothing on the host or in `/health` notices that the rebuild stopped.
Change: Name a countermeasure, for example:
- `/health` (or the alert list) fails when the running image is older than 35 days, so UptimeRobot alerts;
- or the host triggers the rebuild by `workflow_dispatch` with a narrowly scoped token. This one is an owner call, since it puts a GitHub credential on the host.

Record the 60-day rule beside AD-32.

### Medium

**M1. Inherited Invariants, AD-16 row; AD-32: the row drops the parent's condition.**
Gap: The parent rule says "No unattended dependency automation is enabled in any repository lacking a real test suite". The row drops the condition and states a flat "no unattended dependency automation", while AD-32 moves `production` to fresh base images unattended every month. Read against the row, AD-32 contradicts an inherited AD. Read against the parent, it does not.
Change: Quote the parent's condition in the row. In AD-32, state that base rebuilds change no dependency version and make no commit, so they fall outside inherited AD-16, or record them as a named local deviation.

**M2. Inherited Invariants: several parent ADs bind this Satellite and are neither inherited nor excluded.**
Gap: These parent ADs bind a Satellite's Registry entry or the shared zone:
- AD-5 requires `demo` and `status` on every entry, and `live` when the status is Live.
- AD-18 runs a scheduled check that `live` resolves. Behind Access, every path outside the Bypass set lands on the Access login.
- AD-11 forbids zone-wide cookies and keeps sessions host-only.
- AD-13 is the demo contract that the deferred returning demo will meet or depart from.

The spine also excludes AD-26 as an "estate box" AD, which is inaccurate: AD-26 binds every live hostname on the zone. The tunnel meets its intent.
Change: Add a row or an exclusion with its reason for each:
- the entry's `demo: none` and its `status` and `live` choice, in the owner's external work;
- host-only cookies for the app and for Access;
- AD-13 named in the Deferred entry for the returning demo;
- AD-26 excluded because the tunnel encrypts the origin leg.

**M3. AD-19, the owner's Cloudflare handoff, parent AD-17(b): the estate's custom rules can reach the connector paths.**
Gap: AD-19 rules out Bot Fight Mode but says nothing about the estate zone's custom rules. The estate's record keeps custom rules that can refuse connector calls (FR-50).

Under parent AD-17(b) ("bot mitigation is live on every live subdomain"), those rules can reach the finance hostname and refuse connector calls on the Bypass paths, and the hourly self-check, which uses its own client, would not notice.
Change: FR-50, AD-19: connector calls on the Bypass paths pass every estate zone rule. Record that as finance's answer to parent AD-17(b), add it to the owner's Cloudflare handoff, and have FR-50's recorded check include a connector call through the zone.

**M4. AD-26: network egress is unstated.**
Gap: AD-26 says who is on the private network but not what may leave it. The worker must reach B2, Resend, the TRM and price sources, and the public URL for its self-check; `db` and `scratch-db` need no egress. A packaging story that makes the private network internal cuts the worker off, and one that leaves it open gives the databases egress. The rule also does not say that no production service publishes a host port.
Change: Name each network's egress: an internal network for `db` and `scratch-db`, and a network with egress for `worker` and `app`. State that no production service publishes a host port and that the host accepts no inbound connection outside the tunnel.

**M5. Deferred (the VPS provider, plan, and CPU architecture), AD-32, AD-33: the host choices come after the stories that need them.**
Gap: The CPU architecture is the owner's call at interleave step 8. But the image and Compose story (step 4) and CI's build need it, and AD-32 has CI build the image for the host's architecture. Likewise, the B2 bucket with Object Lock and the Resend sending domain sit in the owner's external work with no slot in the interleave, while step 4's backups and step 5's restore check need the bucket.
Change: Either decide the architecture now (or build for both amd64 and arm64), or make the owner's choice a predecessor of step 4. Place the bucket and the sending domain in the interleave before step 4.

**M6. AD-18, AD-3 step 5: tool writes have no record version.**
Gap: AD-3 compares "each target's version with the version the caller read" for every source. The tool contract does not say that read tools return record versions or that write tools take one. Write-tool stories will differ: some will require the version, some will let the last write win, and a tool edit racing a screen edit will behave differently per tool.
Change: State in AD-18 that every record a tool returns carries its version, and that every write tool that changes an existing record requires it, with `conflict` returning the current values as on screens.

**M7. AD-17, AD-16: how a token resolves to its grant is unfixed.**
Gap: A grant is "one completed authorization (one refresh token family)", checked on every tool call. The spine does not fix:
- how an access token resolves to its grant (a JWT claim, or a lookup through better-auth's token rows);
- when the grant row is created, and by what (a better-auth hook calling a connection command, under which actor);
- that revoking a grant also ends its refresh token family.

The U2 authorization story and the tool guard story have to agree on all three.
Change: Fix where the access token carries the grant id. Fix the hook that creates the grant through the write path, with the owner's session as actor. State that revocation revokes the family's refresh tokens.

**M8. AD-3 step 1, AD-16, AD-15: two writes have no actor kind.**
Gap: Step 1 lists four actor kinds (session, grant, job runner, the session or grant that staged an import batch) and refuses any other. Two writes fit none of them:
- An FR-64 refusal raises the always-on alert before any session exists. AD-15 requires alert outbox rows inside a `runWrite`, while AD-3 puts attempt recording outside it.
- The host provisioning command creates the owner (and possibly the seed, M9) with no session.

Change: Add a named system actor for alerts raised before authentication (written by the access module's attempt command in its own transaction), and a provisioning actor that only the provisioning command accepts, each with its audit form.

**M9. Consistency Conventions (Seeds), AD-2: the category and rule seed cannot carry `owner_id`.**
Gap: The seed is "production data applied by a migration". But categories and rules are owned tables that carry `owner_id`, and the owner exists only after the provisioning command runs, which is after migrations. The seed story must either make `owner_id` nullable for seeded rows, which breaks AD-2, or seed somewhere else, which breaks the convention.
Change: Choose one: the provisioning command applies the seed in the owner's first write, or seeded categories and rules live in a named reference table without an owner, copied per owner.

**M10. AD-4, AD-9: the framework's own caches are unaddressed.**
Gap: The spine forbids stored balances and requires `no-store` responses, but says nothing about the framework's caches: the `use cache` directive, `unstable_cache`, static rendering of a signed-in route, Cache Components. The design must state that no framework cache holds owner data, so every figure reflects the latest write and every signed-in page requires a live session (NFR-4).
Change: State that signed-in routes render dynamically, no framework cache holds owner data, and Cache Components stay off. AD-9's revisit cache stays the only cache.

**M11. AD-13, data layer: no conversion point into the money layer's type.**
Gap: `NUMERIC(38,18)` quantities and prices come back from Prisma as Prisma's own Decimal instance. That instance is separate from the `decimal.js` constructor `lib/money` sets to 80 digits, so arithmetic on it keeps its library default precision. The spine does not fix where values cross into the money layer's type.
Change: State that repositories convert NUMERIC values to strings (or to the money layer's type) at the `lib/db` boundary, and that no code calls arithmetic methods on a Prisma Decimal.

**M12. AD-34 against the memlog ruling (Block 6, items 6 to 10): occurrences in the past can shift.**
Gap: The ruling says a holiday override "re-shifts only future occurrences". AD-34 says it re-shifts "only occurrences still computed", and an occurrence stays computed until its date plus A-11's window has passed. So a past-dated, unfulfilled occurrence inside its window moves when an override for its date is added. That contradicts both the ruling and AD-34's own Prevents ("a holiday override rewriting the past").
Change: Restore the ruling's condition: an override or an event edit re-shifts only computed occurrences dated after today (Bogotá), and past computed occurrences keep their date.

**M13. AD-29 (export), AD-30: what the export excludes and how it is delivered.**
Gap: The Rule does not say that the export leaves out credential, secret, session, and token records, and "every module registers its own tables" includes the access and connection modules that hold them. It also does not say whether the export is one archive or several downloads. Nor does it say how field-encrypted values export, while addendum 3.6 plans no encrypted field in the MVP, which the spine never states.
Change: State that the export leaves out every credential, secret, session, and token record (grants export only their dates and state). Name the download form, for example one archive of the CSVs. State that no MVP field uses `lib/crypto`, so a new encrypted field is an AD change that also fixes its export form.

**M14. AD-15: retries have no backoff or ceiling.**
Gap: "Every minute the runner starts each job whose current period has no success" means a failing daily job retries every minute, and the outbox drains "with retries" and no cap. Against the quotas in Stack (CoinGecko Demo, 10.000 calls a month; Resend, 100 a day), a provider outage of one day spends the month's quota. Each job story would invent its own guard.
Change: Fix one retry rule at the runner level: a backoff with a ceiling (for example doubling from 5 minutes to 1 hour) and a cap on attempts per period for fetch jobs. Add an outbox attempt limit after which a send shows as failed.

**M15. AD-28, AD-31, AD-32, AD-26: capacity is silent.**
Gap: On a 4 GB host, the spine says nothing about capacity. Nothing prunes images after each deploy and each monthly rebuild, `/health` has no disk condition, and `scratch-db` has no stated lifecycle (always running beside `db`, or started only for a check).
Change: Add image pruning to `ops/deploy.sh` (keep the serving digest and the previous one), add a free-disk floor to `/health`, and state the `scratch-db` lifecycle.

**M16. AD-28: how the host gets the committed ops files is unstated.**
Gap: The host runs "the committed `ops/deploy.sh`" and reads "the committed drill log", and `ops/` also holds the Compose files and systemd units. The spine does not say how the host gets those files for the commit being deployed (a checkout on the host, or files inside the image), which version of the script runs a deploy that changes the script, or how the timer and units themselves are updated.
Change: Fix how the files reach the host, for example: the image carries `ops/` and the timer extracts it from the new digest before running it. State which script version runs, and how the units change.

**M17. AD-32, Stack: the images sit on Debian's oldstable release.**
Gap: The images pin Debian 12 (`node:24-bookworm-slim`, `postgres:18-bookworm`). Debian handed bookworm's security support to the LTS team on 2026-07-12 (LTS runs to 2028-06-30, and some packages are not covered). Debian 13 is the stable release, and no memlog version line verifies the choice. For as long as the app runs, NFR-13's patched base is weaker on oldstable.
Change: Verify the trixie variants of both images, including the PostgreSQL 18 client for `pg_dump` and the age 1.3.2 binary, and move to them. Or record why bookworm stays, and until when.

### Low

**L1. AD-13, AD-16, AD-19, AD-31, Stack: rationale inside the Rules.**
Gap: Several Rules and Stack rows carry rationale the template sends to the memlog. Examples: AD-19's "which cannot exempt a path on the free plan" and "since Claude Code calls them from the owner's machine"; AD-31's reasoning for its deviation; AD-13's "which holds quantity times price times TRM exactly"; the reasons in the Tailwind and Prisma Stack rows.
Change: Keep each decision and move the reason to the memlog, where most of them already sit.

**L2. AD-16, AD-21, AD-5: details restated from the UX spines.**
Gap: Some details that landed through the UX reconcile restate what DESIGN.md and EXPERIENCE.md already fix for one story: the QR module sizing, the sign-in code field keyboard, Importar's in-place save. That creates a second source that can drift.
Change: Keep only the architecture call (for example: the QR is rendered on the server, and the otpauth URI never appears in a URL or a cache) and cite the UX row for the rest.

**L3. Structural Seed: the diagrams and the tree leave out paths the ADs name.**
Gap: The deployment diagram omits three paths: the worker's hourly self-check through the zone, the admin SSH route through the tunnel (its own Access application), and the worker's outbound calls. The source tree has no place for the root discovery documents AD-19 lists (`/.well-known/oauth-protected-resource*`, `/.well-known/oauth-authorization-server*`), which sit outside `api/auth/[...all]/`.
Change: Add the three edges, and add an `app/.well-known/` entry (or say that better-auth serves the documents through a rewrite).

**L4. Consistency Conventions (Naming: data): table names, state value casing, the domain account model.**
Gap: Three naming points are open:
- The convention fixes model and field casing but not table names. Today's domain tables are PascalCase beside the snake case `auth_*` tables.
- AD-10 writes its state names in lower case (`rate_pending`), against the upper snake case enum convention.
- The domain account model is `BankAccount` today (table `Account`), while better-auth's own model is `Account`. A reshape that renames the domain model to match the entity diagram would collide with it.

Change: Fix the table naming (for example snake case plurals through `@@map`), say whether AD-10's names are enum values (and then upper snake case), and name the domain account model.

**L5. Consistency Conventions (Tests), AD-27: NFR-10's coverage targets are unmapped.**
Gap: NFR-10's 80 percent line coverage names "request validation, the API routes, and the domain modules". In the new tree, those are command schemas, server actions, route handlers, tool adapters, `lib/<module>`, and `lib/core`. The spine does not map them, so the CI story picks the globs.
Change: Name the coverage globs: 100 percent on `lib/money`, 80 percent on the listed trees.

**L6. Stack: CI tools unnamed and some versions unverified.**
Gap: AD-27 makes the secret scan and Lighthouse blocking gates, but neither tool is named. Trivy 0.76.2 has no verification line in the memlog. The ESLint 9.39.4 row does not show that ESLint 9 reached end of life (memlog: 2026-08-06).
Change: Add the two CI tools with their versions, add the missing verification lines, and mark ESLint 9 as past end of life until U7.

**L7. AD-26, AD-30: GHCR package visibility.**
Gap: The host pulls from GHCR, but the spine does not say whether the package is public. If it is private, the host needs a read-only pull credential, and AD-30's per-service list does not include one.
Change: State the package's visibility. If it is private, state the pull credential's scope and which service holds it.

**L8. Deferred (the worker runtime): the owning story is unnamed.**
Gap: "The worker's TypeScript runtime (tsx or a bundle): their stories" leaves the choice to two stories in the same interleave step (the job runner and the images). `pnpm worker` in development and the one image both depend on it, and `tsx` is already a dev dependency.
Change: Name the job runner story as the owner and the image story as its follower, or decide it here.

**L9. NFR-9, AD-27: the host measurement has no home.**
Gap: NFR-9 measures 95th percentile server time on the target host, with the host size and fixture kind recorded for each run. AD-27 covers only Lighthouse in CI, and nothing says where the host run executes or where its record lives.
Change: Name the run (a script under `ops/`, run on the host) and its record (`ops/release-record.md`).

**L10. AD-1, AD-21, Structural Seed: four files with no stated fate.**
Gap: The spine names no fate for:
- `lib/auth-client.ts` (AD-5 makes sign-in, TOTP, and sign-out server actions, which implies it leaves);
- `lib/api-auth.ts` (presumably it leaves with the JSON API);
- `lib/utils.ts` with `clsx`;
- `lib/utils/group-by-date.ts` (date logic, which AD-8 places in `lib/core`).

Change: Add them to the leave or move lists.

**L11. AD-26, AD-32, AD-28: the tag scheme for rebuilds.**
Gap: "One image per commit, tagged with the commit sha" conflicts with the monthly and advisory rebuilds of the same commit, which produce new digests. The spine does not state the tag scheme for a rebuild, and rollback "to the previous digest" depends on it.
Change: State the tag scheme, for example the sha tag plus a rebuild date tag, with rollback always by digest.

**L12. AD-25, AD-15: the subscription scan's release gate.**
Gap: AD-25 names the budget threshold check and the weekly digest as Release 2 jobs. FR-42's weekly scan writes recurring expense events (AD-34, Release 2), and its review items sit in the Release 2 column of PRD section 9.3. Yet AD-15 gates the scan only on six months of history. AD-25's gated list also leaves out Release 2 modules' post-write effects.
Change: State that the subscription scan needs both `RELEASE=2` and six months of history, and that Release 2 effects do not register while `RELEASE` is 1.

Counts: 0 critical, 9 high, 17 medium, 12 low.
