# Gate fix verification: Cuatro Finance architecture spine

**Verdict:** every OWNER item and all 158 AUTOFIX changes landed, none landed twice, and no REJECT item slipped in, but the merged edits left 22 residual issues (0 critical, 2 high, 5 medium, 15 low), so the spine needs one short fix pass before the epics step.

Inputs read on 2026-11-29: `ARCHITECTURE-SPINE.md` (643 lines, in full), `reviews/review-triage.md` (751 lines, in full), `.memlog.md` lines 15 to 22 and 68 to 80. Line numbers below are the spine's. Each fix is written in the spine's Rule register. "Replace" swaps the quoted text exactly.

## Residual issues

### High

1. **AD-29 with AD-28 step 4 (high): the per-period dedupe can skip the deploy's pre-migration copy.** AD-28 step 4 runs the backup on demand before migrations, and the rollback runbook restores "the pre-migration copy". AD-29 (line 333) lets "the backup" skip the dump when a verified copy for its period exists, which is every deploy after the nightly backup. As written, restoring after a failed migration loses that day's writes. Object names that carry only the date would also collide for two copies on one day.
   - Replace "Before it dumps, the backup checks whether the bucket already holds a verified copy for its period, and when it does it only records success." with:
     > Before it dumps, the daily job checks whether the bucket already holds a verified copy for its period, and when it does it only records success; the deploy's on-demand backup always dumps (AD-28).
   - Replace "object names carrying dates only" with:
     > object names carrying the date and time only

2. **AD-17 with AD-3 (high): FR-51, NFR-5: presenting a rotated refresh token revokes its grant under an actor AD-3 accepts, and that revocation and the grant's terminal state commit even when the call is refused.** AD-17 (line 232) names "one revoke command", and AD-3 (lines 117 and 231, and step 1) must name that actor and the second-transaction commit. Four edits:
   - AD-3 step 1: replace "or as a provisioning actor for the provisioning and TOTP recovery commands, never from input;" with:
     > as a provisioning actor for the provisioning and TOTP recovery commands, or as a system actor keyed by grant for a grant's move to its terminal state and its revocation on a rotated refresh token (AD-17), never from input;
   - AD-3 owner-only list: replace "revoking connected clients (FR-51)" with:
     > revoking connected clients (FR-51; AD-17's revocation on a rotated refresh token is the one exception)
   - AD-3: replace "A refusal rolls back the command's transaction, then its audit call (code, actor, tool or command, time) and any attempt count commit in a second transaction." with:
     > A refusal rolls back the command's transaction, then its audit call (code, actor, tool or command, time), any attempt count, and any grant moved to its terminal state commit in a second transaction.
   - AD-17: replace "presenting a rotated one revokes its grant and raises the always-on alert." with:
     > presenting a rotated one revokes its grant, under AD-3's system actor keyed by grant, and raises the always-on alert.

### Medium

3. **AD-3 constraints (medium): the one-use key is unique globally, but AD-18 makes a tool's request id client-chosen and per grant.** Two grants that pick the same request id would collide, and the second create would get the first one's stored outcome without being applied (FR-56, A7). Replace "a unique one-use key on audit calls;" with:
   > a unique one-use key on audit calls, a tool's client-chosen request id unique per grant (AD-18);

4. **AD-7 (medium): the list of named inverses includes "R-2's USD re-lock", which contradicts the line that says a rate re-lock is never undone on its own (FR-55, owner item 11, line 151).** Replace "FR-65 confirmation, R-2's USD re-lock, and the void with a likely duplicate." with:
   > FR-65 confirmation, a USD transaction edit whose undo re-locks at the restored date (R-2), and the void with a likely duplicate.

5. **AD-15 (medium): the level-triggered evaluation has no lower bound.** Line 207 evaluates "every subject due up to the end of its period", but line 206 makes a job's first period the first that starts after the job came into use. As written, a job's first run raises every historical subject that has no key yet. Replace "it evaluates every subject due up to the end of its period whose key was never inserted" with:
   > it evaluates every subject due from the start of its first period up to the end of its current period whose key was never inserted

6. **AD-19 (medium): the Access assertion check has no environment rule (FR-6, decision 7).** Development and CI run without Access, so the journey checks cannot pass as written, and each story would invent its own switch. AD-16 already gives the connecting-address header an environment rule. Add after "its second outbound call (AD-15).":
   > In production the config module refuses to start without the Access team domain and application audience, so the check is never off there; development and CI, where no Access runs, skip it, as AD-16 records one fixed local source there.

7. **AD-28 (medium): the host part's 15-minute staleness test reads a file recorded only hourly.** The file is mounted only into `worker`, whose hourly self-check records it (line 326). `/health` is served by `app`, so it can only judge "older than 15 minutes" from a snapshot that can be up to an hour old. Replace "The file is mounted read-only into `worker`, whose hourly self-check records it in job state, and" with:
   > The file is mounted read-only into `worker`, whose runner records it in job state every 5 minutes, the hourly self-check included, and

### Low

8. **AD-28 (low): the order of steps reads the image before pulling it.** Line 315 verifies the image and reads files out of it, and only then does step 1 pull it. Replace "On a new digest it first verifies the image's build attestation (AD-27), then reads" with:
   > On a new digest it first pulls the image by digest, verifies its build attestation (AD-27), then reads

   and replace "1. pulls the image by digest;" with:
   > 1. refuses the digest and records the outcome when the attestation or a file read failed;

9. **AD-28 (low): one sentence no longer binds anything.** Under owner item 6, every migration passes step 3, so in "A migration that rewrites values carries its own down step or is gated as step 3 gates." the second alternative is always met. Delete that sentence; step 3 and the pre-migration copy already cover it.

10. **AD-3 step 7 (low): the review effect is stated more narrowly than in AD-7.** AD-7 (lines 147 and 149) also closes condition items when the condition stops holding and reopens items. Replace "review closes items whose subject was voided or undone (FR-32);" with:
    > review closes items whose subject was voided or undone or whose condition stopped holding, and reopens them when the subject is live and the condition holds again (FR-32, AD-7);

11. **AD-3 (low): the provisioning actor rule appears twice, in step 1 and in the paragraph after the steps.** Replace "The provisioning actor is accepted only by the two host commands, provisioning and TOTP recovery, each audited like any write." with:
    > Both host commands are audited like any write.

12. **AD-7 (low): one outcome has two mechanisms.** Line 150 has the owning module release the occurrence and the review item, while line 149 gets the same result by running the effects after the undo (fulfilment and review closure are effects, AD-3 step 7 and AD-34). Replace "Every other reference to the voided record is released in the same `runWrite` by its owning module: the row posts as new after the acknowledgement, the occurrence reopens, the review item closes, the mark drops." with:
    > Every other reference to the voided record is released in the same `runWrite`: its owning module posts the row as new after the acknowledgement and drops the mark, and the effects that run after the undo reopen the occurrence and close the review item (AD-3 step 7).

13. **AD-10 (low): "on a mismatch" covers two versions, and one of them contradicts AD-3 step 5.** A stale target version is `conflict` under AD-3 step 5. Replace "on a mismatch it returns `needs_acknowledgement` naming the write that changed it." with:
    > a stale waiting input returns `conflict` (AD-3), and an in-force value that changed since entry returns `needs_acknowledgement` naming the write that changed it.

14. **AD-13 (low): the decimal precision rule appears twice, once as prose and once as the `Decimal.clone` call.** Replace "decimal.js runs at 80 significant digits (raised from today's 20) with half-even rounding, and each value is rounded once as NFR-1 states. `lib/money` makes its own constructor with `Decimal.clone({ precision: 80, rounding: Decimal.ROUND_HALF_EVEN })`, and repositories convert every `NUMERIC` value to it by string" with:
    > decimal.js runs through `lib/money`'s own constructor, `Decimal.clone({ precision: 80, rounding: Decimal.ROUND_HALF_EVEN })` (80 significant digits, raised from today's 20), and each value is rounded once as NFR-1 states. Repositories convert every `NUMERIC` value to that constructor by string

15. **Consistency Conventions, Naming: data (low): the cell says "enum values upper snake case" twice, while the ADs write the states in lower case.** Replace "AD-10's states are enum values in upper snake case (`RATE_PENDING`, `AWAITING_AMOUNT`, `AWAITING_SPLIT`)" with:
    > AD-10's states, written `rate_pending`, `awaiting_amount`, and `awaiting_split` in the ADs, are the enum values `RATE_PENDING`, `AWAITING_AMOUNT`, and `AWAITING_SPLIT`

16. **AD-15 (low): the natural-key list misses alert types.** AD-3's unique alert natural key binds every alert type, but no key is fixed for the new connected client, rotated refresh token, statement expected, and host command alerts. Replace "attempts, the source or account and the lockout start (FR-64)." with:
    > attempts, the source or account and the lockout start (FR-64); a new connected client, the grant; a rotated refresh token, the grant; statement expected, its review item; a provisioning or TOTP recovery run, its write call.

17. **AD-2 (low): the global table list falls short of the ownership table, and one cross-reference points at the wrong AD.** The ops row also marks restore checks as global, and AD-15 says nothing about job actors (AD-3 step 1 does).
    - Replace "TRMs, asset prices, UVR values, job state, the outbox, and backup records." with:
      > TRMs, asset prices, UVR values, job state, the outbox, backup runs and manifests, and restore checks.
    - Replace "take scope from that actor (AD-15)." with:
      > take scope from that actor (AD-3, AD-15).

18. **AD-29 (low): it cites "AD-32's yearly workflow", but AD-32 defines a scheduled drill-log workflow that has to run more often than once a year.** Replace "and AD-32's yearly workflow fails when either is overdue" with:
    > and AD-32's drill-log workflow fails when either is more than a year old

19. **AD-30 (low): "its own" has no noun.** Replace "`app` holds the auth secret list and its own;" with the following, with the noun confirmed (the database credential is the likely one):
    > `app` holds the auth secret list and its own database credential;

20. **AD-26 (low): "which has egress" can be read as applying to `cloudflared` alone, but `app` needs egress for its two outbound calls (AD-15).** Replace "`app` shares the tunnel network with `cloudflared`, which has egress, and `worker` joins its own network with egress." with:
    > `app` and `cloudflared` share the tunnel network, which has egress for the tunnel and for the app's two outbound calls (AD-15), and `worker` joins its own network with egress.

21. **AD-32 with AD-27 (low): the `actions: write` keep-alive token sits next to AD-27's read-only rule for jobs that install or test.** Replace "every scheduled workflow re-enables itself and the others through the Actions API with an `actions: write` token on each run," with:
    > every scheduled workflow re-enables itself and the others through the Actions API on each run, from its own job that holds only `actions: write` and installs nothing (AD-27),

22. **AD-33 (low): "U3 keeps vitest and vite" can be read as "U3 leaves them unchanged", but the Stack bumps both in U3.** Replace "while U3 keeps vitest and vite." with:
    > while U3 still carries the vitest and vite bumps the Stack names.

## Verified as landed

**OWNER items (all 14):**
- T-1: memlog line 17 matches the compliance text, and event line 72 records the approval.
- T-2:
  - AD-29: "pings a Healthchecks.io free check whose 26-hour grace".
  - The Stack row, AD-30's ping URL, AD-15's heartbeat service, and the diagram's HC node are all in place.
  - The Deferred heartbeat entry is gone, and the owner's work names the check.
- T-3: AD-30 "`lib/crypto` stays available with no MVP field", and AD-29's restore set has "the field key list while one exists".
- T-4: the Stack keeps date-holidays 3.39.2, with no hand-kept table.
- T-5: AD-3 "SERIALIZABLE transaction and retries the whole command ... (SQLSTATE 40001 or 40P01)".
- T-6: AD-28 step 3 "refuses any pending migration unless a manual restore check passed after the previous migration", with the `auth_` drill condition.
- T-7: AD-19 "verifies Cloudflare's Access assertion", AD-15 "two outbound calls", and the diagram's signing keys edge.
- T-8: AD-27 "NFR-9 runs as one script under `ops/` ... CI carries no Lighthouse gate".
- T-9: AD-32 "`cloudflared` keeps an exact pin ... NFR-13's one named exception", AD-28 "brings `cloudflared` to its pinned release", and the Stack row cites AD-32.
- T-10: AD-17 "Every write tool call that passes the scope and grant checks counts".
- T-11: AD-7 "neither is any other write a job derives from state".
- T-12: AD-7 "A transfer link a later write made to a record is a live reference".
- T-13: AD-29 "written with one leading apostrophe".
- T-14: AD-12 "Tool lists page by keyset over the creation instant plus the record id".

**Critical AUTOFIX (all 13):**
- AD-3: T-24 (the effect list, idempotent effects).
- AD-7: T-49 (FR-55's reference list), T-50 (restores only the command's own changes).
- AD-10: T-62 (an adjustment is a ledger transaction kind).
- AD-15: T-79 (the wait doubles from 1 minute).
- AD-28: T-130 (a copy of the committed script that the owner installs), T-131 (step 5 waits on readiness only), T-135 (the root-owned status file).
- AD-29: T-140 (compliance-mode retention of at least 29 days).
- AD-31: T-144 (the reach, readiness, jobs, backup, and host parts).
- AD-32: T-145 (re-enables itself and the others).
- AD-34: T-153 (refuses undoing a recurring event's creation).
- Structural Seed: T-170 (the ownership rows and the tree).

**High AUTOFIX (all 50):**
- Inherited Invariants: T-15 (the AD-19 row).
- AD-1: T-18 (the allowlist bullets and the completed diagram).
- AD-2: T-23 (global tables, the seed, the job actor).
- AD-3: T-25 (import refresh), T-26 (attempt and provisioning actors), T-27 (a fresh key per result), T-28 (one conditional update), T-29 (SQL constraints), T-30 (the second transaction, 401 with challenge), T-31 (version scope), T-33 (the clock read once).
- AD-4: T-38 (`updateAge` 0, 24-hour cap), with its checks in AD-27.
- AD-5: T-42 (the shell focus hook).
- AD-7: T-47 (condition items), T-48 (generic restore, voided state).
- AD-8: T-54 (branded date type), T-55 (half-open UTC ranges), T-56 (the accounts query, anchor month).
- AD-10: T-63 (FR-65 rows).
- AD-11: T-66 (confirm re-runs the classifier), T-67 (`awaiting_amount` match).
- AD-13: T-73 (TRM validity range, band).
- AD-15: T-80 (in-use predicates), T-81 (natural keys), T-82 (level-triggered).
- AD-16: T-87 (exactly `["none"]`).
- AD-17: T-95 (last use, terminal state, rotation), T-96 (the grant row lock).
- AD-18: T-98 (token checks), T-99 (versions, request id), T-100 (no audit entries).
- AD-20: T-107 (one exclusion list), T-108 (forced colors).
- AD-27: T-126 (attestation, permissions), T-127 (floor homes).
- AD-28:
  - T-132 (attempted digests).
  - T-133: the pre-launch records landed, and its first sentence is carried by T-6's step 3.
  - T-134 (step 4 lock, failed migration exits).
- AD-29: T-137 (snapshot manifest, streaming), T-138 (restore-set check, host-loss drill), T-139 (the runbook's held or minted variables).
- AD-33: T-148 (step 8).
- AD-34: T-154 (missed stays a candidate), T-155 (flip instant).
- Consistency Conventions: T-157 (dates, `NUMERIC`), T-158 (Mutation, Config, Auth), T-160 (Seeds), T-162 (Styling).
- Stack, AD-26, AD-32: T-163 (trixie in all three; "bookworm" now appears only in AD-32's support note).
- Structural Seed: T-169 (transfer sides, the four paths, `.well-known/`).

**Medium and low AUTOFIX:**
- All 59 mediums and 36 lows were checked, not only one in three, and all landed.
- Merges kept the meaning: T-66 with T-69 in AD-11; T-136 adjusted to T-9's pin; T-167's cloudflared row cites AD-32 instead of a triage id.
- T-172 landed, and the 11 deferred items entered Deferred (T-186 to T-196, with T-194 and T-195 folded into the U7 entry).

**Consistency checks:**
- **Landed twice:** nothing landed twice by accident. The repeated passages (the inherited AD-17(b) row and AD-19; AD-2 and Seeds; AD-3 and Mutation; AD-30 and Config) are each pasted by two triage changes on purpose.
- **REJECT items:** none of T-175 to T-185 appears in the spine.
- **Deferred entries:** no entry is already decided by an AD. The statement expected dismissal stays owner-only in AD-3, as its own entry says.

**Security rule: pass.**
- No sentence states what the shipped code lacks, how anything could be exploited, or where a weakness lives.
- Some text names shipped files or versions: the "today" versions in the Stack, AD-24's old routes, AD-1's old helpers, and the Seeds cell's seed file. None of them is tied to a weakness.
- NFR-6's recorded response appears nowhere. AD-25, AD-28 step 2, the status file, and the runbook name only the mechanism.

**Privacy rule: pass.** The spine names no institution, account number, balance, personal amount, income, employer, tax position, or holding. Its examples are generic.

**Punctuation:** the spine has 0 em dashes and 0 en dashes, and no emoji.
