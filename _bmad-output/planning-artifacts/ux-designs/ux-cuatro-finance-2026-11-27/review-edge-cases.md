# Review: edge cases in the UX spines

Date: 2026-11-27. Workspace: `ux-cuatro-finance-2026-11-27`. Lens: edge cases, one of the reviewer gate's five lenses. This is a report only: DESIGN.md and EXPERIENCE.md are unchanged.

**Read.** EXPERIENCE.md in full and DESIGN.md by the sections that carry behavior (both drafts), this workspace's memlog in full, the findings of the three reconcile files, and the PRD at the lines cited, through the verified extract and by direct reads of prd.md. Not read, by rule: the re-entry assessment, the owner's private folder, and the reconcile and review files beside the PRD.

**Method.** Each of the twenty screens and each Key Flow was walked against six triggers: data changing underneath the owner, an action repeated or interrupted, a limit or a zero, time passing, a missing dependency, and the release boundary. A finding is reported only where the spines leave the state unhandled or contradict themselves. Skipped as known: every finding of the three reconcile files, both spines' Open Items, every inline assumption, and the fixes the owner already ruled (memlog L121 to L127).

**Citation keys.** E is EXPERIENCE.md and D is DESIGN.md, each by section and approximate line. M is this workspace's memlog, by ruling and line. A bare L in a PRD citation is a prd.md line; "PRD memlog" is the PRD step's memlog. Severity is downstream impact on the architecture, the epics, and the build steps, not the size of the fix.

## Verdict

Not ready for the architecture step as drafted, though the gap is narrow in kind. Every screen's own states are specified with care, and nearly every limit the PRD sets (R-13, the 0 to 100 percent EA range, 8 and 6 decimal places, 50 per page, 10 MB or 5.000 rows) already has its refusal or its form. What the spines leave open is the product's premise: Claude writes while the owner works in the app, and both lean on undo. The spines never say what happens when the two meet, so an edit saved over Claude's change, a review item Claude already resolved, a preview or undo list that changed before the owner acted, a resubmitted confirm, and a revoke that takes the range undo with it are all undefined (EC-01, EC-02, EC-28, EC-32, EC-37, EC-41). Each needs an architecture decision (record versions, one-use submissions, staged work with a state of its own) before the epics can write acceptance criteria, which is why they rank critical and high. The second cluster is the reconciled mark: which writes remove it, which screens warn, and how a statement reconciles again (EC-14 to EC-16), on which SM-1 and the Release 2 go/no-go point rest. The rest are boundary and dependency states with short fixes. No finding argues against an owner ruling outright; EC-03 refines call 4a's Escape rule for the moment a confirmed action is already under way, and EC-39 would go against call 3c if a collapsed region counts as truncation. Both are marked.

| Severity | Findings |
|---|---|
| critical | 1 |
| high | 10 |
| medium | 22 |
| low | 15 |
| **Total** | **48** |

## Findings by screen

### Shell and every screen

**EC-01, critical.** E State Patterns, Global rules (about L696 to L707); E Interaction Primitives, Forms (about L860); E Movimiento, Content item 1 (about L226).
- What: no rule covers a write that lands after a page loads and before the owner saves. An edit form (Movimiento's five fields, Cuenta's terms and details, a category, a rule) sends every field it shows, so saving puts back the old value of a field Claude changed meanwhile, and nothing tells the owner. Lists, totals, and the Por revisar count show the state at load with no stated as-of rule, so a builder will either add live updates the spines never designed or leave stale pages unexplained.
- Evidence: FR-32 L635 and FR-54 L915 (Claude writes while the owner works); FR-55 L933 already refuses an undo when "one of those fields no longer holds the value that write set"; call 4b (M L62) rules out toasts and any notification region, so nothing announces an outside write.
- Fix: state once that a page shows the ledger as of its load, with no live update; every save sends what the page showed, and when a field changed since, nothing changes and a notice names the write that changed it beside the current value, keeping what the owner typed (3.3.7). This is FR-55's refusal form applied to edits.

**EC-02, high.** E State Patterns, Loading (about L700); E Component Patterns, control (about L642).
- What: a busy submit takes the disabled look, but nothing says that a second activation, a reload of the result, or Back then submit again does nothing. Twice-activated, Nueva cuenta creates two accounts; Confirmar importación, Registrar como nuevo, a statement entry, or a range undo writes twice; a reload after new backup codes regenerates them again (EC-44).
- Evidence: call 4c (M L63) gives the busy look, not the behavior; FR-11 L351 (one atomic save) covers a failed save, not a repeated one.
- Fix: a busy control takes no second activation and keeps focus; every create, confirm, resolve, apply, revoke, and regenerate is accepted once, and a repeat shows the first result; every write answers with a page that reload and Back show without writing again.

**EC-03, medium.** E Component Patterns, confirm-dialog (about L658); E Interaction Primitives, Escape (about L856); E Provenance, The PRD's warnings (about L1099 to L1100).
- What: (a) Escape and Cancelar cancel, but nothing says what they do once the action is pressed and the write is under way, so the dialog can close as if cancelled while a revoke, a delete, or a range undo still applies. (b) Two dialogs carry two actions beside Cancelar (a matched void: Registrar como nuevo or Mantener omitida; undoing a void with a likely duplicate: void it or keep both), while the component defines one action, and what Escape abandons there is unstated.
- Evidence: call 4a (M L60 to L61); FR-25 L519; FR-55 L935.
- Fix: once the action is pressed, the dialog stays open with its controls in the busy look until the result, then closes onto the status-line; the component allows two actions named by their verbs after Cancelar, and Escape abandons the whole void or undo. Part (a) is against ruling for the busy moment only (call 4a, M L61: Escape cancels).

**EC-04, medium.** E Information Architecture, Signed-out screens and The root address (about L79 to L81); E State Patterns, Session ended (about L705).
- What: the spines say where the next request lands after a session ends, but not what Back, a restored tab, or a second open tab shows after the owner chooses Salir.
- Evidence: FR-3 L285 to L286 (after sign-out, the ended session loads no screen); NFR-4 L1021.
- Fix: state that after Salir, Back, a restored tab, and every other tab show Iniciar sesión and never a page of the ended session, as FR-3 requires.

**EC-05, medium.** D Components, control (about L738); E Accessibility Floor, Text at 200 percent (about L897).
- What: control labels are mono, uppercase, at `--t-2xs` with the label tracking, and the spec gives no wrap rule. At 360 CSS px with text at 200 percent the label box is about 214px (280px of content after two 40px page pads, less 32px of inline padding each side), and a mono character takes about 17.8px, so a label holds about 12 characters per line. Regenerar códigos de respaldo, Confirmar importación, Permitir lectura y escritura, and Quitar filtros must wrap (the nowrap that buttons commonly get would clip them), and the single word TRANSFERENCIA in the proposed No es transferencia (13 characters, about 230px) cannot fit at all.
- Evidence: D frontmatter (`page-pad` clamp(1.25rem, 5vw, 4rem), `s-md` 1rem, meta 0.75rem, label tracking 0.14em), on the mono face's 0.6em advance; call 8a (M L85: nothing clipped at 360 with 200 percent text); FR-61.
- Fix: state that control labels wrap between words and the control grows in block size, never a nowrap label, with siblings stacking; check the longest single word in every control at 360 with 200 percent text, and reword a label whose one word cannot fit.

**EC-06, low.** E Voice and Tone, V2 (about L529); E Conexiones y registro, item 5 (about L351); E Alertas, items 1 and 2 (about L306 to L307).
- What: dates are Bogotá dates, but the zone of the 24-hour times in the audit log and on alerts is unstated, as are the day edges of the audit log's date filter, the range undo's date range, and the daily count of Claude writes, and whether today's count shows before the day ends.
- Evidence: NFR-2 L1019 (every date a Bogotá date; end-of-day jobs run after the Bogotá day ends); FR-11 L354; FR-48 L856.
- Fix: every shown time is Bogotá time whatever the device's zone; date filters and ranges cover whole Bogotá days, both ends included; state whether the current day's count shows as it grows.

### Iniciar sesión

**EC-07, low.** E Information Architecture, the Iniciar sesión row (about L46); E Autorizar acceso, Purpose (about L116).
- What: a connecting client's sign-in lands on Iniciar sesión, but the spines don't say it does so when the browser already holds a signed-in session, or what the screen says then.
- Evidence: FR-51 L886 (connecting a client needs the owner's sign-in with password and TOTP); UJ-2 S2.
- Fix: state that every connection asks for password and TOTP even with a session open (FR-51), and give the screen one line saying that a client is connecting.

### Autorizar acceso

**EC-08, medium.** E Autorizar acceso, Content and States (about L121 to L129); E Information Architecture, The error page (about L83).
- What: no state covers a consent request that no longer awaits a grant: Back or reload after a grant, a second grant control activated while the first is busy, or a request that has run out. The error page renders only inside the signed-in shell, so this screen has no defined failure page.
- Evidence: FR-51 L886 (one grant per connection: read, or read and write); UJ-2 S2 to S3; E L83 ("the error page renders only inside the signed-in shell").
- Fix: once one grant control is activated, both take the busy look and the connection completes with that grant; a request already granted or no longer valid shows one line saying so and that connecting starts again from Claude (UJ-2 S1), with no grant control, in the consent-panel's refusal form.

### Resumen

**EC-09, medium.** E Resumen, Content item 2 (about L141); E Cuentas, Content item 3 (about L165); E State Patterns, Stale and freshness (about L703).
- What: the freshness rules cover a dated, pending, manual, or stale rate, but not a USD account before any TRM is stored, or a crypto asset with neither a fetched nor a manual price. Patrimonio neto and the net worth sum have no rule: drop the part, count it as zero, or not render. Manual TRM entry opens only once no TRM covers a date 3 days after it, so the gap can last days.
- Evidence: FR-45 L816 (every currency converts to COP before adding); FR-20 L461 to L463; FR-21 L471, L476; call 4d (M L64: never an invented zero).
- Fix: when a part has no rate or price, the total renders no figure (call 4d) and a notice names the account and what it lacks, linking to the manual price on its Cuenta or to Tasas once that opens; the account's own row shows its position in its own currency. If the owner prefers a partial total, it names the part left out beside the figure.

**EC-10, medium.** E Resumen, Content item 5 (about L144); D Components, account-row (about L786).
- What: the current through date is the closing date of the last reconciled statement, so a new account, an account not marked as receiving statements, and a crypto account have none. The spines don't say what Al día hasta reads then, or whether the account counts as past the limit. An archived account can never become current again and would carry the accent dot forever.
- Evidence: glossary, Current through date (L163); A-12 L1205 (35 days); FR-53 L910 (compute responses flag the oldest date, so app and tools must agree); FR-12 L364; call 4f (M L66).
- Fix: rule one anchor for an account with no reconciled statement (the opening date, since the opening balance is the balance at its end, FR-18 L440) or rule that it is never flagged; state whether archived accounts leave the list; record the rule as a note so compute responses use the same one. Owner call.

**EC-11, medium.** E Money display, Positions (about L1047); E Component Patterns, amount and debt-summary (about L621, L668).
- What: a position is never signed, yet an asset account can fall below zero (an entry error, or a payment captured before its deposit), and no word or form exists for that. A liability at exactly zero has no stated reading, and the place of a card's credit balance in the debt summary's total debt and in the Deudas line of the net worth sum is unstated.
- Evidence: call 1b (M L39); FR-11 L353 (a debit lowers an asset's balance, with no floor); FR-18 L442; FR-39 L736 (a projected balance below zero is a shortfall, so the PRD expects one).
- Fix: the owner rules a word for an asset below zero, shown with a positive figure, as call 1b did for Saldo a favor; state that zero reads Deuda COP 0, and that a credit balance stays in the Deudas group, lowers the Deudas line, and is left out of total debt with no minimum shown.

**EC-12, medium.** E Resumen, Content item 3 (about L142); E Alertas, Release (about L303).
- What: a paid-off loan or a card with nothing owed keeps its terms, so its next payment due date stays in the debt summary and its payment due alert (always on in Release 1, with no setting) can fire each month with nothing to pay. The same holds for an archived liability: archive leaves pickers, the forecast, and the payment plan, but the spines don't say it leaves the debt summary or the alert.
- Evidence: FR-12 L364; FR-48 L851 to L852 (always on; skipped only after a payment posts); NO-3 (PRD memlog L125: the payment due alert stays unswitchable).
- Fix: state that a liability that is archived or holds no debt shows no next due date and raises no payment due alert, reading FR-12's "leaves the payment plan" across to them; this does not make the alert switchable, but the owner confirms it.

### Cuentas

**EC-13, medium.** E Cuenta, Content item 2 (about L184); E Surface walk, Cuenta, Waiting for confirmation (about L756); E Provenance, Owner-only confirmation (about L1083).
- What: when Claude creates an account, its opening balance or starting debt waits for the owner, and no previous value is in force. The spines show "the value in force" beside the waiting one, which here is nothing; Cuentas, Resumen, and Patrimonio neto have no rule for counting or naming that account meanwhile.
- Evidence: FR-18 L440; FR-65 L970 (rejecting leaves the previous value, "if any", in force); FR-65 L972 and FR-53 L909 (compute responses name inputs still awaiting confirmation; FR-19 puts both on one money layer).
- Fix: such an account shows no position figure and names its waiting value (the proposed Pendiente de confirmar) with a link to its Por confirmar item; Patrimonio neto and the net worth sum name it beside the total, as compute responses do.

### Cuenta

**EC-14, high.** E Cuenta, Content item 3 (about L185); D Components, statement-entry (about L798).
- What: no rule covers a closing date on or before the latest entered statement's, one before the opening date or in the future, or the owner entering a statement while Claude's entry for the same closing date waits in Por revisar. Each silently re-forms or doubles a statement period.
- Evidence: FR-29 L579 (a period runs from the day after the previous statement's closing date; the first from the day after the opening date); NFR-13 L1037 (missed statements go in date order, so each period starts where the last closed); FR-65 L970.
- Fix: refuse a closing date that is not after the latest statement's (or the opening date) or that lies in the future, naming the date it must follow; when an entry for that statement already waits, the form says so and links to it instead of adding a second. The owner rules whether an earlier missed statement may ever be inserted.

**EC-15, high.** E State vocabularies, Reconciliation (about L718); E Surface walk, Cuenta (about L759); E Key Flows, UJ-6 S5 (about L1001 to L1002).
- What: after a warned write a statement reads Sin conciliar "until it reconciles again", and no screen says how it does: by recomputing after later writes and returning to Conciliada when the difference is zero again, or by an owner action. Cuenta item 3 implies recomputation for an open difference but never says Sin conciliar follows it. UJ-6 S5 ("both cards reconcile") comes right after an undo and a new entry on those cards, so the journey depends on this path.
- Evidence: FR-29 L581 (a difference of zero marks the account reconciled), L583 (writes are recorded while the difference is not zero), L584 ("until that statement reconciles again"); UJ-6 S4 to S5.
- Fix: state that a statement's result recomputes after every write in its period and returns to Conciliada when the difference reaches zero, listing the writes that closed it (FR-29 L583); if the owner wants a deliberate step instead, name its control on the statement. Por revisar's statement items read the same state.

**EC-16, high.** E Movimiento, Content item 1 (about L226); E Provenance, The PRD's warnings (about L1102); E Por revisar, content (about L270); E Importar, items 3 and 4 (about L252 to L253); E Categorías y reglas, item 3 (about L329).
- What: two gaps in the reconciled-period warning. (a) The spines read FR-29 literally, so any change to a cleared transaction in a reconciled period warns and removes the mark: a notes edit, a category set from Sin categoría, or "apply to existing transactions" across old periods would unreconcile statements whose cleared balance never moved. (b) Writes that post a new cleared row into a reconciled period (Conservar ambos, Registrar como nuevo, the rows that post as new after a Coincidencia is confirmed, Importar's post anyway) change the cleared balance but sit outside FR-29's "changes or voids" wording and outside the screens that list the warning. UJ-4 S3 to S4 leaves a near duplicate waiting after the card reconciles.
- Evidence: FR-29 L584 (a write that changes or voids a cleared transaction removes the mark; for an adjustment, only on statements whose cleared balance it changes); call 4a (M L60); UJ-4 S3 to S4; E Release gating (about L1108: Release 2 starts after one reconciled cycle on every statement account).
- Fix: the owner rules one trigger, any write that changes a reconciled statement's cleared balance (create, change, or void), as the adjustment clause already reads; then every path that makes such a write, on any screen, warns first, a bulk write naming every statement it affects in one confirm-dialog, and a write through Claude shows on Cuenta as the write that removed the mark.

**EC-17, medium.** E Cuenta, items 1 and 2 (about L183 to L184); E Por revisar table, Por confirmar (about L281).
- What: a Claude-entered term or adjustment waits while the value in force can still change (the owner edits the same term, or Claude enters it again). Confirming the older waiting value then replaces a newer value with no notice, and two waiting entries for one field have no order.
- Evidence: FR-65 L970; FR-32 L628; FR-55 L933 (the refusal pattern when a value changed after a write).
- Fix: the Por confirmar item shows the value in force as it is now beside the waiting one; when the value in force changed after Claude's entry, Confirmar names that write before it applies; a second entry for the same field replaces the first or joins it, stated in words.

**EC-18, medium.** E Cuentas, item 2 (about L164); E Cuenta, item 4 (about L186); E Key Flows, UJ-1 S5 (about L915).
- What: (a) Nueva cuenta takes an opening balance, but a crypto quantity with no COP cost leaves the average cost per unit and the unrealized gain undefined, while UJ-1 S5 holds 0,0125 units "bought for COP 4.100.000". (b) At a quantity of zero the average cost per unit divides by zero. (c) A sell or a fee above the quantity held has no rule.
- Evidence: FR-21 L472 to L474; FR-18 L438; NFR-1 L1018.
- Fix: a crypto account opens with a quantity and its COP cost, or opens at zero with the holding entered as a dated buy (owner rules); at zero quantity the average cost and the unrealized gain render no slot (call 4d) while realized gains stay; a sell or fee above the quantity held is refused with its reason, naming that quantity.

**EC-19, low.** E Cuenta, item 5 (about L187); E Surface walk, Cuenta, Delete absent (about L762).
- What: whether an account whose only transactions are voided (an undone import) still has transactions is unstated, and so is where the owner lands once a delete removes the page they are on.
- Evidence: FR-12 L364 (only an account without transactions can be deleted); FR-55 L934 (voided records stay in history); call 4a (M L60: delete asks first, since undo cannot restore it).
- Fix: state that voided transactions count, so such an account offers archive only (or the owner rules otherwise); after a delete the owner lands on Cuentas with a status-line naming the deleted account and no Deshacer.

### Movimientos

**EC-20, high.** E Movimientos, items 1 and 2 (about L207 to L208); E Importar, item 1 (about L250); E Cuenta, item 1 (about L183); E Surface walk, Cuenta, Archived (about L761).
- What: archived accounts leave pickers and archived categories take no new assignment, but the spines don't separate the pickers that create (Nuevo movimiento, Importar's account, a card's paying account, Posible transferencia's account field, Sin categoría's category) from the filters that find history (the feed's account and category filters). Nor do they say what an edit form shows when the record's current value is archived (saving the notes must not silently change the category), what a card shows when its paying account is archived, what Importar's prefill does when that account was archived, or what the feed shows for a saved address whose category was merged away. Two accounts with one name also read alike in a picker.
- Evidence: FR-12 L363 to L364 (an edit keeps every field it does not show; an archived account keeps its history and leaves pickers); FR-30 L599 to L600; call 3e (M L56: filters live in the address).
- Fix: one rule: creating pickers offer active records only; filters list archived ones in an Archivadas group; an edit keeps a current archived value as chosen, marked Archivada; a record that points to an archived one shows it with its word and a link to change it; an address naming a merged category shows the surviving one in the result-line; picker options carry the type and the masked number beside the name.

**EC-21, medium.** E Movimientos, item 1 (about L207); E Component Patterns, pagination (about L635); E Interaction Primitives, Filters (about L862).
- What: the position reads 1 a 50 de 312, but transactions added or voided between pages change the total and shift the rows, and the spines don't say whether the page position lives in the address (so Back and reload return the same rows) or how a pass shows rows added since it began. Por revisar and the audit log, which Claude also grows, have the same question.
- Evidence: FR-10 L343 (each transaction at most once, and every one that existed for the whole pass exactly once, while others are added or voided); FR-9 L334; call 3f (M L57).
- Fix: a page's address holds a stable position, not a row count to skip, so Back, reload, and Siguiente keep FR-10's guarantee; the position and total are counted as each page loads; rows added after the first page show on a return to it. The mechanism is a note for the architecture step.

**EC-22, medium.** E Movimientos, item 3 (about L209); E Component Patterns, category-summary (about L636).
- What: Por categoría groups the result by category, but an uncategorized transaction has none, so its spending drops out of the view and the rows no longer add up to the list; no row can filter to it, since the category filter has no "no category" value. A credit inside a spending category (a refund) has no stated sign or netting. Informe de gastos' ranked-bars inherit both.
- Evidence: P1 (M L99); FR-53 with §5.11 L869 (the app's screens are the alternative to every compute figure, Release 1 spending by category included); FR-32 L623.
- Fix: add one row for uncategorized spending, named in words as its review item is (Sin categoría), and give the category filter the same value; state whether a credit nets against its category's spending.

**EC-23, medium.** E Movimientos, item 2 (about L208); E Cuentas, item 2 (about L164).
- What: an import skips rows dated on or before the account's opening date, since the opening balance is the balance at the end of that date, but Nuevo movimiento has no such rule. A purchase typed on the day the account opened would either count twice (in the opening balance and as a transaction) or sit in the feed without moving the balance, and the spines say neither.
- Evidence: FR-18 L440; FR-28 L570.
- Fix: before saving a date on or before the account's opening date, Nuevo movimiento warns, naming the opening date, and lets the owner save anyway, as an import lets a skipped row post; the same rule holds for Claude's captures.

**EC-24, low.** E Movimientos, item 1 (about L207).
- What: the amount range reads in the account's currency when one account is chosen and in COP otherwise, so changing the account filter silently changes the currency of amounts already typed; whether the range compares magnitudes or signed amounts, and what an inverted range does, is unstated.
- Evidence: FR-24 L507; call 1a (M L37: amounts are signed).
- Fix: the amount fields' hint names the currency in force and the result-line repeats it (as in monto de COP 40.000 a COP 50.000); state that the range compares magnitudes whatever the direction; refuse an inverted range with its reason.

**EC-25, low.** E Movimientos, item 2 (about L208); E Surface walk, Movimientos, Saved (about L775).
- What: a saved transaction shows in the list without a reload, but nothing covers active filters or a later page that would not show it.
- Evidence: FR-11 L352.
- Fix: the status-line names the saved transaction with a link to its Movimiento whatever the view; the list shows it only where it matches the filters and the page.

### Movimiento

**EC-26, low.** E Movimiento, Actions and States (about L237 to L239); E Surface walk, Movimiento, Voided (about L777).
- What: the page offers edit, void, and notes for every transaction; for a voided one the spines don't say whether those controls still show.
- Evidence: FR-25 L517 to L519; FR-55 L933 and L935 (any logged write can be undone, a void included, and undoing a void restores the transaction).
- Fix: a voided Movimiento offers no edit or void; its write history offers the void's undo, which restores it; the owner rules whether notes stay editable.

### Importar

**EC-27, high.** E Importar, items 1 to 4 (about L250 to L253); E Surface walk, Importar (about L783 to L789).
- What: the rows are staged until a confirm, but the staged batch has no life of its own in the spines: what a reload, Back, a second tab, or a session end mid-preview returns to; whether a batch Claude staged (UJ-4 S2) shows in the app; what becomes of a batch nobody confirms; whether a second batch may cover the same account and period; and what confirm does when the account was archived meanwhile.
- Evidence: FR-27 L548 (nothing posts until the owner, or Claude with write scope, confirms); FR-54 L915 (stage and confirm import rows); UJ-4 S2 to S3; UJ-5 S3 to S4; FR-12 L364.
- Fix: state a batch's states (staged, confirmed, abandoned) with who staged it and when; Importar lists each waiting batch, the owner's or Claude's, so reload and return land on its preview; one waiting batch per account, a new upload naming the waiting one; a batch on an archived account cannot confirm and says why.

**EC-28, high.** E Importar, items 3 and 4 (about L252 to L253).
- What: the owner can be reading a preview while Claude confirms the same batch, captures a transaction a row would match, or another batch posts the same rows. The spines don't say whether confirm tests the rows again or what the owner sees: the 41 rows they checked may no longer be what posts, or the batch may already be posted.
- Evidence: FR-28 L561 (duplicate tests compare with every row the ledger has used), L571 (every skipped, flagged, and matched row is shown before the owner confirms); FR-27 L548.
- Fix: confirm tests every row again; when any outcome changed since the preview loaded, nothing posts and the preview shows again with the changed rows named; when the batch was already confirmed, the page says by whom and when, with the import's Deshacer, and posts nothing.

**EC-29, medium.** E Importar, item 3 (about L252); D Components, preview-group (about L794).
- What: a file may hold 5.000 rows, each with a category the owner can change. The spines don't say whether the preview-groups page or render whole, or where a category change lives before confirm, so paging, reload, or a session end could lose the changes.
- Evidence: A-14 L1207; FR-9 L334; FR-27 L547; NFR-9 L1026 (any screen within 1 second).
- Fix: each preview-group pages at 50 like every list, the line above the groups keeps the whole file's count, and a category change saves to the staged row at once, so paging and reload keep it (3.3.7).

**EC-30, medium.** E Importar, item 4 (about L253); E Deshacer, item 3 (about L370).
- What: the import's status-line offers Deshacer for the whole confirm, one write call. Its posted rows stay skipped with no prompt, but for its matched rows the spines carry only FR-55's import match warning (the row will post as new), so undoing an import could post new transactions, and whether that warning fires for a whole-import undo is unstated.
- Evidence: FR-55 L933 (one write call as a unit), L938; FR-25 L519 (an undone import keeps its rows skipped).
- Fix: the import undo's preview lists its matched rows apart and says what happens to each before the confirm-dialog; the owner rules whether those rows return to skipped or post as new.

**EC-31, low.** E Importar, items 1 and 5 (about L250, L254); D Components, drop-zone (about L762).
- What: a file with no data rows and a drop of several files at once have no state, and the rejected file shows as a notice at the top of the step in E but is named inside the drop zone in D.
- Evidence: FR-27 L549 to L550; E Importar, Purpose (one statement file's rows).
- Fix: a file with no rows is refused with its reason like any unfit file; a drop of several files is refused, naming the one-file rule; one placement for the rejection, stated in both spines.

### Por revisar

**EC-32, high.** E Por revisar, content (about L270); E Component Patterns, review-item (about L670).
- What: Claude can resolve every item but Por confirmar, a reconciliation clears Estado de cuenta esperado, and an undo or a void closes items, all while the owner has the list open, perhaps in a second tab. Acting on an item that is no longer open has no state: the resolution could apply twice, undo Claude's, or fail silently.
- Evidence: FR-32 L635 (Claude with write scope can resolve items), L636 (an item closes when an undo or a void removes what it is about), L629; FR-28 L562 (voided records never take part).
- Fix: a resolution checks its item first; an item no longer open changes nothing, and its row says who closed it and when (as in Resuelto por Claude Desktop a las 21:04) with that resolution's Deshacer; the list then shows the current queue.

**EC-33, medium.** E Surface walk, Por revisar, Resolved (about L792); E Interaction Primitives, Focus (about L854); E Por revisar table, Sin categoría (about L276).
- What: a resolved item leaves the list, yet its status-line with Deshacer sits beside the action, focus stays on the control that acted, and Sin categoría's Guardar regla offer follows the resolution; all three anchor to controls that left with the item. With the oldest first, the next page's first item also moves up under the owner, and the nav and Resumen counts go stale.
- Evidence: call 4b (M L62); FR-31 L611 (the offer to save a rule); UJ-6 S2 (she files one uncategorized transaction and accepts the offer to save a rule); FR-32 L637.
- Fix: a resolved item's row stays in place until the next action, reading its result with Deshacer (and Guardar regla for Sin categoría), and focus moves to that row's status-line; the next load drops the row and updates both counts.

**EC-34, low.** E Por revisar table, Pago por dividir (about L284).
- What: the interest and charges fields take any amounts, so interest and charges above the payment would leave a negative principal and raise the debt.
- Evidence: FR-37 L709 to L710; NFR-1 L1018 (divided amounts sum exactly to the whole).
- Fix: refuse interest and charges above the payment, naming the payment's amount, in the R-13 refusal form.

**EC-35, low.** E Por revisar table, Estado de cuenta esperado (about L282).
- What: the item clears only when the statement reconciles, so a statement entered with an open difference leaves the item open beside it, and its link to the statement entry invites a second entry.
- Evidence: FR-29 L581, L585; FR-32 L629.
- Fix: while an entered statement for that period has an open difference, the item names it and links to that result on Cuenta instead of the entry form.

**EC-36, medium.** E Por revisar table, Pago por dividir (about L284); E Release gating, Por revisar (about L1120).
- What: Release gating keeps all ten Release 1 types in Release 2, but from Release 2 the computed schedule supplies a payment's split until the lender's split replaces it, so the item no longer arises. The spines don't say what happens to items still open at the Release 2 launch, or where the owner enters a lender's split once the item is gone.
- Evidence: FR-37 L710 ("Until Release 2's computed schedule supplies a split"), L712 to L713.
- Fix: mark Pago por dividir as Release 1 only; state whether items open at the Release 2 launch take the computed split (logged and undoable) or stay until resolved (owner rules); place the lender's split entry in Release 2 on the payment's Movimiento or on the loan's schedule.

### Alertas, and Categorías y reglas

No further findings of their own. Alertas' times are EC-06, its payment due alerts EC-12, and its Release 2 budget alerts EC-47. Categorías y reglas' archived and merged categories are EC-20, the rule applier's reconciled-period writes EC-16, and the size of its undo EC-42.

### Conexiones y registro

**EC-37, high.** E Surface walk, Conexiones y registro, Revoke (about L805); E Conexiones y registro, items 3 and 4 (about L349 to L350); E Provenance, Range undo (about L1093).
- What: after Revocar the client's row leaves, and that row is the only place the range undo starts, so the owner cannot undo a client's writes over a range once it is revoked, which is when that undo is most likely wanted. A disconnected client keeps its row with words (the proposal), so the two ends differ.
- Evidence: G4 (M L97); FR-55 L936 (undo one connected client's writes over a chosen time range); NFR-5 L1022.
- Fix: a revoked client's row stays, reading Revocado with its date, without Revocar, and keeps its range undo, as the disconnected row does; the list's order sentence covers both.

**EC-38, low.** E Conexiones y registro, item 1 (about L347); E Fixed strings, Source labels (about L569).
- What: one app connected from two computers, or reconnected after a lapse, gives two rows and two feed sources with one name, and the revoke question, the range undo, and the Fuente column cannot tell them apart.
- Evidence: FR-51 L889 (each client with its connection date); PRD memlog L109 (shared client identities deferred to the architecture step).
- Fix: where two rows share a name, the row, the confirm-dialog's question, and the range undo's preview add the connection date; carry it as a note for the architecture step beside that deferral.

**EC-39, medium.** E Conexiones y registro, item 5 (about L351); E Component Patterns, log-entry (about L675).
- What: a log-entry shows a call's inputs as stored text and nothing truncates, but one staging call can carry a 5.000-row file and a statement description runs to 500 characters, so a single row can run to thousands of lines, at 360 with 200 percent text above all.
- Evidence: A-14 L1207; FR-55 L931 (every tool call logged with its inputs); call 3g (M L58: every other table follows the feed's rules); NFR-9 L1026.
- Fix: a log-entry states its inputs' size in words (as in 5.000 filas) and shows them whole behind a disclosure on the row, paged when long. Against ruling if a collapsed region counts as truncation under call 3c (M L54).

**EC-40, low.** E Provenance, Refusals (about L1091); E Conexiones y registro, item 1 (about L347).
- What: the first refusal past the write limit raises an alert and each refused call is logged, but the client's row shows nothing while the limit holds and nothing says when writes are accepted again.
- Evidence: FR-54 L920; A-13 L1206.
- Fix: the client-row states the limit in words while it holds, with the Bogotá time writes are accepted again; whether the hour is a rolling window is a note for the architecture step.

### Deshacer

**EC-41, high.** E Deshacer, item 1 (about L368); E Surface walk, Deshacer (about L808 to L813); E Provenance, Undo (about L1089).
- What: a single undo's preview page is its own confirmation, and the relist rule covers only the range undo. When Claude or a second tab changes a listed record between the preview's load and Deshacer, the owner applies an undo whose before and after values are not the ones shown; the spines don't say whether apply checks again, refuses, or relists. A Back or reload after an applied undo shows the preview again with a live Deshacer.
- Evidence: FR-55 L933 (the undo is refused when a field no longer holds the value that write set), L936 (the range undo lists again first when a listed record changed); call 4a (M L60).
- Fix: apply checks every listed record again; when one changed since the preview loaded, nothing changes and the page relists with a notice naming the change, or shows the refusal when a field no longer holds the write's value; after an applied undo, Back or reload shows it as applied with its own Deshacer, never a second apply.

**EC-42, medium.** E Deshacer, item 1 (about L368); E Component Patterns, undo-preview (about L674).
- What: an import undo can touch up to 5.000 records, an "apply to existing transactions" undo thousands, and a range undo up to 500 writes a day; the preview lists every record with no paging rule, and a range in which the client wrote nothing has no state.
- Evidence: FR-55 L933, L936 (every record listed before the undo applies); A-14 L1207; A-13 L1206; FR-31 L614.
- Fix: the preview states its whole count in words, pages at 50 like every list, and its control or dialog names that count; a range with no writes shows one empty-line (as in Ningún registro en estas fechas) and no apply control.

### Configuración

**EC-43, medium.** E Configuración, item 1 (about L389).
- What: moving TOTP takes a code from the current authenticator, then a qr-code and one valid code from the new one; the spines don't say which authenticator is in force when the move stops between the two (a closed tab, a session end, a wrong code).
- Evidence: FR-63 L415 (after a move, the old authenticator's codes fail); FR-1 L265 (setup activates only after one valid code).
- Fix: state that the current authenticator stays in force until the new one's first valid code, as at setup, and that a move left halfway changes nothing.

**EC-44, medium.** E Configuración, item 1 (about L389); E Iniciar sesión, item 3 (about L100); E Surface walk, Configuración, Codes regenerated (about L818).
- What: new backup codes show once, but a reload or Back on that page is unspecified: it could show nothing with no way on, or regenerate again and invalidate the codes the owner just copied.
- Evidence: FR-63 L415 (regenerating invalidates the old codes and shows the new ones once); FR-1 L266.
- Fix: the page that shows the codes is reached once; a reload or Back lands on Seguridad (or, at setup, on Resumen) without the codes and without regenerating, with one line saying that new codes come from Regenerar códigos de respaldo.

**EC-45, low.** E Movimiento, item 7 (about L232); E Configuración, item 3 (about L391).
- What: once a pending rate passes 3 days the app offers manual TRM entry, but only Tasas holds it; the provisional transaction and Estado del sistema do not point there, so the offer can go unseen.
- Evidence: FR-20 L462 to L463 (the app offers manual entry of that date's TRM); A-12 L1205.
- Fix: from that day, Movimiento's pending rate line and Estado del sistema carry a text-link to Tasas for that date; the freshness-label itself stays non-interactive.

**EC-46, low.** E Configuración, item 6 (about L394).
- What: the digest is off by default, but the default of the Release 2 on or off setting for the budget and statement expected alerts is unstated, so what Release 2 does on its first day is open.
- Evidence: FR-48 L853; FR-49 L863.
- Fix: state each type's default; an owner call.

### Presupuestos (Release 2)

**EC-47, low.** E Presupuestos, items 1 and 3 (about L413, L415); E Alertas, item 1 (about L306).
- What: a limit of zero leaves the percent undefined; spending exactly at the threshold or exactly at the limit has no stated word; and several categories crossing in one run could be one alert with a count or one alert per category.
- Evidence: FR-33 L651 (one alert per category and level); FR-48 L854 (a count of how many categories crossed); FR-45 L818 (spent, limit, and percent).
- Fix: at or above the threshold reads Cerca del límite and only above the limit reads Excedido por; a zero limit shows no percent (call 4d) and reads Excedido por once anything is spent; say whether one alert row carries the count.

### Metas (Release 2)

**EC-48, low.** E Metas, item 1 (about L432); E State vocabularies, Goal (about L719).
- What: a goal whose target is in another currency is reached only while progress at the latest TRM covers it, so Alcanzada can turn back as the rate moves; the vocabulary treats Alcanzada as an end state.
- Evidence: FR-35 L675.
- Fix: state that Alcanzada holds only while the converted progress covers the target, and that the row then returns to its plan state with its rate date.

Deudas, Recurrentes, Proyección, and Informe de gastos add no findings beyond those above (Informe de gastos shares EC-22).

## Cross-cutting patterns

1. **Check again at submit.** Every write carries what its page showed; when the target changed since the page loaded, nothing changes, a notice names the write that changed it beside the current values (FR-55's refusal form), and what the owner typed stays. Closes EC-01, EC-17, EC-28, EC-32, EC-41, and part of EC-08.
2. **One-use submissions and a result page.** A busy control takes no second activation; each create, confirm, resolve, apply, revoke, and regenerate is accepted once and a repeat shows the first result; every write answers with a page that reload and Back show without writing again. Closes EC-02, EC-08, EC-44, part of EC-03, and the Back case of EC-41.
3. **Staged and previewed work has a state of its own.** An import batch, an undo preview, and a review item each record their state, who acted, and when, which every screen and Claude read, so reload, a second tab, and a session end all see the same thing. Closes EC-27, EC-28, EC-29, EC-32, EC-33, and EC-41.
4. **One rule for whatever was archived, merged, or revoked.** Creating pickers drop it; filters, references, and edit forms keep it, marked by its word; its row stays without its action, keeping what still applies to its history (the range undo of a revoked client). Closes EC-20, EC-37, and parts of EC-10, EC-12, and EC-27.
5. **The reconciled mark as a computed state with one trigger.** Define once which writes change a statement's cleared balance, warn on every path that makes one, and recompute the result after each write so Conciliada returns at zero. Closes EC-14, EC-15, EC-16, EC-30, and EC-35.
6. **A figure names what it leaves out.** A total with a part that cannot convert, an account whose opening value waits, uncategorized spending, and an account with no current through date each name themselves beside the figure, as compute responses already must (FR-65 L972, FR-53 L909). Closes EC-09, EC-10, EC-13, EC-22, and part of EC-11.
7. **Every list that can grow pages and states its whole count.** Previews, undo lists, and long log inputs page at 50, and a confirmation covering more than one page names its whole count before it applies. Closes EC-21, EC-29, EC-39, and EC-42.
