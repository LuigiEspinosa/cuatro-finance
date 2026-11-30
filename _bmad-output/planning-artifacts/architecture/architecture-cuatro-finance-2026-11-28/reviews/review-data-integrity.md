# Review: data integrity of the ledger

Reviewer gate, data integrity lens. Spine read whole at `updated: 2026-11-29`; rules protected: PRD sections 3 and 4, FR-11, FR-18 to FR-29, FR-36, FR-37, FR-54, FR-55, FR-65, and NFR-1. The memlog's rulings stand: no finding reopens one, and DI-C1 names the isolation level that Block 1 item 3's "one transaction" leaves unstated.

**Verdict:** Each write is correct when it runs alone, but the spine leaves the concurrency model, the database guarantees, and the undo semantics of post-write effects unstated, so some orderings of owner and Claude writes can double count, strand a record, or leave a reconciled mark wrong; DI-C1 and the six high findings need AD changes before the epics step.

## Critical

### DI-C1: `runWrite` names no isolation level, so every check inside it is check-then-act

- **Scenario:** the owner saves an edit on Movimiento while a Claude tool corrects the same transaction; Claude records a charge on an account while the owner confirms an import on it; the owner undoes a category's creation while Claude records a transaction in that category; the official TRM job re-locks every transaction on a manual TRM while a Claude record locks a new transaction to that same manual row; FR-54 (A-13): concurrent write calls of one grant never exceed the hourly write limit; two writes in one statement period commit together.
- **ADs:** AD-3 (steps 2, 4, 5, 7), AD-7, AD-11, AD-13, AD-17.
- **Failure:** PostgreSQL and Prisma default to READ COMMITTED. AD-3 loads a target, compares its version, then updates, so two writes that both read version n both pass and the second overwrites the first, with a wrong audit before-value that later blocks or misdirects its undo. Every rule that reads other rows is unguarded too: the likely-duplicate check and the import's match pass miss each other's uncommitted insert, so one charge posts twice and the capture never joins the review queue as unmatched; the category is voided while a live transaction lands in it; the new transaction stays locked to the superseded manual TRM, outside R-2's re-lock, for good; FR-54's limit of 100 write calls an hour per connected client (A-13) must hold under concurrent calls; two reconciliation effects compute from two snapshots and record facts neither final state supports.
- **Change:** AD-3 states that `runWrite` runs each command in a SERIALIZABLE transaction and retries the whole command (version checks and post-write effects included) up to three times on a serialization failure or deadlock (SQLSTATE 40001 and 40P01, Prisma P2034), keeping the call's `now` and one-use key across retries, and returns `conflict` past that bound. Step 5 puts the version in the update itself (`UPDATE ... WHERE id = $1 AND owner_id = $2 AND version = $3`; zero rows is then told apart as `not_found` or `conflict` by one scoped read), and the audit before-values come from the read inside the same transaction. If NFR-9's run shows retries too often, per-account transaction advisory locks taken in account id order are the alternative; AD-3 records whichever is chosen, since every story inherits it.

## High

### DI-H1: No database constraint backs the invariants the spine states in prose

- **Scenario:** a double click or a second tab submits one key twice; the owner uploads and Claude stages for one account at once; two paths clear one transaction; a transfer is saved with one side, or three; a manual TRM and a fetched one cover the same date; a catch-up run inserts an alert twice; the fulfilment effect and the missed job each store the same computed occurrence.
- **ADs:** AD-3 step 2, AD-11, AD-13, AD-15, AD-34, the Structural Seed entity diagram (`TRANSFER ||--|{ TRANSACTION`).
- **Failure:** each invariant rests on application code reading first. DI-C1 narrows the window, but a story that forgets one check, or a job outside the command, breaks it silently. The diagram's one-or-more cardinality even admits the one-sided transfer FR-26 forbids.
- **Change:** AD-3 (or the Structural Seed) names the constraints migrations carry, in the migration's SQL where Prisma's schema cannot express them: a unique index on the audit call's one-use key where present, a repeat that hits it rolling back and returning the stored outcome; a partial unique index on import batches by account where the state is staged (FR-27); a partial unique index on consumed rows' cleared transaction where the row clears it (one to one, FR-28); a transfer row with two non-null, distinct, unique side columns, and the diagram corrected to exactly two; an exclusion constraint over the validity ranges of TRM rows in force, so each date has exactly one (R-2), with a replaced manual row kept as superseded; a unique index on the alert natural key (AD-15); a unique index on stored occurrences by event and scheduled date (AD-34); a CHECK at A-14's bound on every `*_centavos` column; and audit calls and changes insert-only, the app's database role holding no UPDATE or DELETE on them.

### DI-H2: Post-write effects have no stated undo semantics

- **Scenario:** Claude voids a transaction that had an open uncategorized item, and the effect closes the item; the owner undoes the void. Or the owner undoes a write whose effect removed a reconciled mark, then undoes that undo. Or the owner undoes a write that queued an alert.
- **ADs:** AD-3 steps 6 and 7, AD-7, AD-15, AD-34.
- **Failure:** step 6 writes the audit entry and step 7 runs the effects after it, so the spine never says whether an effect's changes are audit changes of the same write call. If they are not, the undo restores the transaction but nothing reopens the item: the transaction stays uncategorized with no item (a lost FR-32 record), and FR-55's "reverts one write call as a unit" fails. If they are, and the undo also re-runs the effects, an occurrence or item can be restored from the audit and re-derived at once, giving two items or a fulfilment the matcher would not choose. An outbox row or a "first reconciled" time cannot sensibly be restored at all.
- **Change:** AD-3 step 7 classifies each effect. Restored by undo, its changes being audit changes of the same write call written through the same handle: review item closures and openings, occurrence fulfilment and reopening, consumed row state. Re-derived on every write and never restored: reconciliation facts (DI-H3). Never undone: outbox rows and alerts (a sent alert stays sent, and its natural key stops a repeat). Every effect is idempotent, computing the target state and writing only the difference, so an undo that restores changes and then runs effects converges.

### DI-H3: The reconciliation refresh covers only the period that holds the changed transaction

- **Scenario:** a cleared transaction placed in one month by its row's date has its amount corrected while the next two months' statements are reconciled; or an adjustment in force is voided; or Claude's statement entry is confirmed, or that confirmation is undone; or a write moves a transaction's date from one period into another; or a same-currency transfer side's amount changes, changing the other account's side.
- **ADs:** AD-3 step 7, AD-9.
- **Failure:** the cleared balance at a closing date is cumulative (opening value, adjustments from the opening date, every cleared transaction placed on or before it), so a change in one period moves every later statement's cleared balance. AD-3 refreshes "each statement whose period holds a changed transaction", so the later statements keep their reconciled marks over a nonzero difference, against FR-29's "removes the reconciled mark from each statement whose cleared balance it changes". The rule also leaves the placement date unstated (FR-29 places a cleared transaction by its row's date), misses the old period when a date moves, misses writes that change no ledger transaction (a statement entry's confirmation, a row's state, an opening value), and misses a transfer's second account. With only two recorded facts (first reconciled, and the write that later moved the cleared balance), FR-29's "until each reconciles again" has no state to land in.
- **Change:** AD-3 step 7: import's effect refreshes, for every account the write touched (both sides of a transfer), every statement whose closing date is on or after the earliest old or new placement date of each changed transaction (a cleared one by its row's date, any other by its own); every statement of the account when an opening value or an adjustment, or its confirmation state, changes; and the statement itself when its entry is confirmed or rejected, or either is undone. The facts are re-derived each time: the first reconciled time (kept once set), the write that last moved a reconciled statement off zero, and the time it last returned to zero, so both Sin conciliar and reconciled again derive from them.

### DI-H4: A transfer link made by a later write is not a reference, so undoing the earlier create strands a record

- **Scenario 1:** an import posts a row as a transaction on a savings account; a later import on a card account links its payment row as a transfer side to that transaction; the owner undoes the first import.
- **Scenario 2:** an import posts a row that a transfer rule marks; the owner resolves the unmatched transfer candidate by linking it to another account, which generates the other side; the owner undoes the import.
- **ADs:** AD-7, AD-11.
- **Failure:** AD-7 refuses undoing a create only "while live records reference it", and FR-55's list of references names no transfer link. In scenario 1 the undo voids the savings transaction and, by FR-25's rule that voiding either side voids both, the card side, while the card row stays consumed: the card payment leaves the ledger, and re-importing that file skips its row as a duplicate. In scenario 2, FR-55's import exception returns the counterpart to unlinked because the import did not create it, so the generated side stays live with nothing behind it, a movement that never happened, counted in its account once it has an amount.
- **Change:** AD-7: a transfer link that a later write made to a record is a live reference, so undoing that record's create (an import's included) is refused naming the linking write, which the owner undoes first. FR-55's exception stays for links the undone write made itself. A generated side is created by its linking write, so undoing that write voids it as a create.

### DI-H5: Import classes are computed at staging and never re-checked at confirmation

- **Scenario:** Claude stages a statement's rows; before the owner confirms, Claude records a capture that a staged new row should match, or the owner voids the transaction a staged row matched, or an undo returns a consumed row to skipped.
- **ADs:** AD-7, AD-11.
- **Failure:** AD-7 gives a batch a state and version and AD-11 classifies at staging, but nothing makes the confirm re-run the classifier. Confirming then posts the new row beside the capture (one charge twice, the capture never offered as a match), or clears a voided transaction. AD-7's supersede rule names undo previews only, while UX rule A8 says any preview whose records changed refreshes before anything applies.
- **Change:** AD-11: the confirm command re-runs the classifier for every staged row inside its own `runWrite` (under DI-C1) and applies only when every row's class and candidate equal what the preview showed; otherwise it changes nothing, stores the new classes, and returns the changed rows to be seen again, as AD-7 does for undo previews.

### DI-H6: An `awaiting_amount` side has no amount, so its own row cannot match it

- **Scenario:** the owner links a COP savings row as a conversion transfer to a linked USD card account; the generated USD side is `awaiting_amount`. The next USD card statement, holding that payment's row, is imported.
- **ADs:** AD-10, AD-11, AD-14.
- **Failure:** FR-28 matches on the same amount (a near amount only for a Claude capture), and FR-26's transfer-side link needs an unlinked transaction, which the generated side is not. The row classes new and posts; when the owner later gives the side its amount, the payment counts twice on the USD card. The spine never says how a generated side meets its row.
- **Change:** AD-11: the match step also tests a staged row against the `awaiting_amount` sides on its account: same direction as the side, a date inside A-5's window, and an implied rate (the other side's amount against the row's) within A-11's 5 percent of the TRM. Confirming the match gives the side the row's amount, ends `awaiting_amount`, stores the implied rate, and clears the side. Two or more candidates go to review like any match.

## Medium

### DI-M1: Acknowledgement is by code, while FR-56 acknowledges each candidate by id

- **Scenario:** Claude records a charge, gets `needs_acknowledgement` with one likely duplicate, asks the owner, and repeats; meanwhile the owner enters the same charge on Movimientos.
- **ADs:** AD-6, AD-18.
- **Failure:** AD-6 applies the repeat "with those codes acknowledged", so acknowledging `likely_duplicate` also passes a candidate the first call never showed, and the charge posts twice.
- **Change:** AD-6: an acknowledgement names each warning code with the candidate ids it covered; the repeat re-runs every check inside its `runWrite` and applies only when each warning found now is acknowledged by code and id, otherwise returning `needs_acknowledgement` with the new set.

### DI-M2: Undo previews evaluate refusals against the current state, not in order

- **Scenario:** one grant created a category (W1), then recorded a transaction in it (W2); the owner range undoes that grant's day. Separately, after a single undo's preview, Claude records a transaction in the category whose creation is being undone.
- **ADs:** AD-7.
- **Failure:** judged against the current state, W1's undo is refused (a live transaction references the category) and listed as skipped, though it succeeds once W2's undo, applied first, has voided the transaction; the reverse also happens, an undo listed as applying becoming refused once a newer one applies. And AD-7 supersedes a preview only when a listed record changes: a new reference changes no listed record, so the apply voids a category a live transaction now sits in.
- **Change:** AD-7: a preview, single or range, is computed by running the undos newest first in a transaction that rolls back, each against the state the previous one left. The apply recomputes that list inside its own `runWrite` and applies only when it equals the confirmed preview (records, values, skips, and causes); otherwise it supersedes the preview and lists again.

### DI-M3: The class order leaves out the outcomes that are not one of the four classes

- **Scenario:** a card row for a later cuota has the same amount as a Claude capture of a new purchase inside the match window; another row is a payment that could link as a transfer side; a third is dated before the opening date.
- **ADs:** AD-11, AD-14.
- **Failure:** AD-11 says a staged row "takes exactly one of the PRD's four classes", tested as duplicate, match, near duplicate, new. FR-26, FR-28, and FR-36 add three more outcomes: link to a cuota purchase (never posting as a purchase), link as a transfer side, and skip as dated on or before the opening date. Stories can place them differently: a cuota row tested for match first clears the capture as if it were the cuota, and one tested as new posts the purchase a second time.
- **Change:** AD-11 fixes one order in the domain core's one classifier: duplicate; dated on or before the opening date (skipped and listed); later cuota link; match (generated and `awaiting_amount` sides included, DI-H6); transfer side link; near duplicate; new. Importar's groups map from those outcomes.

### DI-M4: No one rule says which transactions count, and where they are placed

- **Scenario:** the forecast, dashboard, reconciliation, and backup stories each write their own ledger sum.
- **ADs:** AD-9, AD-10, AD-29.
- **Failure:** AD-10 names an in-force filter and an active filter, but nothing names the shared transaction predicate and placement: not voided; not `awaiting_amount`; an adjustment only once in force, placed at the opening date (FR-29 counts it from there); `rate_pending` at the latest TRM; a cleared transaction by its row's date for the cleared balance and by its own date for the balance, budgets, and history. A sum that misses one rule gives two figures for one account, and the backup manifest and FR-19's contract test then check against whichever variant they used.
- **Change:** AD-9: the ledger module owns one balance query and one cleared balance query carrying that predicate and placement; every consumer (screens, compute, tools, reconciliation, the backup manifest) calls them, and no other code sums transactions.

### DI-M5: The reconciliation's list of writes cannot be rebuilt from the audit log as specified

- **Scenario:** one write changes only a transaction's amount; a later write moves its date into another period; the first period's reconciliation lists the writes in it.
- **ADs:** AD-3 step 6, AD-9.
- **Failure:** AD-9 makes that list a query over the audit log, but an audit change holds only the fields that changed, so the first write carries no date or account. Placing it needs the transaction's date and clearing row at that moment, which a query would have to rebuild by replaying later changes backwards; a query that joins today's date files the write in the wrong period.
- **Change:** AD-3 step 6: each audit change on a transaction also records its account and its placement date before and after (the row's date if cleared, its own otherwise), whatever fields changed, and the period query reads those. The alternative is import's effect (DI-H3) recording the write id against each statement it refreshes; AD-9 names one of the two.

### DI-M6: The crypto average-cost chain has no total order, no exactness rule, and no overdraw refusal

- **Scenario:** a buy and a sell on one date; a sell of the whole holding; the owner moves a buy's date after a sell it funded; Claude records a sell while the owner edits an earlier buy.
- **ADs:** AD-9, AD-13.
- **Failure:** average cost at a sell depends on what precedes it, and AD-9 gives no tiebreak within a date, so two queries can order a same-day buy and sell differently and report two realized gains. Rounding the running cost or the per-unit cost at each event drifts from NFR-1's single rounding. Nothing refuses a write that leaves the quantity negative at some later point in the chain (the moved buy), where average cost divides by zero or turns negative.
- **Change:** AD-9: the chain orders events by date, then creation instant, then id; it carries quantity and total COP cost unrounded at the money layer's precision, removing cost on a sell as total cost times quantity sold over quantity held, and rounds each shown figure once. AD-13 refuses any write after which the quantity is negative at any point in the account's chain, checked over the whole chain inside that write (DI-C1 covers the concurrent case).

### DI-M7: Prisma's Decimal is a separate constructor from the money layer's

- **Scenario:** a crypto value is computed from a quantity and a price read through Prisma.
- **ADs:** AD-13, AD-1.
- **Failure:** Prisma returns `NUMERIC` columns as instances of its own bundled Decimal class, which the money layer's 80-digit, half-even setting does not configure (decimal.js defaults to 20 significant digits and half-up). Arithmetic called on such an instance inside `lib/money` rounds quantity times price times TRM at 20 digits in the wrong mode, so AD-13's "holds exactly" fails without any lint rule noticing.
- **Change:** AD-13: `lib/money` makes its own constructor with `Decimal.clone({ precision: 80, rounding: Decimal.ROUND_HALF_EVEN })`, and the data layer converts every `NUMERIC` value to it by string at the repository boundary, so no Prisma Decimal reaches the money layer; one unit test asserts that a product needing more than 20 digits comes back exact.

### DI-M8: An account's currency and an asset's decimals are not fixed once used

- **Scenario:** an account edit, from a screen or from Claude's "change their details" tool, changes an account's currency after transactions exist; or an asset's declared decimals drop below what its stored quantities use.
- **ADs:** AD-13, AD-10.
- **Failure:** every stored `*_centavos` amount on the account is read in the other currency, USD transactions appear without locked rates, and history totals change; a reduced decimal count leaves stored quantities that R-13 would now reject.
- **Change:** AD-13: an account's currency and its crypto asset are set at creation and no command changes them; an asset's declared decimals never fall below the largest scale a stored quantity uses; a transaction's account never changes (FR-25 edits only description, category, date, amount, and notes).

### DI-M9: Tool writes carry neither the version read nor a retry key

- **Scenario:** Claude lists a transaction, the owner edits it on screen, then Claude's correction arrives. Or a client retries a create (an account, a category, a rule, a recurring event, a transfer) whose first attempt committed but whose response was lost.
- **ADs:** AD-3 steps 2 and 5, AD-18.
- **Failure:** AD-3 compares "the version the caller read", but AD-18 never has read tools return versions or write tools take them, so a tool write has nothing to compare and silently overwrites the owner's edit, skipping the A6 check screens get. The one-use key covers screen submissions only, so a retried create with no likely-duplicate rule is stored twice.
- **Change:** AD-18: every read tool returns each record's version, and every write tool that changes an existing record requires it, refusing a stale one with `conflict` and the current values. Every create tool takes a client-chosen request id that `runWrite` records like the screen's one-use key (DI-H1's unique index), returning the stored outcome on a repeat.

## Low

### DI-L1: A refused call's audit and key cannot live in the transaction that refused

- **ADs:** AD-3, AD-5.
- **Failure:** FR-55, FR-54: every refused call (`conflict`, `limit_reached`, `invalid_input`) keeps its audit call and the key's final-refusal record, written after the command's rollback, and a corrected resubmission of a refused form is treated as a new submission.
- **Change:** AD-3: a refusal rolls back the command's transaction, then writes its audit call and the grant's last use in a second transaction. A refused server action returns a freshly minted key and the target's current version beside `current`, so the corrected resubmission is a new submission.

### DI-L2: One `now` per write call

- **ADs:** AD-3, AD-8, AD-9.
- **Failure:** a write at the last second of a Bogotá month, retried after midnight under DI-C1, or a command that reads today twice, can put the default date, the budget freeze check, and the audit time on different sides of midnight.
- **Change:** AD-3 takes one `now` when the call starts, passes it to every domain function and effect, keeps it across retries, and uses it as the audit time.

### DI-L3: Rate writes other than re-locks, and an undo to a date with no TRM

- **ADs:** AD-7, AD-10, AD-13, AD-15.
- **Failure:** AD-7 bars undoing "a rate re-lock" alone, but not the write that locks a `rate_pending` transaction or the TRM row replacement inside the official re-lock write, so a story could offer Deshacer on them and return a transaction to pending under a published rate. "Recomputed at the TRM in force for the restored date" has no answer when no TRM covers that date yet. A job write refused with `conflict` has no stated retry.
- **Change:** AD-7: the lock from `rate_pending`, the official replacement with its re-locks, and its TRM row change form one class of rate writes that are never undone on their own. An undo whose restored date has no TRM returns the transaction to `rate_pending` and queues the fetch (AD-15). A job write refused with `conflict` re-reads and retries on its next run, recorded in job state.

### DI-L4: AD-34's undo sentence reads two ways

- **ADs:** AD-34.
- **Failure:** "FR-55 refuses an undo while fulfilled occurrences reference a record" sits beside "a void or an undo of the fulfilling transaction reopens the occurrence"; read literally, undoing the fulfilling transaction's create is refused, since its occurrence references it.
- **Change:** reword as "FR-55 refuses undoing a recurring event's creation while fulfilled occurrences of it exist; undoing or voiding a fulfilling transaction reopens its occurrence."

### DI-L5: The undo check compares values in no stated form

- **ADs:** AD-3 step 6, AD-7.
- **Failure:** the refusal check compares a field's current value with "the value that write set"; `NUMERIC(38,18)` text (1.5 against 1.500000000000000000), bigints, and dates compared as stored text can refuse a valid undo or pass a changed one.
- **Change:** audit changes store each value in its column's canonical text (the money layer's exact string at the column's scale, ISO dates), and the check compares that form.

### DI-L6: The backup manifest's balances come from a different snapshot than the dump

- **ADs:** AD-29.
- **Failure:** a Claude write committed between the manifest query and `pg_dump`'s snapshot makes the restore check fail on a sound backup, or hide a real loss.
- **Change:** the backup job opens a REPEATABLE READ transaction, computes counts and balances there (with DI-M4's query), exports its snapshot, and runs `pg_dump --snapshot` on it.

### DI-L7: Allocation and aggregate rounding are left to each story

- **ADs:** AD-13.
- **Failure:** NFR-1 puts a division's residue on the last part and rounds a total from the exact sum, but AD-13 says only "rounded once", so cuota schedules, installment schedules, and payment splits can each allocate their own way, and a total can be summed from rounded parts.
- **Change:** AD-13: `lib/money` holds one split function (parts rounded half-even, residue on the last part, parts summing to the whole) that every divider calls; aggregates (net worth, totals across accounts, crypto values) sum unrounded values and round once at output; a transfer's spread is computed from its two stored amounts and the TRM, never from the implied rate rounded to 6 decimals.

### DI-L8: The interactive transaction timeout

- **ADs:** AD-3, AD-27.
- **Failure:** Prisma's interactive transactions default to a 5 second timeout, so a 5.000-row confirm (A-14) with its classifier re-run (DI-H5) and effects, or a long range undo, can roll back every time and never apply.
- **Change:** `runWrite` sets its timeout from NFR-9's measured worst case for those commands, and the integration tests include a 5.000-row confirm.

### DI-L9: Undoing the undo of a create skips FR-55's void checks

- **ADs:** AD-7.
- **Failure:** undoing a create voids the record; undoing that undo returns it to live, a void undone in effect, but AD-7 applies FR-55's likely-duplicate warning and the clearing-row move only to "undoing a void", so the restored record and a transaction posted since can both count.
- **Change:** AD-7: any undo that returns a voided record to live runs the undo-a-void checks.

### DI-L10: Confirming a waiting input checks the in-force version, not the waiting input's own

- **ADs:** AD-10, AD-3 step 5.
- **Failure:** if any command can change a waiting input, the owner can confirm values the page never showed, since AD-10 compares only against the version in force when the input was entered.
- **Change:** AD-10: the confirm targets the waiting input at the version the page read, as well as checking the in-force version it was entered against.

## Scenario coverage

| Lens scenario | Can an ordering break it today | Findings |
| --- | --- | --- |
| Claude tools and screens writing at once, version checks, one-use keys | Yes: lost updates, double posts, a key applied twice | DI-C1, DI-H1, DI-M9, DI-L1 |
| Void, undo, range undo, re-lock under R-2, import undo | Yes: a stranded or phantom transfer side, wrong skips, an effect not restored | DI-H2, DI-H4, DI-M2, DI-L3, DI-L9 |
| Transfers, same and cross currency, `awaiting_amount` | Yes: a double-counted conversion, a transfer of one side | DI-H1, DI-H4, DI-H6 |
| Consumed rows and the four classes | Yes: stale classes at confirmation, cuota rows ordered loosely | DI-H5, DI-M3, DI-M1 |
| In-force filter for Claude-entered inputs | Holds for the value in force; the waiting input's own version is unchecked | DI-L10, DI-M4 |
| Computed balances, cleared balances, reconciliation facts | Balances hold by construction; reconciled marks go stale | DI-H3, DI-M4, DI-M5, DI-L6 |
| Precision, single rounding, residue, crypto average cost | Yes, through the Decimal constructor and the cost chain | DI-M6, DI-M7, DI-L7 |
| Dates in Bogotá | Holds, apart from one `now` per call | DI-L2 |
| Audit log sufficiency for every FR-55 undo | Field restores hold; effects, placement, and value form are missing | DI-H2, DI-M5, DI-L5 |

What holds: consumed rows that never change (AD-11), balances computed on read with no stored figure to drift (AD-9), R-2's re-lock-on-undo rule kept out of the refusal check (AD-7), Bogotá `DATE` columns with one date module (AD-8), and alerts that refuse a second insert by natural key once DI-H1 makes that key a unique index.
