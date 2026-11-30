# Reviewer gate triage: Cuatro Finance architecture spine

**Verdict:** the spine passes the gate once the owner rules the 14 OWNER items and the AUTOFIX list lands; no change reopens a ruling, eight correct a fact under one (marked "Ruling note"), and every critical and high finding is carried below. Counts: AUTOFIX 160, OWNER 14, REJECT 11, deferred 11 (from 267 findings: 9 critical, 67 high, 110 medium, 81 low).

Inputs: `ARCHITECTURE-SPINE.md` (546 lines, 34 ADs), `.memlog.md` (70 lines), and the ten reviews in this folder, read in full on 2026-11-29; PRD FR-7, FR-10, FR-15, FR-54, FR-55, NFR-9, NFR-13, A-12, and addendum 3.6 read to check claims. Source ids use each review's own: rubric (H1, M1, L1), currency (H1), adversarial (C-1, H-1, M-1, L-1), security (H-1), data integrity (DI-C1), compliance (H-1), operations (OPS-C1), accessibility (A11Y-H1), simplicity (S-H1), edge cases (C1, H1, M1, L1). Each paste text is written for the spine's Rule register; "Add" appends to the named AD's Rule, "Replace" swaps the named clause.

## OWNER items

**1. T-1 (high). The hand edit of memlog line 17.** Sources: compliance H-1.
- Options: (a) the owner hand-edits line 17 before the first commit (the file is untracked, so no history holds it yet), keeping only the precedent line 22 relies on; (b) leave it as written.
- Recommendation: (a), with the compliance review's replacement text, and an appended memlog event line saying the owner edited line 17 by hand:
> - (constraint) Ecosystem precedent read from cuatro-portfolio ops records (2026-11-28): one shared estate VPS behind the estate's Cloudflare zone, one shared PostgreSQL and one backup path for every consumer, builds in GitHub Actions pushed to GHCR. The target topology drew finance on the estate VPS, but it was never placed.

**2. T-2 (low). A free heartbeat check after each verified backup.** Sources: operations OPS-L1; memlog line 18 (Healthchecks.io free plan has heartbeats with email).
- Options: (a) adopt Healthchecks.io now, as the Deferred entry's own revisit names; (b) keep it deferred, so every backup signal stays the host's report about itself.
- Recommendation: (a). It is one HTTP call, free (NFR-12), and the only backup signal that does not come from the host. Paste into AD-29, add a Stack row "Healthchecks.io | free plan, one check", the ping URL to AD-30's worker set, and drop the Deferred heartbeat entry:
> After each verified upload the worker pings a Healthchecks.io free check whose 26-hour grace emails the owner on a missed ping, an alert path apart from the host's own report.

**3. T-3 (high). The simplicity proposal to drop the field encryption module.** Sources: simplicity S-H1; rubric M13 (part); security L-5.
- Facts: addendum 3.6 says field encryption "stays available for any stored secret, though the MVP plans none"; FR-7 requires that decryption rejects a value whose tag is not full length; better-auth encrypts the stored TOTP secret with the auth secret.
- Options: (a) keep the module, its key in the config module and the restore set, as written; (b) cut `lib/crypto`, its key, and its restore-set entry, FR-7 binding only the TOTP secret, which departs from addendum 3.6; (c) keep the module and its FR-7 test with security L-5's parameters, but provision no production key, variable, or restore-set entry until a field uses it.
- Recommendation: (c). It honours addendum 3.6 and drops a production secret that no stored value needs, which also shrinks the restore set. Paste, replacing AD-30's field encryption sentence:
> `lib/crypto` stays available with no MVP field (addendum 3.6): an authenticated cipher with a random nonce per value, associated data binding table, column, and record id, and a key id stored with each value, decrypting only values whose tag is full length (FR-7). Its production key, config variable, and restore-set entry arrive with the first field that uses it, an AD change that also fixes that field's export form; until then FR-7's test also covers the stored TOTP secret.

**4. T-4 (medium). The simplicity proposal to replace date-holidays with a hand-kept table.** Sources: simplicity S-M7.
- Options: (a) keep `date-holidays` 3.39.2; (b) a rule table of fixed, Monday-moved, and Easter-relative dates in `lib/core`.
- Recommendation: REJECT the proposal, keep (a). The addendum's verified choice already encodes Colombian holiday law, the 2026 holiday included; NFR-10's fixture against Ley 51 de 1983 runs either way, and FR-41's overrides cover any gap. The Stack row still gains currency L4's note (T-167).

**5. T-5 (critical). The concurrency model of `runWrite`.** Sources: data integrity DI-C1, DI-L8; security H-3; rubric H3; adversarial H-6; edge cases H6, H13.
- Options: (a) SERIALIZABLE for every `runWrite`, retrying the whole command up to three times on a serialization failure or deadlock; (b) READ COMMITTED with explicit locks: targets and parent records locked `FOR UPDATE` or `FOR SHARE`, per-account transaction advisory locks in account id order for predicate checks (likely duplicate, match, reconciliation), the grant row locked for counts. Both keep T-29's database constraints and T-28's conditional update.
- Recommendation: (a). It covers predicate reads that row locks miss, without each story choosing its locks; (b) is the named fallback if NFR-9's run shows retries too often. Paste into AD-3:
> `runWrite` runs each command in a SERIALIZABLE transaction and retries the whole command, its version checks and effects included, up to three times on a serialization failure or deadlock (SQLSTATE 40001 or 40P01), keeping the call's instant and one-use key across retries, and returns `conflict` past that bound.

**6. T-6 (high). What the migration gate covers.** Sources: rubric H7; security M-13; adversarial H-10 (part); simplicity S-M4.
- Facts: FR-15 requires "a manual restore check passes before any migration that touches auth or money tables".
- Options: (a) each migration declares the tables it touches in a fixed header, a repository list names the auth and money tables, and CI fails a migration whose SQL names a listed table without the header; (b) every pending migration counts as touching money tables (no mark, no list), and only an `auth_` table in its SQL adds the FR-63 drill condition. Simplicity's variant where the deploy runs the restore check itself is rejected (T-175).
- Recommendation: (b). Nearly every owned table holds an amount or an input a figure rests on, so the list would name almost all of them; nothing can be left unmarked, and the monthly rebuilds carry no migration, so they stay unattended. Paste, replacing AD-28 step 3:
> 3. refuses any pending migration unless a manual restore check passed after the previous migration, on a backup taken after it (FR-15), and refuses one whose SQL names an `auth_` table unless the drill log records an FR-63 pass after the previous auth migration; CI and the gate find those by the `auth_` prefix the conventions fix;

**7. T-7 (medium). Whether the app verifies that Access ran.** Sources: security M-14.
- Options: (a) on every path outside the Bypass set the app verifies Cloudflare's Access assertion and refuses a request without a valid one, which makes fetching the team's signing keys the app's second outbound call; (b) no in-app check, with detection only: exact Bypass paths and a self-check that a protected path answers the Access challenge. The detection half applies under either option (T-104, T-144).
- Recommendation: (a). Access is the trust boundary for sign-in, consent, and every screen (decision 7, FR-6), and FR-64's per-account limit rests on it; a check at the boundary beats detection within the hour. Paste into AD-19, and change AD-15's outbound sentence to name two calls:
> On every path outside the Bypass set the app verifies Cloudflare's Access assertion (signature against the team's signing keys, the team's issuer, the application's audience) and refuses a request without a valid one; the app fetches and caches those keys, its second outbound call (AD-15).

**8. T-8 (medium). Where NFR-9's Lighthouse scores run.** Sources: simplicity S-M6; rubric L9; currency M6 (runner row).
- Facts: NFR-9 measures server time "on the target host" with host size and fixture recorded, plus Lighthouse desktop scores on the dashboard and the feed (performance 90, accessibility 100); it names no CI gate.
- Options: (a) keep Lighthouse as a blocking CI gate and add its runner to the Stack; (b) one host script per release and at the 15.000-transaction mark records the p95 times and both scores in the release record; CI keeps axe.
- Recommendation: (b). A shared runner's performance score varies between runs, and NFR-9 is a host measurement. Paste, replacing AD-27's Lighthouse bullet:
> NFR-9 runs as one script under `ops/` on the host at each release and at the 15.000-transaction mark, recording the p95 server times, both Lighthouse scores on Resumen and Movimientos, the host size, and the fixture kind in `ops/release-record.md`; CI carries no Lighthouse gate, and axe holds the accessibility rules.

**9. T-9 (high). How the `cloudflared` version advances.** Sources: rubric H8; currency H3; operations OPS-M12; simplicity S-M5 (part).
- Facts: NFR-13 rebuilds every service from its patched base at least monthly; `cloudflared` publishes exact versions or `latest`, no major or Debian tag; Cloudflare supports a release for one year; a re-pull of an exact tag fetches nothing new.
- Options: (a) `latest`, re-pulled monthly through the readiness wait and digest rollback (meets monthly; breaks AD-32's no floating tag rule and NFR-6's 7-day rule); (b) an exact pin moved by an owner-reviewed commit at least every 6 months and after a fixable Trivy finding in it, with a scheduled check failing at 9 months, recorded as NFR-13's one named exception; (c) an owner-reviewed bump every month (holds only while the owner is present). An unattended commit by a workflow is rejected (T-177).
- Recommendation: (b), with the exception recorded as a PRD memlog line. Paste into AD-32:
> `cloudflared` keeps an exact pin, the newest release older than 7 days, moved by an owner-reviewed commit at least every 6 months and after a fixable Trivy finding in it; a scheduled check fails, emailing the owner, when the pinned release is more than 9 months old. This is NFR-13's one named exception, for an image the app neither builds nor can rebuild.

**10. T-10 (high). Which calls count toward the write limit.** Sources: adversarial M-10; edge cases H13 (part).
- Facts: FR-54 bounds "write calls" (100 an hour, 500 a day); the Block 2 item 8 ruling says "writes are counted".
- Options: (a) every write tool call that passes the scope and grant checks counts, a call the limit refuses never counts (an acknowledged capture costs two calls); (b) only calls that applied a change count.
- Recommendation: (a), the literal FR-54, which also bounds how many writes any client can attempt; 100 an hour leaves room for FR-56's two-call pattern, and excluding limit refusals keeps the daily count from draining inside one hour. Paste into AD-17:
> Every write tool call that passes the scope and grant checks counts toward the hourly and daily limits, and a call the limit refuses never counts (FR-54); the alert list's daily counts and the digest count applied writes.

**11. T-11 (medium). Undo of writes a job derives.** Sources: adversarial M-13; data integrity DI-L3 (part).
- Facts: FR-55 lets the owner undo any logged write "except a rate re-lock on its own".
- Options: (a) widen the exception: a first rate lock, an official TRM replacing a manual one with its re-locks, a missed mark, and a statement expected item are never undone on their own; (b) keep them undoable and record a hold per subject so the next run does not derive them again; (c) undoable with no hold, so the next run re-derives them.
- Recommendation: (a), recorded as a PRD memlog line. Paste into AD-7:
> Writes a job derives from state (a first rate lock, an official TRM replacing a manual one with its re-locks, a missed mark, a statement expected item) are never undone on their own, like FR-55's rate re-lock, and show no Deshacer.

**12. T-12 (high). A transfer link a later write made, as a blocking reference.** Sources: data integrity DI-H4; adversarial C-2 (part).
- Facts: FR-55 refuses undoing a create while live records reference it, listing transactions on an account, transactions, rules, or budgets in a category, contributions to a goal, and fulfilled occurrences; FR-25 voids both sides when either is voided.
- Options: (a) add the link to the list: undoing a create that a later write linked as a transfer side is refused, naming the linking write; (b) the undo releases the link, the other side returning to unlinked with its row still consumed, which departs from FR-25.
- Recommendation: (a), recorded as a PRD memlog line; it keeps FR-25 and FR-28's one-to-one clearing. Paste into AD-7, after T-49's list:
> A transfer link a later write made to a record is a live reference: undoing that record's create, an import's included, is refused naming the linking write, which the owner undoes first; FR-55's import exception stays for links the undone write made itself, and a generated side is created by its linking write.

**13. T-13 (low). Formula characters in exported text.** Sources: security L-3.
- Facts: FR-15 says "the export writes stored values exactly".
- Options: (a) export text exactly and warn on the export screen and in the README; (b) one documented, reversible escape on text cells only, amounts and dates exact.
- Recommendation: (b), recorded as a PRD memlog line that the escape is not a change of value. Paste into AD-29:
> A text cell that begins with `=`, `+`, `-`, `@`, a tab, or a carriage return is written with one leading apostrophe, a reversible rule the README documents; amounts and dates stay exact (FR-15).

**14. T-14 (high). Paging while a sort key is edited.** Sources: edge cases H5; security M-12 (part).
- Facts: FR-10 returns each transaction at most once in a pass and every transaction that existed for the whole pass exactly once; keyset over (date, id) repeats or skips a row whose date moves past the cursor.
- Options: (a) every list keeps its sort key; the pass's start instant rides in the cursor, later pages leave out rows whose sort key changed after it, and the response says rows moved (an edited row can then miss FR-10's "exactly once"); (b) tool lists page by creation instant plus id, which no edit changes, so FR-10 holds exactly for Claude's passes, and screens use (a); (c) snapshot passes read as of the start through the audit log (exact everywhere, heavy).
- Recommendation: (b). Paste into AD-12 (T-71 adds the cursor rules that hold under any option):
> Tool lists page by keyset over the creation instant plus the record id, which no edit changes, so a pass returns each transaction exactly once (FR-10). Screens page by their sort key plus the id; the address carries the pass's start instant, later pages leave out rows whose sort key changed after it, and the result-line says some rows moved.

## AUTOFIX changes

### Inherited Invariants

**T-15** AUTOFIX, high. Sources: accessibility A11Y-H1 (row part). Replace the AD-19 row's "Binds here":
> The accessibility floor is asserted, not claimed: F-1 to F-12 run each release on every screen it ships (DESIGN.md Recorded departures), automated where AD-27 maps them and by hand for the rest; opacity never expresses state.

**T-16** AUTOFIX, medium. Sources: rubric M1. Replace the AD-16 row's first clause, and add to AD-32:
> No unattended dependency automation in a repository lacking a real test suite (the parent's condition); adoption and every contract update are explicit commits the owner reviews before pushing to `main`, the review date named in the release record (FR-58).

> A base rebuild changes no dependency version and makes no commit, so it sits outside inherited AD-16.

**T-17** AUTOFIX, medium. Sources: rubric M2, M3; currency L9. Add rows, and replace the "Not inherited" sentence:
> | AD-5, AD-18 | same | The Registry entry declares `demo: none` and its `status`; the owner chooses `live` knowing that every path outside the Bypass set answers the Access login, which parent AD-18's scheduled check reads (the owner's external work) |
> | AD-11 | same | Sessions are host-only: neither the app's cookies nor Access's carry a zone-wide domain |
> | AD-17(b) | same | No zone rule or AI traffic policy that blocks or challenges by user agent applies to the Bypass paths (AD-19) |

> Not inherited, because finance runs on its own host: the estate box ADs AD-7 to AD-10 and AD-23, and AD-26, whose intent for the origin leg the tunnel meets by encrypting that leg. AD-23's expand-first migrations are adopted locally in AD-28, and AD-13's demo contract waits for the returning demo (Deferred).

### Design Paradigm and AD-1

**T-18** AUTOFIX, high. Sources: rubric H1; adversarial H-1; simplicity S-H2, S-L6. Conflict: rubric and adversarial draw the missing arrows; simplicity replaces the arrow rule with a short list of forbidden edges. Resolved: keep "an arrow that is not drawn is forbidden", complete the diagram (screens, tools, and jobs to the domain core; feature modules to feature modules; the data layer to the domain core and to the cross-cutting services), and let the lint rule be the per-tree allowlist it implies. Add to Rule:
> Entry adapters import from the domain core only its errors, strings, dates, and money formatters. A feature module imports another module's public commands and queries only, never its repositories, and the lint rule refuses import cycles between modules; a dependency the other way goes through a post-write effect (AD-3). `lib/db` imports the domain core and the cross-cutting services, never a feature module, and a module query that only forwards to its repository re-exports it.

**T-19** AUTOFIX, medium. Sources: simplicity S-M2; rubric H1 (the `lib/auth` arrows). Conflict: rubric draws `lib/auth` to the access and connection modules; simplicity folds `lib/auth` into `lib/access`. Resolved: fold, since the guard then has one home and a cross-cutting service never imports a module. In the paradigm table the cross-cutting row becomes `lib/config`, `lib/log`, `lib/crypto`; replace AD-1's Prisma exception:
> `lib/db/` is the only tree that imports Prisma client values from `generated/prisma`, apart from `lib/access`, which holds the better-auth server instance and the one guard (AD-4) and hands that client to better-auth's adapter; everything else may use `import type` only.

**T-20** AUTOFIX, medium. Sources: security M-12. Add:
> Lint refuses the unsafe raw query methods, raw SQL uses only the parameterized template form, text filters escape pattern wildcards, and each list's sort keys come from a fixed allowlist.

**T-21** AUTOFIX, low. Sources: rubric L10. Add:
> Today's browser auth client and the JSON API's auth helper leave with the old screens, the class-name helper with `clsx` leaves with the last screen using it, and the date grouping helper moves into `lib/core`'s date module.

**T-22** AUTOFIX, low. Sources: simplicity S-L5. Drop `reports` from the feature module list; replace AD-14's "`lib/compute` assembles their inputs in force" with:
> `lib/compute` assembles the inputs in force for every computation and report (FR-13, FR-45 to FR-47).

### AD-2

**T-23** AUTOFIX, high. Sources: adversarial H-14; rubric M9. Add:
> Global reference tables carry no `owner_id` and are marked in the ownership table: TRMs, asset prices, UVR values, job state, the outbox, and backup records. The category and rule seed is a list a migration may hold as data, and the provisioning command applies it to the new owner in the owner's first write (FR-30). A job's actor names the owner it acts for, and its owner-scoped queries take scope from that actor (AD-15).

### AD-3

**T-24** AUTOFIX, critical. Sources: adversarial C-3, H-1 (registration), M-15; rubric H2; simplicity S-M1; data integrity DI-H2. Conflict: adversarial C-3 never restores effect changes and re-runs the effects; DI-H2 restores some of them from the audit. Resolved: C-3's rule with DI-H2's idempotency, which converges without a per-effect class (T-50 carries the undo side). Ruling note: Block 6 items 6 to 10 keep each effect its owning module's code, run in the same transaction. Add to step 7:
> One list in the module layer names every post-write effect in a fixed order (planning, import, review, alerts); each process installs it into `runWrite` at startup, `runWrite` refuses to run before it is set, and a test asserts that the app, the MCP route, and the worker see the same list. Effects run once per write call, each seeing the command's changes and those of the effects before it; an effect's own writes run no further effects, and a command an effect calls shares the write call id and actor. Effect changes are audit changes of the triggering write call, marked as effect changes. Every effect is idempotent: it computes the target state from the records and writes only the difference.

**T-25** AUTOFIX, high. Sources: data integrity DI-H3. Replace import's clause in step 7:
> import refreshes, for every account the write touched (both sides of a transfer), each statement whose closing date is on or after the earliest old or new placement date of a changed transaction (a cleared one placed by its row's date, any other by its own), every statement of the account when an opening value, an adjustment, or its confirmation state changes, and a statement whose entry is confirmed, rejected, or either undone. The facts are re-derived on each refresh: the first reconciled time (kept once set), the write that last moved a reconciled statement off zero, and when it last returned to zero, from which Sin conciliar and reconciled again derive (FR-29).

**T-26** AUTOFIX, high. Sources: adversarial H-17; rubric M8; security M-1 (part). Replace the attempt exception, leaving better-auth's adapter as the one write outside `runWrite`, and add the two actor kinds to step 1:
> The access module's attempt command runs through `runWrite` under a system actor keyed by source, in its own transaction before any credential is checked, so a refused attempt keeps its count and alerts' effect queues the always-on alert (FR-64). A provisioning actor is accepted only by the provisioning and TOTP recovery commands, each audited like any write.

**T-27** AUTOFIX, high. Sources: adversarial H-5; edge cases H6; data integrity DI-L1 (key part). Conflict: edge H6 offers recording the key on a final refusal or a fresh key per response. Resolved: a fresh key per result, so no refusal ever replays (the other variant is T-184). Ruling note: Block 1 item 3's reused-key refusal stands. Replace step 2:
> 2. for a screen submission, inserts its one-use key first under a unique constraint, so a concurrent duplicate waits and then returns the first one's stored outcome; the key is kept only with an applied write, so a refusal leaves it free and a repeated refusal is recomputed. Every server action result, success or refusal, carries a freshly minted key and the target's current version, which the form adopts (AD-5);

**T-28** AUTOFIX, high. Sources: data integrity DI-C1 (update form); rubric H3; security H-3. Add to step 5 (holds under either T-5 option):
> Steps 4 and 5 are one conditional update carrying the owner scope and the version, and zero rows updated is told apart as `not_found` or `conflict` by one scoped read in the same transaction; the audit's before values come from that transaction's read.

**T-29** AUTOFIX, high. Sources: data integrity DI-H1; security H-3; rubric H3; adversarial H-6. Add:
> Migrations carry these constraints in their SQL where Prisma's schema cannot: a unique one-use key on audit calls; a partial unique index on an account's staged import batch (FR-27); a partial unique index on a consumed row's cleared transaction (FR-28); a transfer with two non-null, distinct, unique side columns (FR-26); an exclusion constraint so no date falls in two TRM rows in force (R-2); a unique alert natural key (AD-15); a unique stored occurrence per event and anchor date (AD-34); a CHECK at A-14's bound on every `*_centavos` column; and at most one owner row. Job advisory locks are transaction-scoped or held on one dedicated connection.

**T-30** AUTOFIX, high. Sources: security M-2; data integrity DI-L1; the known resolution on last use. Replace AD-3's last sentence:
> A refusal rolls back the command's transaction, then its audit call (code, actor, tool or command, time) and any attempt count commit in a second transaction. Every tool call whose token validated, a read or a refusal included, writes its audit call, and its grant's last use only when its re-check accepted it (AD-17). A request that fails token validation writes nothing and answers 401 with the resource metadata challenge.

**T-31** AUTOFIX, high. Sources: adversarial H-3. Add:
> A record's version covers only the fields its commands' callers edit; bookkeeping fields (a grant's last use, reconciliation facts, effect state) live outside it and never advance it.

**T-32** AUTOFIX, medium. Sources: security M-6; data integrity DI-H1 (audit part). Add:
> The runtime database role holds only INSERT and SELECT on audit calls and changes, and migrations run under a separate role whose credential only the migration step reads (AD-30). Every security event (sign-in result, password or TOTP change, backup code regeneration, consent, token issue and refresh, grant issue, revoke, and lapse) writes an append-only entry the owner reads with the audit log (FR-55, NFR-7). The provisioning and TOTP recovery commands each write such an entry, raise the always-on alert (FR-64), and end every session and grant. Audit inputs hold the validated arguments only, never headers, tokens, or codes.

**T-33** AUTOFIX, high. Sources: edge cases H4; data integrity DI-L2. Add:
> `runWrite` reads the clock once per write call, keeps that instant across retries, stores it as the audit time, and passes it to the command, its effects, the write limit count, and R-13's relative words; a job's write takes its period's instant. Every boundary rule (budget freeze, limit window, Bogotá day) is judged at that one instant.

**T-34** AUTOFIX, medium. Sources: data integrity DI-M5. Add to step 6:
> Each audit change on a transaction also records its account and its placement date before and after (its row's date when cleared, its own otherwise), whatever fields changed, and AD-9's statement period query reads them.

**T-35** AUTOFIX, low. Sources: data integrity DI-L5. Add to step 6:
> Audit values are stored in each column's canonical text (the money layer's exact string at the column's scale, ISO dates), and undo's refusal check compares that form.

**T-36** AUTOFIX, medium. Sources: edge cases M12. Replace step 1's "or from the session or grant that staged an import batch":
> the caller who confirms an import batch is that write's actor, and the batch records who staged it as provenance; the owner may confirm or discard a batch whose stager was since revoked or has lapsed.

**T-37** AUTOFIX, low. Sources: data integrity DI-L8; rubric H3 (time limit). Add:
> `runWrite` sets its transaction time limit from NFR-9's measured worst case of the import confirmation and the range undo, and an integration test confirms a 5.000-row batch within it.

### AD-4

**T-38** AUTOFIX, high. Sources: accessibility A11Y-H3; edge cases M9; security L-1, M-7 (session lifetime). Replace "idle at most 30 minutes (the window slides on each authenticated request)" and the deadline sentences:
> The idle window is better-auth's session expiry of 30 minutes with `updateAge` 0, slid only by a navigation, a form post, or the keep-alive (link prefetch is off on signed-in screens), and the guard refuses a session older than 24 hours from its creation (NFR-4). Every response that slides it carries the remaining seconds, which the shell posts on the same `BroadcastChannel`; each tab reschedules its warning and closes one already open. On `visibilitychange`, `pageshow`, and every timer, the shell compares elapsed time and goes to Iniciar sesión once the deadline has passed. The idle dialog's `cancel` event runs the same keep-alive as Seguir conectado.

Checks (into AD-27): an integration test that a request at minute 29 keeps the session past minute 30, and a journey step under Playwright's clock that opens the warning, asserts focus on Seguir conectado, presses Escape, and asserts the keep-alive call and a later deadline.

**T-39** AUTOFIX, medium. Sources: rubric M10. Add:
> Signed-in routes render dynamically; no framework cache (`use cache`, `unstable_cache`, static rendering, Cache Components) holds owner data, and AD-9's revisit cache stays the only cache.

**T-40** AUTOFIX, low. Sources: security L-2 (return address). Replace "only a same-origin path is accepted as that address":
> the return address is accepted only when it starts with one `/` not followed by `/` or `\`.

### AD-5

**T-41** AUTOFIX, medium. Sources: compliance M-1. Replace the Prevents clause about the JSON API with "a second API beside the tools, with its own rules", and the Rule sentence that names its path with:
> The old JSON API retires with the old screens.

**T-42** AUTOFIX, high. Sources: accessibility A11Y-H2. Add:
> One shell hook keyed on the address runs after every navigation, document load or client: it closes the menu dialog, then focuses the outcome line (the result-line, or the status-line a create's redirect carries) or the h1, each with `tabindex="-1"`, and otherwise resets focus to the document start so the skip link comes next. The document title names the screen, so the framework's route announcer reads it first, and the manual pass records what a Spanish voice speaks. A journey assertion checks `document.activeElement` after each filter, paging, create, and navigation step.

**T-43** AUTOFIX, medium. Sources: edge cases M10 (part). Add:
> A server action response that is not the app's result shape, an Access login among them, is treated as an ended session and keeps the typed values (A4).

**T-44** AUTOFIX, low. Sources: edge cases L1 (body limit). Replace "The server action body limit sits above A-14's 10 MB plus form overhead":
> The server action body limit is 12.000.000 bytes, above A-14's 10.000.000 bytes plus form overhead.

### AD-6

**T-45** AUTOFIX, medium. Sources: adversarial M-6; data integrity DI-M1; edge cases M1. Ruling note: corrects a fact under Block 2 item 5 ("repeated with those codes acknowledged"), since FR-56 acknowledges each candidate by id. Replace "the same call repeated with those codes acknowledged applies it":
> an acknowledgement names each warning code and, where the warning lists candidates, every candidate id it covers; the repeat re-runs every check inside its `runWrite` and applies only when each warning found now is acknowledged by code and id, otherwise returning `needs_acknowledgement` with the new set.

**T-46** AUTOFIX, low. Sources: simplicity S-L1. Replace AD-6's last sentence:
> A request body that is not valid JSON gets a 400 with a reason (FR-10), asserted by one test per JSON route; app code parses only where a library's own answer fails that test.

### AD-7

**T-47** AUTOFIX, high. Sources: adversarial H-7. Add:
> Condition items (uncategorized, statement expected, awaiting split, unmatched Claude capture) are stored, closed by review's post-write effect when their condition stops holding, and reopened when it holds again. A decision item is resolved only by its subject module's command, which takes the item id and version and closes it through review's command in the same `runWrite`; a screen and a tool dispatch to that one command per type.

**T-48** AUTOFIX, high. Sources: adversarial H-2; simplicity S-H3. Conflict: adversarial gives every command an inverse in its owning module; simplicity applies one generic restore in the write path. Resolved: the generic restore by default, named inverses only where FR-55 gives special behaviour, plus simplicity's cross-record checks and adversarial's voided state. Add:
> Undo applies a write call's recorded before values through one generic restore in the write path, a named exception to AD-2 that runs inside `runWrite` with the version checks and effects. Commands FR-55 gives special undo behaviour declare a named inverse in their owning module: import confirmation, category merge, transfer create (both sides), FR-65 confirmation, R-2's USD re-lock, and the void with a likely duplicate. The generic restore runs the cross-record checks a command would (an archived account takes no new transaction, an account's currency never changes, a closed budget month is read-only). Every table a command can create carries a voided state that the active and in-force filters exclude (AD-10).

**T-49** AUTOFIX, critical. Sources: adversarial C-2; data integrity DI-L4 (with AD-34's T-153). Replace "and is refused only while live records reference it":
> and is refused only while a reference FR-55 lists holds (transactions on an account; transactions, rules, or budgets in a category; contributions to a goal; fulfilled occurrences of a recurring event, meaning references to the event), naming them. Every other reference to the voided record is released in the same `runWrite` by its owning module: the row posts as new after the acknowledgement, the occurrence reopens, the review item closes, the mark drops. Records created by one write call never block each other's undo.

**T-50** AUTOFIX, critical. Sources: adversarial C-3; data integrity DI-H2 (undo side). Add:
> An undo restores only the command's own changes, never restores, voids, or refusal-checks effect changes, and then runs the effects on the restored state, so occurrences reopen, reconciliation refreshes, and review's effect reopens an item it closed for a void once the subject is live again. Outbox rows and alerts are never undone; a sent alert stays sent and its natural key stops a repeat.

**T-51** AUTOFIX, medium. Sources: data integrity DI-M2; edge cases H7, M3. Replace "a listed record that changes supersedes the preview, which lists again" and the range undo sentence:
> A preview, single or range, is computed by running the undos newest first in a transaction that rolls back, each against the state the previous one left: a write an earlier step undoes stops blocking, and a skipped newer write still blocks an older write to the same field. The confirm recomputes that list inside its own `runWrite` and applies only when it equals the confirmed preview (records, values, skips, causes); otherwise the preview is superseded and the fresh one returns in the same response, with Revocar beside it while the grant holds write scope (FR-51). A range undo covers one grant's write calls with at least one change over whole Bogotá calendar days up to the preview's instant, is one write call whose changes are their union, states both counts, and its preview pages by AD-12, keyed by write call time and record id.

**T-52** AUTOFIX, medium. Sources: adversarial M-2. Replace "the merge is one write call whose changes the undo restores":
> the merge rewrites through the owners' commands in one write call (ledger re-files transactions, planning sums limits per month, carried limits included, categorization re-targets rules), and the survivor id serves addresses, saved filters, and pickers only.

**T-53** AUTOFIX, low. Sources: data integrity DI-L3 (rest), DI-L9. Add:
> An undo whose restored date has no TRM returns the transaction to `rate_pending` and queues the fetch (AD-15), and any undo that returns a voided record to live, an undo of an undone create included, runs the undo-a-void checks (FR-55). A job write refused with `conflict` re-reads and retries on its next run, recorded in job state.

### AD-8

**T-54** AUTOFIX, high. Sources: rubric H4. Add:
> Business dates are one branded `yyyy-mm-dd` string type in `lib/core`, converted to and from `DATE` columns only inside `lib/db` repositories; outside `lib/db` no JavaScript `Date` holds a `*_date` value, which a type check and a lint rule hold.

**T-55** AUTOFIX, high. Sources: edge cases H3. Add:
> No query reads the database clock for a date or casts an instant to a date: the date module passes each Bogotá day, hour, or month as a half-open UTC instant range, and every `*_at` comparison uses it. The connection's zone is set to UTC, and a CI test writing at 19:30 Bogotá fails whenever a cast slips in.

**T-56** AUTOFIX, high. Sources: adversarial H-8; edge cases H1 (payment due key), M5. Conflict: adversarial keys the payment due alert by liability and cycle, never the date; edge keys it by account, shifted due date, and stage. Resolved: liability, cycle (its anchor month), and stage, stable across overrides and shifts (T-81 fixes the key list). Replace AD-8's last sentence:
> One accounts query returns per liability and cycle the due date (the statement's printed date when in force, else the scheduled one), the minimum (the statement's when in force, else R-6's estimate), and the paid state, reading import's in-force entries through import's query; under `RELEASE=1` paid is FR-48's rule and under `RELEASE=2` planning's fulfilment supplies it inside the same query, and the Release 1 alert job and Release 2's occurrences read only that query. An occurrence or cycle belongs to its anchor month (the clamped, unshifted date) for identity, plan month, and keys, the shifted date only placing it; dated terms resolve on the anchor date, and A-9's 3 days count calendar days back from the shifted due date.

**T-57** AUTOFIX, medium. Sources: edge cases M15 (client and zoneless input). Add:
> Client code never derives a date or time from the browser's zone: the server renders defaults, and any client formatter passes `timeZone: 'America/Bogota'`. A timestamp without a zone or offset is refused under R-13 with `invalid_input` naming the format.

### AD-9

**T-58** AUTOFIX, medium. Sources: data integrity DI-M4. Add:
> The ledger module owns one balance query and one cleared balance query, each carrying the one transaction predicate and placement: not voided, not `awaiting_amount`, an adjustment only once in force and placed at the opening date, `rate_pending` at the latest TRM, and a cleared transaction placed by its row's date for the cleared balance and by its own date otherwise. Screens, compute, tools, reconciliation, and the backup manifest call them, and no other code sums transactions.

**T-59** AUTOFIX, medium. Sources: adversarial M-1. Remove "a transaction's source and entry path" from the list of audit log queries, and add:
> A transaction's source is a stored field set once by its create command from its actor and command (manual, a grant id, or an import batch id with who staged it); the feed's Fuente filter and every metric read it, and SM-2's four paths map from it.

**T-60** AUTOFIX, medium. Sources: adversarial M-8; edge cases M4. Ruling note: Block 1 item 6 ("stored per month and frozen at month close") stands; this fixes how. Replace the budget limit sentence:
> A budget limit row exists only for a category and month where the owner or Claude set or confirmed it, and the limit in force is the latest row on or before the month, computed on read (FR-33). A month closed at 00:00 Bogotá on the 1st is read-only to every command, undo included: such an undo is refused naming the close and listed as skipped in a range undo (FR-34).

**T-61** AUTOFIX, medium. Sources: data integrity DI-M6; edge cases M7 (zero quantity); security M-3 (zero quantity). Replace the crypto cost basis sentence's method:
> The cost chain orders events by date, then creation instant, then id, and carries quantity and total COP cost unrounded at the money layer's precision; a sell removes total cost times quantity sold over quantity held, and each shown figure rounds once. At zero quantity the remaining COP cost is realized and the average cost stays undefined until the next buy.

### AD-10

**T-62** AUTOFIX, critical. Sources: adversarial C-4. Add (the ownership table changes are T-170):
> An adjustment is a ledger transaction kind carrying FR-65's columns, read by every balance query through the in-force filter and left out of FR-29's pending list by kind; opening values (opening balance and date, starting debt, a crypto account's opening COP cost) are FR-65 rows the accounts module owns.

**T-63** AUTOFIX, high. Sources: adversarial H-13; data integrity DI-L10. Add:
> Every FR-65 input is a row in its owner's table with the same columns (provenance, confirmation state, the version of the in-force value at entry, who confirmed it and when), never a column on the account, and the one in-force predicate lives in `lib/db`, applied by every owner's query. Confirming targets the waiting input at the version the page read, as well as the in-force version it was entered against.

**T-64** AUTOFIX, medium. Sources: security M-5. Add:
> The strict schema of every command a grant may call excludes every kind and field FR-65 gates, so a grant reaches them only through the waiting-input command, and an account a grant creates with an opening balance stores that balance as waiting. `runWrite` refuses a grant actor without write scope for any command that changes a domain record, whatever the tool registration says (FR-54).

**T-65** AUTOFIX, medium. Sources: adversarial M-9. Add:
> For recurring events the active filter admits confirmed events only: proposed and dismissed events never project, fulfil, or alert (FR-42).

### AD-11

**T-66** AUTOFIX, high. Sources: data integrity DI-H5. Add:
> The confirm command re-runs the classifier for every staged row inside its own `runWrite` and applies only when each row's class and candidate equal what the preview showed; otherwise it changes nothing, stores the new classes, and returns the changed rows to be seen again (UX rule A8).

**T-67** AUTOFIX, high. Sources: data integrity DI-H6. Add:
> The match step also tests a staged row against the `awaiting_amount` sides on its account: same direction, a date inside A-5's window, and an implied rate within A-11's 5 percent of the TRM. Confirming that match gives the side the row's amount, ends `awaiting_amount`, stores the implied rate, and clears the side; two or more candidates go to review like any match.

**T-68** AUTOFIX, medium. Sources: data integrity DI-M3. Replace "A staged row takes exactly one of the PRD's four classes, tested in order: duplicate, match, near duplicate, new":
> The domain core's one classifier gives each staged row one outcome, tested in this order: duplicate; dated on or before the opening date (skipped and listed); later cuota link; match (generated and `awaiting_amount` sides included); transfer side link; near duplicate; new.

**T-69** AUTOFIX, medium. Sources: adversarial M-5. Add:
> A staged row stores its category with its basis (a rule id, or the actor who chose it), and ledger's create takes that pair; confirm re-evaluates rows the owner did not override, and a changed category is a changed outcome that refreshes the preview.

**T-70** AUTOFIX, low. Sources: edge cases L1, M8 (over-length description); security L-4 (parsers). Add:
> A-14's 10 MB is 10.000.000 bytes and its 5.000 rows are data rows inside the mapped table (5.000 accepted, 5.001 refused), and the same bounds hold for a staging call. Parsers bound the expanded size of a compressed format, evaluate no formulas, and follow no external references. A description longer than FR-52's 500 characters is stored whole and cut only in tool output, with a marker.

### AD-12

**T-71** AUTOFIX, medium. Sources: edge cases H5 (filter binding); security M-12 (cursor). Add:
> A cursor or address position binds its filters and sort, and used with others returns `invalid_input`; a decoded cursor is parsed under a strict schema and never carries owner scope, which always comes from the guard (AD-2).

### AD-13

**T-72** AUTOFIX, medium. Sources: rubric M11; data integrity DI-M7. Add:
> `lib/money` makes its own constructor with `Decimal.clone({ precision: 80, rounding: Decimal.ROUND_HALF_EVEN })`, and repositories convert every `NUMERIC` value to it by string at the `lib/db` boundary, so no Prisma Decimal reaches the money layer and no code calls arithmetic on one; a unit test asserts that a product needing more than 20 digits comes back exact.

**T-73** AUTOFIX, high. Sources: edge cases H10; adversarial M-11; security M-4. Replace the manual TRM clause after "(A-12)":
> TRM rows carry a validity date range under an exclusion constraint, so no date has two in force, and a manual TRM covers exactly one date. One rates command stores a fetched TRM for the daily job and the outbox drain alike and, in one `runWrite`, replaces every manual row its range covers (kept as superseded), re-locks their transactions, locks every `rate_pending` transaction in its range, and raises the review item (R-2, FR-20); a manual entry for a date an official row now covers returns `conflict`. The daily fetch succeeds when a stored TRM covers today's Bogotá date, whether or not a new row arrived. A fetched value is stored only when it parses under a strict schema, is positive, fits its column's precision and range, and lies within its source's stated band of the last good value; a value outside the band becomes a review item and re-locks nothing until the owner confirms it.

**T-74** AUTOFIX, medium. Sources: security M-3; edge cases M7; data integrity DI-M6 (overdraw), with adversarial L-2 folded in. Add:
> Each command schema states per amount field its sign and whether zero is allowed: a transaction amount is positive with a direction, and only fields the PRD makes signed are signed. A stored converted COP value (a USD transaction's lock or re-lock) is bounded by A-14: a write passing it is refused, and a re-lock that would pass it becomes a review item. An entered quantity at or above 10^15 or a price at or above 10^9 USD is refused (a fetched one fails its job visibly), a holding's COP value is checked against A-14 only when a buy or an opening value is entered, and a sell or fee that would leave the quantity negative at any point in the account's chain is refused, checked over the whole chain inside that write. A SQL aggregate over money reaches `lib/money` only as text or bigint, with a fixture at the bound times NFR-9's 20.000 rows, and a linked pair's combined minimum sits on the COP card's statement entry only.

**T-75** AUTOFIX, medium. Sources: data integrity DI-M8. Add:
> An account's currency and a crypto account's asset are set at creation and no command changes them, an asset's declared decimals never fall below the largest scale a stored quantity uses, and a transaction's account never changes.

**T-76** AUTOFIX, low. Sources: data integrity DI-L7; edge cases L4 (A-12 part). Add:
> `lib/money` holds one split function (parts rounded half-even, the residue on the last part, parts summing to the whole) that every divider calls; aggregates sum unrounded values and round once at output, and a transfer's spread is computed from its two stored amounts and the TRM, never from the implied rate rounded to 6 decimals. A-12's 3 days count Bogotá calendar days from the transaction date.

### AD-14

**T-77** AUTOFIX, medium. Sources: adversarial M-7; security L-4 (rules). Replace "the feed's text filter call the same functions (FR-24, FR-31)" with the first sentence, and add the second:
> the ledger's commands store the normalized description and notes in one column computed by the one normalization function, and the feed's text filter normalizes its input with the same function and matches with a plain `LIKE` on that column, wildcards escaped, with no folding in SQL (FR-24, FR-31). Rule conditions match normalized text literally and never compile stored text as a regular expression.

**T-78** AUTOFIX, low. Sources: adversarial L-1. Add:
> The spending function takes an exclusion set: the forecast passes FR-44's, and the budget and the report pass none.

### AD-15

**T-79** AUTOFIX, critical. Sources: edge cases C1; operations OPS-H6, OPS-H4; rubric M14; simplicity S-M3. Conflict: the reviews start the wait at 1 or 5 minutes and cap it at 1 hour, the period, or an attempt count. Resolved: doubling from 1 minute, capped at the smaller of 1 hour and the period, which bounds a failing fetch to a few dozen calls a day with no per-job cap. Replace "and every minute the runner starts each job whose current period has no success" with:
> and every minute the runner starts each job whose current period has no success, except that after a failed run the job waits before its next attempt: the wait doubles from 1 minute, capped at the smaller of 1 hour and its period, derives from the consecutive failure count job state holds, and resets on a success. The outbox drain keeps its one-minute cadence, and a row still unsent past its FR-48 bound (5 minutes for a new connected client, 1 hour for a scheduled alert) is a failed send that fails the drain job.

**T-80** AUTOFIX, high. Sources: adversarial H-16; edge cases H12 (in use), M6; rubric L12 (scan gate). Replace the job list sentence and the subscription scan clause:
> The job list in code is addendum 3.2's without the balance snapshot job, plus the missed-occurrence job (AD-34); each entry declares its period, its release, and one in-use predicate over the settings and the ledger (FR-23's UVR, the digest toggle, and for the subscription scan both `RELEASE=2` and six months of history). The runner, `/health`, and Estado del sistema read only that list and predicate, job state records when each job became in use, and a job's first period is the first that starts after that.

**T-81** AUTOFIX, high. Sources: edge cases H1; adversarial H-8 (key). Replace "Each alert carries a natural key (type, subject, and period or due date) that the alerts module never inserts twice":
> Each alert type fixes its natural key, which the alerts module never inserts twice: payment due, the liability, its cycle (AD-8), and the stage (ahead or on the day), the same in both releases; budget, the category, level, and budget month; write limit, the grant, window kind, and window start; a failed or stale backup or restore check, the job and the last success it refers to; attempts, the source or account and the lockout start (FR-64).

**T-82** AUTOFIX, high. Sources: edge cases H2. Add:
> Every scheduled job is level-triggered: it evaluates every subject due up to the end of its period whose key was never inserted and raises each alert once with its original date, and job state records the periods a run covered. The drain checks the subject again before sending: a paid due date, a fulfilled occurrence, or a closed item keeps its alert-list entry and sends no email.

**T-83** AUTOFIX, medium. Sources: edge cases M14; operations OPS-M1 (quota part). Add:
> Each send passes its outbox row id as the provider's idempotency key where the provider offers one; the drain counts sends per provider day and sends the always-on types first (a failed backup or restore check, attempts, a new connected client, a write limit, payment due), holding the rest, and a send refused for quota is a failed send.

**T-84** AUTOFIX, medium. Sources: adversarial M-12. Add (the ownership table moves send state, T-170):
> Send state lives only on the outbox row, and the alerts module and Alertas read it through ops' query.

**T-85** AUTOFIX, low. Sources: adversarial L-6; edge cases M6 (flip), L2. Replace the statement expected clause:
> the statement expected check runs from Release 1, and from Release 2 it queues its alert in the same `runWrite` as the item, for items raised after the flip only. The daily budget check evaluates the month of the day its period covers, so a month's last day is checked once after it ends.

**T-86** AUTOFIX, low. Sources: simplicity S-L4 (runtime); rubric L8. Add, and drop the runtime from the Deferred entry:
> The worker runs TypeScript through `tsx`, moved to dependencies, with no bundle step; the job runner story owns it and the image story follows.

### AD-16

**T-87** AUTOFIX, high. Sources: currency H1. Ruling note: dictated by Block 2 item 1 (exactly the two public metadata URLs). Replace "`none` in `token_endpoint_auth_methods_supported`":
> `token_endpoint_auth_methods_supported` exactly `["none"]`, set through the oauth-provider metadata override and asserted by the hourly self-check,

**T-88** AUTOFIX, medium. Sources: currency M1, M2; security M-8. Add:
> cimd's `fetchClientMetadataResource` is the Node entry's transport (`@better-auth/cimd/node`) under `metadataProfile: "mcp-2026-07-28"`: HTTPS only, no redirect, bounded size and time, failing closed, the document's `client_id` equal to its URL, and the document cached for a bounded time with `metadataRevalidationInterval` and `metadataStaleIfError` set so a transient refusal keeps a cached document. The hosted redirect matches exactly; a loopback redirect matches only scheme `http`, host exactly `localhost` or `127.0.0.1`, any port, and the document's exact path. A request without an S256 challenge is refused, authorization codes are single use, expire within 10 minutes, and are stored only as hashes like refresh tokens, and the client's display name comes from the app's two-entry allowlist, never from fetched text. FR-50's recorded check includes both metadata fetches from the production host.

**T-89** AUTOFIX, medium. Sources: security M-1, L-6 (TOTP skew); adversarial H-15 (source part). Conflict: adversarial records one fixed source for a request without the connecting-address header; security refuses it in production. Resolved: refused in production, one fixed source in development and CI (FR-64). Ruling note: completes Block 2 item 10 (the source is "the client address the trusted proxy reports") with the rule for a request that reports none. Add:
> Each attempt is one atomic insert and count over `*_at` instants in a sliding window, taken before the password or code is checked, so a refused attempt never evaluates the credential (AD-3). Only paths behind Access (sign-in, TOTP, authorize, consent) count toward the per-account limit, and token endpoint failures count per source only. In production a request without the connecting-address header is refused and no client-supplied forwarding header is read; development and CI record one fixed local source, still counted per account. A TOTP code accepted once is refused again within its window, at most one step of skew is accepted either side, and a backup code is consumed in one conditional statement.

**T-90** AUTOFIX, medium. Sources: security M-7. Add:
> The app serves an explicit list of better-auth paths, every other one disabled; TOTP can be moved (FR-63) but never turned off, and the two-factor plugin's trusted-device skip is off, so every sign-in asks for TOTP (FR-2). A credential change needs the current password and a TOTP code entered within the last 5 minutes, and a password change or TOTP move ends every other session. Cookies are `Secure`, `HttpOnly`, `SameSite=Lax` or stricter, and host-only; trusted origins are exactly the public origin, and server actions accept no other origin.

**T-91** AUTOFIX, medium. Sources: security M-9 (the parts needing no new UX string). Add:
> An authorization request older than 10 minutes is refused before sign-in, and the new-connection alert (FR-51) names the grant by its connection time and links to its revocation on Conexiones y registro.

**T-92** AUTOFIX, low. Sources: security L-7. Add:
> The provisioning and TOTP recovery commands read secrets from an interactive prompt, never arguments or the environment, and log nothing; provisioning refuses when an owner exists.

**T-93** AUTOFIX, low. Sources: compliance L-1. Replace the Prevents clause that begins "attempt counts":
> attempt limits that do not survive a restart or that count against a source the app cannot trust (FR-64).

**T-94** AUTOFIX, low. Sources: accessibility A11Y-L3; rubric L2 and simplicity S-L8 (restatement). Conflict: rubric and simplicity cut the code field's details to a UX pointer; accessibility adds attributes. Resolved: keep the cross-story invariant (both code kinds) and the attributes that keep a backup code intact, and point to the UX row for the rest. Replace the code field sentence:
> The sign-in code field takes a TOTP code or a backup code, so it keeps the text keyboard with `autocomplete="one-time-code"` and never alters what was typed (`autocapitalize="none"`, `autocorrect="off"`, `spellcheck="false"`), a recorded departure from the guide's numeric input mode; the setup field, which takes only a TOTP code, keeps `inputmode="numeric"` (EXPERIENCE.md otp-field).

### AD-17

**T-95** AUTOFIX, high. Sources: security H-1; adversarial H-4, H-17 (grant row), L-4; rubric M7. Resolution: the known one, the last use written only for calls the re-check accepted. Add:
> A grant's last use advances only on a call its re-check accepted, and a grant refused as revoked, unused for 30 days, or lapsed for every scope moves to a terminal state that no later call or refresh revives; the owner reconnects with password and TOTP (NFR-5). The grant row and its new-client alert are written in one `runWrite` from better-auth's consent hook, with the owner's session as actor, before the authorization code is issued; the code and every token issued from it or its refreshes carry the grant id, and a token without a live grant row is refused like a revoked grant. The token endpoint applies the same re-check before issuing any token, refresh tokens rotate on every use, and presenting a rotated one revokes its grant and raises the always-on alert. One revoke command ends the grant row and its refresh token family together in one `runWrite`, checking the grant's state only, never its version (FR-51).

**T-96** AUTOFIX, high. Sources: edge cases H13 (serialization). Add:
> A grant's write count is taken under a lock on its grant row, the row the re-check already reads, so concurrent calls never pass the limit (FR-54); one predicate in the audit repository defines a counted call, and every reader uses it.

**T-97** AUTOFIX, medium. Sources: edge cases M11. Add:
> At and after the write lapse instant a write call returns `scope_missing` naming the lapse date; the tools listed on each call follow the grant's live scopes, the client's row shows read only from that date, and a batch the grant staged stays waiting for the owner.

### AD-18

**T-98** AUTOFIX, high. Sources: security H-2. Add:
> `/mcp` accepts a token only when its signature verifies against the app's own key set under one pinned algorithm, `iss` is the app's issuer, `aud` equals the exact `resource` URL, `exp` has passed by no more than a bounded leeway, its type is an OAuth access token, and it carries one grant's id; the guard then re-checks that grant (AD-17) and refuses anything else with 401. The authorization and token endpoints require the `resource` parameter to equal that URL. The JWT plugin's session-to-token endpoint is disabled, so no session-derived token exists.

**T-99** AUTOFIX, high. Sources: rubric M6; data integrity DI-M9; edge cases M2. Add:
> Every record a tool returns carries its version, and every write tool that changes an existing record requires it, refusing a stale one with `conflict` and the current values as screens do (A6). Every create tool takes a client-chosen request id that `runWrite` records like a screen's one-use key, per grant, returning the stored outcome on a repeat.

**T-100** AUTOFIX, high. Sources: adversarial H-12; security L-8. Replace "and no tool reads the audit log":
> and no tool returns audit log entries (calls, inputs, before and after values); a read tool may return counts the audit repository computes (writes by type per day, metric counts) and write call ids, actors, and times, never another call's inputs (NFR-7).

**T-101** AUTOFIX, medium. Sources: security M-10. Replace "Statement text sits in a delimited field marked as statement text, at most 500 characters (FR-52)":
> Every output field whose value came from a file, a fetched source, or a grant is its own structured field marked as untrusted text, never a delimiter inside a larger string, stripped of control, bidirectional, zero-width, and tag characters before its bound, statement text at most 500 characters (FR-52). Refusal reasons are fixed strings plus record ids, never echoed text.

**T-102** AUTOFIX, medium. Sources: edge cases M8. Add:
> Lengths count Unicode code points everywhere. A page holds at least one row, a free-text field past the cap being cut in tool output with a marker, and a write response that would pass the cap returns the write call id, counts, and a cursor into a list tool.

**T-103** AUTOFIX, low. Sources: currency L6; security L-10. Replace "validating Host and Origin, answering JSON":
> applying the package's `hostHeaderValidationResponse` and `originValidationResponse` with `responseMode: 'json'`: Host must equal the public hostname, a request whose `Origin` lies outside the app's own origin and the Claude origins FR-50's recorded check observes is refused, a request without one is allowed, and `/mcp` and the token endpoint send no CORS allow headers,

### AD-19

**T-104** AUTOFIX, medium. Sources: rubric M3; currency L9; security M-14 (the part both T-7 options keep). Add:
> No zone rule or AI traffic policy that blocks or challenges by user agent applies to the Bypass paths (finance's answer to parent AD-17(b)), and FR-50's recorded check includes a connector call through the zone. The Bypass applications name exact paths, the two discovery prefixes being the only prefixes.

**T-105** AUTOFIX, low. Sources: security L-2 (headers). Replace "The app sets its own security headers, HSTS included":
> The app sets its own security headers on every response: HSTS, a CSP with `frame-ancestors 'none'` and script sources limited to the app's origin and a per-request nonce, `Referrer-Policy: same-origin`, and `X-Content-Type-Options: nosniff`.

**T-106** AUTOFIX, low. Sources: rubric L1. Move each reason to the memlog, where most already sit, keeping the decision: AD-19 drops "which cannot exempt a path on the free plan" and "since Claude Code calls them from the owner's machine"; AD-13 drops "which holds quantity times price times TRM exactly"; AD-31 shortens its deviation to:
> An UptimeRobot free keyword monitor checks each part every 5 minutes and emails the owner on the first failure, a recorded deviation from NFR-11's two failures in a row that still meets its 10 minutes.

### AD-20

**T-107** AUTOFIX, high. Sources: adversarial H-11. Ruling note: honours Block 6 items 6 to 10 (the floor scans block from day one). Add:
> The local source test reads the same exclusion list as Tailwind's `@source not` lines, kept in one place, and the list shrinks as each old tree leaves.

**T-108** AUTOFIX, high. Sources: accessibility A11Y-H4, A11Y-L9. Add:
> System colour keywords are allowed only inside `@media (forced-colors: active)` blocks in `app/globals.css`, and the test asserts that block maps the focus outline, the current page underline, the dot's border, the chosen option, chart and meter marks, the busy label, and the QR code's `forced-color-adjust: none`. A state drawn by a border's absence uses `border-style: none` with its space held by padding, and the built-CSS scan refuses transparent border colours.

**T-109** AUTOFIX, medium. Sources: accessibility A11Y-M8. Add:
> The built-CSS scan refuses any selector holding `:hover` outside `@media (hover: hover) and (pointer: fine)`, and the local test asserts the `@custom-variant hover` line.

**T-110** AUTOFIX, low. Sources: accessibility A11Y-L5 (error page). Add:
> `app/global-error.tsx` renders its own `html` with `lang="es-CO"` and AD-22's two head metas.

### AD-21

**T-111** AUTOFIX, medium. Sources: accessibility A11Y-M2. Replace "whose `open` state the shell sets from the 47.5em media query":
> whose `open` state a small inline script right after the element sets from `matchMedia("(width >= 47.5em)")` before first paint, the hydration warning suppressed on that one element, toggling on the query's `change`; the result-line focus move runs only after it.

**T-112** AUTOFIX, medium. Sources: accessibility A11Y-M3, A11Y-M4. Replace "restates the ARIA table roles, and exposes each cell's column name" and "A row with one link":
> keeps the header row in the accessibility tree, visually hidden by the clip pattern and never `display: none`, restates the table, rowgroup, row, columnheader, rowheader, and cell roles so each cell keeps its header, and carries no label text in `content`.

> A row whose only interactive element is one link makes the whole row its target; any other row takes no overlay.

**T-113** AUTOFIX, medium. Sources: accessibility A11Y-M9. Add:
> Forms carry `novalidate` and keep their constraint attributes, and one shared field component keeps `aria-invalid="false"` until `:user-invalid` matches and puts the error id in `aria-describedby` only while the error shows. A refused submit moves focus to the first invalid field, or to a long form's summary, and the one announcer speaks only for errors on leave or change.

**T-114** AUTOFIX, low. Sources: accessibility A11Y-L1. Add:
> The shared dialog component takes the heading it is labelled by and the consequence line it is described by, puts `autofocus` on Cerrar, Cancelar, or Seguir conectado, supports one nested idle warning, and never renders the `open` attribute; the adoption story verifies in Chromium that one Escape closes only the idle warning when it opens over another dialog.

**T-115** AUTOFIX, low. Sources: accessibility A11Y-L2; rubric L2 and simplicity S-L8 (QR sizing). Replace the QR sentence:
> The QR code is an inline SVG rendered on the server by `qrcode.react`'s `QRCodeSVG` with `role="img"` and its fixed name from EXPERIENCE.md qr-code, the setup key with Copiar as its text alternative and its sizing per DESIGN.md qr-code; the otpauth URI never appears in a URL or a cache.

**T-116** AUTOFIX, low. Sources: accessibility A11Y-L4, A11Y-L6. Add:
> The chart's focus stop carries `aria-describedby` pointing to a one-line hint that names Ver como tabla, and its Escape listener is scoped to the stop. A matrix's scroll region takes `tabindex="0"`, `role="region"`, the table heading as its label, and inline padding that clears the focus ring.

### AD-22

**T-117** AUTOFIX, medium. Sources: accessibility A11Y-M1. Ruling note: corrects a fact under Block 4 items 6 to 10 ("rows on a container query at the same value"), since a container query's em resolves against its container. Replace "rows on a container query at 47.5em":
> rows on a container query at 47.5rem, which follows the text setting as the shell's 47.5em media query does, with no root font size set anywhere,

**T-118** AUTOFIX, low. Sources: accessibility A11Y-L7, A11Y-L8. Add:
> The shared status-line clears and then sets its text, so a repeated message is still a change, and after a dialog action it sets the text once focus has returned from the closing dialog. No `text-scale` meta is set, so check 5 uses the browser's default text size.

### AD-23

**T-119** AUTOFIX, medium. Sources: accessibility A11Y-M10; simplicity S-L9 (rejected, T-181). Add:
> Each listed feature carries its guide and status as the accessibility review records them; BroadcastChannel, `forced-colors`, and `text-size-adjust` have no guide in the folder. Widely available also covers `ResizeObserver` (ui-behaviors/swipe-to-remove.md), Clipboard `writeText` (ui-components/copy-button.md), and dynamic viewport units (css/responsive-design.md); alt text for generated content is Newly available (accessibility/accessible-generated-content.md), so the stacked row's dots carry a plain `content` declaration before the `content: "·" / ""` one, and overscroll containment and the `-webkit-` form of `text-size-adjust` are enhancements only. The drop zone's critical focus ring backs `:has(:focus-visible)` with `:focus-within` on its label, the input inside the label (css/child-state-based-styling.md).

### AD-24

**T-120** AUTOFIX, low. Sources: accessibility A11Y-L5 (English tokens). Add:
> Registro's Herramienta column and any English input keys carry `lang="en"`.

### AD-25

**T-121** AUTOFIX, low. Sources: simplicity S-L7; rubric L12 (effects). Add:
> Release 2 screens sit in one route group whose layout answers not found while `RELEASE` is 1; the job list and the tool list carry a release field that the runner and tool registration filter on, Release 2 post-write effects do not install, and navigation, sections, links, and item and alert types read the same config value.

### AD-26

**T-122** AUTOFIX, medium. Sources: rubric M4; adversarial M-4; operations OPS-L2, OPS-M13; security M-11 (network part). Ruling note: corrects two facts under the derived invariants (networks): `scratch-db` leaves the shared network to honour Block 3 item 6 (only the worker reaches it), and `cloudflared` also reaches the host's SSH to honour Block 3 item 2. Replace the network sentence:
> `db` sits on an internal network with `app` and `worker`, and `scratch-db` on an internal network only `worker` joins; `app` shares the tunnel network with `cloudflared`, which has egress, and `worker` joins its own network with egress. `cloudflared` reaches `app` and the host's SSH port on the Docker host gateway, and nothing else (AD-19). No production service publishes a host port, and the host accepts no inbound connection outside the tunnel.

**T-123** AUTOFIX, medium. Sources: operations OPS-M6; rubric L7. Add:
> The `cuatro-finance` package is public, so the host and any restored host pull anonymously; the first CI story makes it public and the release record notes it.

**T-124** AUTOFIX, low. Sources: rubric L11. Add:
> A rebuild of the same commit adds a rebuild date tag beside the sha tag, and every rollback is by digest.

**T-125** AUTOFIX, low. Sources: operations OPS-L5, OPS-M8 (scratch volume); rubric M15 (scratch lifecycle). Add:
> Each Compose service has a memory limit, `scratch-db` the first to give way, with a swap file on the host; `scratch-db`'s data directory is a tmpfs sized above the database.

### AD-27

**T-126** AUTOFIX, high. Sources: rubric H5; security H-4 (CI part). Reword the Prevents clause "a push reaching `main` unchecked" to "an unchecked commit reaching production", and add:
> The image is built, attested (build provenance bound to this repository, the workflow file, the `main` ref, and the commit), and pushed only by a job that needs every gate job in the same run; the deploy workflow refuses a sha without a successful run of every gate, and the scheduled rebuild reruns every gate on the fresh bases before it moves the tag. Only the build-and-push job and the tag-moving workflows hold package write permission, jobs that install dependencies or run tests hold read-only permissions, and no workflow runs on `pull_request_target` or exposes a write token to fork events.

**T-127** AUTOFIX, high. Sources: accessibility A11Y-H1 (mapping). Add:
> The floor checks have three homes: AD-20's local test and built-CSS scan (F-1, F-3, F-5 at rest, F-7, F-8, F-11); the per-screen pass in all three engines (F-2 on a shell screen, F-4 under a fine pointer, F-5 while a field holds focus, F-6 by tabbing every stop and reading the computed outline, F-10, and both F-12 reads, the row read where the content column measures 759 and 761); and the recorded pass (F-9).

**T-128** AUTOFIX, medium. Sources: accessibility A11Y-M5, A11Y-M6, A11Y-M7. Replace the 360 and 320 bullet and the axe clause:
> A target is its effective hit area sampled with `elementFromPoint`, exempting the visually hidden file input, the off-screen skip link, and 2.5.8's Equivalent exception; at 360 and 320 the pass asserts that the set of link and control names with Menú open equals the set at 1440 and that no two text boxes intersect, in the resting state, with the menu dialog open and scrolled to Salir, Filtros open, a refused form, and a confirm dialog, under mobile emulation in Chromium and WebKit and at plain widths in Firefox, after asserting `(hover: hover) and (pointer: fine)` is false. Axe runs inside that pass over the same states with the tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, and `wcag22aa`, failing on any violation. A focus walk tabs every stop and, after each focus rule, asserts the focused box clears the sticky header and sticky column headers at 360 and 1440, again with text at 200 percent once the shell shows narrow at 1440, and a text spacing override at 360 asserts no clip and no overlap.

**T-129** AUTOFIX, low. Sources: accessibility A11Y-L10 (pre-push). Replace "The first CI story updates AGENTS.md's no-CI line":
> The first CI story updates AGENTS.md's no-CI line and adds the per-screen 360 and 320 pass's local command to the pre-push list.

### AD-28

**T-130** AUTOFIX, critical. Sources: security H-4; adversarial H-10; rubric M16; operations OPS-M14, OPS-M11. Conflict: rubric, adversarial, and operations take the deploy script and gate from each image; security keeps the gate off the image it gates. Resolved by the known rule: the owner installs the gate on the host, it verifies the attestation, then reads that release's Compose files and drill log from the image (the image-run variants are T-179). Ruling note: corrects a fact under Block 3 item 4 ("runs the committed deploy script"): the script stays the committed one, installed by the owner. Replace "runs the committed `ops/deploy.sh`, which:" and add before step 1:
> runs `ops/deploy.sh`, a copy of the committed script that the owner installs on the host over SSH, never one taken from the image it gates; the deploy runbook names how it and the systemd units change. On a new digest it first verifies the image's build attestation (AD-27), then reads that release's Compose files and drill log out of the image as data without running its code, and runs NFR-6's audit with the host's own pinned package manager over the lockfile read the same way, an unreachable audit service refusing the deploy. The gate's database reads (restore checks with their trigger and backup time, the applied migrations) and the on-demand backup run as commands in the running `worker`, never in the image being gated. It then:

**T-131** AUTOFIX, critical. Sources: adversarial C-1; rubric H6; operations OPS-H3; edge cases H12. Resolution: the known one (T-144 holds the parts). Replace step 5:
> 5. restarts `app` and `worker`, waits only on `/health`'s readiness part read through the public hostname (AD-31), and rolls back every service to its previous digest on failure.

**T-132** AUTOFIX, high. Sources: operations OPS-H1. Add:
> The script records each digest it attempted with its outcome and acts only when the tag names a digest it has not attempted; a refused or rolled-back digest is retried only after the owner moves the tag or clears the record with a documented host command.

**T-133** AUTOFIX, high. Sources: rubric H7 (pre-launch); edge cases M13. Add (step 3's wording itself waits on T-6):
> A restore check counts for the gate when it passed after the previous migration on a backup taken after it, never only on the newest backup. Before launch, restore checks and drills run on the local drill stack with a fictional ledger, against the B2 bucket while it holds only fictional copies, and the gate accepts those records until the first deploy, which starts from an empty database; the gate binds from the first backup after it.

**T-134** AUTOFIX, high. Sources: operations OPS-H7; edge cases H11. Add:
> Before step 4 the deploy takes the backup job's advisory lock (waiting for a running backup), runs the backup on demand, and waits for its verified upload, holding the lock until the migrations end, and migrations run with a lock timeout so they fail fast. A failed migration stops the deploy with the previous digest still serving and records the outcome; the rollback runbook names both exits, fixing forward and resolving the failed record, or restoring the pre-migration copy. A migration that rewrites values carries its own down step or is gated as step 3 gates.

**T-135** AUTOFIX, critical. Sources: operations OPS-C2, OPS-M11 (revisit date), OPS-M8 (disk); rubric M15 (disk floor); security L-6 (clock). Add:
> On every run the timer's script writes one root-owned status file that holds no secret: the last deploy outcome (applied, refused, or rolled back, with the step and a code), the running image's build date from a CI label, the age of the last successful unattended upgrade, how long a reboot has been pending, free space on the Docker data volume, the clock's sync flag, and whether a revisit date in the NFR-6 record has passed (the file names nothing else). The file is mounted read-only into `worker`, whose hourly self-check records it in job state, and `/health`'s host part fails when the file is older than 15 minutes, the last deploy was refused or rolled back, the running image was built more than 35 days ago, no upgrade run succeeded in 3 days, a reboot has been pending more than 7 days, free disk is below 20 percent, the clock is unsynchronized, or a revisit date has passed; a passed revisit date never refuses a rebuild of the same commit.

**T-136** AUTOFIX, medium. Sources: simplicity S-M5; operations OPS-M8 (pruning); rubric M15 (pruning). Replace the monthly upkeep re-pull sentence:
> Each deploy pulls every Compose service's image, records each running digest first, recreates only what changed, and prunes every image except the running and previous digests, so the monthly rebuild also refreshes `postgres` and `cloudflared` and rollback restores every service's previous digest.

### AD-29

**T-137** AUTOFIX, high. Sources: adversarial H-9; operations OPS-M3; data integrity DI-L6; security M-11 (manifest, scratch handling); edge cases H11 (manifest migration). Replace "records the row counts and account balances in the backup's manifest as check values, encrypts with age 1.3.2 to two recipients, and uploads":
> opens one repeatable-read transaction, computes the manifest there (row counts and the ledger's balance query, AD-9) as check values, exports its snapshot, and runs `pg_dump --snapshot` on it, streaming into age 1.3.2 for two recipients and the upload with no unencrypted file on disk. The manifest records the copy's size and the last applied migration, is sealed with age to the same recipients, and is uploaded beside the copy, object names carrying dates only. The restore check compares values only when the restored schema matches the manifest's migration, streams the decrypted dump into `scratch-db` without plaintext on persistent disk, drops the restored database when it ends, pass or fail, and reports the TOTP decryption as pass or fail only. The copy goes

**T-138** AUTOFIX, high. Sources: operations OPS-C3. Add:
> Two more checks are recorded in `ops/drill-log.md` with a date and a result, before launch and at least yearly, and AD-32's yearly workflow fails when either is overdue: a restore-set check on the owner's machine that moves no data (`age-keygen -y` on the stored recovery identity prints the recipient the worker seals to, and a host command prints a short sha256 prefix of the auth secret, and of the field key while one exists, to match the stored copies); and a host-loss drill that runs the restore runbook end to end on a throwaway VPS or the local drill stack, with a fictional ledger and restore set, from a bare OS to a signed-in owner, timed against FR-15's 4 hours.

**T-139** AUTOFIX, high. Sources: operations OPS-H5. Replace "the restore runbook needs only that set and the off-server copy to bring the app back within 4 hours":
> the restore runbook lists every variable of every per-service env file by name, marked held (in the password manager, apart from the TOTP seed and backup codes) or minted on restore with the console that mints it, held at least: the recovery identity, the auth secret list, the field key list while one exists, and the tunnel token. The recovery recipient's public key is committed in `ops/`, so a new host seals to it without reading the set, and `.env.example` carries the same held or minted mark.

**T-140** AUTOFIX, critical. Sources: operations OPS-M4, OPS-M2; security L-11 (caps); edge cases C1 (backup part). Ruling note: Block 3 item 6's key capabilities stand; reading retention is a read. Add:
> A copy is verified when its size and the checksum B2 reports equal the local values and B2 reports compliance-mode retention of at least 29 days on it; anything less counts as no backup, and the worker's key also reads file retention, never writing it. Before it dumps, the backup checks whether the bucket already holds a verified copy for its period, and when it does it only records success. The hourly age check raises the FR-48 alert and fails `/health`'s backup part when 31 times the newest copy's size passes 60 percent of the free 10 GB, and B2's Caps and Alerts sit at the free amounts for storage and each transaction class, emailing the owner.

**T-141** AUTOFIX, medium. Sources: rubric M13 (export exclusions); adversarial M-16. Ruling note: Block 5's derived invariants keep one CSV per record type. Add:
> Export leaves out every credential, secret, session, and token record (grants export only their dates and state), reads every table in one repeatable-read transaction, and is streamed by the guarded download route handler with `no-store`, one link per record type, never written to disk.

### AD-30

**T-142** AUTOFIX, medium. Sources: adversarial M-3; security M-11 (worker secrets); rubric M8 (provisioning). Ruling note: Block 3 item 7 stands (the storage key and the check identity still reach only the worker). Replace "The storage key and the check identity reach only `worker`, the tunnel token only `cloudflared`. One config module validates the environment at startup with a strict schema":
> The storage key and the check identity reach only `worker`, which also holds the auth secret list for the restore check and the email key; `app` holds the auth secret list and its own; the tunnel token reaches only `cloudflared`; the migration role's credential reaches only the migration step. Each is mounted read-only into its service alone and never written into a backup. The config module holds one strict schema per process (app, worker, provisioning command, deploy gate commands), each over its own variables, validated at startup

**T-143** AUTOFIX, medium. Sources: operations OPS-M5. Add:
> A credential table in `ops/` lists each credential's service, whether it expires (never, by preference), and its rotation steps; the auth secret and the field key are versioned lists, a rotated-out value staying in the list and the restore set for 30 days, and a replaced recovery identity stays held for 30 days after the last copy sealed to it. The U2 story confirms that the two-factor plugin reads through the versioned secret list, or names FR-63's recovery as the rotation path.

### AD-31

**T-144** AUTOFIX, critical. Sources: adversarial C-1; rubric H6; operations OPS-H2, OPS-H3, OPS-M9; edge cases H12; currency H1, M2 (self-check asserts); security M-14 (Access challenge); simplicity S-L3. Resolution: the known one: parts (reach, readiness, jobs, backup, host), the deploy waits on readiness only, and an off `CONNECTION_ENABLED` is its own state, never a failure. Ruling note: corrects facts under Block 2 item 9 (the self-check while the connection is off; its scripted client is plain requests) and Block 3 item 9 (one monitor becomes one per part on the same free plan; the aggregate keeps the ruled conditions). Replace the first two sentences of the Rule:
> `/health` answers parts, each a status only: reach (the app answers and the database is reachable), readiness (the app answers at the migration its image expects, the database is reachable, and the worker's runner heartbeat is fresh), jobs (every job in use succeeded within twice its interval, the hourly self-check passed, no outbox row is past its FR-48 bound), backup (AD-29's ages and verification), and host (AD-28's status file and the clock check). With no selector it is the aggregate NFR-11 names, failing when reach, jobs, backup, or host fails; each part has its own free UptimeRobot keyword monitor on the same Bypass path, and the deploy waits only on readiness. With `CONNECTION_ENABLED` off, the self-check expects `/mcp` to answer unavailable and the jobs part reports connection off, its own state and never a failure. The hourly self-check is plain HTTP requests from the worker, holding no grant: both discovery documents with AD-16's metadata fields, both client metadata documents answering 200, an unauthenticated `/mcp` answering 401 with the resource metadata challenge, a protected path answering the Access challenge, and the public answer's `Date` header within 30 seconds of the worker's clock.

### AD-32

**T-145** AUTOFIX, critical. Sources: operations OPS-C1; rubric H9. Add:
> GitHub disables a public repository's scheduled workflows after 60 days without repository activity, so every scheduled workflow re-enables itself and the others through the Actions API with an `actions: write` token on each run, and the CI story confirms the reset on a test schedule; `/health`'s host part failing at an image built more than 35 days ago is the backstop (AD-28).

**T-146** AUTOFIX, medium. Sources: operations OPS-M10; rubric H8 (what a scan finding does). Replace "triggers the same rebuild on a fixable advisory at high or above":
> triggers the same rebuild on a fixable advisory at high or above in distribution packages, while a finding in the app's language packages fails the run at once and emails the owner for NFR-6 triage; the Dockerfile applies the distribution's security updates while building, and a finding still present after its rebuild fails the next run.

**T-147** AUTOFIX, low. Sources: operations OPS-L3, OPS-L4; edge cases M15 (host times). Add:
> The container engine is Ubuntu's `docker.io` and `docker-compose-v2` packages, which the default security origin of unattended upgrades covers. Unattended rebuilds, re-pulls, and the reboot window share one nightly slot after the daily backup, stated in UTC with its Bogotá time, and a deploy keeps `app` down for less than one monitor interval.

### AD-33

**T-148** AUTOFIX, high. Sources: adversarial H-15. Ruling note: Block 5's interleave step 8 lists the same parts. Replace step 8:
> 8. the host: the VPS, the tunnel carrying only the admin SSH route, then the app's public hostname behind Access with no Bypass application, where the owner is provisioned and enrols TOTP; then the Bypass applications for `/mcp`, discovery, the token endpoint, and `/health`, the monitors, and the email domain; then launch.

**T-149** AUTOFIX, medium. Sources: rubric M5. Add:
> The owner's VPS architecture choice precedes step 4, whose image and Compose story builds for it, and the B2 bucket with Object Lock (its availability on a card-less account checked) exists before step 4's backups; the sending domain stays in step 8 as ruled.

**T-150** AUTOFIX, medium. Sources: currency M4. Ruling note: corrects a fact under Block 4 item 5 (U3 held zod 4.6.7), per memlog line 70. Add:
> zod 4.6.7 lands with U2 or before it, since better-auth 1.7.28 requires `^4.5.4`, and U3 keeps vitest and vite.

**T-151** AUTOFIX, low. Sources: adversarial L-7. Add to step 2's list:
> FR-64's counting lands in step 2 and its always-on alert in step 4 with the outbox.

### AD-34

**T-152** AUTOFIX, medium. Sources: rubric M12; adversarial L-5. Restores the Block 6 ruling. Replace "so a later edit or holiday override re-shifts only occurrences still computed":
> so a later edit or holiday override re-shifts only computed occurrences dated after today (Bogotá), and past computed occurrences keep their date.

**T-153** AUTOFIX, critical. Sources: adversarial C-2; data integrity DI-L4. Replace "and FR-55 refuses an undo while fulfilled occurrences reference a record":
> FR-55 refuses undoing a recurring event's creation while fulfilled occurrences of it exist, and undoing or voiding a fulfilling transaction reopens its occurrence.

**T-154** AUTOFIX, high. Sources: edge cases H8. Add:
> A missed occurrence stays a fulfilment candidate for any transaction dated inside its window, and fulfilling it clears missed (SM-3 reads the final state); the missed job writes through `runWrite` with the version check and skips an occurrence that changed, so it loses to a fulfilment.

**T-155** AUTOFIX, high. Sources: edge cases H9. Add:
> The first start under `RELEASE=2` records the flip instant in settings (AD-25); no occurrence dated before it is computed, stored, alerted, or counted in SM-3, and an event's first occurrence is the first on or after the later of its start date and the flip.

### Consistency Conventions

**T-156** AUTOFIX, low. Sources: rubric L4. Add to Naming: data:
> Domain tables map to snake case plural names through `@@map`; AD-10's states are enum values in upper snake case (`RATE_PENDING`, `AWAITING_AMOUNT`, `AWAITING_SPLIT`); the domain account model is never named `Account`, which better-auth's model holds.

**T-157** AUTOFIX, high. Sources: rubric H4, M11; data integrity DI-M7. Add to Dates on the wire and Money on the wire:
> Business dates travel as AD-8's `yyyy-mm-dd` type and never as a JavaScript `Date`.

> A `NUMERIC` value crosses the data layer as a string into the money layer's constructor (AD-13).

**T-158** AUTOFIX, high. Sources: the known last-use resolution; adversarial M-3; simplicity S-M2. Replace the Mutation, Config, and Auth cells:
> Only through `runWrite` (AD-3). A read changes no domain record; a tool call whose token validated writes its audit call, and its grant's last use only when its re-check accepted it.

> One strict schema per process (AD-30); `RELEASE` and `CONNECTION_ENABLED` (AD-25); `.env.example` documents every variable with its held or minted mark (AD-29).

> The one guard (AD-4), in `lib/access`, first in every entry point.

**T-159** AUTOFIX, low. Sources: rubric L5; data integrity DI-L8. Add to Tests:
> NFR-10's coverage covers `lib/money` at 100 percent and at 80 percent the command schemas, server actions, route handlers, tool adapters, `lib/<module>`, and `lib/core`; the integration tests include a 5.000-row import confirmation.

**T-160** AUTOFIX, high. Sources: adversarial H-14; rubric M9. Replace the Seeds cell's first clause:
> The category and rule seed is a list a migration may hold as data, applied by the provisioning command to the new owner (AD-2, FR-30);

**T-161** AUTOFIX, medium. Sources: operations OPS-M7, OPS-M15, OPS-C3, OPS-M5, OPS-H5; accessibility A11Y-L10; rubric L9. Replace the Documentation cell:
> Runbooks in `ops/`, each a numbered list of commands with each step's expected result: restore (host loss, and in place from a chosen copy), TOTP recovery, deploy and its units, rollback and failed migration, host rebuild from a bare VPS, taking the AI connection offline (`CONNECTION_ENABLED` off, restart, confirm `/mcp` answers unavailable, naming no advisory), credential rotation, disk full, console access while the tunnel is down, and return after an absence. `ops/` also holds the drill log (`ops/drill-log.md`: FR-63, the restore-set check, and the host-loss drill, dates and results only), the credential table, the recovery recipient's public key, the NFR-9 host script, and the release record (`ops/release-record.md`: the adoption commit with the owner's review date, the manual accessibility pass per screen with its seven checks, text spacing, signs spoken, per-component WCAG operation, and F-9, FR-50's recorded checks, NFR-9's runs, and the package visibility); the README documents the provisioning and sign-in paths exactly as built (FR-2, FR-14).

**T-162** AUTOFIX, high. Sources: accessibility A11Y-H4. Add to Styling:
> System colour keywords appear only inside `@media (forced-colors: active)` blocks (AD-20).

### Stack

**T-163** AUTOFIX, high. Sources: currency H2; rubric M17; the known trixie resolution. Ruling note: corrects a fact under Block 3 item 8 (the images pinned bookworm), per memlog line 70. In the Stack, AD-26, and AD-32, `node:24-bookworm-slim` becomes `node:24-trixie-slim` and `postgres:18-bookworm` becomes `postgres:18-trixie`; add to AD-32:
> Debian 12 bookworm lost regular security support on 2026-07-11, so the images pin Debian 13 trixie.

**T-164** AUTOFIX, medium. Sources: currency M3. Add rows:
> | PostgreSQL 18 client (`postgresql-client-18`, for `pg_dump`) | from the PostgreSQL project's apt repository, in the one image |
> | age | 1.3.2 from its upstream release, checksum verified, in the one image |

**T-165** AUTOFIX, medium. Sources: currency M6; rubric L6. Add rows (each gains a memlog version line, T-173):
> | Docker Engine and Compose | Ubuntu 24.04's `docker.io` and `docker-compose-v2` packages (AD-32) |
> | Secret scanner | gitleaks 8.30.1 |
> | MCP protocol revision | 2026-07-28 |
> | @modelcontextprotocol/client (scripted MCP client, `e2e/` only) | 2.4.0 |

**T-166** AUTOFIX, medium. Sources: currency M5, L1, L2, L3, L8. Row texts:
> | pnpm | 10.34.7 as pinned; 10.34.9 newest 10.x; 12.x current; pnpm 10 end of life 2027-04-30 (the move waits for U7) |
> | ESLint | 9.39.4 as locked; 9.39.5 last 9.x; ESLint 9 end of life 2026-08-06; 10 waits for U7 |
> | TypeScript | 5.9.3; 6.0.3 waits for U7 |
> | pg | 8.20.0 as locked; 8.23.1 newest (U4's story may take it) |
> | @types/node | 24.19.2 (U5) |

**T-167** AUTOFIX, low. Sources: currency L4, L5, L10, L11, H3 (date). Row texts:
> | date-holidays | 3.39.2; 3.x while Node 24 (4.x needs Node 26); data license `ISC AND CC-BY-SA-4.0` |
> | @better-auth/mcp, @better-auth/cimd, @better-auth/oauth-provider, @better-auth/core | 1.7.28 or later, in lockstep with better-auth (U2); peers `better-call ~1.4.5`; better-auth 1.7.28 peers `prisma ^7`, so U7's Prisma 8 also waits on it |
> | Backblaze B2 (Object Lock, compliance mode) | free tier, 10 GB; Object Lock on a card-less account unconfirmed, fallback per AD-29 |
> | Cloudflare R2 bucket locks | fallback only (AD-29) |
> | Trivy | 0.76.2, a pinned release verified by its published checksum |
> | cloudflared | 2026.11.2, adoptable from 2026-11-30 (T-9 governs how it advances) |

**T-168** AUTOFIX, low. Sources: rubric L1 (Stack reasons). Move the reasons in the Tailwind and Prisma rows to the memlog; the Tailwind row keeps its instruction:
> | Tailwind CSS, @tailwindcss/postcss | 4.2.2 as locked; the adoption story checks the adapter on the locked version |

### Structural Seed

**T-169** AUTOFIX, high. Sources: data integrity DI-H1 (cardinality); rubric L3. In the entity diagram replace the transfer line, and in the deployment diagram add the three missing paths:
```
  TRANSFER ||--|| TRANSACTION : from_side
  TRANSFER ||--|| TRANSACTION : to_side
```
```
  WK -->|hourly self-check| AC
  WK -->|self-check| CM
  CC -->|admin SSH, Access policy| AC
  CF -->|admin SSH| H
```
The tree adds `app/.well-known/` with the note "the two discovery documents, served by better-auth's handlers".

**T-170** AUTOFIX, critical. Sources: adversarial C-4, H-14, M-12, M-14, L-3; simplicity S-M2, S-L5; security M-6. Ownership table rows become:
> | access | better-auth's server instance and its user, session, account, verification, and two-factor tables; sign-in attempts | the `auth_*` tables, kept |
> | accounts | accounts (the cash buffer included), dated account terms, cuota purchases, opening values as FR-65 rows | `Account` (the bank account model); `Debt` retires into account terms; `Investment` retires into crypto accounts |
> | ledger | transactions (adjustments as a kind carrying FR-65's columns; crypto buys, sells, and fees with a quantity and a COP amount), transfers (exactly two sides) | `Transaction`, reshaped |
> | alerts | alerts with their natural keys | none |
> | ops | job state, the outbox with its send state, backup runs and manifests, restore checks (global reference tables) | `CashFlowPoint` is removed (AD-9) |
> | rates | TRMs by validity range, asset prices, UVR values (global reference tables), holiday overrides, each row with its source | `FxRate`, reshaped |
> | the write path (`lib/db`) | audit calls (with their one-use submission keys) and audit changes, insert-only for the runtime role | none |
> | compute | no table: queries and reports | none |

The tree's `lib/` line becomes `config/ log/ crypto/  # cross-cutting services`, with `lib/access` holding better-auth and the guard, and `ops/` reads `deploy.sh (installed on the host by the owner), Compose files, systemd units, runbooks, drill log, release record, credential table, recovery recipient key, NFR-9 script`.

### Capability map

**T-171** AUTOFIX, low. Sources: simplicity S-M2, S-L5; rubric L9; operations OPS-C2. Rows change: FR-1 to FR-3, FR-63, FR-64 live in `lib/access` (better-auth and the guard there); FR-13 and FR-45 to FR-47 live in `lib/compute`; FR-15 adds AD-28; NFR-9 adds `ops/` (the host script); NFR-11 adds AD-28 (the host part); NFR-12 and NFR-13 add AD-31.

### Deferred

**T-172** AUTOFIX, medium. Sources: rubric M2 (AD-13), M3, M5, L8; edge cases M10; simplicity S-L4; operations OPS-M2, OPS-M6; currency L2, L3, L5, M5; security M-14. Entry changes:
> - **The backup upload client:** the backup story, which must stream, report each copy's checksum and retention, and never delete.
> - **The VPS provider and plan:** the owner, within AD-32's floor; the CPU architecture is chosen before interleave step 4 (AD-33).
> - **The Cloudflare Access session length and login method:** the owner, the session no shorter than NFR-4's 24 hours so Access never ends a live app session first.
> - **The returning demo:** a separate deployment whose writes the write path refuses centrally (addendum 3.1), meeting or departing from parent AD-13's demo contract, when it returns; MCP Apps widgets with it (section 9.2).
> - **U7 majors and the React Compiler** (ESLint 10, Vitest 5, Vite 8, TypeScript 6 or 7, Prisma 8 once better-auth peers it, pnpm past 10 before 2027-04-30, date-holidays 4.x with Node 26): addendum section 4; PostgreSQL 19 waits for Prisma.

The owner's external work adds: the Registry entry's `demo: none`, `status`, and `live`; Access applications with exact Bypass paths and no user-agent rule on them (AD-19); B2's Caps and Alerts at the free amounts (AD-29). The "worker's TypeScript runtime" entry goes (T-86); the heartbeat entry follows T-2.

### Memlog

**T-173** AUTOFIX, low. Sources: currency L12, L11, L5, L2, L1, L4, L7; rubric L6; operations OPS-C1. Append (the script appends; no line is edited):
> - (version) Verified 2026-11-29 (gate currency review): @vitest/coverage-v8 4.1.12; @types/node 24.19.2 newest older than 7 days; GitHub Actions hosted runners and GHCR free for a public repository; `ResizeObserver` and `BroadcastChannel` Widely available; Trivy 0.76.2 (2026-11-05) postdates the March 2026 incident; ESLint 9.39.5 is the last 9.x; date-holidays 3.40.0 and 4.0.0 published 2026-11-29, 4.0.0 needs Node 26, data license ISC AND CC-BY-SA-4.0; pnpm 10 and 11 end of life 2027-04-30; Ubuntu 26.04 LTS exists and 24.04 stays supported to 2029.
> - (version) Corrections to earlier lines: @better-auth/oauth-provider is a dependency of @better-auth/mcp, not a peer, and the plugins peer on @better-auth/core and better-call ~1.4.5; typescript-eslint admits TypeScript 6.0.3, so 5.9.3 stays by choice until U7.
> - (constraint) GitHub disables a public repository's scheduled workflows after 60 days without repository activity (verified 2026-11-29 by the gate operations review).

**T-174** AUTOFIX, low. Sources: the gate itself. Append one event line recording this triage (counts and the file), then one decision line per OWNER item once the owner rules, and one direction line saying the AUTOFIX list is applied without a new ruling; the hand edit of line 17 is T-1.

## REJECT

**T-175** (medium) simplicity S-M4, the variant where the deploy runs the restore check itself unattended. FR-15 requires a manual restore check before an auth or money migration; T-6 keeps it manual.

**T-176** (low) currency L7, moving the host to Ubuntu 26.04 LTS. Block 3 item 8 rules 24.04 LTS, which stays supported to 2029 and meets NFR-13.

**T-177** (high) currency H3's variant where the monthly upkeep commits the newest `cloudflared` unattended. It is unattended dependency automation, against inherited AD-16 and Block 3 item 8 (no Renovate, no automation opening changes).

**T-178** (high) rubric H9's option that the host triggers the rebuild through `workflow_dispatch` with a GitHub token. It adds a GitHub credential on the host; the self re-enable and the image-age alarm (T-145, T-135) cover the case.

**T-179** (high) rubric M16, operations OPS-M14 and OPS-M11, and adversarial H-10, where the deploy script, the gate, or NFR-6's audit runs from inside the image being deployed. The gate never comes from the image it gates (T-130).

**T-180** (low) simplicity S-L2, deleting the proxy instead of renaming it. U6 is a settled step of the PRD's order, and AD-4 already makes the proxy non-load-bearing.

**T-181** (low) simplicity S-L9, dropping AD-23's per-commitment guide citation. It mirrors EXPERIENCE.md's citation rule for platform behaviours, and T-119 applies the accessibility review's citations instead.

**T-182** (low) simplicity S-L8 and rubric L2, the remaining cuts: Importar's in-place save (ruled in Block 1 item 4), the exact viewport meta (one line that AD-22 and the global error page rely on), and moving AD-20's scan list into the test file (the list is the floor's enforceable contract).

**T-183** (high) edge cases H2's variant that an alert whose lead time passed goes to the alert list only. After downtime it would hide a missed payment due date; T-82 sends each once with its original date unless its subject no longer holds.

**T-184** (high) edge cases H6's variant that records the one-use key with a `not_found` or `refused` outcome. T-27's fresh key per result makes recorded refusals unnecessary.

**T-185** (medium) adversarial H-10's gate "inside the new image under the worker's env". Same reason as T-179; the gate's database reads run in the running worker.

## Deferred with revisit

**T-186** (low) security L-9, an edge request-rate rule. Revisit at the owner's Cloudflare handoff (whether a free rate-limiting rule fits above Claude's normal rate) or when NFR-9's host run shows load.

**T-187** (medium) security M-9 (rest), the consent screen's line that approving connects the Claude account that started the request, its start time and scope, and lowering write to read. Each needs an EXPERIENCE.md string; revisit in the U2 authorization story through a UX change request.

**T-188** (medium) operations OPS-M1 (coalescing), at most one email per alert type per hour with a count. Revisit if a day's sends ever reach Resend's daily cap; T-83's priority order lands now, and coalescing would delay a second new-client alert past FR-48's 5 minutes.

**T-189** (low) edge cases L3 (rest), whether an amount pasted back with its currency code parses or is refused. The money layer story decides under R-13; the sign rule lands in T-74.

**T-190** (low) edge cases L4 (rest), the year range R-13 accepts. The money layer story names it, for example the years the holiday data covers.

**T-191** (low) security L-11 (rest), a refusal for a dump far larger than the previous one. The backup story sets the bound; T-140's caps and forecast land now.

**T-192** (medium) security M-4 (rest), each source's band around the last good value. The rates story fixes and records each band; T-73's rule lands now.

**T-193** (low) currency L3, taking pg 8.23.1. The U4 story decides; both satisfy `@prisma/adapter-pg`.

**T-194** (medium) currency M5, moving pnpm past 10. U7, before pnpm 10's end of life on 2027-04-30.

**T-195** (low) currency L2, TypeScript 6.0.3. U7.

**T-196** (high) security H-4 (tooling), the attestation verifier pinned on the host (GitHub CLI or cosign). The deploy story picks it, verifying with no GitHub credential on the host.
