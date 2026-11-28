# Validation Report: cuatro-finance

- **DESIGN.md:** `DESIGN.md`
- **EXPERIENCE.md:** `EXPERIENCE.md`
- **Run at:** 2026-11-27

## Overall verdict

The pair is close to a clean contract: all 581 token references resolve to DESIGN.md's frontmatter, the 57 component names are identical across both files' frontmatter, prose, and pattern tables, and all eight journeys are carried by name with numbered steps, climax beats, and failure paths. What stops a consumer from extracting it without guessing is a set of cross-spine disagreements on Release 1 behaviour (Deshacer's warnings, the status-line's undo, the grant choice, the net worth sign) and one uncommitted load-bearing decision: every announcement and focus rule assumes in-page updates that the GET forms and act-at-once writes never promise. EXPERIENCE.md also restates FR rules at length, which is where drift has already entered.

The edge-case and accessibility lenses shift the picture. The edge-case walk finds the product's premise unspecified: Claude writes while the owner works in the app, and the spines never say what happens when the two meet, so an edit saved over Claude's change (EC-01, the one critical finding), a review item Claude already resolved, an import or undo preview that changed before the owner acted, a repeated submit, and a revoke that takes the range undo with it are all undefined. Each needs an architecture decision (record versions, one-use submissions, staged work with a state of its own) before the epics can write acceptance criteria, and the reconciled mark (EC-14 to EC-16) is a second cluster of the same weight. The update model that the rubric names as its one uncommitted decision is also a high accessibility finding (RW-4.1 with AX-H3); focus after the acting control disappears rises to high, since Por revisar resolves every item that way (AX-H2 with RW-4.2 and EC-33); and the spines give the idle session end no warning and no way to extend (AX-H1, 2.2.1, Level A). The edge-case, accessibility, and mobile lenses each put their highs before the architecture step reads the spines, and most of those highs are decisions to commit, not text to tidy.

The mobile lens adds two highs that are each one declaration (field text at 16px on a coarse pointer, against the portfolio restyle spec's field size; `overflow-wrap: anywhere` on stored text). The compliance lens adds one high (two passages of EXPERIENCE.md describe today's sign-in rather than the PRD's required behavior) and three example amounts that trace neither to Mariana nor to a PRD default, which the owner must confirm as invented, since two memlog lines that can never change carry them too.

Not merged here: `reconcile-prd.md` and `reconcile-portfolio.md` hold the reconcile findings against the PRD set and against the contract and portfolio, which every lens treated as known; they are handled in the same fix pass.

## Category verdicts

- Flow coverage: strong
- Token completeness: strong
- Component coverage: adequate
- State coverage: adequate
- Visual reference coverage: adequate
- Bloat and overspecification: adequate
- Inheritance discipline: adequate
- Shape fit: strong

## Findings by severity

99 findings after merging (111 as filed; 10 merged entries carry 22 reviewer IDs). Citation keys: D is DESIGN.md, E is EXPERIENCE.md, M is the workspace memlog, R is the portfolio's restyle spec; line numbers are approximate.

### Critical (1)

**[Edge cases]** EC-01: No rule covers a write that lands between a page's load and the owner's save (E State Patterns, Global rules (about L696 to L707); E Interaction Primitives, Forms (about L860); E Movimiento, Content item 1 (about L226))

An edit form (Movimiento's five fields, Cuenta's terms and details, a category, a rule) sends every field it shows, so saving puts back the old value of a field Claude changed meanwhile, and nothing tells the owner. Lists, totals, and the Por revisar count show the state at load with no stated as-of rule, so a builder will either add live updates the spines never designed or leave stale pages unexplained. Evidence: FR-32 L635 and FR-54 L915 (Claude writes while the owner works); FR-55 L933 already refuses an undo when "one of those fields no longer holds the value that write set"; call 4b (M L62) rules out toasts and any notification region, so nothing announces an outside write.

Fix: State once that a page shows the ledger as of its load, with no live update; every save sends what the page showed, and when a field changed since, nothing changes and a notice names the write that changed it beside the current value, keeping what the owner typed (3.3.7). This is FR-55's refusal form applied to edits.

### High (17)

**[State coverage, Accessibility]** RW-4.1, AX-H3: The announcement and focus rules assume in-place updates that no spine commits (E Component Patterns, result-line and status-line (about L634, L656); E Interaction Primitives, Focus and Filters (about L854, L862); E Movimientos, item 2 (about L208); E Open Items, Notes for the architecture step (about L1220 to L1230))

**Rubric (RW-4.1):** the result-line's one `role="status"` element, "already in the page, announces the count once per change", and "focus stays on the control that acted" both follow the dynamic sort guide, whose status element must already be in the DOM before its text changes. But the filters are one GET form in the address (call 3e, L56), and the act-at-once writes (a void, archive, merge, a review resolution) have no stated update model; only FR-11's save says "without a reload". If a submit loads a new page, the status text is not announced as a status message and focus returns to the document start, so the app's only feedback channel (no toasts, call 4b, L62) goes silent for a screen reader user on every screen.

**Accessibility (AX-H3, 4.1.3) adds:** the notes for the architecture step leave the page update model open (M L22), and only the result-line is said to exist before its text changes; a status-line created together with its text is announced unreliably.

Fix: Commit the behaviour and log it in the Notes for the architecture step: filter submits and act-at-once writes update the page in place and keep the address in step, so Back and reload still restore the filters (call 3e); every status-line and result-line exists, empty, before its text arrives; and where a result does arrive with a new page, that page moves focus to its status-line or result-line, or to the h1 where it has neither.

**[State coverage, Accessibility, Edge cases]** AX-H2, RW-4.2, EC-33: Focus and the status-line are lost when the control that acted leaves the page (E Interaction Primitives, Focus (about L854); E Surface walk: Por revisar, Resolved (about L792); Conexiones y registro, Revoke (about L805); Deshacer, Applied (about L812); Importar, Mapping needed and Preview (about L785 to L786); E Por revisar table, Sin categoría (about L276))

**Accessibility (AX-H2, 2.4.3):** E keeps focus on the control that acted and returns a closing dialog's focus to its opener. But a resolved review item leaves the list with its controls, a revoked client's row leaves after its confirm-dialog, an applied undo consumes its apply control, and Importar replaces one step with the next. Each time the focused element is gone, focus falls back to the document start, and the status-line meant to sit beside the action has nothing left to sit beside. UJ-6 S2 resolves four items in a row this way.

**Rubric (RW-4.2):** neither where focus lands nor where the status-line sits once its row is gone is stated, so the follow-up Deshacer may have nowhere to render.

**Edge cases (EC-33):** Sin categoría's Guardar regla offer follows the resolution (FR-31 L611) and anchors to the same departed controls. With the oldest first, the next page's first item also moves up under the owner, and the nav and Resumen counts go stale.

Fix: One rule in Interaction Primitives, Focus, and a named target in each Surface walk row that removes or replaces. AX-H2 proposes: the status-line takes the removed record's place, which is where the result happened (call 4b), and receives focus, carrying Deshacer; when a step replaces another, focus moves to the new step's heading (AX-L5); when a write leaves the page, as a deleted account does, the next page focuses its status-line. EC-33's variant keeps the resolved item's row in place until the next action, reading its result with Deshacer (and Guardar regla for Sin categoría), with focus on that row's status-line; the next load drops the row and updates both counts. RW-4.2 also allows focus on the next item, or on the list's heading when none remains.

**[Accessibility]** AX-H1: 2.2.1 Timing Adjustable: the spines give the idle session end no warning and no way to extend (E Screens, Iniciar sesión, item 5 (about L102); E State Patterns, Global rules, Session ended (about L705); E Interaction Primitives, Dialogs (about L868); E Accessibility Floor, which has no 2.2.1 entry (about L878 to L899))

The end after 30 minutes idle is a time limit set by the content, so 2.2.1 (Level A, inside NFR-3) applies. The spines specify only what follows it, a notice on Iniciar sesión: the owner is never warned beforehand, has no way to extend, and no spine says which 2.2.1 option holds. The end after 24 hours in any case falls under 2.2.1's 20 hour exception. Whether unsaved input survives stays Questions 8. Evidence: PRD NFR-4 (L1021: idle means no authenticated request for 30 minutes); WCAG 2.2.1, option Extend (a warning before time expires, at least 20 seconds to extend with a simple action, and at least ten extensions).

Fix: Specify a warning ahead of the idle end (proposed: two minutes ahead), a native modal dialog named by one sentence that states the time in words with no live countdown, with Seguir conectado first and focused. Choosing it makes an authenticated request, which restarts NFR-4's idle clock by NFR-4's own definition, so NFR-4 stands as written and the extension repeats without limit. Record it as a third dialog kind that may open over an open dialog, add a Shell row to the Surface walk and its strings to Proposed strings, and add a 2.2.1 row to the Accessibility Floor that cites the 20 hour exception for the 24 hour end.

**[Accessibility]** AX-H4: NFR-3's AA target has no check beyond the six 2.2 additions (E Verification (about L1136 to L1147); E Accessibility Floor, Target (about L880))

NFR-3 sets WCAG 2.2 AA, but Verification lists only the six 2.2 additions, the six manual checks, F-1 to F-12, and Lighthouse's automated rules on Resumen and Movimientos. PF-19 adds the six because the contract states 2.1 AA, yet FR-58 builds every component natively here, so no 2.1 AA statement covers this app's tables, forms, dialogs, live regions, or charts. Check 1 reads reach only ("tab through ... see the ring at every stop"), not operation. Check 5 names no method, and page zoom to 200 percent in a 720px window yields 360 CSS px at the default text size, which tests no text scaling at all. Of the six manual checks, 360px, greyscale, reduced motion, and forced colors can be run as written. Evidence: PRD NFR-3 (L1020), FR-58 (L980 to L988), NFR-9 (L1026); PF-19 (PRD memlog L97).

Fix: Add a Verification row: each release, each screen it ships is checked against every WCAG 2.2 A and AA criterion and recorded beside the FR-58 pass, with an automated rule engine run on every screen inside the journey checks (NFR-10; the engine is an architecture call). Widen check 1 to operating every control, dialog, and disclosure by keyboard and recording where focus lands after each result. Give check 5 its method: the browser's default text size at 32px, or the OS text scale, in a 360 CSS px viewport, never page zoom. This adds to call 8c's pass and removes nothing.

**[Compliance]** PS-1: Foundation and the otp-field row describe the shipped app's sign-in UI (E Foundation, What the redesign replaces (L38); E Component Patterns, otp-field, Replaces (L648))

L38 describes today's sign-in screens and their code entry. L648's Replaces cell repeats that detail on the same row as the otp-field rule, so the row reads as a comparison between the shipped sign-in and the required one. The Security ruling (memlog L24) allows these topics only as the PRD's required behavior. The pending ruling that Foundation drops its description of today's sign-in screens (memlog L127) names L38 only, so L648 is not covered; the portfolio reconcile raised this text as worth a read, outside its findings.

Fix: Drop the sign-in clause from L38, as ruled. Set L648's Replaces cell to None.

**[Edge cases, Accessibility]** EC-02, AX-M3: Busy and waiting states are a look only: a repeat activation writes again, and nothing reaches assistive technology (E State Patterns, Global rules, Loading (about L700); E Component Patterns, control and loading-line (about L642, L660); E Accessibility Floor, Structure and announcements (about L899); D Components, control, Busy (about L743))

**Edge cases (EC-02):** a busy submit takes the disabled look, but nothing says that a second activation, a reload of the result, or Back then submit again does nothing. Twice-activated, Nueva cuenta creates two accounts; Confirmar importación, Registrar como nuevo, a statement entry, or a range undo writes twice; as specified, a reload after new backup codes could regenerate them again (EC-44). Call 4c (M L63) gives the busy look, not the behavior; FR-11 L351 (one atomic save) covers a failed save, not a repeated one.

**Accessibility (AX-M3, 4.1.3 and 4.1.2):** a waiting state is a status message, but the Floor announces only status-lines, result-lines, and errors, and loading-line has no rule. A busy submit changes only its look, so its state is not exposed, and if built with the `disabled` attribute it can drop keyboard focus mid action. Importar's reading of the file, a chart range change, and every busy submit are silent. Evidence: the progress guide (announce through a polite status element without moving focus; hide regions that are not ready).

Fix: A busy control stays focusable, exposes `aria-disabled="true"`, takes no second activation, and keeps its label and look as call 4c rules; every create, confirm, resolve, apply, revoke, and regenerate is accepted once, and a repeat shows the first result; every write answers with a page that reload and Back show without writing again. A Cargando that follows the owner's own action is announced once through the page's polite status element, and the region it stands in carries `aria-busy="true"` until its content arrives; a Cargando present when a page loads is not announced.

**[Edge cases]** EC-14: Statement entry has no rule for an out-of-order or future closing date, or for one already waiting (E Cuenta, Content item 3 (about L185); D Components, statement-entry (about L798))

No rule covers a closing date on or before the latest entered statement's, one before the opening date or in the future, or the owner entering a statement while Claude's entry for the same closing date waits in Por revisar. Each silently re-forms or doubles a statement period. Evidence: FR-29 L579 (a period runs from the day after the previous statement's closing date; the first from the day after the opening date); NFR-13 L1037 (missed statements go in date order); FR-65 L970.

Fix: Refuse a closing date that is not after the latest statement's (or the opening date) or that lies in the future, naming the date it must follow; when an entry for that statement already waits, the form says so and links to it instead of adding a second. The owner rules whether an earlier missed statement may ever be inserted.

**[Edge cases]** EC-15: No screen says how a statement reconciles again after a warned write (E State vocabularies, Reconciliation (about L718); E Surface walk, Cuenta (about L759); E Key Flows, UJ-6 S5 (about L1001 to L1002))

After a warned write a statement reads Sin conciliar "until it reconciles again", and no screen says how it does: by recomputing after later writes and returning to Conciliada when the difference is zero again, or by an owner action. Cuenta item 3 implies recomputation for an open difference but never says Sin conciliar follows it. UJ-6 S5 ("both cards reconcile") comes right after an undo and a new entry on those cards, so the journey depends on this path. Evidence: FR-29 L581, L583, L584; UJ-6 S4 to S5.

Fix: State that a statement's result recomputes after every write in its period and returns to Conciliada when the difference reaches zero, listing the writes that closed it (FR-29 L583); if the owner wants a deliberate step instead, name its control on the statement. Por revisar's statement items read the same state.

**[Edge cases]** EC-16: The reconciled-period warning fires on writes that leave the cleared balance alone and misses writes that change it (E Movimiento, Content item 1 (about L226); E Provenance, The PRD's warnings (about L1102); E Por revisar, content (about L270); E Importar, items 3 and 4 (about L252 to L253); E Categorías y reglas, item 3 (about L329))

(a) The spines read FR-29 literally, so any change to a cleared transaction in a reconciled period warns and removes the mark: a notes edit, a category set from Sin categoría, or "apply to existing transactions" across old periods would unreconcile statements whose cleared balance never moved. (b) Writes that post a new cleared row into a reconciled period (Conservar ambos, Registrar como nuevo, the rows that post as new after a Coincidencia is confirmed, Importar's post anyway) change the cleared balance but sit outside FR-29's "changes or voids" wording and outside the screens that list the warning. UJ-4 S3 to S4 leaves a near duplicate waiting after the card reconciles. Evidence: FR-29 L584; call 4a (M L60); E Release gating (about L1108: Release 2 starts after one reconciled cycle on every statement account).

Fix: The owner rules one trigger, any write that changes a reconciled statement's cleared balance (create, change, or void), as the adjustment clause already reads; then every path that makes such a write, on any screen, warns first, a bulk write naming every statement it affects in one confirm-dialog, and a write through Claude shows on Cuenta as the write that removed the mark.

**[Edge cases]** EC-20: Pickers that create and filters that find history are not separated for archived records (E Movimientos, items 1 and 2 (about L207 to L208); E Importar, item 1 (about L250); E Cuenta, item 1 (about L183); E Surface walk, Cuenta, Archived (about L761))

Archived accounts leave pickers and archived categories take no new assignment, but the spines don't separate the pickers that create (Nuevo movimiento, Importar's account, a card's paying account, Posible transferencia's account field, Sin categoría's category) from the filters that find history (the feed's account and category filters). Nor do they say what an edit form shows when the record's current value is archived (saving the notes must not silently change the category), what a card shows when its paying account is archived, what Importar's prefill does when that account was archived, or what the feed shows for a saved address whose category was merged away. Two accounts with one name also read alike in a picker. Evidence: FR-12 L363 to L364 (an edit keeps every field it does not show; an archived account keeps its history and leaves pickers); FR-30 L599 to L600; call 3e (M L56).

Fix: One rule: creating pickers offer active records only; filters list archived ones in an Archivadas group; an edit keeps a current archived value as chosen, marked Archivada; a record that points to an archived one shows it with its word and a link to change it; an address naming a merged category shows the surviving one in the result-line; picker options carry the type and the masked number beside the name.

**[Edge cases]** EC-27: A staged import batch has no life of its own (E Importar, items 1 to 4 (about L250 to L253); E Surface walk, Importar (about L783 to L789))

The rows are staged until a confirm, but the spines don't say what a reload, Back, a second tab, or a session end mid-preview returns to; whether a batch Claude staged (UJ-4 S2) shows in the app; what becomes of a batch nobody confirms; whether a second batch may cover the same account and period; and what confirm does when the account was archived meanwhile. Evidence: FR-27 L548 (nothing posts until the owner, or Claude with write scope, confirms); FR-54 L915; UJ-4 S2 to S3; UJ-5 S3 to S4; FR-12 L364.

Fix: State a batch's states (staged, confirmed, abandoned) with who staged it and when; Importar lists each waiting batch, the owner's or Claude's, so reload and return land on its preview; one waiting batch per account, a new upload naming the waiting one; a batch on an archived account cannot confirm and says why.

**[Edge cases]** EC-28: An import confirm has no rule for rows that changed after the preview loaded (E Importar, items 3 and 4 (about L252 to L253))

The owner can be reading a preview while Claude confirms the same batch, captures a transaction a row would match, or another batch posts the same rows. The spines don't say whether confirm tests the rows again or what the owner sees: the rows they checked may no longer be what posts, or the batch may already be posted. Evidence: FR-28 L561 (duplicate tests compare with every row the ledger has used), L571 (every skipped, flagged, and matched row is shown before the owner confirms); FR-27 L548.

Fix: Confirm tests every row again; when any outcome changed since the preview loaded, nothing posts and the preview shows again with the changed rows named; when the batch was already confirmed, the page says by whom and when, with the import's Deshacer, and posts nothing.

**[Edge cases]** EC-32: Acting on a review item that is no longer open has no state (E Por revisar, content (about L270); E Component Patterns, review-item (about L670))

Claude can resolve every item but Por confirmar, a reconciliation clears Estado de cuenta esperado, and an undo or a void closes items, all while the owner has the list open, perhaps in a second tab. Acting on an item that is no longer open has no state: the resolution could apply twice, undo Claude's, or fail silently. Evidence: FR-32 L635 (Claude with write scope can resolve items), L636 (an item closes when an undo or a void removes what it is about), L629; FR-28 L562 (voided records never take part).

Fix: A resolution checks its item first; an item no longer open changes nothing, and its row says who closed it and when, with that resolution's Deshacer; the list then shows the current queue.

**[Edge cases]** EC-37: As specified, revoking a client removes the only place its range undo starts (E Surface walk, Conexiones y registro, Revoke (about L805); E Conexiones y registro, items 3 and 4 (about L349 to L350); E Provenance, Range undo (about L1093))

After Revocar the client's row leaves, and that row is the only place the range undo starts, so the owner cannot undo a client's writes over a range once it is revoked, which is when that undo is most likely wanted. A disconnected client keeps its row with words (the proposal), so the two ends differ. Evidence: G4 (M L97); FR-55 L936 (undo one connected client's writes over a chosen time range); NFR-5 L1022.

Fix: A revoked client's row stays, reading Revocado with its date, without Revocar, and keeps its range undo, as the disconnected row does; the list's order sentence covers both.

**[Edge cases]** EC-41: An undo preview can apply values other than the ones it shows (E Deshacer, item 1 (about L368); E Surface walk, Deshacer (about L808 to L813); E Provenance, Undo (about L1089))

A single undo's preview page is its own confirmation, and the relist rule covers only the range undo. When Claude or a second tab changes a listed record between the preview's load and Deshacer, the owner applies an undo whose before and after values are not the ones shown; the spines don't say whether apply checks again, refuses, or relists. A Back or reload after an applied undo shows the preview again with a live Deshacer. Evidence: FR-55 L933 (the undo is refused when a field no longer holds the value that write set), L936 (the range undo lists again first when a listed record changed); call 4a (M L60).

Fix: Apply checks every listed record again; when one changed since the preview loaded, nothing changes and the page relists with a notice naming the change, or shows the refusal when a field no longer holds the write's value; after an applied undo, Back or reload shows it as applied with its own Deshacer, never a second apply.

**[Mobile]** IN-1, against ruling (R L557): Field text at 14px zooms a phone on every focus (D frontmatter, field (L297 to L308, typography at L301); D Typography, roles table (L560); D Components, field (L754); E Component Patterns, field (L644))

Every input, select, and textarea sets `{typography.body}`, 0.875rem (14px). Safari on iOS zooms the page when focus lands on a field under 16px and does not zoom back, so each sign-in step, every filter, Nuevo movimiento, Nueva cuenta, the terms, the statement entry, and the mapping selects leave the layout cropped until the owner pinches out. The otp-field already sets 16px, so one field is safe and the rest are not. The common wrong fix locks zoom (VP-1). Evidence: the mobile-native skill; the one-time-code form guide (field text at least 1rem so mobile browsers do not auto-zoom); R L557 sets field text at `--t-sm`, which DESIGN.md follows, while the contract's `--t-base` is 1rem.

Fix: Under `@media (pointer: coarse)`, field text takes `--t-base`; a fine pointer keeps R's `--t-sm`. Record it in the departures table with its reason and raise it with the contract, since every input-driven Satellite meets the same zoom. Never touch the viewport meta for it.

**[Mobile]** NL-1: Long unbroken stored text overlaps its neighbour at 360 (D Layout & Spacing, 200 percent text at 360 (L620); D Components, data-table (L722), stacked-row (L724); E Screens, Movimientos (L207), Conexiones y registro (L351); E Component Patterns, log-entry (L675))

"Nothing truncates; long text wraps" holds only where text has break points. Stored text often has none: a statement description carrying a long reference number, the audit log's inputs as stored text, a rule's substring, a file name, an institution label, with statement text up to 500 characters (A-14). `minmax(0, 1fr)` keeps the track from widening, which is all R asks of it, but the token then runs past its track and over the amount beside it, which FR-61's "no clipped or overlapping text" fails; in a table on automatic layout the token widens its column and the page scrolls sideways. Evidence: R L306 to L308; FR-61 (prd.md L1007); A-14 (prd.md L1207); D L724 (the stacked row's `minmax(0, 1fr)` and `auto` grid).

Fix: Add to D Layout & Spacing: every element that shows stored or typed text (descriptions, notes, names, rule text, log inputs, file names, result-lines, notices) takes `overflow-wrap: anywhere`; amounts and dates keep Open Items 9's rule. Give the FR-61 automated check one fixture with an unbroken token of 80 characters.

### Medium (42)

**[Component coverage, Accessibility]** RW-3.1, AX-M4: D's three variants have no behaviour rows in E, and choosers and toggles expose no state (D Components, control, chooser; text-link, in table; checkbox, radio; field, Mostrar (about L748, L752, L758, L754); E Component Patterns, Controls and forms (about L638 to L650) and chart-table (about L690); E Movimientos, item 3 (about L209); E Cuentas, item 4 (about L166); E Deudas, items 1 to 3 (about L450 to L452); E Cuenta, Release 2 additions (about L190))

**Rubric (RW-3.1):** D specifies three variants (`control, chooser`; `text-link, in table`; `checkbox, radio`), but E Component Patterns has no row for any of them, and E never names chooser or radio at a call site. The single choices E does describe name no component: Historia del patrimonio's 12 meses and Todo presets, the payoff method on Deudas, Escenarios' monthly extra or one-off, one debt or all, term or installment reduction, and the installment value a schedule uses. A builder cannot tell the keyboard model (Tab between options, or arrow keys inside a group), how the chosen option is exposed (pressed, checked, or current), or whether choosing reloads the page.

**Accessibility (AX-M4, 4.1.2):** the chosen range or period, the current view of Movimientos, whether the password shows, and whether a chart's table is open all change only visually; no spine names `aria-pressed`, `aria-current`, or `aria-expanded` for them. The chart study does (`aria-pressed` on its presets, `role="group"` named Rango and Periodo, `aria-expanded` on Ver como tabla), but the spines win over the study, so a build that follows the spines drops it.

Fix: Add the three variant rows to E Component Patterns and name the component at each single-choice site. The `control, chooser` row: a group named by its label, each option a button with `aria-pressed`. The view switch marks its current view with `aria-current="page"`, since each view has its own address; Mostrar takes `aria-pressed` and keeps its word (call 6a's fixed string); Ver como tabla takes `aria-expanded`, with `aria-controls` on its chart-table.

**[Component coverage]** RW-3.2: The radio's one named call site contradicts E's Autorizar acceso (D Components, checkbox, radio (about L758); E Autorizar acceso, item 2 and Components (about L122, L125))

D's `checkbox, radio` gives the grant on Autorizar acceso (read, or read and write) as its example; E's Autorizar acceso offers two grant controls instead and lists no checkbox among its components. Each side is a known inline assumption; the new information is that ruling either one alone leaves the spines disagreeing on a Release 1 screen, and if E's version stands the radio has no call site left.

Fix: Rule the two together; if the two grant controls stand, give the radio a real single-choice site from RW-3.1 or drop the variant.

**[Component coverage]** RW-3.3: Deshacer's warnings take a different component in each spine, and E disagrees with itself (D Components, undo-preview and notice (about L800, L774); E Deshacer, item 3 (about L370); E Provenance (about L1095); E Surface walk, Warned (about L811); E Component Patterns, notice (about L657))

D's undo-preview puts the PRD's warnings as notices above the preview, and D's notice lists them among its uses; E's Deshacer item 3, the warnings table in Provenance, confirmation, and undo, the Surface walk's Warned row, and UJ-6's failure path make each warning a confirm-dialog, while E's own notice row also claims warnings. A builder cannot tell whether a warned undo shows the warning on the page before the Deshacer control, in a dialog after it, or both. Evidence: call 4a (L60) lists these warnings as confirmations.

Fix: Follow call 4a: the warning is the confirm-dialog that Deshacer opens; remove warnings from D's undo-preview and from both notice use lists, or state that a notice above the preview restates the warning before the dialog opens.

**[Component coverage]** RW-3.4: The status-line's Deshacer follow-up has no destination (E Component Patterns, status-line (about L656); E Information Architecture, Deshacer row (about L58); E Provenance, Undo (about L1089))

Every act-at-once write (a plain void, archive, merge, rename, an edit, a review resolution, an import confirm) offers its undo there (call 4b, L62), and FR-55 requires every undo to list the records it will change before it applies, which E's Undo section places on Deshacer. Yet only a log-entry's undo is said to open Deshacer (E about L233 and L351), Deshacer's IA entry points omit the status-line, and the status-line row is silent. A builder may wire it as an immediate revert, the common undo toast pattern, which skips the preview. Evidence: prd.md FR-55, L933.

Fix: Add to the status-line row that its Deshacer opens Deshacer's preview for that write, and add the follow-up to Deshacer's entry points.

**[State coverage, Edge cases]** RW-4.4, EC-43: The spines give Exportar and the move to a new authenticator no result states (E Configuración, items 1 and 4 (about L389, L392); E Surface walk, Configuración (about L814 to L819))

**Rubric (RW-4.4):** Exportar (FR-15) says nothing about what shows while the files are produced, when they are ready, or when the export fails, though waiting may only be the word Cargando (call 4c, L63); and moving TOTP to a new authenticator (FR-63) has no walk row beside Codes regenerated.

**Edge cases (EC-43):** the move takes a code from the current authenticator, then a qr-code and one valid code from the new one, and the spines don't say which authenticator is in force when the move stops between the two (a closed tab, a session end, a wrong code). Evidence: FR-63 L415 (after a move, the old authenticator's codes fail); FR-1 L265 (setup activates only after one valid code).

Fix: Add walk rows for the export's waiting, ready, and failed states and for a completed move; state that the current authenticator stays in force until the new one's first valid code, as at setup, and that a move left halfway changes nothing.

**[Bloat and overspecification]** RW-6.1: E's Screens restate FR rules beyond what a screen decision needs (E Deudas (about L450); E Cuenta (about L183); E Presupuestos (about L413); E Metas (about L432); E Recurrentes (about L469); E Money display (about L1051))

E's Screens (about L87 to L523, about a third of the file) restate FR rules: Deudas item 1 restates FR-39's planning rule clause by clause; Cuenta item 1 restates the term lists of FR-36 and FR-37; Presupuestos item 1 (FR-33), Metas item 1 (FR-35), Recurrentes items 1 and 2 (FR-41), Configuración items 1 to 3, and Money display's rounding (NFR-1) do the same. A second copy of a PRD rule is where drift enters: reconcile-prd findings 1.10, 1.11, 1.13, and 1.14 are exactly such paraphrases, each dropping or changing a clause (cited as evidence, not reported again). Epics and story authors get a paraphrase beside the PRD and no rule saying which wins.

Fix: Keep what each screen shows, in what order, and through which component, and cite the FR for the rule itself (for example "each plan-line's flags as FR-39 defines them"); state once in Foundation that the PRD wins over any rule restated here.

**[Inheritance discipline, Edge cases]** RW-7.1, EC-11: Figures that are not movements have no committed sign, and a value below zero has no form (D Components, headline-figure, amount, and net-worth-sum (about L706, L712, L790); E Component Patterns, amount and debt-summary (about L621, L668); E Money display, Positions (about L1047))

**Rubric (RW-7.1):** D's headline-figure "is signed like any amount", so with D amount's both-signs rule a positive Patrimonio neto on Resumen reads with a plus; D's net-worth-sum on Cuentas signs only Deudas, so the same figure prints unsigned there, a negative one included; E's amount signs "only where the column carries a movement's effect" and never a position (Saldo, Deuda, Saldo a favor), which leaves Patrimonio neto, the sum's Activos line, and Release 2's lowest forecast balance (a projected balance can fall below zero, FR-39's shortfall) undefined. This is Release 1's one headline figure (UJ-1's climax) and a case the es-CO output checks (NFR-10) must assert. Evidence: NFR-2 (prd.md L1019): "Negative amounts use a true minus sign."

**Edge cases (EC-11):** an asset account can also fall below zero (an entry error, or a payment captured before its deposit; FR-11 L353 sets no floor), and no word or form exists for that. A liability at exactly zero has no stated reading, and the place of a card's credit balance in the debt summary's total debt and in the Deudas line of the net worth sum is unstated. Evidence: call 1b (M L39); FR-18 L442; FR-39 L736.

Fix: Rule the two together, once. RW-7.1 proposes that a total or balance prints no sign at zero or above and the true minus below zero, while a movement keeps both signs. EC-11 proposes, as call 1b did for Saldo a favor, that the owner rules a word for an asset below zero, shown with a positive figure; that zero reads Deuda COP 0; and that a credit balance stays in the Deudas group, lowers the Deudas line, and is left out of total debt with no minimum shown.

**[Inheritance discipline]** RW-7.2: The Informe de gastos period control is a different component in each spine (D Components, ranked-bars and control, chooser (about L829, L748); E Informe de gastos, Content and Components (about L510, L516))

D's ranked-bars and `control, chooser` make "the period chooser" a chooser (one option chosen from a few); E's Informe de gastos opens with the date range first and lists filter-form, and FR-47 compares "any other range against the same number of days just before it", which a chooser of a few presets cannot express. Evidence: prd.md FR-47, L835.

Fix: Make it a filter-form with the date range first, with any presets as a chooser inside it, and correct D's two examples.

**[Accessibility]** AX-M1, one alternative against ruling (call 4f, M L66): 1.1.1 and 1.3.1: the 4px dot has no text, and on the current through flag it carries the state alone (D Shapes, the 4px dot (about L676); D Components, freshness-label and status-mark (about L714, L716); E Screens, Resumen, item 5 (about L144); E State Patterns, State vocabularies (about L715 to L723))

The dot is an empty box drawn in CSS, so assistive technology gets nothing from it. Beside a word (Excedido por, Fallido, Envío fallido, Por confirmar, Fuera de camino, No cumplida) only its "needs you now" meaning is lost. On the current through flag the dot is the only carrier: Al día hasta and a date do not say the limit has passed, and E proposes the same words inside the limit, so the one Release 1 value on Resumen that needs the owner now never reaches a screen reader. The greyscale check passes it, so no listed check finds it. Evidence: M call 4f (L66) and call 6c (L77); WCAG 1.1.1 and 1.3.1, both Level A.

Fix: Give the dot component one visually hidden phrase, the same wherever a dot appears (proposed: requiere atención), so every vocabulary inherits it and call 4f's visible form stays as ruled. A visible word on the current through row instead would be against ruling (call 4f, M L66).

**[Accessibility]** AX-M2: 2.4.4, 2.4.6, 1.3.1: rows repeat control names with no row context, and in-row fields have no stated name (D Components, data-table, review-item, log-entry, client-row, text-link (about L722, L792, L802, L804, L750); E Screens, Por revisar, the resolutions table (about L274 to L287), and Importar, item 3 (about L252); E Accessibility Floor, Meaning without hue (about L893))

Confirmar and Rechazar repeat on every match and Por confirmar item, Deshacer on every log entry, Revocar on every client row, and Ver como tabla under every chart, while no table names a row header or carries a name. A screen reader listing controls, or moving through a row's actions, hears the same word with no record, and D's rule that link text names its destination out of context cannot hold for Deshacer. Fields inside rows (each preview row's category; a review item's category, account, and split fields) have no stated accessible name: the field's visible label above does not fit a table cell, and a column header is not a field's name. Evidence: M call 6b (L76: the visible name is the accessible name); the responsive tables guide; WCAG 2.4.4.

Fix: Each data-table marks the cell that identifies a row as its row header (`th` with `scope="row"`: the description, the client's name, the entry's date and time, the account's name, the item's subject) and keeps it in the stacked form; each table is named by its section-heading or a caption (the preview groups, Cuentas' two groups). A repeated control keeps its visible name and takes `aria-describedby` pointing at its row header, so call 6b holds; an in-row field is labelled by its column header and its row header. The stacked form's middle dots take empty alternative text, so they are not read between cells.

**[Accessibility, Mobile]** AX-M5, TO-3: The Release 2 chart readout is specified for the eye only, and a tap on a chart has no defined result (E Interaction Primitives, Charts and Escape (about L874, L856); E Accessibility Floor, the 2.4.11, 2.5.7, and 2.5.8 rows (about L886 to L888); E Screens, Proyección (about L494); D Layout & Spacing, Layers (about L634); D Components, Release 2 (about L820))

**Accessibility (AX-M5, 1.4.13, 4.1.2, 2.5.7, 2.5.8):** the readout appears on hover and focus at the tooltip layer over the plot, so 1.4.13 asks that Escape dismiss it without moving the pointer or focus, that the pointer can move onto it, and that it stays until then; E says nothing else listens for Escape. Nothing says what keyboard focus lands on, its role and name, or whether the readout's text reaches assistive technology; the study draws each chart as `role="img"` with no focus stop, and that role receives no arrow keys under a screen reader. Proyección's per-day positions (about 11 CSS px apart at 1440, 3 at 360) pass 2.5.8 only through its Equivalent exception, which no row records. The 2.4.11 row says no non-modal overlay exists; the readout is one, though it cannot hide the whole focused chart, so 2.4.11 itself holds.

**Mobile (TO-3, low, Release 2):** the readout moves on "pointer hover and keyboard focus". A phone has no hover, and L850 makes every hover signal "reachable by tap", yet nothing says what a tap on the plot does. A readout tied to pointer movement shows only while a finger drags, competes with the page's vertical scroll, and sits under the finger. Evidence: call 5 (L68: the readout enhances and never gates); G3 (L96: no gesture is ever required).

Fix: In Interaction Primitives, Charts: Escape dismisses the readout, it stays while the pointer is over it, and it is `aria-hidden`, the chart-table being the path for assistive technology. The chart stays a named image; if the arrow key proposal is ruled in, its focus stop takes a role that receives arrow keys and its name from the headline sentence (the architecture step picks the role). A tap on the plot moves the readout to the nearest day or month and leaves it there until another tap or until focus leaves the chart; a scroll that starts on the chart never moves it; a scrub, if ever added, puts `touch-action: pan-y` on the plot. Record Ver como tabla as the equivalent in the 2.5.7 and 2.5.8 rows, and correct the 2.4.11 row.

**[Compliance]** PS-2: The current-UI reconcile file inventories shipped security screens and says where in the repository they came from (The current-UI reconcile file, L3 and the table row at L22)

The Today cell at L22 inventories the shipped app's security screens, and L3 names the two repository directories the inventory came from, so the file locates those screens in the repository. Memlog L24: security only as the PRD's required behavior, and never a security topic beside a file path. No ruling covers this file.

Fix: Replace the Today cell at L22 with a neutral label that describes nothing shipped, such as "Security, specified by the PRD only", and keep the redesign column, which already cites FR-1, FR-63, and FR-64. Drop the directory names from L3.

**[Compliance]** PS-3: The code-list and qr-code Replaces cells name the shipped app's counterparts (E Component Patterns, code-list (L649) and qr-code (L650), Replaces)

Both cells name the shipped app's counterpart of a TOTP setup or backup code component. Memlog L24, as for PS-1. No ruling covers these cells.

Fix: Set both cells to None. Optionally, state once above the Component Patterns tables that the Replaces column stays empty for security components.

**[Compliance]** PS-4: DESIGN.md's sign rule and position examples use three amounts that trace neither to Mariana nor to a PRD default (D Colors, Meaning without hue (L485, L486); D Typography, Money, dates, and numbers (L580); D Components, amount (L712) and account-row (L786))

The examples use three amounts that appear nowhere in the PRD's journeys: an income-like credit (L485, L580, L712), an asset balance, and a debt balance (L486, L786). The figures beside them do trace to Mariana (her lunch, her subscription, her debt total). DESIGN.md has no statement that its figures are invented. Memlog L23; PRD L59 to L90 hold every figure of Mariana's, and none of the three is among them.

Fix: The owner confirms the three were invented. Then either add one line under Precedence saying every figure in this file belongs to the PRD's fictional Mariana and is made up, or swap each one for a figure from the journeys. For the plus example, her monthly extra paid to the card reads plus on the card.

**[Compliance]** PS-5: EXPERIENCE.md carries the same three amounts outside Key Flows (E Cuentas, content item 1 (L163); E Voice and Tone, Do and Don't (L540); E Money display, The sign rule (L1045) and Positions (L1047))

The same three amounts as PS-4. They sit outside Key Flows, and the PRD statement quoted at L903 declares only the journeys fictional. Memlog L23; PRD L59 to L90.

Fix: As for PS-4, with the one-line statement placed in Foundation or at the head of Money display.

**[Compliance]** PS-M1, needs the owner's decision: Two memlog rulings carry the same three amounts, and a memlog line can never change (Memlog L37 (call 1a) and L39 (call 1b))

The owner's rulings on the sign rule and on debt and balance carry the three amounts from PS-4 and PS-5: the income-like credit at L37, and the asset balance and debt balance at L39. A memlog line can never be edited or removed, so this needs the owner's ruling.

Fix: If the three were invented when ruled, the lines stand and the fixes for PS-4 and PS-5 carry the attribution. If any of them is one of the owner's real figures, the line cannot change, so the owner rules how the memlog is published.

**[Edge cases]** EC-03, part (a) against ruling for the busy moment only (call 4a, M L61): A confirm-dialog's Escape and Cancelar are undefined once the write is under way, and two dialogs carry two actions (E Component Patterns, confirm-dialog (about L658); E Interaction Primitives, Escape (about L856); E Provenance, The PRD's warnings (about L1099 to L1100))

(a) Escape and Cancelar cancel, but nothing says what they do once the action is pressed and the write is under way, so the dialog can close as if cancelled while a revoke, a delete, or a range undo still applies. (b) Two dialogs carry two actions beside Cancelar (a matched void: Registrar como nuevo or Mantener omitida; undoing a void with a likely duplicate: void it or keep both), while the component defines one action, and what Escape abandons there is unstated. Evidence: call 4a (M L60 to L61); FR-25 L519; FR-55 L935.

Fix: Once the action is pressed, the dialog stays open with its controls in the busy look until the result, then closes onto the status-line; the component allows two actions named by their verbs after Cancelar, and Escape abandons the whole void or undo. Part (a) is against ruling for the busy moment only (call 4a, M L61: Escape cancels).

**[Edge cases]** EC-04: Back, a restored tab, and a second tab after Salir are unspecified (E Information Architecture, Signed-out screens and The root address (about L79 to L81); E State Patterns, Session ended (about L705))

The spines say where the next request lands after a session ends, but not what Back, a restored tab, or a second open tab shows after the owner chooses Salir. Evidence: FR-3 L285 to L286 (after sign-out, the ended session loads no screen); NFR-4 L1021.

Fix: State that after Salir, Back, a restored tab, and every other tab show Iniciar sesión and never a page of the ended session, as FR-3 requires.

**[Edge cases]** EC-05: Control labels have no wrap rule, and some cannot fit at 360 with 200 percent text (D Components, control (about L738); E Accessibility Floor, Text at 200 percent (about L897))

Control labels are mono, uppercase, at `--t-2xs` with the label tracking, and the spec gives no wrap rule. At 360 CSS px with text at 200 percent the label box is about 214px (280px of content after two 40px page pads, less 32px of inline padding each side), and a mono character takes about 17.8px, so a label holds about 12 characters per line. Regenerar códigos de respaldo, Confirmar importación, Permitir lectura y escritura, and Quitar filtros must wrap (the nowrap that buttons commonly get would clip them), and the single word TRANSFERENCIA in the proposed No es transferencia (13 characters, about 230px) cannot fit at all. Evidence: D frontmatter (page-pad, s-md, meta, label tracking) on the mono face's 0.6em advance; call 8a (M L85: nothing clipped at 360 with 200 percent text); FR-61.

Fix: State that control labels wrap between words and the control grows in block size, never a nowrap label, with siblings stacking; check the longest single word in every control at 360 with 200 percent text, and reword a label whose one word cannot fit.

**[Edge cases]** EC-08: The spines give Autorizar acceso no state for a consent request that no longer awaits a grant (E Autorizar acceso, Content and States (about L121 to L129); E Information Architecture, The error page (about L83))

No state covers Back or reload after a grant, a second grant control activated while the first is busy, or a request that has run out. The error page renders only inside the signed-in shell, so this screen has no defined failure page. Evidence: FR-51 L886 (one grant per connection: read, or read and write); UJ-2 S2 to S3; E L83.

Fix: Once one grant control is activated, both take the busy look and the connection completes with that grant; a request already granted or no longer valid shows one line saying so and that connecting starts again from Claude (UJ-2 S1), with no grant control, in the consent-panel's refusal form.

**[Edge cases]** EC-09: Totals have no rule for a part with no rate or price (E Resumen, Content item 2 (about L141); E Cuentas, Content item 3 (about L165); E State Patterns, Stale and freshness (about L703))

The freshness rules cover a dated, pending, manual, or stale rate, but not a USD account before any TRM is stored, or a crypto asset with neither a fetched nor a manual price. Patrimonio neto and the net worth sum have no rule: drop the part, count it as zero, or not render. Manual TRM entry opens only once no TRM covers a date 3 days after it, so the gap can last days. Evidence: FR-45 L816 (every currency converts to COP before adding); FR-20 L461 to L463; FR-21 L471, L476; call 4d (M L64: never an invented zero).

Fix: When a part has no rate or price, the total renders no figure (call 4d) and a notice names the account and what it lacks, linking to the manual price on its Cuenta or to Tasas once that opens; the account's own row shows its position in its own currency. If the owner prefers a partial total, it names the part left out beside the figure.

**[Edge cases]** EC-10, owner call: Al día hasta has no anchor for an account with no reconciled statement (E Resumen, Content item 5 (about L144); D Components, account-row (about L786))

The current through date is the closing date of the last reconciled statement, so a new account, an account not marked as receiving statements, and a crypto account have none. The spines don't say what Al día hasta reads then, or whether the account counts as past the limit. An archived account can never become current again and would carry the accent dot forever. Evidence: glossary, Current through date (L163); A-12 L1205 (35 days); FR-53 L910 (compute responses flag the oldest date, so app and tools must agree); FR-12 L364; call 4f (M L66).

Fix: Rule one anchor for an account with no reconciled statement (the opening date, since the opening balance is the balance at its end, FR-18 L440) or rule that it is never flagged; state whether archived accounts leave the list; record the rule as a note so compute responses use the same one.

**[Edge cases]** EC-12: A paid-off or archived liability keeps its next due date and its payment due alert (E Resumen, Content item 3 (about L142); E Alertas, Release (about L303))

A paid-off loan or a card with nothing owed keeps its terms, so its next payment due date stays in the debt summary and its payment due alert (always on in Release 1, with no setting) can fire each month with nothing to pay. The same holds for an archived liability: archive leaves pickers, the forecast, and the payment plan, but the spines don't say it leaves the debt summary or the alert. Evidence: FR-12 L364; FR-48 L851 to L852 (always on; skipped only after a payment posts); NO-3 (PRD memlog L125: the payment due alert stays unswitchable).

Fix: State that a liability that is archived or holds no debt shows no next due date and raises no payment due alert, reading FR-12's "leaves the payment plan" across to them; this does not make the alert switchable, but the owner confirms it.

**[Edge cases]** EC-13: An account Claude created has no position rule while its opening value waits (E Cuenta, Content item 2 (about L184); E Surface walk, Cuenta, Waiting for confirmation (about L756); E Provenance, Owner-only confirmation (about L1083))

When Claude creates an account, its opening balance or starting debt waits for the owner, and no previous value is in force. The spines show "the value in force" beside the waiting one, which here is nothing; Cuentas, Resumen, and Patrimonio neto have no rule for counting or naming that account meanwhile. Evidence: FR-18 L440; FR-65 L970 (rejecting leaves the previous value, "if any", in force); FR-65 L972 and FR-53 L909 (compute responses name inputs still awaiting confirmation).

Fix: Such an account shows no position figure and names its waiting value (the proposed Pendiente de confirmar) with a link to its Por confirmar item; Patrimonio neto and the net worth sum name it beside the total, as compute responses do.

**[Edge cases]** EC-17: Confirming an older waiting entry can replace a newer value in force with no notice (E Cuenta, items 1 and 2 (about L183 to L184); E Por revisar table, Por confirmar (about L281))

A Claude-entered term or adjustment waits while the value in force can still change (the owner edits the same term, or Claude enters it again). Confirming the older waiting value then replaces a newer value with no notice, and two waiting entries for one field have no order. Evidence: FR-65 L970; FR-32 L628; FR-55 L933 (the refusal pattern when a value changed after a write).

Fix: The Por confirmar item shows the value in force as it is now beside the waiting one; when the value in force changed after Claude's entry, Confirmar names that write before it applies; a second entry for the same field replaces the first or joins it, stated in words.

**[Edge cases]** EC-18: A crypto account's opening quantity, a zero quantity, and a sell above the quantity held have no rule (E Cuentas, item 2 (about L164); E Cuenta, item 4 (about L186); E Key Flows, UJ-1 S5 (about L915))

(a) Nueva cuenta takes an opening balance, but a crypto quantity with no COP cost leaves the average cost per unit and the unrealized gain undefined, while UJ-1 S5 holds a quantity bought for a stated COP cost. (b) At a quantity of zero the average cost per unit divides by zero. (c) A sell or a fee above the quantity held has no rule. Evidence: FR-21 L472 to L474; FR-18 L438; NFR-1 L1018.

Fix: A crypto account opens with a quantity and its COP cost, or opens at zero with the holding entered as a dated buy (owner rules); at zero quantity the average cost and the unrealized gain render no slot (call 4d) while realized gains stay; a sell or fee above the quantity held is refused with its reason, naming that quantity.

**[Edge cases]** EC-21: Pagination does not say how a page position stays stable while rows are added or voided (E Movimientos, item 1 (about L207); E Component Patterns, pagination (about L635); E Interaction Primitives, Filters (about L862))

Transactions added or voided between pages change the total and shift the rows, and the spines don't say whether the page position lives in the address (so Back and reload return the same rows) or how a pass shows rows added since it began. Por revisar and the audit log, which Claude also grows, have the same question. Evidence: FR-10 L343 (each transaction at most once, and every one that existed for the whole pass exactly once); FR-9 L334; call 3f (M L57).

Fix: A page's address holds a stable position, not a row count to skip, so Back, reload, and Siguiente keep FR-10's guarantee; the position and total are counted as each page loads; rows added after the first page show on a return to it. The mechanism is a note for the architecture step.

**[Edge cases]** EC-22: Por categoría drops uncategorized spending, and a refund inside a category has no rule (E Movimientos, item 3 (about L209); E Component Patterns, category-summary (about L636))

Por categoría groups the result by category, but an uncategorized transaction has none, so its spending drops out of the view and the rows no longer add up to the list; no row can filter to it, since the category filter has no "no category" value. A credit inside a spending category (a refund) has no stated sign or netting. Informe de gastos' ranked-bars inherit both. Evidence: P1 (M L99); FR-53 with section 5.11 L869 (the app's screens are the alternative to every compute figure); FR-32 L623.

Fix: Add one row for uncategorized spending, named in words as its review item is (Sin categoría), and give the category filter the same value; state whether a credit nets against its category's spending.

**[Edge cases]** EC-23: Nuevo movimiento has no rule for a date on or before the account's opening date (E Movimientos, item 2 (about L208); E Cuentas, item 2 (about L164))

An import skips rows dated on or before the account's opening date, since the opening balance is the balance at the end of that date, but Nuevo movimiento has no such rule. A purchase typed on the day the account opened would either count twice (in the opening balance and as a transaction) or sit in the feed without moving the balance, and the spines say neither. Evidence: FR-18 L440; FR-28 L570.

Fix: Before saving a date on or before the account's opening date, Nuevo movimiento warns, naming the opening date, and lets the owner save anyway, as an import lets a skipped row post; the same rule holds for Claude's captures.

**[Edge cases, Mobile]** EC-29, EC-42, MO-1: The import preview and the undo preview list every row with no paging rule (E Importar, Preview (about L252); E Deshacer, item 1 (about L368); E Component Patterns, preview-group and undo-preview (about L671, L674); D Components, preview-group (about L794))

**Edge cases (EC-29):** a file may hold 5.000 rows, each with a category the owner can change. The spines don't say whether the preview-groups page or render whole, or where a category change lives before confirm, so paging, reload, or a session end could lose the changes. Evidence: A-14 L1207; FR-9 L334; FR-27 L547; NFR-9 L1026 (any screen within 1 second).

**Edge cases (EC-42):** an import undo can touch up to 5.000 records, an "apply to existing transactions" undo thousands, and a range undo every write a client made in its range; the preview lists every record with no paging rule, and a range in which the client wrote nothing has no state. Evidence: FR-55 L933, L936; A-14 L1207; A-13 L1206; FR-31 L614.

**Mobile (MO-1):** with every other list paging at 50, a preview whose rows each carry their own category select makes this by far the heaviest page in the app, and a phone is where it fails first. Evidence: A-14; FR-9's default of 50; call 3f (L57); the dynamic sort guide (`content-visibility: auto` with `contain-intrinsic-size` on long lists).

Fix: Each preview-group and each undo preview pages at 50 like every list; the line above the groups and the undo preview state the whole count in words, and the confirm control or its dialog names that count; a category change saves to the staged row at once, so paging and reload keep it (3.3.7). As MO-1's alternative, each row shows its category as text with one control that opens its field, and long groups and the range undo list take `content-visibility: auto` with a `contain-intrinsic-size`. A range with no writes shows one empty-line (as in Ningún registro en estas fechas) and no apply control.

**[Edge cases]** EC-30: An import undo's matched rows have no stated outcome (E Importar, item 4 (about L253); E Deshacer, item 3 (about L370))

The import's status-line offers Deshacer for the whole confirm, one write call. Its posted rows stay skipped with no prompt, but for its matched rows the spines carry only FR-55's import match warning (the row will post as new), so undoing an import could post new transactions, and whether that warning fires for a whole-import undo is unstated. Evidence: FR-55 L933 (one write call as a unit), L938; FR-25 L519 (an undone import keeps its rows skipped).

Fix: The import undo's preview lists its matched rows apart and says what happens to each before the confirm-dialog; the owner rules whether those rows return to skipped or post as new.

**[Edge cases]** EC-36: Pago por dividir at the Release 2 boundary is unstated (E Por revisar table, Pago por dividir (about L284); E Release gating, Por revisar (about L1120))

Release gating keeps all ten Release 1 types in Release 2, but from Release 2 the computed schedule supplies a payment's split until the lender's split replaces it, so the item no longer arises. The spines don't say what happens to items still open at the Release 2 launch, or where the owner enters a lender's split once the item is gone. Evidence: FR-37 L710 ("Until Release 2's computed schedule supplies a split"), L712 to L713.

Fix: Mark Pago por dividir as Release 1 only; state whether items open at the Release 2 launch take the computed split (logged and undoable) or stay until resolved (owner rules); place the lender's split entry in Release 2 on the payment's Movimiento or on the loan's schedule.

**[Edge cases]** EC-39, against ruling if a collapsed region counts as truncation under call 3c (M L54): A log-entry shows a call's inputs whole, and one call can carry thousands of lines (E Conexiones y registro, item 5 (about L351); E Component Patterns, log-entry (about L675))

A log-entry shows a call's inputs as stored text and nothing truncates, but one staging call can carry a 5.000-row file and a statement description runs to 500 characters, so a single row can run to thousands of lines, at 360 with 200 percent text above all. Evidence: A-14 L1207; FR-55 L931 (every tool call logged with its inputs); call 3g (M L58: every other table follows the feed's rules); NFR-9 L1026.

Fix: A log-entry states its inputs' size in words (as in 5.000 filas) and shows them whole behind a disclosure on the row, paged when long. Against ruling if a collapsed region counts as truncation under call 3c (M L54).

**[Edge cases]** EC-44: Reload or Back on the page that shows new backup codes is unspecified (E Configuración, item 1 (about L389); E Iniciar sesión, item 3 (about L100); E Surface walk, Configuración, Codes regenerated (about L818))

New backup codes show once, but a reload or Back on that page is unspecified: it could show nothing with no way on, or regenerate again and invalidate the codes the owner just copied. Evidence: FR-63 L415 (regenerating invalidates the old codes and shows the new ones once); FR-1 L266.

Fix: The page that shows the codes is reached once; a reload or Back lands on Seguridad (or, at setup, on Resumen) without the codes and without regenerating, with one line saying that new codes come from Regenerar códigos de respaldo.

**[Mobile]** VP-1: The document head is unspecified: no viewport meta, no color-scheme meta (E Responsive & Platform (L1149 to L1160); E Accessibility Floor, Structure and announcements (L899); D Colors, Dark only (L462))

FR-61's 360 layout exists on a phone only under `width=device-width, initial-scale=1`; without it the phone lays the page out near 980px and shrinks it. Nothing rules out the two usual additions, `maximum-scale=1` and `user-scalable=no`, which break NFR-3 and call 8a. `viewport-fit=cover` without `env()` padding would put the header, and in landscape the sidebar's labels, under the notch. Dark is set as the `color-scheme` property only, so on a slow network the canvas is light until CSS arrives. The chart study already has the right viewport line.

Fix: State the head in Responsive & Platform: `<meta name="viewport" content="width=device-width, initial-scale=1">` and nothing more, so zoom stays free and `viewport-fit` keeps its default; `<meta name="color-scheme" content="dark">`; `{colors.bg}` on html or body, so the canvas seen in iOS's bounce and the landscape letterbox is the ground; `-webkit-text-size-adjust: 100%` so iOS does not inflate text in landscape. A `theme-color` meta is optional: one value matching `{colors.bg}`, an architecture call since it sits outside CSS.

**[Mobile]** VP-2: The menu-dialog's full height and its scrolling are unspecified for a phone (E Component Patterns, menu-dialog (L606); D Components, menu-dialog (L698) and frontmatter (L186 to L192))

Whatever Open Items 7 rules on its size, the panel "fills the viewport" and "scrolls inside itself" with nothing on how. A native modal keeps the platform's maximum width and height until reset. Filled with `100vh`, it is the largest viewport's height, so its end, where Salir sits, can stay under the browser's bottom toolbar, out of reach. `showModal()` does not stop scroll chaining, so reaching the panel's end scrolls the page behind. A phone has no Escape key (Android's back gesture closes a modal, iOS has no equivalent), so on a long list Cerrar scrolls away above. Evidence: the modal scroll guide (`overscroll-behavior: contain` on `dialog:modal` and on `::backdrop`; never `overflow: hidden` on html or body); call 2c (L46).

Fix: Add to the menu-dialog's rules: it fills the dynamic viewport (inset 0 with the platform's maximum sizes removed, or `100dvh`, never `100vh`); `overscroll-behavior: contain` on the dialog with the guide's backdrop rule, as progressive enhancement; Cerrar stays first and sticks to the top of the panel's own scroll, one tap away at any position (call 2c unchanged); Salir stays reachable at the end.

**[Mobile]** IN-2: Only the sign-in fields name their keyboard, and three phone facts meet R-13 (E Interaction Primitives, Forms (L860); E Money display, R-13 table (L1059 to L1075); E Screens, Cuentas (L164), Cuenta (L183 to L186), Movimientos (L207 to L208), Categorías y reglas (L328))

Amounts, rates, and quantities are "typed as text" with no input mode, so a phone shows letters. Three facts collide with R-13: `type="number"` hands the form an empty value for text the browser cannot parse, so a refused entry could not "keep the typed text"; on iOS the decimal key of `inputmode="decimal"` follows the device's region, not `lang`, so a phone set to a period region has no comma key for the USD cents R-13 accepts only with a comma; iOS number pads carry no slash or hyphen, so a date field on a numeric mode cannot take dd/mm/aaaa. Rule text and the text filter match substrings (FR-24, FR-31), which a phone's autocorrect and capitalisation would alter. Evidence: the mobile-native skill; the one-time-code and autofill sign-in form guides (never `type="number"`; `enterkeyhint` per step).

Fix: A table of field kinds in Interaction Primitives, Forms. Amounts, rates, quantities: `type="text"`, `inputmode="decimal"`, `autocomplete="off"`, normalised on commit and never formatted as the owner types, so paste and the caret stay whole; the phone pass (VE-1) confirms the decimal key reads a comma, else amounts keep the default keyboard. Dates: `type="text"` on the default keyboard (a native date input orders its display by the browser's language, against V2). Masked number: `inputmode="numeric"`, `autocomplete="off"`. Rule text and the text filter: `autocorrect="off"`, `autocapitalize="none"`, `spellcheck="false"`. Filter fields: `enterkeyhint="search"`, since Enter submits (call 3e).

**[Mobile]** TO-1: Hover is not gated by capability, so it sticks after a tap (D Components, preamble (L684), nav-link (L694), data-table (L722), control (L740), text-link (L750); D Elevation & Depth, the wide row hover (L650); E Interaction Primitives, Input (L850); the chart study (L91, L113, L116, L118))

Every hover rule reads as plain hover. On a touch screen a tap applies hover and keeps it until the next tap elsewhere: a tapped control keeps its accent-hover border (on the Filtros trigger it reads as part of the open state), and on a tablet wide enough for a data-table a tapped row takes the raised ground as if hovered. The study writes the same ungated rules. Evidence: R L185 says what hover looks like, not when it applies; the installed Tailwind 4.2.2 compiles its hover variant to `@media (hover: hover)`, so hand-written CSS and the study are the gap.

Fix: One rule in D Components' preamble: every hover style applies only under `@media (hover: hover) and (pointer: fine)`; focus-visible keeps its own ring; no look changes. L850's "reachable by tap" then holds by construction.

**[Mobile]** NL-2: Elegir archivo's own words come from the browser, not from es-CO (E Screens, Importar, Upload (L250); E Component Patterns, drop-zone (L647); E Voice and Tone, Fixed strings, Controls (L557); D Components, drop-zone (L762))

Elegir archivo is "a native file input rendered as a control", but a native file input draws its button label and its no-file text in the browser's or the system's language, never the page's `lang`; on a phone or browser set to another language the control reads in that language, against the fixed string (call 6a) and FR-62. On a phone the picker also offers the camera and the photo library unless the input names the types it accepts. Evidence: R L577 to L579; call 6a (L75); FR-62; the formats come from OQ4.

Fix: Render Elegir archivo as a `<label>` styled as the control and tied to the input, the native input visually hidden but focusable, the focus ring on the label through `:has(:focus-visible)`, and the chosen file's name in the page's own words; give the input `accept` with the formats once OQ4 names them, so a phone opens its file picker. The drop zone needs nothing more on a phone: nothing can be dropped there, and its line already offers the choice.

**[Mobile, Accessibility]** NL-3, AX-L4: Charts have no 360 form and scale their text with the SVG (Release 2), and the headline figure does not follow the text setting (`.working/charts-study.html` (L108, L170, lines 183 and 184); D frontmatter, typography.display (about L38); D Typography (about L557, L574); D Components, Release 2 (L812 to L821) and Open Items 16 (L886); E Screens, Proyección (L488 to L494), Informe de gastos (L510 to L512); memlog L112)

**Mobile (NL-3, Release 2):** the study's 360 frame holds only the ranked bars and the meters; Proyección's line chart and small multiples, the confidence strip, Patrimonio neto's panels, the paired columns, and the period chooser have no 360 form in either spine or the study, so the memlog's "plus the 360 reflow" (L112) covers two of four sections. Each study chart is an SVG on a 1120 wide viewBox scaled by `max-width: 100%`, so at a 360 viewport its text and marks render at about 29 percent: a 12px tick near 3.4px, under the 11px label floor and the 14px body floor (D L574), 2px lines under 1px, 8px markers near 2px.

**Accessibility (AX-L4, low, 1.4.4) adds the Release 1 half:** `--t-display` is the contract's `clamp(2.25rem, 9vw, 4.5rem)`, whose middle term is pure vw. Under a 200 percent text setting the headline figure grows less than twice between about 400 and 1600 CSS px wide, and not at all near 800 (72px at both settings); at 360 the minimum binds and doubles, so the check at 360 cannot see it. Browser zoom still reaches 200 percent, since the maximum is twice the minimum.

Fix: State in D Components, Release 2 that a chart lays out at its container's width and never scales its text or strokes (HTML labels, or an SVG drawn at its container's width); under a 47.5em container the small multiples take one panel per row, an end label that would collide moves above its line's end, the paired columns keep a minimum width by showing fewer months per view, and the period chooser wraps with every option at the tap floor. Render those forms in the study before Open Items 16 adopts its renders. For the headline figure, record that 1.4.4 is met through browser zoom, and raise a contract change request for a font-relative middle term, since the contract is vendored unchanged (FR-58).

**[Mobile]** NL-4: The one restack form does not fit a matrix (Release 2) (E Component Patterns, data-table (L630), stacked-row (L631), chart-table (L690); E Responsive & Platform (L1155); E Screens, Proyección (L494))

The narrow form is a ledger row: the name and its amount, then the other cells in secondary text. A chart-table is a matrix (Proyección's holds, per day, the total, each account, the confidence, and the events that move it; Historia del patrimonio three series per month), and Historial is one too, whatever its ruling. Restacked as a ledger row at 360, each row prints a run of amounts whose column names reach assistive technology but are not shown, and EXPERIENCE.md says nothing scrolls sideways. Evidence: call 8a (L85) bans horizontal page scroll, not a region's; the responsive table guide (a label for every cell in the stacked form, or a named wrapper that scrolls with tabindex 0).

Fix: Give the data-table a second narrow form for matrices: one block per row, its row header as the block's title, each value printed beside its visible column name. Or, as the owner's call, one named region that scrolls on the inline axis with its first column sticky, which call 8a allows and L1155 would then name as the one exception.

**[Mobile]** VE-1: Nothing in the pass runs on a phone (E Verification (L1138, L1141, L1147))

FR-61's automated check and the manual "narrow to 360" step run in a desktop browser or its emulation. A resized desktop window ignores the viewport meta, and emulation reproduces none of the behaviours above: focus zoom on a 14px field, a stuck hover, the tap highlight, the toolbar's effect on viewport units, the keyboard over a focused field under the sticky header, the decimal key, the file picker, scroll chaining out of Menú, and landscape, where most phones are wider than 47.5em and take the sidebar shell. Evidence: call 8c (L87) names six checks, all readable in a desktop browser.

Fix: Run the automated 360 check with mobile emulation (the viewport meta honoured, touch, a coarse pointer), and, as the owner's call extending call 8c, record one pass per release on a real phone, Safari on iOS and Chrome on Android: focus one field of each kind, tap a control and a row, open Menú and scroll to Salir, filter the feed, choose a file, then turn to landscape with the keyboard open.

### Low (39)

**[Flow coverage]** RW-1.1, against ruling K (L103): UJ-2's failure path ends in success, so the connect journey has no failure beat (E Key Flows, UJ-2 (about L936); E Autorizar acceso, item 3 (about L123))

UJ-2's failure path is the PRD's edge case, which ends in success (a second acceptance app connects). Autorizar acceso already specifies a failure: a client other than the three acceptance apps is refused, and the consent-panel states the refusal with no grant control (FR-51). A journey check built from this flow (NFR-10) would never reach that state.

Fix: Keep the edge case under its own label and add the refused client as UJ-2's failure line, or record in the memlog that UJ-2 has none.

**[Flow coverage]** RW-1.2: UJ-5 S1 calls the account field prefilled on that account's first import (E Key Flows, UJ-5, step 1 (about L980); E Importar, item 1 (about L250))

S1 is that account's first import (S2: "The first time") and Importar is opened from the nav. Under E's own prefill proposal the field would hold the account of the last import, such as the card UJ-4 imports through Claude, or nothing.

Fix: Annotate S1 as "the account chosen", and keep "prefilled" for a repeat import.

**[Token completeness]** RW-2.1: The frontmatter goes beyond design-md-spec's types in ways a spec resolver would not carry (D frontmatter (about L17 to L19, L36 to L44, L117 to L141, L147 to L435))

Four extra groups (`stroke`, `motion`, `layer`, `breakpoint`); three typography keys the spec does not list (`fontStretch`, `textTransform`, `fontVariantNumeric`); and component entries whose values are prose (`inline-end-wide: 'Salir, a control'`, `size: 'the whole viewport'`, the stacked-row and list-row `hover` sentences) or bare component names (`base: data-table`, `trigger: control`, `fields: field`) rather than `{path}` references. Evidence: design-md-spec, Frontmatter tokens and Common patterns (component values are values or `{path.to.token}` references; semantic values go in a `note`). Impact stays low because the app's CSS reads only the contract's roles; the consumer at risk is the mocks step.

Fix: Say once in a frontmatter comment that the extra groups and keys are app extensions; move prose values into `note` fields; write a base as a `note` or a `{components.name}` reference.

**[Component coverage]** RW-3.5: "Registrada por Claude" with Confirmar is a notice in D and the record's row text in E (D Components, notice (about L774); E Cuenta, item 6 (about L188); E Categorías y reglas, item 4 and Components (about L330, L332); E Fixed strings, State words (about L562))

E also lists it among its State words. Categorías y reglas lists no notice among its components, so the rule row's treatment is undefined in D's terms.

Fix: Name one treatment, for example a status-mark word on the row plus a Confirmar control, and update D's notice uses to match.

**[Component coverage]** RW-3.6: The error-page's exits are undefined for this shell (D Components, error-page (about L782); E Component Patterns, error-page (about L661); E Proposed strings, Error page (about L590))

D says the page holds "exactly the exits the header carries, as controls, never more and never fewer"; E says "the header's exits". Here the header carries only the wordmark link and Salir (Menú below 47.5em), the error page renders inside the signed-in shell with the sidebar present (E about L83), and the proposed line "Revisa la dirección o usa la navegación" points to the nav, so it is unclear whether the body repeats a Resumen control, a Salir control, or nothing.

Fix: Name the body's controls, for example one control to Resumen, or say it holds none because the shell already carries every exit.

**[Component coverage]** RW-3.7: paired-columns' spending column is a fill while its siblings are drawn as borders (D frontmatter (about L424 to L428); D Components, paired-columns and confidence-strip (about L831, L833); D Colors, Forced colors (about L543); E Component Patterns, paired-columns (about L688))

The spending column is a fill in both its frontmatter entry and its prose (`filled: '{colors.text-secondary}'`), while its siblings meter and ranked-bars say "drawn as a border" and D's forced colors rule bars a background colour alone from carrying a meaning-bearing mark; confidence-strip says "drawn as strokes or borders" in prose but not in its frontmatter entry. D states each value twice and never says which statement wins.

Fix: Add "drawn as a border" to paired-columns in D's frontmatter, D's prose, and E's row, and to confidence-strip's frontmatter; say once in D's Components introduction that the frontmatter value wins over prose.

**[State coverage]** RW-4.3: Screens' States lines and the Surface walk list different states (E Screens, each States line; E Surface walk (about L725 to L846))

States are "defined once in State Patterns" (E about L89), but several screens' States lines name states the Surface walk never defines: Por revisar's refused undo, Configuración's manual rate, Metas' next cycle and provisional, Resumen's error, Movimiento's busy submit. Loading has no walk row for Cuentas (Release 1), Cuenta, Movimiento, Categorías y reglas, Deshacer, Configuración, Metas, or Recurrentes, each of which lists loading-line. The walk in turn holds rows its screens' lines lack (Configuración's Codes regenerated and Last good value in use; Movimiento's Matched void). Acceptance criteria drawn from one list miss the other's states.

Fix: Make the walk the superset and derive each screen's States line from it, or drop the screen lines and point to the walk.

**[State coverage, Accessibility]** RW-4.5, AX-L6: The scroll padding that follows the sticky header names no mechanism, and the header wraps at 200 percent text at 360 (D Layout & Spacing, The shell (about L610 to L611); D Components, app-header (about L688); E Accessibility Floor, 2.4.11 (about L886))

**Rubric (RW-4.5):** Focus Not Obscured rests on a padding that "follows the rendered height" of a header that grows with text size, and the sticky column headers need the same offset for their own position. CSS cannot read one element's rendered height into another property, and neither spine names the mechanism or lists it in the Notes for the architecture step, so a story may hard-code a pixel offset that fails at 200 percent text.

**Accessibility (AX-L6, 2.4.11 and 2.4.7):** at 200 percent text in a 360 CSS px viewport, `--page-pad` resolves to 40px a side, leaving 280px, while the wordmark and Menú need roughly 320px (an estimate from their token sizes), so the header wraps to two rows; a value computed from the header's tokens holds only while it stays on one row. Separately, the 2px ring at its 3px offset reaches 5px past a full width nav row, so a sidebar that scrolls inside itself (Open Items 6) clips the ring at its edges unless it leaves that clearance.

Fix: Let the header wrap, and log in the notes for the architecture step that `scroll-padding-top` is measured from the rendered header and sticky column headers (RW-4.5's token expression holds only while the header stays on one row); give every self-scrolling panel inline padding of at least the ring's 5px.

**[Visual reference coverage]** RW-5.1: The chart study is linked by path once, and E's chart sections never point to it (D about L442, L821, L886; E about L166, L413, L432, L482 to L522)

The study is linked by path once, in D's Precedence paragraph. D Components, Release 2 and Open Items 16 name "the chart study" without its path, and E's chart sections (Cuentas' Historia del patrimonio, Proyección, Informe de gastos, the meters on Presupuestos and Metas) never point to it, so a reader of a Release 2 screen in E cannot find the render it illustrates.

Fix: Link `.working/charts-study.html` inline at D Components, Release 2 and at each E chart section, naming the part it shows; relink when it moves to `mockups/`.

**[Bloat and overspecification]** RW-6.2: The sign rule is written out in six places (D Colors, Meaning without hue (about L485); D Typography, Money, dates, and numbers (about L580); D Components, amount (about L712); E Component Patterns, amount (about L621); E Money display, The sign rule (about L1045); E Voice and Tone, Punctuation and the Do rows (about L533 to L540))

The copies have already diverged once (RW-7.1).

Fix: Keep the rule in E Money display and its visual form in D amount, and point to them from the other four.

**[Inheritance discipline]** RW-7.3: Sources frontmatter does not cover what the spines cite (D frontmatter (about L6 to L12); E frontmatter (about L8 to L15); D about L544, L620, L690; E Importar (about L250))

D cites the portfolio's EXPERIENCE.md (about L690) and its review-accessibility.md (about L544 and L620), neither in D's sources. E's Importar cites "extract-web-guidance, cross-guide notes", a digest kept in a session folder outside the repository, which no downstream reader can open. Both spines mix path bases (repository-relative PRD paths beside cuatro-portfolio paths relative to the parent folder), and the contract entry names a folder with a version note rather than files.

Fix: Add the two portfolio files to D's sources; cite the guides folder or drop the parenthetical; write every source from one stated base.

**[Shape fit]** RW-8.1: Screens, E's largest section, is missing from the invented sections the owner approved (E Screens (about L87); memlog ruling C (L109))

Ruling C (L109) lists Money display; Provenance, confirmation, and undo; Release gating; Verification; and the two triggered sections, but not Screens.

Fix: Record Screens in the memlog's list of invented sections at the next ruling.

**[Accessibility]** AX-L1: 1.3.1, 3.3.1, 3.3.2: the form rules stop at the error (D Components, field (about L754); E Component Patterns, field (about L644); E Interaction Primitives, Keyboard and Forms (about L852, L860); E Screens, Movimientos, item 1 (about L207))

(a) Hints sit above fields, but only errors are linked with `aria-describedby`; (b) nothing marks required or optional fields, and call 6c rules out the cited guide's asterisk; (c) `aria-invalid` is not named, and `:user-invalid` matches native constraints only, which R-13's refusals are not; (d) the date range and amount range filters pair two fields each with no group name; (e) E generalises call 3e's filter rule to every form, but a textarea (a transaction's notes) must keep Enter for a new line, and a select submits on Enter only with script.

Fix: Link each hint with `aria-describedby`, the error after it while shown; mark the optional fields in words in their labels (proposed: opcional), one convention per form; set `aria-invalid` on every refusal, R-13's included; group each range in a fieldset whose legend names it; keep the Enter rule to the filter form as call 3e has it, say a select there submits by script, and exempt textareas.

**[Accessibility]** AX-L2: 3.2.2 On Input: choosing a file may change the step by itself (E Screens, Importar, item 1 (about L250); E Interaction Primitives, Drop zone (about L872); E Component Patterns, drop-zone and checkbox (about L647, L645))

A dropped file and a chosen one "take the same path into the mapping or the preview", and no control follows the choice, so picking a file in Elegir archivo would replace the upload step on its own: a change of context on input, which 3.2.2 allows only when the owner is told beforehand. Settings checkboxes state no save either; a reload on change would be the same failure.

Fix: Either the drop zone's line says that a chosen file is read at once, or a control after the choice starts the reading; settings save through their section's control, or in place without moving focus.

**[Accessibility]** AX-L3: 1.4.10 and 1.4.12: reflow is read at 360 only, and text spacing has no check (E Foundation (about L30); E Verification (about L1138 to L1147); D Layout & Spacing, Floors and checks (about L619 to L622))

1.4.10 reads reflow at 320 CSS px (1280 at 400 percent), as the guide E cites for its 200 percent rules states, while every check stops at FR-61's 360. The 200 percent text check at 360 is stricter for rem and em sized parts, not for px sized ones (`--tap`, the QR modules, chart marks). 1.4.12 Text Spacing has no rule or check; the stacked row's auto amount column and the SVG chart labels are the likely places to break.

Fix: Read the automated 360 check at 320 as well; add a text spacing pass per screen (line height 1.5, paragraph spacing 2em, letter spacing 0.12em, word spacing 0.16em) to the recorded pass.

**[Accessibility]** AX-L5: 4.1.2 and 2.4.6: the menu has no name, and steps have no headings (D Components, menu-dialog and confirm-dialog (about L698, L776); E Component Patterns, menu-dialog and confirm-dialog (about L606, L658); E Screens, Iniciar sesión and Importar (about L97 to L102, L249 to L254))

Every dialog needs a name, and the menu-dialog has none (Cerrar, the groups, Salir); the confirm-dialog is named by its question, but its consequence line is not tied to it as its description. Iniciar sesión's steps and Importar's four steps state no heading, so after a step changes nothing names where the owner is, and the focus target in AX-H2's fix has nothing to land on.

Fix: Name the menu-dialog Menú; tie the confirm-dialog's consequence line to it with `aria-describedby`; give each step a section-heading that names it, the focus target when a step changes.

**[Accessibility]** AX-L7: 3.3.7 Redundant Entry: the row leans on a proposal, and a remap is not said to start from the saved mapping (E Accessibility Floor, the 3.3.7 row (about L890); E Screens, Importar, items 2 and 5 (about L251, L254))

The row lists Importar's prefilled account as met, but that is an inline proposal, and 3.3.7 does not need it, since a new import is a new process. What the criterion does need inside Importar is unstated: a remap after a refused file opens with the saved mapping, not with empty fields.

Fix: Drop the prefilled account from the row's evidence, or mark it as a proposal; state that a remap opens with the saved mapping filled in.

**[Accessibility]** AX-L8: 1.3.1: the sign that carries a movement's direction is a glyph some screen readers may not speak (D Colors, Meaning without hue, Money (about L485); E Money display, The sign rule (about L1045))

Call 1a makes the sign the only carrier of direction on a movement row. Screen readers decide by their punctuation level whether to speak a symbol, and whether the true minus (U+2212) and the plus are spoken at the default level with a Spanish voice is verified nowhere; if either is dropped, a listener cannot tell money in from money out. This is unverified, not a known failure.

Fix: Add the reading to the recorded pass with at least one screen reader per tested platform; if a sign is dropped, the amount component carries a hidden word (menos, más) beside an `aria-hidden` sign, so call 1a's visible form stays unchanged.

**[Compliance]** PS-6: A masked account number string shows a four-digit ending not tied to Mariana (E Voice and Tone, Proposed strings, Cuentas and Cuenta (L581))

The ending is not in the PRD and is not attributed to anyone (memlog L23: never an account number). It reads as a placeholder, so a disclosure is unlikely, but only the owner can confirm it.

Fix: The owner confirms it is invented. Then mark it beside the string as Mariana's made-up number.

**[Compliance]** PS-7: Three sign-in and TOTP field lines cite their guides by path (E Iniciar sesión, Fields (L106); E Component Patterns, otp-field (L648); E Accessibility Floor, 3.3.8 row (L891))

Each line states the sign-in or TOTP field rules and cites the skill guides behind them by repository path. The paths lead to web guidance, not to app code, so nothing is disclosed; the breach is of the rule's letter only (memlog L24).

Fix: On these three lines, cite the guides by name rather than by path. Alternatively, the owner records that a web guidance citation is not a file path under the rule, and E L24's citation convention stands as is.

**[Edge cases]** EC-06: The zone of shown times and the day edges of date filters and daily counts are unstated (E Voice and Tone, V2 (about L529); E Conexiones y registro, item 5 (about L351); E Alertas, items 1 and 2 (about L306 to L307))

Dates are Bogotá dates, but the zone of the 24-hour times in the audit log and on alerts is unstated, as are the day edges of the audit log's date filter, the range undo's date range, and the daily count of Claude writes, and whether today's count shows before the day ends. Evidence: NFR-2 L1019 (every date a Bogotá date; end-of-day jobs run after the Bogotá day ends); FR-11 L354; FR-48 L856.

Fix: Every shown time is Bogotá time whatever the device's zone; date filters and ranges cover whole Bogotá days, both ends included; state whether the current day's count shows as it grows.

**[Edge cases]** EC-07: A connecting client's sign-in while a session is already open is unspecified (E Information Architecture, the Iniciar sesión row (about L46); E Autorizar acceso, Purpose (about L116))

A connecting client's sign-in lands on Iniciar sesión, but the spines don't say it does so when the browser already holds a signed-in session, or what the screen says then. Evidence: FR-51 L886 (connecting a client needs the owner's sign-in with password and TOTP); UJ-2 S2.

Fix: State that every connection asks for password and TOTP even with a session open (FR-51), and give the screen one line saying that a client is connecting.

**[Edge cases]** EC-19: Whether voided transactions block a delete, and where the owner lands after one, are unstated (E Cuenta, item 5 (about L187); E Surface walk, Cuenta, Delete absent (about L762))

Whether an account whose only transactions are voided (an undone import) still has transactions is unstated, and so is where the owner lands once a delete removes the page they are on. Evidence: FR-12 L364 (only an account without transactions can be deleted); FR-55 L934 (voided records stay in history); call 4a (M L60: delete asks first, since undo cannot restore it).

Fix: State that voided transactions count, so such an account offers archive only (or the owner rules otherwise); after a delete the owner lands on Cuentas with a status-line naming the deleted account and no Deshacer.

**[Edge cases]** EC-24: The amount range filter's currency, its sign, and an inverted range are unstated (E Movimientos, item 1 (about L207))

The amount range reads in the account's currency when one account is chosen and in COP otherwise, so changing the account filter silently changes the currency of amounts already typed; whether the range compares magnitudes or signed amounts, and what an inverted range does, is unstated. Evidence: FR-24 L507; call 1a (M L37: amounts are signed).

Fix: The amount fields' hint names the currency in force and the result-line repeats it; state that the range compares magnitudes whatever the direction; refuse an inverted range with its reason.

**[Edge cases]** EC-25: A saved transaction that the active filters or the current page would not show has no rule (E Movimientos, item 2 (about L208); E Surface walk, Movimientos, Saved (about L775))

A saved transaction shows in the list without a reload, but nothing covers active filters or a later page that would not show it. Evidence: FR-11 L352.

Fix: The status-line names the saved transaction with a link to its Movimiento whatever the view; the list shows it only where it matches the filters and the page.

**[Edge cases]** EC-26: A voided Movimiento's controls are unstated (E Movimiento, Actions and States (about L237 to L239); E Surface walk, Movimiento, Voided (about L777))

The page offers edit, void, and notes for every transaction; for a voided one the spines don't say whether those controls still show. Evidence: FR-25 L517 to L519; FR-55 L933 and L935 (any logged write can be undone, a void included, and undoing a void restores the transaction).

Fix: A voided Movimiento offers no edit or void; its write history offers the void's undo, which restores it; the owner rules whether notes stay editable.

**[Edge cases]** EC-31: An empty file and a drop of several files have no state, and the rejection sits in a different place in each spine (E Importar, items 1 and 5 (about L250, L254); D Components, drop-zone (about L762))

A file with no data rows and a drop of several files at once have no state, and the rejected file shows as a notice at the top of the step in E but is named inside the drop zone in D. Evidence: FR-27 L549 to L550; E Importar, Purpose (one statement file's rows).

Fix: A file with no rows is refused with its reason like any unfit file; a drop of several files is refused, naming the one-file rule; one placement for the rejection, stated in both spines.

**[Edge cases]** EC-34: Pago por dividir accepts interest and charges above the payment (E Por revisar table, Pago por dividir (about L284))

The interest and charges fields take any amounts, so interest and charges above the payment would leave a negative principal and raise the debt. Evidence: FR-37 L709 to L710; NFR-1 L1018 (divided amounts sum exactly to the whole).

Fix: Refuse interest and charges above the payment, naming the payment's amount, in the R-13 refusal form.

**[Edge cases]** EC-35: Estado de cuenta esperado stays open beside a statement entered with an open difference (E Por revisar table, Estado de cuenta esperado (about L282))

The item clears only when the statement reconciles, so a statement entered with an open difference leaves the item open beside it, and its link to the statement entry invites a second entry. Evidence: FR-29 L581, L585; FR-32 L629.

Fix: While an entered statement for that period has an open difference, the item names it and links to that result on Cuenta instead of the entry form.

**[Edge cases]** EC-38: Two client rows with one name cannot be told apart (E Conexiones y registro, item 1 (about L347); E Fixed strings, Source labels (about L569))

One app connected from two computers, or reconnected after a lapse, gives two rows and two feed sources with one name, and the revoke question, the range undo, and the Fuente column cannot tell them apart. Evidence: FR-51 L889 (each client with its connection date); PRD memlog L109 (shared client identities deferred to the architecture step).

Fix: Where two rows share a name, the row, the confirm-dialog's question, and the range undo's preview add the connection date; carry it as a note for the architecture step beside that deferral.

**[Edge cases]** EC-40: The spines show nothing on a client's row while its write limit holds (E Provenance, Refusals (about L1091); E Conexiones y registro, item 1 (about L347))

The first refusal past the write limit raises an alert and each refused call is logged, but the client's row shows nothing while the limit holds and nothing says when writes are accepted again. Evidence: FR-54 L920; A-13 L1206.

Fix: The client-row states the limit in words while it holds, with the Bogotá time writes are accepted again; whether the hour is a rolling window is a note for the architecture step.

**[Edge cases]** EC-45: The manual TRM offer can go unseen (E Movimiento, item 7 (about L232); E Configuración, item 3 (about L391))

Once a pending rate passes 3 days the app offers manual TRM entry, but only Tasas holds it; the provisional transaction and Estado del sistema do not point there, so the offer can go unseen. Evidence: FR-20 L462 to L463 (the app offers manual entry of that date's TRM); A-12 L1205.

Fix: From that day, Movimiento's pending rate line and Estado del sistema carry a text-link to Tasas for that date; the freshness-label itself stays non-interactive.

**[Edge cases]** EC-46, owner call: The defaults of the Release 2 alert settings are unstated (E Configuración, item 6 (about L394))

The digest is off by default, but the default of the Release 2 on or off setting for the budget and statement expected alerts is unstated, so what Release 2 does on its first day is open. Evidence: FR-48 L853; FR-49 L863.

Fix: State each type's default; an owner call.

**[Edge cases]** EC-47: Presupuestos (Release 2): a zero limit, the exact threshold, and several crossings in one run have no rule (E Presupuestos, items 1 and 3 (about L413, L415); E Alertas, item 1 (about L306))

A limit of zero leaves the percent undefined; spending exactly at the threshold or exactly at the limit has no stated word; and several categories crossing in one run could be one alert with a count or one alert per category. Evidence: FR-33 L651 (one alert per category and level); FR-48 L854 (a count of how many categories crossed); FR-45 L818 (spent, limit, and percent).

Fix: At or above the threshold reads Cerca del límite and only above the limit reads Excedido por; a zero limit shows no percent (call 4d) and reads Excedido por once anything is spent; say whether one alert row carries the count.

**[Edge cases]** EC-48: Metas (Release 2): Alcanzada can turn back as the rate moves (E Metas, item 1 (about L432); E State vocabularies, Goal (about L719))

A goal whose target is in another currency is reached only while progress at the latest TRM covers it, so Alcanzada can turn back as the rate moves; the vocabulary treats Alcanzada as an end state. Evidence: FR-35 L675.

Fix: State that Alcanzada holds only while the converted progress covers the target, and that the row then returns to its plan state with its rate date.

**[Mobile]** TO-2: The tap highlight, double-tap zoom, and long-press selection on controls are left to the platform (Neither spine; D Components, control, Active (L742))

The platform's tap highlight paints a translucent box over a tapped control, a fill and an alpha the contract never allows (D L462, L746); a control tapped twice can trigger double-tap zoom; a long press selects a control's uppercase label and can raise the callout. R L187 settles that a press has no separate treatment, so these defaults are the whole touch picture. The installed Tailwind's preflight sets the highlight transparent, so hand-written CSS must state it.

Fix: In D Components' preamble: `-webkit-tap-highlight-color: transparent` on html; `touch-action: manipulation` on controls and links (pinch zoom stays); `user-select: none` with its `-webkit-` form on controls only (control, chooser options, disclosure triggers, pagination, Menú, Cerrar, Salir), never on content, so amounts, descriptions, the code-list, and the audit log's inputs stay selectable. With no press treatment, a submit's busy look (call 4c) is the one press-time signal, so it applies on submit, before the response.

**[Mobile]** TO-4: The browser's own pull-to-refresh is undecided (E Interaction Primitives, Input (L850: "no pull to refresh"))

The line names a gesture the app does not build; Chrome on Android and Safari on iOS still offer their own pull-to-refresh and bounce, and the spine does not say whether they stay. A build copying a mobile app baseline sets `overscroll-behavior: none` on the root or adds a touchmove listener, both wrong for a document such as the feed. Evidence: the filters live in the address, so a reload keeps them (call 3e, L56).

Fix: State that pages keep the browser's pull-to-refresh and bounce (a reload drops only unsaved input and the current status-line, as any reload does), that the menu-dialog and the sidebar-nav contain their overscroll (VP-2), and that no script listens to touchmove.

**[Mobile]** NL-5: The feed's controls at 360: Filtros after a submit, and pagination (E Component Patterns, filter-form (L633), pagination (L635); E Interaction Primitives, Disclosure (L870); D Components, filter-form (L728), pagination (L732))

Under 47.5em the filters fold behind Filtros, one field per line (nine fields with the two ranges); Filtrar reloads the page from the address, and nothing says whether Filtros comes back open, in which case a 360 screen shows the form rather than the result. On a middle page, Anterior, the position, and Siguiente need roughly 370px with their `{spacing.s-lg}` gaps (an estimate from the mono label's size, tracking, and padding), against 320px of content at 360, and nothing says how they wrap.

Fix: The result page renders Filtros closed with its count and the result-line right below it; pagination wraps with the position on its own line and Anterior before Siguiente.

**[Mobile]** NL-6: The study's targets sit under the floor, and Open Items 16 adopts one of them (The chart study (L84, L90, L112, L115, L117, line 184); D Open Items 16 (L886))

The study's chooser options and Ver como tabla are near 39px tall, its nav rows near 37px, Salir near 36px, and the bar names, which are links, keep their 24px line. The spines win over the study, but Open Items 16 adopts its restack of a bar row ("takes its own line under the name"), which carries a 24px link onto its own line. Evidence: D L621 and E L858 (every target `{spacing.tap}` on both axes).

Fix: In Open Items 16, say that the adopted restack keeps the bar name's link at the tap floor (inline-flex at `--tap`, the underline on an inner span, as text-link at D L750), and that the study's control and nav geometry is superseded.

## Reviewer notes

### Rubric walker (`review-rubric.md`)

- **Flow coverage (strong):** Checked: the eight UJ names in prd.md section 2.3 against E's Key Flows headings (8 of 8 match character for character). Each flow names the PRD's fictional protagonist, quotes the PRD's steps in order with the screen and components under each step, marks the climax where ruling K (L103) puts it (UJ-4 adds its in-app beat at S4, UJ-6 its resolution at S5), tags Release 2 steps, and closes with a failure path.
- **Token completeness (strong):** Checked: the frontmatter (12 colours, 8 type roles, 2 radii, 12 spacing values, 5 strokes, 7 motion values, 7 layers, 1 breakpoint, 57 components) and every `{path}` reference: 554 in D (52 distinct) and 27 in E (17 distinct). All resolve. Every colour carries a hex render, and the app is dark only, so no light and dark pairs apply. Contrast is stated for every load-bearing role on all three grounds, plus the chart and special pairs, including the one pair below its floor (the tick on a fill) and the ground gap that answers it.
- **Component coverage (adequate):** Checked: 57 names in D's frontmatter, 60 specs in D Components (the 57 plus three variants), 57 rows in E Component Patterns, every screen's Components line, and every component named in prose or in a Key Flow. The names match across all of them, and every row carries real rules. The misses are the three variants on E's side and elements to which the two spines assign different components.
- **State coverage (adequate):** Checked: the 20 screens plus the error page, the root address, and the shell, through E's Surface walk, each screen's States line, and the global rules, for empty, loading, field and page error, not found, refusal, busy, focus, announcement, offline (ruled out: a failed save says nothing changed, ruling C, L108), and signed out (every other address leads to Iniciar sesión, FR-2). Empty, loading, and error coverage is broad. The gaps are focus and announcement after an action, and states named on a screen but defined nowhere.
- **Visual reference coverage (adequate):** Checked: `mockups/` and `wireframes/` do not exist; `imports/` is empty; `.working/` holds one file, `charts-study.html`, which renders the Release 2 charts (Proyección, Patrimonio neto, Informe de gastos, and the budget and goal meters) at 1440 and again at the 360 reflow. No orphan exists yet, since the key-screen mocks the memlog plans (L21) are not rendered. D states once that it wins over every mock, the study included (about L442).
- **Bloat and overspecification (adequate):** Checked: both spines for pixel specs where tokens exist, PRD restatement, prose where a table serves, sections no consumer reads, and decorative narrative. Pixel restatements are rare and sit beside their tokens. D's prose carries editorial voice where the spec allows it. The weight is in E's Screens, which restate FR rules at length, and in rules repeated across both files.
- **Inheritance discipline (adequate):** Checked: sources frontmatter against the files the spines cite; UJ and FR names against the PRD (verbatim); glossary terms and fixed strings across both spines; component names across every section of both files (identical, see section 3); E's 17 distinct token references against D (all resolve by name); and the 14 modern-web-guidance paths E cites (all resolve).
- **Shape fit (strong):** Checked: D's eight body sections run in canonical order (Brand & Style, Colors, Typography, Layout & Spacing, Elevation & Depth, Shapes, Components, Do's and Don'ts), with Open Items after them. E has all eight required defaults, both triggered sections (Responsive & Platform for the 360 to 1440 range; Inspiration & Anti-patterns for the portfolio as reference and the rulings' rejects), and five invented sections: Screens; Money display; Provenance, confirmation, and undo; Release gating; Verification; plus Open Items. Each invented section earns its place, Screens above all, since twenty screens with content order, components, actions, states, and FRs are what the epics step slices by.

### Accessibility review (`review-accessibility.md`)

**Pass with required changes.** Target: WCAG 2.2 AA (PRD NFR-3), on top of the Cuatro contract's floor, with contrast recomputed from DESIGN.md's hex renders. The visible layer is strong: every load-bearing colour pair passes when recomputed from the hex values, meaning never rests on hue, every control is worded, targets are 44px on both axes, and the em-based threshold with the 200 percent text check at 360 protects resize and reflow. The six 2.2 additions hold in Release 1 as specified. The gaps sit in behaviour the eye does not see: as specified, the 30 minute idle end gives no warning and no way to extend (2.2.1, Level A); focus is lost wherever the control that acted leaves the page, which is how Por revisar resolves every item; the announcement and focus rules assume results update in place, which no spine asks of the architecture; and Verification checks only the six 2.2 additions and the six manual checks, so no listed check would catch any high or medium finding of this review. Fix the four highs before the architecture step reads the spines; the mediums are component rules the epics need; the lows can ride the next edit pass.

The six 2.2 additions: 2.4.11 and 2.5.7 met as specified in Release 1 and claimed for Release 2; 2.5.8 met for controls and claimed for chart positions; 3.2.6 met, with nothing to apply to in the MVP; 3.3.7 met as specified with one gap (AX-L7); 3.3.8 met as specified. Checked and holding as specified: 1.4.1, 1.4.3, 1.4.11, 2.1.2, 2.4.1, 2.5.3, 3.1.1, 3.1.2, 3.3.3, and 3.3.4.

What the build must not lose: worded controls whose visible name is the accessible name; meaning that never rests on hue; every load-bearing pair passing when recomputed (border-interactive at 3.12:1 on bg-raised-2 is the thinnest margin); an instant, square focus ring that survives forced colors; native modal dialogs with Cancelar first and focused; errors in words with the R-13 reason after interaction; sign-in that accepts paste, password managers, and autofill; `lang="es-CO"` on every page; sentence case in the markup, uppercased by the stylesheet.

Merged into entries elsewhere in this report: AX-H2, AX-H3, and AX-L6 under State coverage; AX-M4 under Component coverage; AX-M3 with EC-02 in the edge-case section; AX-L4 with NL-3 in the mobile section. As filed: 4 high, 5 medium, 8 low.

### Privacy and security compliance review (`review-compliance.md`)

Lens: privacy and security compliance over every file in this workspace, against the owner's Privacy and Security rulings (memlog L23, L24), the Writing ruling (L27), and the gate brief's checks for names, figures, security, and writing. Severity reads what the commit would publish: critical is owner-private data, or a way to exploit the app; high, text that sets the shipped app's security behavior against the required one; medium, text that describes the shipped app's security screens without that comparison, or a protected kind of figure that traces neither to Mariana nor to a PRD default; low, a breach of a rule's letter that discloses nothing.

Verdict per file: DESIGN.md not clean (1 medium); EXPERIENCE.md not clean (1 high, 2 medium, 2 low); `.memlog.md` not clean and needs the owner's decision (1 medium); `reconcile-current-ui.md` not clean (1 medium); `reconcile-prd.md`, `reconcile-portfolio.md`, and the chart study clean; `imports/` empty. Totals: 0 critical, 1 high, 5 medium, 2 low. No institution, card network, payment brand, exchange, merchant, employer, real crypto asset, real person, handle, or workstation path appears anywhere, and every file passes the writing check.

Outside this lens: the chart study's Mariana does not match the PRD's (its debt total is a small fraction of her UJ-4 debt across two cards, a car loan, and a mortgage); align them before the key-screen mocks reuse the study. No finding of this lens overlaps another reviewer's, so none is merged.

### Edge-case review (`review-edge-cases.md`)

**Not ready for the architecture step as drafted, though the gap is narrow in kind.** Every screen's own states are specified with care, and nearly every limit the PRD sets (R-13, the 0 to 100 percent EA range, 8 and 6 decimal places, 50 per page, 10 MB or 5.000 rows) already has its refusal or its form. What the spines leave open is the product's premise: Claude writes while the owner works in the app, and both lean on undo. The spines never say what happens when the two meet, so an edit saved over Claude's change, a review item Claude already resolved, a preview or undo list that changed before the owner acted, a resubmitted confirm, and a revoke that takes the range undo with it are all undefined (EC-01, EC-02, EC-28, EC-32, EC-37, EC-41). Each needs an architecture decision (record versions, one-use submissions, staged work with a state of its own) before the epics can write acceptance criteria, which is why they rank critical and high. The second cluster is the reconciled mark: which writes remove it, which screens warn, and how a statement reconciles again (EC-14 to EC-16), on which SM-1 and the Release 2 go or no-go point rest. The rest are boundary and dependency states with short fixes.

Against ruling: EC-03 refines call 4a's Escape rule for the moment a confirmed action is already under way, and EC-39 would go against call 3c if a collapsed region counts as truncation. Alertas, Categorías y reglas, Deudas, Recurrentes, Proyección, and Informe de gastos add no findings of their own. Method: each of the twenty screens and each Key Flow was walked against six triggers (data changing underneath the owner, an action repeated or interrupted, a limit or a zero, time passing, a missing dependency, and the release boundary).

Cross-cutting patterns, as the reviewer states them:

- **Check again at submit.** Every write carries what its page showed; when the target changed since the page loaded, nothing changes, a notice names the write that changed it beside the current values (FR-55's refusal form), and what the owner typed stays. Closes EC-01, EC-17, EC-28, EC-32, EC-41, and part of EC-08.
- **One-use submissions and a result page.** A busy control takes no second activation; each create, confirm, resolve, apply, revoke, and regenerate is accepted once and a repeat shows the first result; every write answers with a page that reload and Back show without writing again. Closes EC-02, EC-08, EC-44, part of EC-03, and the Back case of EC-41.
- **Staged and previewed work has a state of its own.** An import batch, an undo preview, and a review item each record their state, who acted, and when, which every screen and Claude read, so reload, a second tab, and a session end all see the same thing. Closes EC-27, EC-28, EC-29, EC-32, EC-33, and EC-41.
- **One rule for whatever was archived, merged, or revoked.** Creating pickers drop it; filters, references, and edit forms keep it, marked by its word; its row stays without its action, keeping what still applies to its history (the range undo of a revoked client). Closes EC-20, EC-37, and parts of EC-10, EC-12, and EC-27.
- **The reconciled mark as a computed state with one trigger.** Define once which writes change a statement's cleared balance, warn on every path that makes one, and recompute the result after each write so Conciliada returns at zero. Closes EC-14, EC-15, EC-16, EC-30, and EC-35.
- **A figure names what it leaves out.** A total with a part that cannot convert, an account whose opening value waits, uncategorized spending, and an account with no current through date each name themselves beside the figure, as compute responses already must (FR-65 L972, FR-53 L909). Closes EC-09, EC-10, EC-13, EC-22, and part of EC-11.
- **Every list that can grow pages and states its whole count.** Previews, undo lists, and long log inputs page at 50, and a confirmation covering more than one page names its whole count before it applies. Closes EC-21, EC-29, EC-39, and EC-42.

Merged into entries elsewhere in this report: EC-33 and EC-43 under State coverage; EC-11 under Inheritance discipline. In this section, EC-02 carries AX-M3, and EC-29 with EC-42 carries MO-1. As filed: 1 critical, 10 high, 22 medium, 15 low (48).

### Mobile review (`review-mobile.md`)

**Ready for the architecture step once IN-1 and NL-1 are ruled and the medium findings are written into the spines.** The spines already give a phone most of what it shares with accessibility: 44px targets on both axes, no required gesture, Elegir archivo beside the only drag, worded controls, em thresholds with rows that answer their container, the 200 percent text check at 360, and one single code field at 16px that takes paste and autofill. What they leave out is the layer a phone browser adds on its own: the viewport meta, field text size and keyboards, hover that sticks after a tap, the tap highlight, full height panels under a collapsing toolbar, scroll chaining out of Menú, and unbroken stored text at 360. Two findings are high: field text at 14px makes Safari on iOS zoom on every focus (IN-1, against R's field size, with an override scoped to coarse pointers), and long unbroken stored text overlaps its neighbour at 360, which FR-61 fails on real statement text (NL-1). The rest are rules to state once, most of them one declaration. Nothing here asks for a phone surface, a PWA, or push, and every fix keeps the desktop first rulings. The fixes can be checked in the CSS; the behaviours themselves (focus zoom, sticky hover, the toolbar, the keyboard, the decimal key, the file picker) only on a phone (VE-1). One known item gains weight on a phone and is not re-reported: E's Open Items, Questions 7 (the QR code's alternative) is also the only way to finish a setup made on a phone, which cannot scan its own screen.

No finding on the sticky header itself: a sticky (not fixed) app-header with `scroll-padding-top` from its rendered height is the right primitive under a toolbar that collapses on scroll, and the shell pins nothing to the bottom edge; it needs a phone check with the keyboard open (VE-1). Motion: no finding; only transform and opacity animate, the contract collapses every duration under `prefers-reduced-motion: reduce`, and nothing animates on load.

Rules for every screen, as the reviewer states them:

- The head carries `width=device-width, initial-scale=1` and `color-scheme` dark, and never a zoom limit.
- Field text is 16px on a coarse pointer (IN-1, once ruled), and every field declares its kind's keyboard (IN-2).
- Every hover rule sits under `(hover: hover) and (pointer: fine)`.
- The tap highlight is transparent; controls and links take `touch-action: manipulation`; only controls take `user-select: none`.
- Every stored or typed text takes `overflow-wrap: anywhere`; nothing relies on `minmax(0, 1fr)` alone.
- A full height panel uses `dvh` or inset 0, never `vh`; every dialog and inner scroller contains its overscroll; the root never does, and no script listens to touchmove.
- `viewport-fit=cover` comes only with `env(safe-area-inset-*)` padding on the header, the page padding, and the menu panel.
- Charts and tables lay out at their container's width and never scale text to fit.
- A list that can pass 50 rows pages, or skips offscreen rendering.
- A screen is done once it has been opened on a phone.

Merged into entries elsewhere in this report: TO-3 with AX-M5 in the accessibility section; MO-1 with EC-29 and EC-42 in the edge-case section. In this section, NL-3 carries AX-L4. As filed: 2 high, 9 medium, 5 low.

## Mechanical notes

- Frontmatter: both files carry name, status (draft in both), updated, and sources; D adds description, theme, anchor hue, contract, and the token groups; E adds design, form factor, and UI system. All 12 colour tokens have a hex render.
- Never referenced anywhere: `{spacing.s-xl}`, `{spacing.s-2xl}`, `{motion.dur-major}`, `{motion.dur-exit}`, and the three easings (the ruled hover fix brings in the toggle easing). Tokens with no call site (accent-muted, scrim, the hair radius, the dropdown and toast layers) say so in prose.
- Component names: 57 identical across D frontmatter, D Components, and E Component Patterns; every screen's Components line uses vocabulary names. D's variant naming (`component, variant`) is consistent in D and absent from E (RW-3.1).
- Journeys: 8 of 8 names verbatim; climax beats match ruling K (L103). No Mermaid in either file.
- IA entry points omit cross-links the screens define: Cuenta is also reached from review items (E about L270) and from the statement expected item's link to the statement entry (about L282); Movimiento from review items and from Deshacer's refusal links (about L369); Deshacer from status-line follow-ups (RW-3.4); plus the links proposed inline (Alertas rows, a transfer's other side, Cuenta's header link to Movimientos, Importar opened from a Cuenta).
- Cuenta's States line names not found, but its Components line omits error-page, which Movimiento and Deshacer list (E about L192 and L196).
- E's Fixed strings put Por categoría under Controls (about L557), while Movimientos item 3 proposes it as a text-link (about L209).
- E's Proposed strings for ordered lists (about L582) have no wording for ranked by amount, the fixed order of Por categoría in Release 1 and of Informe de gastos in Release 2 (call 3g, L58), though each fixed order is stated in words (call 3d, L55).
- D's sidebar-nav calls the nav labels "working labels until Voice and Tone settles them" (about L692), while E's Voice and Tone lists them as Fixed strings (about L556); one of the two is stale.
- D's roles table excludes `{colors.border}` from any boundary a person reads state from, yet assigns it to a busy control's border, the contract's disabled look (about L473 and L659); one line naming that exception removes the contradiction.
- E states the spines-win rule twice (about L22 and L36); D states it once (about L442).

## Reviewer files

- `review-rubric.md`: rubric walker; 1 high, 8 medium, 13 low as filed
- `review-accessibility.md`: pass with required changes; 4 high, 5 medium, 8 low
- `review-compliance.md`: privacy and security compliance; 1 high, 5 medium, 2 low
- `review-edge-cases.md`: not ready for the architecture step as drafted; 1 critical, 10 high, 22 medium, 15 low
- `review-mobile.md`: ready once IN-1 and NL-1 are ruled; 2 high, 9 medium, 5 low
