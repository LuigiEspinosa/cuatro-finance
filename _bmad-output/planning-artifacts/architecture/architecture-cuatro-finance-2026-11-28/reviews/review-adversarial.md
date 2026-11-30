# Adversarial divergence review: Cuatro Finance architecture spine

Lens: construct two units one level down (epics and their stories) that each obey every AD to the letter yet build incompatibly. Read: `ARCHITECTURE-SPINE.md` (whole), `.memlog.md` (rulings, not reopened), PRD FR-11 to FR-65 and sections 9.3 and 10, addendum 3.2 and 3.6, EXPERIENCE.md (Movimientos, Importar, Por revisar, Deshacer, Configuración, Provenance, Release gating). Date: 2026-11-29.

**Verdict:** the spine closes most seams between stories, but four holes (deploys gated on alarm state, undo blocked by references FR-55 allows, post-write effects inside undo, and adjustments with no owner) plus seventeen high findings let stories that obey every AD build incompatibly, so it should not pass the gate until the critical and high findings are closed.

Counts: 4 critical, 17 high, 16 medium, 7 low. AD contradictions are marked "(contradiction)" and indexed at the end.

## Critical

### C-1. Deploys wait on /health, whose alarms a deploy cannot clear

- **Units:** the deploy gate story (AD-28 step 5) vs the backup job story (AD-29) and the connection switch story (AD-25, AD-19) with AD-31's hourly self-check.
- **ADs both obey:** AD-28, AD-29, AD-31, AD-25, AD-19, AD-32.
- **Divergence:** AD-28 step 5 rolls back to the previous digest when `/health` fails after the restart. AD-31 makes `/health` fail on a stale backup or restore check, a failed hourly self-check, or a job in use without a recent success. A deploy that fixes a failing backup job therefore rolls back because the backup is still stale (unless the fixed job happens to succeed inside the health wait), and the monthly and advisory rebuilds of AD-32 roll back the same way. While `CONNECTION_ENABLED` is off, `/mcp` answers unavailable (AD-19) but the self-check expects 401 with the challenge (AD-31), so `/health` fails from the next hourly run and every deploy rolls back until the switch flips. Each story passes its own tests; together they freeze deploys while the owner is away (NFR-13).
- **AD change:** AD-28 step 5 waits on a readiness check that `deploy.sh` runs on the host (no new public route): both processes up on the new digest, the database reachable, and the schema at the image's migration; rollback reads only that. `/health` stays the monitor's alarm (AD-31). AD-31's self-check expects unavailable while `CONNECTION_ENABLED` is off and 401 with the challenge while it is on.

### C-2. Undo of a create is blocked by references FR-55 lets through (contradiction: AD-7 vs AD-34)

- **Units:** the undo story vs the import match story (UJ-6: undoing a Claude capture a later import matched), the planning fulfilment story, and the card story's cuota purchase.
- **ADs both obey:** AD-7, AD-34, AD-11, AD-2.
- **Divergence:** AD-7 refuses undoing a create "while live records reference it". The entity seed draws live references to a transaction from a consumed statement row (`clears`), an occurrence (`fulfilled_by`), a review item, a goal contribution mark, and a cuota purchase. An undo story built to AD-7's letter refuses undoing a matched capture, which FR-55 allows once the owner accepts that the row posts as new, and refuses undoing a fulfilling transaction, which AD-34 says reopens the occurrence. AD-34's own clause "FR-55 refuses an undo while fulfilled occurrences reference a record" reads both ways.
- **AD change:** AD-7 names the blocking references as FR-55's closed list (transactions on an account; transactions, rules, or budgets in a category; contributions to a goal; fulfilled occurrences of a recurring event, meaning references to the event). Every other reference to a voided record is released in the same `runWrite` by its owning module (the row posts as new after the acknowledgement, the occurrence reopens, the review item closes, the mark drops). Records created by the same write call never block each other's undo (a purchase and its cuota purchase, a transfer and its sides). AD-34 rewords to "refuses undoing a recurring event's creation while fulfilled occurrences reference the event".

### C-3. Post-write effect changes: inside the write call's audit entry or not

- **Units:** the undo story vs the planning fulfilment effect story and the import reconciliation effect story.
- **ADs both obey:** AD-3 steps 6 and 7, AD-7, AD-34, AD-9.
- **Divergence:** AD-3 writes the audit entry at step 6 and runs effects at step 7 in the same transaction, without saying whether effect changes join that write call's audit changes. AD-34 stores an occurrence from the moment it is fulfilled, so the fulfilment effect creates a row. If effect changes are audited under the capture's write call, AD-7's undo of the capture treats the stored occurrence as a create and voids it: the occurrence stops projecting and its payment due alert never sends again, instead of reopening (AD-34, SM-3). The same undo restores import's reconciliation facts (when a statement first reconciled), erasing FR-29's record, and AD-7's refusal check fires whenever a later effect moved one of those fields. If effect changes are not audited, A-10's before and after values and AD-9's list of writes in a statement period miss them. Two stories pick opposite readings and both obey AD-3.
- **AD change:** AD-3 step 7: effect changes are audited under the triggering write call and marked as effect changes. AD-7: an undo never restores, voids, or refusal-checks effect changes; it restores the command's own changes and lets the effects run again on the restored state (the occurrence reopens, the reconciliation refreshes).

### C-4. Adjustments, and the opening values they change, have no owning module

- **Units:** the account register story (FR-18: opening values and later adjustments) vs the feed story (FR-24; EXPERIENCE.md: an adjustment shows in the feed with its reason) and the reconciliation story (FR-29: the cleared balance counts each adjustment in force; the pending list leaves adjustments aside).
- **ADs both obey:** AD-2, AD-9, AD-10, the ownership table.
- **Divergence:** the ownership table gives accounts "accounts, dated account terms, cuota purchases" and ledger "transactions, transfers". Adjustments, opening balances, starting debts, and a crypto account's opening COP cost appear in AD-10's FR-65 list and in no module's row. The accounts story builds an adjustments table beside the account; the ledger story builds an adjustment as a transaction kind so the feed, keyset paging, and undo see it. Both obey AD-2 (each owns the table it built). Balance, cleared balance, and net worth queries then count an adjustment twice or never, depending on which table each query story reads, and FR-65's confirmation reads a third shape.
- **AD change:** the ownership table names one owner and one shape for adjustments and for opening values, with FR-65's columns (H-13). The smaller diff is ledger owning adjustments as a transaction kind (the feed, AD-12 paging, audit, and undo already handle transactions), read by every balance query through the in-force filter and excluded from FR-29's pending list by kind, with opening values as FR-65 rows owned by accounts.

## High

### H-1. Feature modules cannot call each other under AD-1's lint rule (contradiction: AD-1 vs AD-2 and AD-3 step 7)

- **Units:** the skeleton story that writes AD-1's `no-restricted-imports` rule vs the first feature story with a cross-module call (import's match confirm calls ledger's command; ledger's void of a matched transaction calls import's row command); the worker entry vs the app entry for effect registration.
- **ADs both obey:** AD-1, AD-2, AD-3.
- **Divergence:** AD-1's diagram draws no arrow from a feature module to another, and none from `lib/db` to a module, and says "an arrow that is not drawn is forbidden". AD-2 requires a module to call the owner's commands and queries, and AD-3 step 7 has `runWrite` (in `lib/db`) run effects that modules register. A lint story built to AD-1 forbids both; a feature story built to AD-2 needs both. Nothing bounds cycles: ledger and import call each other, ledger and planning (fulfilment, goal marks), and undo calls every module. If effects register as a side effect of importing a module, the worker, which loads only its jobs' modules, runs `runWrite` without some effects, so a job's re-lock skips import's reconciliation refresh that the same command runs from a screen.
- **AD change:** AD-1 draws an arrow from feature modules to feature modules, with its rule: a module imports only another module's public commands and queries, never its repositories, and the lint rule refuses import cycles between modules (effects break the cycles that remain). AD-3 names one effect registry module that both entry adapters install before the first `runWrite`, listing every module's effects, with a test that the app and the worker see the same list.

### H-2. Undo has no per-command inverse, and most creatable tables have no voided state

- **Units:** the undo story vs the import story (FR-55's import undo) and the categorization and planning stories.
- **ADs both obey:** AD-7, AD-2, AD-10, AD-11.
- **Divergence:** AD-7 defines undo generically (restore the fields the write changed, void what it created), and AD-2 lets only the owner write its tables, but no AD gives each module a restore and a void command for undo to call. An undo story builds one replayer over audit changes; the import story builds FR-55's import undo (batch to undone, matched rows to skipped, posted rows voided and kept skipped, a linked transfer side voided alone). Under the replayer, undoing a confirm returns the rows and the batch to staged, so the account again holds a waiting batch (AD-11) that refuses the next upload. Undoing the create of a category, rule, budget, goal, account, or recurring event needs a voided state that AD-10 does not give those tables (it names archived and merged).
- **AD change:** AD-7: every command declares its inverse, the generic field restore by default or a named inverse (import confirm, category merge, transfer create, FR-65 confirmation), implemented in the owning module; the undo module previews, orders, and checks only. AD-10: every table a command can create carries a voided state that the active and in-force filters exclude.

### H-3. Bookkeeping writes advance record versions

- **Units:** tool-call bookkeeping (each call records its grant's last use, AD-3) vs the revoke action on Conexiones y registro (AD-7 checks the grant's state and version); import's reconciliation effect vs FR-65's confirmation of a Claude-entered statement entry.
- **ADs both obey:** AD-3 step 6, AD-7, AD-10, AD-17.
- **Divergence:** AD-3 step 6 increments the version of each changed record, so the spine must keep bookkeeping fields such as a grant's last use out of the version revoke checks; revocation applies on the owner's action (FR-51, NFR-5). Likewise, import's effect records reconciliation facts on a statement entry whenever a transaction in its period changes, so a Por confirmar item (AD-10 compares versions) names an unrelated transaction edit as a change to the value in force.
- **AD change:** AD-3: a version covers only the fields a command's caller edits; bookkeeping fields (last use, reconciliation facts, effect state) sit outside it or in their own table and never advance it. AD-7: revoke checks the grant's state only, never its version.

### H-4. Only an admitted tool call records a grant's use (contradiction: AD-3 vs AD-17)

- **Units:** the tool-call bookkeeping story vs the grant re-check story.
- **ADs both obey:** AD-3, AD-17.
- **Divergence:** AD-3 and AD-17 must agree that a grant's last use advances only on a call the grant check admitted, so a grant unused for 30 days stays refused (NFR-5).
- **AD change:** AD-3 and AD-17: a grant's last use advances only on a call the grant check admitted; a refused call writes its audit call and nothing on the grant; a grant refused for disuse stays refused until a new authorization (NFR-5).

### H-5. The one-use key's lifecycle under in-place saves and refusals

- **Units:** the write path story (AD-3 step 2) vs the Importar preview story (category change saved in place), the Movimientos entry form (renders in place), Configuración's per-section Guardar, and Por revisar's in-place resolutions.
- **ADs both obey:** AD-3, AD-5, AD-6.
- **Divergence:** a key is minted "when the form rendered" and "recorded only with an applied write or a final refusal". An in-place save that does not re-render leaves the control holding a recorded key, so the owner's second category change on the same preview row returns the stored outcome and writes nothing. "Final refusal" is undefined: a story that records the key with `invalid_input` or `conflict` makes the corrected resubmission, which AD-5 keeps in the same form, return the stored refusal.
- **AD change:** AD-3: every server action result, success or refusal, returns a fresh key that the form adopts; a key is recorded only with an applied write, and a repeated refusal is recomputed. AD-5 states that a form rendering in place swaps its key from the result.

### H-6. Invariants two actors race on are checked by reads

- **Units:** the Importar upload (owner) vs the stage tool (Claude) on one account; the payment due job vs its own catch-up run on one alert's natural key; an account archive vs a capture on that account.
- **ADs both obey:** AD-3, AD-10, AD-11, AD-15.
- **Divergence:** AD-11 allows one waiting batch per account "from either source", AD-15's alerts module "never inserts twice", AD-10's archived account "takes no new transaction from any source", and AD-3 step 2 records one key once. The spine never says how these hold across two concurrent transactions; a story that reads and then inserts obeys every AD and, at Postgres's default isolation, still lets the owner and Claude each stage a batch on one account, or a capture land on an account archived in the same moment.
- **AD change:** AD-3 names the mechanism: each such invariant is a database constraint (a partial unique index for one waiting batch per account, a unique alert natural key, a unique submission key), and a command that relies on another record's state locks that row inside `runWrite` (`FOR SHARE` on the account, category, or batch it checks).

### H-7. Review items: stored or derived, and who resolves them

- **Units:** the review queue story vs the categorization story (a category set through the ledger's edit or its tool) and the import story (a match confirmed through import's own command).
- **ADs both obey:** AD-2, AD-3 step 7, AD-6, AD-7.
- **Divergence:** review owns review items, but AD-3 step 7 closes items only "whose subject was voided or undone". An uncategorized transaction categorized by an edit, a statement expected item whose statement reconciles, and a payment awaiting its split whose split is entered on its Movimiento leave a stored item open, while a story that derives those types from their condition shows them gone; Resumen's and the nav's counts (FR-32) then disagree with Por revisar. The resolution path splits too: a match confirmed through import's command skips the item's state and version check that AD-7 puts on the item, while a resolution through review's command calls import, so one decision has two paths with two checks.
- **AD change:** AD-7 and AD-2: condition items (uncategorized, statement expected, awaiting split, unmatched Claude capture) are either derived queries or closed by review's effect whenever their condition stops holding, named per type. Decision items are stored, and each resolution is the subject module's command, taking the item id and version and closing the item through review's command in the same `runWrite`; the screen and the tool dispatch to that one command per type.

### H-8. The payment due cycle is owned by no one across the releases

- **Units:** Release 1's payment due alert job vs import's statement entry story (printed due date and minimum) and Release 2's calendar (payment due occurrences).
- **ADs both obey:** AD-8, AD-10, AD-15, AD-25, AD-34.
- **Divergence:** AD-8's one accounts query computes the next due date from terms, but FR-29 lets a confirmed statement's printed due date override the computed one for its cycle, and statement entries belong to import; a query story that ignores entries sends the alert on the computed date while Cuenta shows the printed one. "Paid" has two rules: Release 1 skips the alert once a transfer into the liability posted since the cut day (FR-48), and AD-34 fulfils the occurrence once payments reach "its minimum", without saying which minimum (statement or R-6 estimate) or how a combined minimum counts payments into a linked USD card. At the flip both rules may run, and AD-15's natural key ("type, subject, and period or due date") changes when the shifted date changes, so one due date can alert twice.
- **AD change:** AD-8: one accounts query, reading import's in-force entries through import's query, returns per liability and cycle the due date (printed when in force, else scheduled), the minimum (statement when in force, else R-6), and the paid state; under `RELEASE=1` paid is FR-48's rule, under `RELEASE=2` planning's fulfilment supplies it inside the same query. The alert job and the occurrences read only that query, and the alert's natural key is the liability plus the cycle, never the date.

### H-9. The backup manifest is counted outside pg_dump's snapshot

- **Units:** the daily backup job vs the monthly restore check.
- **ADs both obey:** AD-29, AD-3, AD-9, AD-15.
- **Divergence:** the backup records "row counts and account balances" as check values, and the restore check passes "when counts and balances equal the manifest". `pg_dump` reads one snapshot; a manifest query in its own transaction sees every write between them, and AD-3 writes an audit call for every tool call, reads included, while every job run goes through `runWrite`. A backup story and a restore check story both obey AD-29 and fail the check whenever anything wrote between the dump and the count, which raises the FR-48 alert and fails `/health` (and, under C-1, blocks deploys).
- **AD change:** AD-29: the manifest is computed inside the snapshot `pg_dump` uses (export it with `pg_export_snapshot()` and pass it to `pg_dump --snapshot`), never from the live database afterwards.

### H-10. The deploy gate's inputs have no named source

- **Units:** the deploy script story (AD-28) vs the restore check story (AD-29) and the host provisioning story (AD-32, AD-33 step 8).
- **ADs both obey:** AD-26, AD-28, AD-29, AD-30, AD-32.
- **Divergence:** the host "builds nothing" and polls an image tag, yet AD-28 runs "the committed `ops/deploy.sh`" and reads "the committed drill log", both repository files. One story copies them to the host at provisioning (so gate changes never arrive); another extracts them from each image. Step 3 needs the restore check records, which live in ops' tables in `db`, but no service's env file gives the host script a database credential (AD-30), and "the previous migration", a manual versus a monthly check, and "a migration marked as touching auth or money tables" have no defined record or marker.
- **AD change:** AD-28: a fixed host bootstrap pulls by digest, then runs the gate as a command inside the new image under the worker's env (no credential added to the host), reading ops' restore check records (each with its trigger, manual or scheduled, and its backup's time), the applied migrations table, and the drill log inside the image. Each migration declares the tables it touches in a fixed header, CI refuses a migration touching a listed auth or money table without it, and the spine names that list.

### H-11. The floor source test covers the trees AD-20 keeps until replaced (contradiction: AD-20 with AD-27)

- **Units:** the adoption commit story vs any story pushed after it while an old screen remains.
- **ADs both obey:** AD-20, AD-27, AD-33 step 3.
- **Divergence:** AD-20 excludes the old component and route trees from Tailwind's sources so old screens "render as plain markup until replaced", but its local test refuses palette utilities, arbitrary values, and opacity modifiers "in `app/` and `components/` sources", which includes those trees; at 2bf73cd, 12 files there carry opacity modifiers and 7 carry arbitrary lengths. AD-27 makes every gate block. Either the adoption story narrows the test, departing from AD-20's words, or CI stays red until the last old screen leaves, blocking every story in between.
- **AD change:** AD-20: the source test reads the same exclusion list as Tailwind's `@source not` lines, kept in one place, and the list shrinks as each old tree leaves.

### H-12. "No tool reads the audit log" against audit-log metrics (contradiction: AD-18 vs AD-9)

- **Units:** the metrics tool story (FR-52) and the alert list tool (FR-48) vs the tool contract story (AD-18).
- **ADs both obey:** AD-18, AD-9, AD-3 (reading the audit log is owner-only).
- **Divergence:** AD-18 says "no tool reads the audit log", and AD-3 lists reading it as owner-only, while AD-9 makes every metric (SM-1 to SM-5, SM-C1) and the alert list's daily count of Claude's writes queries over the audit log, and FR-48 and FR-52 put both behind read tools. A tool story obeying AD-18 cannot build the metrics tool; one obeying AD-9 reads the log.
- **AD change:** AD-18: no tool returns audit log entries (calls, inputs, before and after values); counts that the write path's audit repository computes (writes by type per day, the metric counts) may back a read tool, returning counts only (NFR-7).

### H-13. FR-65 inputs have no common shape and the one in-force filter has no home

- **Units:** the account register story (FR-18: opening balance, opening date, starting debt set at creation) vs the FR-65 confirmation story and import's statement entry story.
- **ADs both obey:** AD-10, AD-2, AD-3 step 5, AD-7.
- **Divergence:** AD-10 gives every waiting input provenance, a confirmation state, and the version in force at entry, read through "one shared in-force filter", but the inputs live in two modules and the spine names neither their shape nor the filter's home. A Claude-created account takes effect at once (FR-54) while its opening balance must wait (FR-65): an account story storing the opening balance as account columns puts a waiting value in force. A statement story storing entries as versioned rows and an accounts story storing terms as dated rows with a state column need two filters, not one.
- **AD change:** AD-10: every FR-65 input is a row in its owner's table with the same columns (provenance, confirmation state, the version of the in-force value at entry, who confirmed and when), opening balances and starting debts included, never a column on the account; the one in-force predicate lives in `lib/db` and every owner's query applies it.

### H-14. Owner scope where no guard exists

- **Units:** the category and rule seed migration (Conventions, Seeds) vs the owner provisioning command (AD-16, AD-33 step 8); the TRM and price jobs vs AD-2's `owner_id` rule.
- **ADs both obey:** AD-2, AD-15, AD-33, Conventions.
- **Divergence:** AD-2 puts `owner_id` on every owned table and takes owner scope from the guard, so the spine must say where scope comes from for the seed, which a migration applies (AD-28 step 4) before the owner is provisioned (FR-30's seed check after a fresh install), and for jobs, which run without a request; TRM, price, UVR, job state, and outbox rows are global data the `owner_id` rule would scope.
- **AD change:** AD-2 splits owner-scoped tables from global reference tables (rates, prices, UVR values, job state, outbox, backup records) and marks them in the ownership table. The seed is applied by the provisioning command for the new owner (a migration may hold the seed list as data, never owner rows). AD-15 mints each job's actor with the owner it acts for, and owner-scoped queries in jobs take scope from that actor.

### H-15. TOTP enrolment through a port forward against a public-address-only sign-in (contradiction: AD-26 vs AD-33)

- **Units:** the host provisioning story (AD-33 step 8) vs the deployable package story (AD-26, FR-16) and the attempt limits story (AD-16).
- **ADs both obey:** AD-4, AD-16, AD-19, AD-26, AD-33.
- **Divergence:** AD-33 has the owner provisioned and TOTP enrolled through an SSH port forward before the public hostname exists, while AD-26 says no part of sign-in falls back to a local address; a story built to AD-26 refuses the enrolment and one built to AD-33 adds the fallback AD-26 forbids. AD-16 must also name the attempt source for a request without the connecting-address header (FR-64).
- **AD change:** AD-33 step 8 enrols TOTP on the public hostname behind Access (which admits only the owner's identity, AD-19) before the Bypass applications for `/mcp`, discovery, and the token endpoint open, and drops the port forward. AD-16 names the source recorded for a request without the header (one fixed source, still counted per account), which also covers development and CI (FR-64).

### H-16. The job list and "in use" (contradiction: AD-15 vs AD-34)

- **Units:** the occurrence story (AD-34's missed-occurrence job) vs the Estado del sistema and `/health` stories (AD-15, AD-31); the subscription scan and weekly digest stories vs `/health`.
- **ADs both obey:** AD-15, AD-25, AD-31, AD-34.
- **Divergence:** AD-15 fixes the one job list as "addendum 3.2's list without the balance snapshot job"; AD-34 adds a job that sets occurrences missed, which that list lacks, and Estado del sistema renders one row per job "in the addendum's job list" (EXPERIENCE.md), so one story adds the job and another never shows it. `/health` fails on "a job in use" without success within twice its interval, but "in use" is undefined: the subscription scan starts only after six months of history, the digest runs only while on, UVR only if FR-23 applies, and Release 2 jobs not while `RELEASE` is 1. A runner story that skips a gated job and a health story that reads the list fail `/health` permanently (and, under C-1, every deploy).
- **AD change:** AD-15 owns the enumerated job list in code (addendum 3.2 without snapshots, plus the missed-occurrence job), each entry declaring its period and one in-use predicate over the settings and the ledger; the runner, `/health`, and Estado del sistema all read that list and predicate.

### H-17. Writes outside `runWrite` that must still raise alerts

- **Units:** the access story's attempt command vs the alerts story; better-auth's consent flow vs the connection story's grant record.
- **ADs both obey:** AD-3 (its two named exceptions), AD-15, AD-16, AD-17.
- **Divergence:** AD-3 records attempts through one command outside `runWrite`, AD-16 has an attempt refusal raise the always-on alert, and AD-15 queues every alert inside the same `runWrite` as its change, so the attempts alert has no path that obeys all three. The spine must also write the grant row and its alert with the authorization, so every new connection has both (FR-51, FR-64).
- **AD change:** AD-3: the attempt command runs through `runWrite` with a system actor keyed by source, so alerts' effect queues its row. AD-17: the grant row and its new client alert are written in one `runWrite` from better-auth's consent hook before the authorization code is issued, and a token whose family has no grant row is refused like a revoked grant (FR-51, NFR-5).

## Medium

### M-1. A transaction's source and entry path: stored or derived

- **Units:** the feed story (FR-24's Fuente filter, keyset paged) vs the metrics story (SM-2's share by path).
- **ADs both obey:** AD-9, AD-12, AD-3, Conventions (Provenance).
- **Divergence:** AD-9 makes "a transaction's source and entry path" queries over "the audit log and the records". The feed story stores a source column so its filter pages by keyset (NFR-9); the metrics story derives the path from the creating write call's actor. They split on a batch Claude staged and the owner confirmed (source Importación, actor the owner), on a row posted from a match, and on a generated transfer side.
- **AD change:** AD-9: source is a stored field, never changed, set by the create command from its actor and command (manual, a grant id, or an import batch id with who staged the batch); the feed and every metric read that field, and SM-2's four paths are a mapping over it.

### M-2. Category merge: rewrite or resolve on read

- **Units:** the categorization merge story vs the spending function (AD-14) and the budget actual.
- **ADs both obey:** AD-2, AD-7, AD-14.
- **Divergence:** AD-7 keeps a merged category "with its survivor's id, which filters, saved addresses, and pickers resolve" and calls the merge "one write call whose changes the undo restores". One story rewrites every transaction, rule, and budget to the survivor through their owners' commands (FR-30's "moves"); another reads AD-7 as resolve on read and changes only the category row. Under the second, the spending function summing by category drops the merged category's spending from the survivor's actual.
- **AD change:** AD-7: the merge rewrites through the owners' commands (ledger re-files, planning sums limits per month, categorization re-targets rules) in one write call; the survivor id serves addresses, saved filters, and pickers only.

### M-3. One strict config schema against per-service env files (AD-29 against AD-30)

- **Units:** the config module story vs the Compose secrets story and the restore check story.
- **ADs both obey:** AD-26, AD-29, AD-30.
- **Divergence:** AD-30 has "one config module" validate the environment "with a strict schema" while each service reads only its own env file; app and worker run one image, so one strict schema fails the worker (no app secrets) or the app (no storage key), and AD-30 must say how each process validates strictly over its own variables. AD-29's restore check, run by the worker, decrypts a TOTP secret "with the auth secret", which AD-30's assignment leaves with the app.
- **AD change:** AD-30: one schema per process (app, worker, provisioning command, deploy gate), each strict over its own variables, and a list of which secrets each service holds, the worker's auth secret and field encryption key for the restore check included.

### M-4. The worker's egress

- **Units:** the Compose topology story vs the worker's jobs (TRM and price fetches, backup upload, email, the self-check).
- **ADs both obey:** AD-15, AD-26, AD-31.
- **Divergence:** AD-26 puts the worker on one private network with `db` and `scratch-db`, "never reachable from outside the host" (FR-6). A topology story that marks that network internal, the direct way to show FR-6, leaves the worker with no egress, so every fetch, upload, send, and self-check fails; the jobs stories assume egress.
- **AD change:** AD-26: `db` and `scratch-db` sit only on an internal network; the worker joins it and an egress network that publishes no port.

### M-5. A staged row's category provenance at confirm

- **Units:** the import preview story vs the ledger create story (FR-31).
- **ADs both obey:** AD-5, AD-11, AD-14.
- **Divergence:** the preview shows the rule's category and saves the owner's change to the staged row. On confirm, one import story passes the staged category to ledger's create, which then sees a set category (FR-31: rules fill only an empty one) and records no rule, losing "the rule that categorized it"; another passes none, so the rule runs again and can differ from what the preview showed if a rule changed meanwhile.
- **AD change:** AD-11: a staged row stores its category with its basis (a rule id, or the actor who chose it); ledger's create takes that pair; confirm re-evaluates rows the owner did not override and treats a changed category as a changed outcome that refreshes the preview (AD-7).

### M-6. Acknowledgement by warning code or by candidate

- **Units:** Movimientos' entry form (Guardar de todos modos) vs the capture tool (FR-56).
- **ADs both obey:** AD-5, AD-6.
- **Divergence:** AD-6 applies a call "repeated with those codes acknowledged"; FR-56 repeats it "with each candidate acknowledged by ID". A ledger command that accepts the code alone applies a repeat even when a new likely duplicate appeared after the first call (Claude and the owner write the same account), and one that accepts ids alone cannot serve the screen's single confirmation.
- **AD change:** AD-6: an acknowledgement names each warning code and, where the warning lists candidates, every candidate id; a repeat whose current candidates differ returns `needs_acknowledgement` again.

### M-7. Text normalization in SQL and in code

- **Units:** the feed's text filter (FR-24) vs the rule evaluator (FR-31).
- **ADs both obey:** AD-12, AD-14.
- **Divergence:** AD-14 has the feed's text filter call "the same functions" as the rule evaluator, but the filter is a paged database query. A feed story uses SQL folding (`unaccent`, `ILIKE`) while the rule story uses the code's normalization, so a description a rule matches can be one the filter misses (characters the two fold differently, collapsed spaces).
- **AD change:** AD-14: the ledger's commands store the normalized description and notes in one column computed by the one normalization function; the feed filter normalizes its input with the same function and matches with a plain `LIKE` on that column; no folding in SQL.

### M-8. Budget limits: carried, stored, frozen

- **Units:** the Presupuestos story vs a month-close step, SM-4's metric, a category merge, and undo.
- **ADs both obey:** AD-7, AD-9, AD-14.
- **Divergence:** AD-9 stores limits "per category and month" that "freeze when the month closes", but FR-33 carries a limit forward until changed. One story copies limits into each new month at close (rows SM-4 would count as set); another reads the latest earlier row. A merge sums "a month where both held a budget", which differs under the two, and an undo of a pre-close limit change after close either breaks the freeze or is refused, with no AD saying which.
- **AD change:** AD-9: a limit row exists only where the owner or Claude set or confirmed it; the carried limit is a query (the latest row on or before the month); freeze is a refusal on writes dated to a closed month; merge sums carried limits too; and the AD names whether undo may restore a closed month's limit.

### M-9. Proposed recurring events reach the forecast

- **Units:** the subscription scan story (AD-34: a proposal is a recurring expense event in a proposed state) vs the forecast and payment plan stories (AD-10's active filter).
- **ADs both obey:** AD-10, AD-14, AD-34.
- **Divergence:** AD-10's shared active filter excludes archived records; AD-34 stores proposals and remembered dismissals as recurring events. A forecast story that reads events through the active filter projects proposals and lets them fulfil occurrences.
- **AD change:** AD-34 and AD-10: the active filter for recurring events admits confirmed events only; proposed and dismissed events never project, fulfil, or alert.

### M-10. Which calls count as writes

- **Units:** the write limit story (AD-17) vs the capture story (FR-56's two-call acknowledgement), the alert list's daily Claude write counts (AD-9), the digest (FR-49), and SM-C1.
- **ADs both obey:** AD-3, AD-6, AD-9, AD-17.
- **Divergence:** AD-17 counts "write calls" per grant and AD-3 audits every call, but nothing says whether a `needs_acknowledgement`, `invalid_input`, `conflict`, or `limit_reached` call counts. A limit story counting every write tool call and a counts story counting applied writes report different numbers for one day, and FR-56's pattern doubles a capture's cost under the first.
- **AD change:** AD-17: one predicate in the audit repository defines a counted write (for example, every write tool call that passed the scope check counts toward the limit, and applied write calls make the daily counts and the digest), and every reader uses it.

### M-11. TRM rows with several writers and overlapping ranges

- **Units:** the daily TRM job vs the outbox's on-demand past TRM fetch and the manual TRM on Tasas.
- **ADs both obey:** AD-10, AD-13, AD-15.
- **Divergence:** rates owns "TRMs by validity range". The daily job and the on-demand fetch both store rows, and a manual TRM sits beside them; without a rule, two stories store overlapping ranges (a multi-day range from the dataset and a single day from a fetch), and "the TRM in force for the restored date" (AD-7) or for a `rate_pending` lock (AD-10) has two answers. Locking `rate_pending` transactions when a rate arrives is assigned to neither writer.
- **AD change:** AD-13: TRM validity ranges never overlap (a database exclusion constraint); one rates command stores a fetched TRM for both the job and the drain and, in the same `runWrite`, locks every `rate_pending` transaction the range covers and, where it replaces a manual value, re-locks under R-2.

### M-12. Alert send state has two owners

- **Units:** the alerts story vs the outbox drain story.
- **ADs both obey:** the ownership table (alerts own "send state"; ops owns the outbox), AD-15, AD-31.
- **Divergence:** both tables can hold whether an alert went out. A drain story updates the outbox row's attempts and status; an alerts story shows Alertas' failed sends from its own send state; nothing makes the drain call alerts' command, so a failed send shows in Estado del sistema and not in Alertas, or the reverse (FR-48 requires it to show).
- **AD change:** the ownership table names one: send state lives only on the outbox row and alerts read it through ops' query, or the drain updates alerts' send state through alerts' command in the same transaction.

### M-13. Undo of job-derived writes

- **Units:** the undo story (FR-55: any logged write) vs the jobs that derive state: locking a `rate_pending` transaction, setting an occurrence missed, raising a statement expected item.
- **ADs both obey:** AD-7, AD-15, AD-34.
- **Divergence:** jobs write through `runWrite`, so their writes are logged and offered for undo; the next run derives the same write again, so the owner sees an undo that does not hold.
- **AD change:** AD-7 states what undoing a job-derived write means (refused like the re-lock, or held against re-derivation); since FR-55 names the re-lock as its only exception, a wider exception goes to the owner as a PRD ruling.

### M-14. Crypto buys and sells have no named shape or owner

- **Units:** the crypto account story (FR-21) vs the transfer story (FR-26).
- **ADs both obey:** AD-9, AD-13, the ownership table.
- **Divergence:** the ownership table retires `Investment` into crypto accounts but does not say whether a buy, a sell, and a fee paid in the asset are ledger transactions carrying a quantity and a COP amount or holdings rows owned by accounts, nor whether a buy paid from a savings account is a cross-currency transfer (FR-26) or two separate records. AD-9's cost basis and net worth then read different tables in two stories.
- **AD change:** the ownership table: ledger owns buys, sells, and fees as transactions on the crypto account carrying a quantity and a COP amount; a buy or sell against another of the owner's accounts is a transfer whose crypto side keeps its quantity; AD-9's cost basis reads only those.

### M-15. Post-write effect order and recursion

- **Units:** planning's fulfilment effect (two candidates raise a review item) vs review's close effect and alerts' effect.
- **ADs both obey:** AD-3 step 7, AD-34.
- **Divergence:** effects that write (planning raises a review item, import records reconciliation facts) may or may not trigger effects themselves, and their order is unstated; a void that reopens an occurrence and should close its occurrence item ends differently when review's effect runs before planning's.
- **AD change:** AD-3 step 7: effects run once, in a fixed named order (planning, import, review, alerts), each seeing the command's changes and those of the effects before it; an effect's own writes trigger no further effects.

### M-16. Export consistency and delivery

- **Units:** the export story (AD-29) vs the download route handler (AD-5) and Configuración's Exportar section (Cargando, then a download link).
- **ADs both obey:** AD-2, AD-4, AD-5, AD-29.
- **Divergence:** export reads every module's tables through their queries; read in separate transactions while Claude writes, the files disagree with each other (a transaction without its audit call). One story builds the files in a server action and stores them for the link; another streams them from the route handler. Where stored files would live and for how long is unstated, and so is whether several CSVs arrive as one archive (a new dependency under NFR-6) or one link per record type.
- **AD change:** AD-29: export reads every table in one repeatable-read transaction and is streamed by the guarded download route handler with `no-store`, never written to disk, and the AD names one link per record type or the archive format.

## Low

### L-1. One spending function, three callers, one exclusion

- **Units:** the forecast story (FR-44 averages exclude transactions that fulfilled a recurring event, a subscription, or an installment) vs the budget and spending report stories.
- **ADs both obey:** AD-14.
- **Divergence:** AD-14 makes one function serve the report, the budget actual, and the forecast's averages; a forecast story that adds its exclusion inside the function removes fulfilled subscriptions from budget actuals.
- **AD change:** AD-14: the function takes an exclusion set; the budget and the report pass none.

### L-2. Where a linked USD card's combined minimum lives

- **Units:** the reconciliation story (one statement entry per account) vs the payment plan story (one line for the pair, FR-39).
- **ADs both obey:** AD-11, AD-13.
- **Divergence:** AD-13 lets "a statement entry" carry one combined minimum for the pair without saying whose entry; one story stores it on the COP card's entry, another on both, and the plan counts it once or twice.
- **AD change:** AD-13: the combined minimum sits on the COP card's entry only, and the USD side's entry carries none.

### L-3. "Per-account allowances" beside the global allowance

- **Units:** the Cuenta story vs the statement expected job.
- **ADs both obey:** the ownership table, AD-15.
- **Divergence:** accounts owns "per-account allowances" while settings owns "the statement expected allowance", and the PRD names one allowance (A-12); a Cuenta story adds a per-account field the job never reads.
- **AD change:** the ownership table drops "per-account allowances" or names what they are.

### L-4. Revocation and the token endpoint

- **Units:** the revoke story (the connection module's grant row) vs the token endpoint (better-auth's tables).
- **ADs both obey:** AD-3, AD-16, AD-17.
- **Divergence:** tool calls are refused by the grant re-check after a revoke, and the spine must say that the revoke also ends the refresh token family so the token endpoint refuses a revoked grant (FR-51, NFR-5).
- **AD change:** AD-17: one revoke command ends the grant row and its refresh token family together, and the token endpoint refuses a revoked grant (FR-51, NFR-5).

### L-5. Holiday override re-shift: "still computed" against "future"

- **Units:** the Festivos story (FR-41) vs the occurrence story (AD-34).
- **ADs both obey:** AD-8, AD-34.
- **Divergence:** AD-34 re-shifts "only occurrences still computed", which includes one whose date passed while its A-11 window is open; FR-41 re-shifts "only future occurrences".
- **AD change:** AD-34: an override re-shifts computed occurrences dated after today only.

### L-6. The statement expected alert at the flip

- **Units:** the Release 1 statement expected job vs the Release 2 alert story.
- **ADs both obey:** AD-15, AD-25.
- **Divergence:** the alert can be queued by the same job when it raises the item, or by a new job reading open items; under the second, the flip alerts on every item already open.
- **AD change:** AD-15: the statement expected job queues the alert in the same `runWrite` as the item, from Release 2, for items raised after the flip.

### L-7. FR-64's alert sequenced before the outbox exists

- **Units:** the skeleton story (AD-33 step 2 lists FR-64) vs the packaging story (step 4: outbox, email channel, alert list).
- **ADs both obey:** AD-16, AD-33.
- **Divergence:** step 2's story either builds an outbox early or ships FR-64 without its always-on alert.
- **AD change:** AD-33: FR-64's counting lands in step 2 and its alert in step 4.

## AD contradictions

| ADs | Where they conflict | Finding |
| --- | --- | --- |
| AD-28 step 5 vs AD-31 and AD-19 | rollback on `/health` against `/health`'s alarm conditions and the connection switch | C-1 |
| AD-7 vs AD-34 | any live reference blocks an undo of a create against an undo that reopens the occurrence | C-2 |
| AD-1 vs AD-2 and AD-3 step 7 | no undrawn arrow against required module-to-module calls and effect registration | H-1 |
| AD-3 vs AD-17 | when a grant's last use advances against the 30-day unused refusal (NFR-5) | H-4 |
| AD-20 (with AD-27) | Tailwind sources exclude old trees against a blocking source test over all of `app/` and `components/` | H-11 |
| AD-18 vs AD-9 | no tool reads the audit log against metrics and write counts computed from it | H-12 |
| AD-26 vs AD-33 | no local sign-in fallback against enrolment through a port forward | H-15 |
| AD-15 vs AD-34 | a fixed addendum job list against an added missed-occurrence job | H-16 |
| AD-3 and AD-16 vs AD-15 | attempts written outside `runWrite` against alerts queued only inside it | H-17 |
| AD-29 vs AD-30 | the worker's restore check needs the auth secret against per-service secrets | M-3 |
