# Review: edge cases at the spine's boundaries

Reviewer lens: edge cases where the spine's own mechanisms meet (clock and period edges, retries, paging, undo, bounds, sessions, deploys, the release flip). Material: ARCHITECTURE-SPINE.md (updated 2026-11-29), prd.md (R-1 to R-13, A-1 to A-15, the FRs each case touches), addendum 3.2, and the step memlog. No owner ruling is reopened; every change below works inside one.

**Verdict:** The spine decides the order of operations at almost every boundary it creates, but it leaves open the rules for retries, catch-up, alert keys, clock reads, and paging under edits, and two stories building against it could easily make different choices there. One critical and thirteen high findings need a sentence each in the named AD before the epics step slices it.

Counts: critical 1, high 13, medium 15, low 4.

## Critical

### C1. A failed job restarts every minute for the rest of its period

- **Case:** the TRM source is down for a day, the price API refuses, or the backup fails after its upload step.
- **AD:** AD-15, with AD-29 and AD-13.
- **Gap:** AD-15 says "every minute the runner starts each job whose current period has no success". A failure therefore means up to 1.440 starts a day, and nothing in the spine bounds them. The daily backup runs `pg_dump` each time on a 2 vCPU host (NFR-9). Any failure after its upload, such as a lost success record or a failed manifest write, adds another object that Object Lock in compliance mode keeps for 30 days. That storage cannot be deleted and can outgrow B2's free 10 GB (NFR-12). One day of failed price fetches spends about 1.440 of the Demo plan's 10.000 monthly calls. The runner story and each job's story can each assume the other bounds the retries.
- **Change:** AD-15 adds one retry policy in the runner. After a failure, the next start in the same period waits a growing delay (for example 1, 5, 15, then 60 minutes), and each job declares a cap on attempts per period. The job state records the attempt count. AD-29 makes the backup check, before it dumps, whether the bucket already holds the object for its period. When it does, the job only records success, so a retry never uploads a second locked copy.

## High

### H1. Alert natural keys collide or never collide, depending on the story

- **Case:** the payment due alert's two stages; a budget check that finds a new category on its second day; a due date shifted across a month; the hourly age check while a backup stays stale; a burst of refused sign-in attempts.
- **AD:** AD-15, with AD-8, AD-16, AD-17, FR-48, A-9, FR-33, FR-64.
- **Gap:** AD-15 keys an alert as "(type, subject, and period or due date)" and never inserts a key twice. Read literally, this causes five problems:
  - A-9's "3 days ahead" and "on the day" alerts share type, account, and due date, so the on-the-day alert is never inserted.
  - FR-33 lets each daily run raise one alert per level. A key of (level, month) blocks every run after the first.
  - Due day 1 on a holiday shifts to the previous month's last business day. If "period" means the shifted date's month, the key collides with that month's own due date.
  - An hourly staleness key raises an alert every hour while the backup stays stale.
  - FR-64 does not say whether an alert is raised per refusal or per lockout.

  The Release 1 payment due job and Release 2's occurrence alerts can also key the same due date differently, so the flip either sends a duplicate or drops one.
- **Change:** AD-15 fixes each type's key:
  - payment due: account, scheduled due date after the shift, and stage (ahead or on the day), the same in both releases;
  - budget: category, level, and budget month for counting, with one alert per run that crosses something new and carries the count;
  - write limit: grant, window kind, and window start;
  - failed or stale backup and restore check: job, plus the last success the alert refers to, so one alert per episode;
  - attempts (FR-64): source or account, plus the start of the lockout.

### H2. Catch-up runs only the current period, and nothing says what happens to the skipped ones

- **Case:** the host is down from a Thursday to the following Tuesday, and a due date and its 3-day mark fall inside the outage.
- **AD:** AD-15, with FR-48, A-9, FR-29, NFR-13.
- **Gap:** after downtime, the runner starts only each job's current period, so the periods in between never run. A job written edge-triggered ("alert when the due date is today plus 3") silently loses every alert whose day passed. A job written level-triggered raises them all at once, some about dates already gone. Two stories can choose differently, and the spine never says whether a stale alert is still emailed.
- **Change:** AD-15 states that every scheduled job is level-triggered. It evaluates every subject due up to the end of its period whose key was never inserted, raises each alert once with its original date, and the job state records which periods the run covered. The drain checks the alert's subject again before sending: a paid due date, a fulfilled occurrence, or a closed item keeps its alert-list entry but sends no email. An alert whose lead time has already passed goes to the alert list only.

### H3. Bogotá day and month edges inside SQL

- **Case:** the write limit's day, FR-48's daily count of Claude's writes, the range undo's "whole Bogotá calendar days", the budget month, and a year end's last recomputed time, all computed in a query.
- **AD:** AD-8, with AD-7, AD-9, AD-17.
- **Gap:** AD-8 says "no other code derives a date from the system clock", but it does not name the database. A query that uses `CURRENT_DATE`, `now()::date`, `date_trunc('month', now())`, or `created_at::date` runs in the database session's zone, which is UTC unless set. Writes between 19:00 and 24:00 Bogotá then count toward the next day or month. Each of these queries lives in a different story.
- **Change:** AD-8 extends the rule to SQL. No query reads the database clock for a date or casts an instant to a date. The date module passes each Bogotá day, hour, or month as a half-open UTC instant range (start inclusive, end exclusive), and every `*_at` comparison uses it. The connection sets its zone explicitly to UTC, so the CI test that writes at 19:30 Bogotá fails whenever a cast slips in.

### H4. One clock read per write

- **Case:** a write submitted at 23:59:59 Bogotá on the 31st that commits after midnight; a tool call at 10:59:59.9.
- **AD:** AD-3, with AD-1, AD-8, AD-9, AD-17, FR-34, R-13.
- **Gap:** one write resolves "today" and "yesterday" (R-13), the current budget month (FR-34 freezes the closed one), the write limit window, and its own audit time. AD-1 gives the core an injected clock, but nothing says the command reads it only once. A command that reads it twice can file the transaction on the 31st, check the freeze against the 1st, and count the call in the next hour. Postgres `now()` is also the transaction's start time, not its commit time.
- **Change:** AD-3 states that `runWrite` reads the clock once per write call. It stores that reading as the audit call's time and passes it to the command, its post-write effects, the limit count, and R-13's relative words. A job's write takes its period's instant the same way. Every boundary rule (freeze, window, day) is judged at that one instant.

### H5. Keyset paging when the sort key itself is edited mid-pass

- **Case:** Claude pages the feed by date while the owner moves an already returned row's date past the cursor.
- **AD:** AD-12, with FR-10, FR-24, FR-52.
- **Gap:** FR-10 requires each transaction "at most once" in a pass. Keyset over (date, id) repeats a row whose date moves ahead of the cursor and skips one that moves behind it. AD-12 only prevents offset drift. The screen story and the list tool story can each handle this differently, or not at all. AD-12 also does not bind a cursor to its filters, so a cursor reused with other filters gives an arbitrary position.
- **Change:** AD-12 picks one rule. For example, the cursor carries the pass's start instant and the ledger records when each transaction's sort key last changed. Later pages of that pass leave out rows whose sort key changed after the start, and the result-line or the tool's response says some rows moved. A cursor or address position also binds its filters and sort: used with different ones, it returns `invalid_input`.

### H6. The one-use key under concurrency, and which refusals record it

- **Case:** a double click on Confirmar; a network retry that arrives while the first submission is still running; the owner fixing a field after `invalid_input` and resubmitting the same rendered form.
- **AD:** AD-3 step 2, with AD-5, UX rule A7.
- **Gap:** "a key already recorded returns the stored outcome" does not cover two submissions in flight together: neither has recorded the key yet, so both can apply. "A final refusal" records the key, but nothing says which refusals are final. AD-5 keeps the typed values on the same form, so if `invalid_input` or `conflict` records the key, the corrected resubmission replays the stored refusal forever.
- **Change:** AD-3 inserts the key first, under a unique constraint, so a concurrent duplicate waits for the first one and then returns its stored outcome. The key is recorded only with an applied write or a refusal that no resubmission can change (`not_found`, `refused`). `invalid_input`, `conflict`, `ambiguous`, and `needs_acknowledgement` leave it free. Alternatively, every refused response carries a freshly minted key. Pick one.

### H7. Range undo: the skip list, its scope, its unit, and its size

- **Case:** a range undo over a day in which one grant made 500 write calls, one of them confirming a 5.000-row import, plus thousands of read calls.
- **AD:** AD-7, with AD-3, AD-12, AD-17, FR-55.
- **Gap:** four things are open:
  - The skip list can be computed statically (each write checked against the ledger as it stands) or step by step, newest first. The two give different lists: an older write blocked by a newer one in the same range is fine step by step, unless that newer one is itself skipped.
  - "One grant's writes" does not exclude the grant's read and refused calls, which also write audit calls (AD-3).
  - The spine does not say whether the range undo is one write call, which one Deshacer reverses (FR-55: "is itself undoable"), or many.
  - A preview of tens of thousands of records has no paging rule.
- **Change:** AD-7 states:
  - skips are computed by simulating newest first: a write that an earlier step of the same range undoes stops blocking, and a skipped newer write still blocks an older write to the same field;
  - the range holds the grant's write calls with at least one change, up to the preview's instant (FR-55: "undoing only the listed writes");
  - the range undo is one write call whose changes are the union, so one undo reverses it;
  - the preview pages by AD-12, keyed by write call time and record id.

  The 25.000-character cap does not bind the range undo, because it is owner-only and never a tool (AD-3).

### H8. A missed occurrence and a late-dated transaction

- **Case:** after time away (NFR-13), the owner imports missed statements in date order, and a payment dated inside A-11's window lands after the job has already marked its occurrence missed. Or the missed job runs while a long import that fulfils the same occurrence is still uncommitted.
- **AD:** AD-34, with AD-3, AD-15, FR-41, A-11, SM-3.
- **Gap:** AD-34's matcher fulfils "within A-11's window", but it does not say whether an occurrence already marked missed is still a candidate. A strict planning story leaves it missed, which inflates SM-3. AD-34 also does not say what happens when the job and the import store the same occurrence at once: one fails at commit, and if it is the import, a whole batch rolls back.
- **Change:** AD-34 states that a missed occurrence stays a fulfilment candidate for any transaction dated inside its window, and that fulfilling it clears missed (SM-3 reads the final state). Stored occurrences are unique on event and anchor date. The missed job writes through `runWrite` with the version check and skips an occurrence that changed, so it loses to a fulfilment and never fails the write.

### H9. The release flip and occurrences dated before it

- **Case:** the flip to Release 2 with payment due events derived from account terms that go back to each liability's opening.
- **AD:** AD-25, with AD-34, FR-41, SM-3.
- **Gap:** a recurring event computes occurrences from its anchor. On its first run after the flip, the missed job finds every past computed occurrence unfulfilled, because no fulfilment effect ran in Release 1, and marks months of them missed. That distorts SM-3 and, with Release 2's alert types, raises a backlog of alerts. AD-25 only settles `awaiting_split`.
- **Change:** AD-34 states that no occurrence dated before the flip is computed, stored, alerted, or counted in SM-3. An event's first occurrence is the first one on or after the later of its start date and the flip date, and the flip date is recorded where `RELEASE` is read.

### H10. TRM coverage on weekends and holidays, manual entry, and replacement

- **Case:** a Saturday, or a Monday holiday whose TRM row was published on Friday; a USD transaction whose date has no TRM after 3 days; an official row whose validity range covers both a manual row and pending transactions; a manual entry submitted while the fetch stores the official row.
- **AD:** AD-13, with AD-10, AD-15, FR-20, R-2, NFR-8, NFR-11, A-12.
- **Gap:**
  - If the daily fetch counts as successful only when a new row arrives, it fails every weekend. After two days without success, `/health` fails on each long weekend (NFR-11's "twice its interval").
  - Nothing says what range a manual TRM covers, or prevents two rows from covering one date. R-2 requires exactly one TRM in force per date.
  - AD-13 joins the manual replacement and its re-locks in one `runWrite`, but it leaves out the locking of `rate_pending` transactions that the same row covers (AD-10: "locks when its rate arrives").
  - A manual entry racing the fetch has no defined outcome.
- **Change:** AD-13 states:
  - the fetch succeeds when a stored TRM covers today's Bogotá date, whether or not a new row arrived;
  - TRM rows carry a validity date range under an exclusion constraint, so no date has two, and a manual TRM covers exactly one date;
  - storing an official row is one `runWrite` that replaces every manual row its range covers, re-locks their transactions, locks every `rate_pending` transaction in its range, and raises the review item;
  - a manual entry for a date an official row now covers returns `conflict`.

### H11. A backup running while a migration runs

- **Case:** the deploy timer fires while the old worker's daily `pg_dump` is still running.
- **AD:** AD-28, with AD-15, AD-29.
- **Gap:** `pg_dump` holds a share lock on every table until it finishes. A migration that alters a table waits for an exclusive lock behind it, and every later query on that table queues behind the migration. The app that is still serving stalls, `/health` fails, and step 5's rollback starts during a migration. If the dump runs instead, it can fail, or it can hold a schema that its manifest's check values were not computed against, so the next restore check fails and raises the FR-48 alert.
- **Change:** AD-28 states that `deploy.sh` takes the backup job's advisory lock before step 4, waiting for a running backup and holding off a new one, and releases it after. Migrations run with a lock timeout, so they fail fast rather than queue. The manifest records the last applied migration, and the restore check compares values only when the restored schema matches that migration.

### H12. The self-check while `CONNECTION_ENABLED` is off, and jobs not in use

- **Case:** the owner takes the AI connection offline with the setting (AD-25); Release 2 jobs while `RELEASE` is 1; the subscription scan before six months of history.
- **AD:** AD-31, with AD-15, AD-19, AD-25.
- **Gap:** the hourly self-check expects an unauthenticated `/mcp` to answer 401 with the challenge. With the setting off, AD-19 makes `/mcp` answer unavailable, so the self-check fails, `/health` fails, and the monitor emails every 5 minutes for as long as the connection stays deliberately offline. "A job in use" is undefined, so a gated job can count as having no success.
- **Change:** AD-31 states that with `CONNECTION_ENABLED` off, the self-check expects the unavailable answer and passes on it. AD-15 defines a job in use as one whose release, setting, and gate are all on, recorded in the job state table, and `/health` reads only those jobs.

### H13. The write limit: the bound under concurrency, and which outcomes count

- **Case:** FR-54's hourly and daily bounds under concurrent calls and after a bound is reached; a capture that takes two calls (warning, then acknowledgement).
- **AD:** AD-17, with AD-3, FR-54, A-13.
- **Gap:** FR-54 requires that no grant exceeds 100 write calls an hour or 500 a day, even when its calls run concurrently. AD-17 does not say that the count and the write are serialized per grant. It also does not say whether a `needs_acknowledgement`, `conflict`, `invalid_input`, scope, or `limit_reached` call counts. If refusals count, the calls refused after the hourly limit spend the day's 500 within that same hour, and acknowledged writes count double.
- **Change:** AD-17 states that `runWrite` locks the grant row first (the row the re-check and last use already touch) and counts under that lock. It also names the outcomes that count. This review recommends counting only calls that applied a change; all other calls are logged and not counted.

## Medium

### M1. An acknowledgement must cover the warnings computed now

- **Case:** between the confirm dialog and Confirmar, Claude captures the same charge, so a new likely duplicate appears.
- **AD:** AD-6.
- **Gap:** "the same call repeated with those codes acknowledged applies it" can be built as a boolean, which applies the write without ever showing the new candidate.
- **Change:** AD-6 states that the repeat names each warning code and candidate id it acknowledges. The write applies only when that set covers every warning computed at the repeat; otherwise it returns `needs_acknowledgement` again with the new set, and the key stays free (H6).

### M2. A retried tool write

- **Case:** a write tool call applies, its response is lost, and Claude repeats the call.
- **AD:** AD-18, with AD-3 (the one-use key binds screens only).
- **Gap:** FR-56's duplicate check catches a repeated capture. A repeated recurring event, goal, rule, category, transfer, or statement entry is written twice, and each tool story can add or skip its own protection.
- **Change:** AD-18 states either that write tools accept an optional request id with A7's semantics per grant, or that a retried tool write is a new write, caught only by FR-56 and undoable. Pick one, for every write tool.

### M3. An undo preview superseded again and again

- **Case:** the owner confirms a preview while a still-connected grant keeps writing to one of its records.
- **AD:** AD-7.
- **Gap:** superseding can be built as a post-write effect on every write or as a check at confirm, and the two give different results. Neither bounds how many times the owner has to list again.
- **Change:** AD-7 states that superseding is decided only at confirm, by comparing each listed record's version with the version the preview read (AD-3 step 5), inside the confirm's own transaction. A superseded confirm returns the fresh preview in the same response. When that grant still holds write scope, the screen offers Revocar beside the new list (FR-51).

### M4. Undo across a budget month close, and how freezing is built

- **Case:** in December, the owner undoes a November limit change, or a range undo or merge undo reaches into November.
- **AD:** AD-9, with AD-7, FR-34, FR-55.
- **Gap:** FR-34 freezes a closed month's limits, and FR-55 can undo any write. The spine does not decide between them. "Stored per category and month" can also be read as rows copied by a job at 00:00 on the 1st, which depends on the runner being up, or as a carry-forward computed on read.
- **Change:** AD-9 states that carried limits are computed on read (the latest limit row on or before the month), and that a closed month's limits are read-only to every command, undo included. An undo that would change one either is refused with the close as its cause (and listed as skipped in a range undo) or restores only open months. Pick one.

### M5. Clamp and shift across a month edge

- **Case:** due day 1 shifted back to the previous month's last business day; a 30th or 31st shifted forward into the next month; a twice-monthly event on the 30th and 31st, both clamped to 28 February (FR-41: two occurrences); a card's due day changed partway through a cycle.
- **AD:** AD-8, with FR-36, FR-39, FR-41, FR-48, A-9.
- **Gap:** AD-8 fixes the order (anchor, clamp, shift), but not which month owns a shifted date. That month matters for the payment plan's "this month", for Release 1's "since the last statement cut day" skip, and for the alert key (H1). AD-8 also does not say on which date the dated terms resolve, or whether A-9's "3 days before" counts calendar or business days. The Release 1 alert job and Release 2's events can each pick their own answer.
- **Change:** AD-8 states that an occurrence belongs to its anchor month, the month of the clamped and unshifted date, for identity, plan month, and keys, and that the shifted date only places it. Dated terms resolve on the anchor date. A-9's 3 days count calendar days back from the shifted due date, or business days; pick one.

### M6. A job that becomes in use partway through its period

- **Case:** the owner turns the digest on on a Thursday; the flip to Release 2 at 15:00; detection starts after six months.
- **AD:** AD-15, with AD-25, FR-49, FR-42, FR-29.
- **Gap:** the current period has no success, so the digest goes out on Thursday at once rather than on Monday at 07:00, and every Release 2 daily job runs at the flip. The first statement expected run after the flip raises its alert for every item that was already open.
- **Change:** AD-15 states that a job's first period is the first one that starts after the job became in use (the time is recorded in the job state, H12). At the flip, the statement expected alert either covers only items opened after the flip or sends one alert counting the open ones; pick one.

### M7. Crypto at its bounds and at zero

- **Case:** a quantity at 10^15 units or a fetched price at 10^9 USD; a holding whose value rises past A-14's bound after it was entered; a sell or a fee in the asset larger than the holding; a fee that takes the quantity to exactly zero.
- **AD:** AD-13, with AD-9, FR-21, A-14.
- **Gap:** the bounds read as facts, not as refusals at named points. Refusing a holding whose value later passes A-14 would also refuse the price fetch that pushed it there. A zero quantity with a positive COP cost makes the average cost a division by zero. A negative quantity has no rule. Whether the COP value of a USD amount is bounded like a holding's is unstated.
- **Change:** AD-13 states:
  - an entered quantity at or above 10^15 and a fetched or manual price at or above 10^9 are refused (a fetched one fails the job visibly);
  - a holding's COP value is checked against A-14 only when a buy or an opening value is entered, at the latest price and TRM, never on a later valuation;
  - a sell or fee that would take the quantity below zero is refused;
  - at zero quantity, the remaining COP cost becomes realized and the average cost stays undefined until the next buy;
  - whether the COP value of a USD amount is bounded at all.

### M8. Length units, a row that cannot fit, and write responses over the cap

- **Case:** a 500-character statement description written in multi-byte characters; a description of 501 characters in an imported file; a transaction whose notes alone pass 25.000 characters; a confirm tool call that returns the stored values of a 5.000-row batch.
- **AD:** AD-18, with AD-11, A-14, FR-52, FR-54.
- **Gap:** "characters" can mean UTF-16 units (JavaScript), code points (Postgres), or bytes, and the parser and the tool layer can count differently. An over-length description at import has no rule (refuse the file or cut on output). Notes have no A-14 bound, so a page can hold zero rows behind a cursor that never advances. FR-54's "the response returns the values stored" has no cap rule for a large write.
- **Change:**
  - AD-18 counts Unicode code points everywhere.
  - AD-11 picks refuse or cut for an over-length description.
  - AD-18 guarantees that a page holds at least one row, by bounding every free-text field or by cutting a long field in tool output with a marker.
  - A write response that would pass the cap returns the write call id, counts, and a cursor into a list tool.

### M9. The idle warning across two tabs and a sleeping laptop

- **Case:** the owner works in tab A while tab B sits idle; the laptop sleeps for an hour and wakes; the client's clock runs off by minutes.
- **AD:** AD-4, with AD-22, NFR-4, UX rule A4.
- **Gap:** a navigation in tab A slides the server's window, but tab B keeps the deadline it rendered with and opens a warning for a live session. Tabs share only Salir and Seguir conectado on the channel. On waking, the delayed timer opens "se cerrará en 2 minutos" for a session that has already ended. An absolute deadline compared with a skewed client clock opens the warning at the wrong time.
- **Change:** AD-4 states:
  - every authenticated response the shell receives posts the new deadline on the same BroadcastChannel, and each tab reschedules its warning and closes an open one;
  - the page carries the remaining seconds, measured from when the shell received them, not a wall-clock instant;
  - on `visibilitychange`, on `pageshow`, and whenever a timer fires, the shell compares the elapsed time, and when the deadline has passed it goes to Iniciar sesión instead of opening the warning.

### M10. A Cloudflare Access session that ends before the app's

- **Case:** Access's own session ends partway through a form.
- **AD:** AD-19, with AD-4, AD-5, and Deferred (Access session length).
- **Gap:** a server action, or Seguir conectado, gets Access's login redirect instead of the app's result shape. Nothing says the form keeps what the owner typed. If the Access session is shorter than NFR-4's 24 hours, the owner is bounced from a live app session.
- **Change:** the Deferred item gives the owner a floor: the Access session is no shorter than NFR-4's 24 hours. AD-5 states that a server action response not in the app's result shape is treated as an ended session and keeps the typed values.

### M11. A grant losing one scope partway through a flow

- **Case:** the write lapse passes between a `needs_acknowledgement` call and its repeat, or while a batch the grant staged is still waiting.
- **AD:** AD-17, with AD-18, NFR-5, FR-51.
- **Gap:** neither the refusal code (`scope_missing` or `refused`) nor whether the lapse instant itself is still allowed is pinned. The spine does not say whether the tool list still offers write tools to a read-only grant, or what the connected-clients row shows.
- **Change:** AD-17 states that at and after the write lapse instant, a write call returns `scope_missing` naming the lapse date; the tools listed on each call follow the grant's live scopes; the row shows read only from that date; and a batch the grant staged stays waiting for the owner.

### M12. Who is the actor when the owner confirms a batch Claude staged

- **Case:** Claude stages a batch, the owner confirms it, and later the owner runs a range undo of that grant, or revokes the grant before confirming.
- **AD:** AD-3 step 1, with AD-7, AD-17, FR-27, FR-55.
- **Gap:** AD-3 takes the actor "from the session or grant that staged an import batch". The import story could post the owner's confirmation as the grant, which puts it in the grant's range undo and its write count, while the undo story treats it as the owner's write.
- **Change:** AD-3 states that the confirming caller is the write's actor and that the batch records its stager as provenance. The owner can confirm or discard a batch whose stager has since been revoked or has lapsed.

### M13. The deploy gate's "newest backup" races the daily backup

- **Case:** the owner passes the manual restore check, and the daily backup runs before the 5-minute timer deploys.
- **AD:** AD-28 step 3.
- **Gap:** the check must have passed "on the newest backup taken after the previous migration". The new daily backup is now the newest, so the gate refuses a deploy that was checked minutes earlier.
- **Change:** AD-28 requires a passing manual restore check, recorded after the previous migration, on a backup taken after that migration, and drops "newest".

### M14. A send repeated after a restart, and the provider's daily cap

- **Case:** the worker restarts (a deploy, the nightly reboot window) after the provider accepted an email but before the row was marked sent; a backlog after an outage, or many refusals in one day.
- **AD:** AD-15, with AD-31, FR-48, FR-64.
- **Gap:** the natural key prevents a second alert row, not a second email, and the drain must keep always-on alerts inside the email provider's daily cap (FR-48, FR-64).
- **Change:** AD-15 states that each send passes the outbox row id as the provider's idempotency key, where the provider offers one. The drain counts sends per provider day and sends the always-on types first (failed backup or restore check, attempts, new connected client, write limit, payment due), holding the rest.

### M15. Daylight saving outside the server

- **Case:** the owner's laptop is set to a zone with daylight saving while travelling; Claude sends a timestamp in its machine's local time; the host's reboot window and systemd timers.
- **AD:** AD-8, with AD-21, AD-32, R-13.
- **Gap:** AD-8 binds server code. A client script, such as a date default or the chart readout, can still format with the browser's zone. R-13 resolves zoned timestamps but says nothing of one without a zone. A stock VPS keeps UTC, so a reboot window written as 02:00 local falls at 21:00 Bogotá.
- **Change:** AD-8 states that client code never derives a date or time from the browser's zone: the server renders defaults, and any client formatter passes `timeZone: 'America/Bogota'`. R-13 refuses a timestamp that has no zone or offset. AD-32 states the host's timer and reboot times in UTC, with their Bogotá equivalent.

## Low

### L1. A-14's file bounds in units

- **AD:** AD-11, with AD-5.
- **Gap:** it is unstated whether 10 MB means 10.000.000 bytes or 10 MiB, which rows count toward 5.000 (data rows inside the mapped table, or every line), and whether the same row bound holds for a staging call's rows. A framework body limit written as "10mb" may mean MiB.
- **Change:** AD-11 names the byte count, counts data rows inside the mapped table (exactly 5.000 accepted, 5.001 refused), and applies the same bounds to staging calls. AD-5 names the body limit as a number above that byte count (for example 12 MB).

### L2. A threshold crossed in a month's last hours

- **AD:** AD-15, with FR-33.
- **Gap:** the daily budget check that runs after midnight on the 1st evaluates the new month, so a crossing on the last day of a month is never alerted.
- **Change:** AD-15 states that the budget check evaluates the month of the day its period covers, so the last day is checked once after it ends; or the owner accepts the gap.

### L3. Signs and pasted amounts under R-13

- **AD:** AD-13, with R-13, NFR-2.
- **Gap:** the app shows negatives with a true minus sign (U+2212), and es-CO formatting can put a no-break space after the currency code. R-13 does not say whether amount text carries a sign at all, or whether an amount pasted back from the app parses.
- **Change:** AD-13 states whether R-13 text takes a sign. If it does, U+2212 and the hyphen-minus both parse; if not, a signed amount is refused with its reason and the direction comes from its own field. A pasted amount with its code is either refused with a reason or parsed; pick one.

### L4. The date range R-13 accepts, and A-12's 3 days

- **AD:** AD-8, with AD-13, A-12.
- **Gap:** no year range is set, and a far-future USD transaction stays `rate_pending` with no manual offer for years. A-12's "3 days after" can be read as calendar or business days.
- **Change:** AD-8 names the accepted date range (for example the years the holiday data covers). AD-13 counts A-12's 3 days as Bogotá calendar days from the transaction date.

## Cases probed

| Case | Decided by an AD? | Could two stories differ? | Findings |
| --- | --- | --- | --- |
| A write at 23:59 and its job period | AD-8 fixes the zone, not the clock read or SQL | Yes | H3, H4, H8 |
| Budget month close at 00:00 on the 1st | AD-9 freezes, without saying how | Yes | H4, M4, L2 |
| February and the 31st, clamp and shift | AD-8 fixes the order | Yes, on month ownership, keys, lead days | H1, M5 |
| Catch-up after a long outage | AD-15 runs only the current period | Yes, edge-triggered or level-triggered | C1, H2, M6, M14 |
| Write limit windows at hour or day edges, across the runner's clock | AD-17 and the owner's ruling fix the windows and the reopening time | Yes, on serialization and counting | H13, H4, H3 |
| Keyset paging with the sort key edited | No | Yes | H5 |
| One-use key across a confirm dialog and a network retry | AD-3 decides `needs_acknowledgement` | Yes, on concurrency, final refusals, tool retries | H6, M1, M2 |
| Undo preview superseded repeatedly | No | Yes | M3 |
| Range undo over thousands of writes, and the 25.000 cap | Partly (AD-7); the cap does not bind it | Yes | H7, M8 |
| R-13 limits and A-14 at the maximum and one more | AD-13 fixes the amount bound (NFR-10 tests it) | Yes, on other bounds and units | M7, M8, L1, L3, L4 |
| Crypto at the largest quantity and price | AD-13's 80 digits hold the product exactly | Yes, on where bounds refuse and at zero | M7 |
| TRM missing (weekend, holiday, pending), manual entry, replacement | Partly (AD-13) | Yes | H10, L4 |
| A grant lapsing for one scope | AD-17 re-checks every call | Yes, on code, tool list, staged batches | M11, M12 |
| Idle warning across two tabs and a sleeping laptop | AD-4 shares Salir and Seguir conectado only | Yes | M9, M10 |
| A backup while a migration runs | No | Yes | H11, M13 |
| The release flip with open Release 1 items | AD-25 settles `awaiting_split` only | Yes | H9, H1, M6, H12 |
| Daylight saving in the owner's other tools | AD-8 binds the server | Yes, on client code and zoneless input | M15, H3 |
