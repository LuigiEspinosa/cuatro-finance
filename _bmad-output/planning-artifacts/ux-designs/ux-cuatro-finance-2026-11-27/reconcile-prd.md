# Reconcile: the UX spines against the PRD set

Date: 2026-11-27. Workspace: `ux-cuatro-finance-2026-11-27`. This is a report only: DESIGN.md and EXPERIENCE.md are unchanged.

## Inputs

| Input | How it was used |
|---|---|
| `DESIGN.md` (886 lines) and `EXPERIENCE.md` (1231 lines), this workspace, both at status draft | Checked; read in full |
| `.memlog.md`, this workspace | Canonical for the owner's rulings in this step; read in full |
| The verified PRD extract, held in the session scratchpad outside the repository | Reading aid; read in full |
| `prd.md` and `addendum.md` in `_bmad-output/planning-artifacts/prds/prd-cuatro-finance-2026-11-26/` | Every line a finding cites was checked there |

Not read, by rule: the re-entry assessment, anything under `.private/`, and the reconcile and review files beside the PRD.

**Method.** A script compared the 8 journey names, 44 steps, and 8 edge cases character for character against `prd.md` and against EXPERIENCE.md's Key Flows. Every other check reads both spines against the extract.

**Citation keys.** D is DESIGN.md and E is EXPERIENCE.md, each cited by section and approximate line. M is this workspace's memlog, cited by ruling and line. "PRD memlog" is the PRD step's memlog, at the lines the extract carries. A bare L in a PRD citation is a `prd.md` line; addendum lines say so.

## Summary

| Category | Checked | Carried | Partial | Missing | Conflicting |
|---|---|---|---|---|---|
| 1. FRs and NFRs with UX bearing | 68 | 52 | 14 | 0 | 2 |
| 2. Journey names, steps, and edge cases | 60 | 60 | 0 | 0 | 0 |
| 3. Money rules and the R-13 table | 26 | 23 | 2 | 1 | 0 |
| 4. Post-final rulings with a screen-visible change | 34 | 29 | 5 | 0 | 0 |
| 5. Addendum §7 notes for the UX step | 7 | 5 | 1 | 1 | 0 |
| 6. Release placement | 22 | 20 | 1 | 0 | 1 |

What each count covers:

1. 56 FRs and 12 NFRs. Carried: FR-1, FR-2, FR-4, FR-8 to FR-10, FR-12, FR-13, FR-15, FR-18 to FR-23, FR-25, FR-27, FR-30, FR-32, FR-34, FR-38 to FR-43, FR-45 to FR-47, FR-49, FR-53, FR-54, FR-58 to FR-65; NFR-1 to NFR-11 and NFR-13. Confirmed to need no screen, and left out: FR-6, FR-7, FR-14, FR-16, FR-17 (deployment, encryption, documentation, packaging, continuous checks); FR-50 and FR-52 (the connection and its read tools face Claude); FR-56 and FR-57 (capture and tool descriptions live in the conversation, and their results land in the feed and the review queue, which other FRs cover); NFR-12 (cost).
2. The 8 journeys' names, 44 steps, and 8 edge cases. UJ-2's edge case counts as carried: E restates it as required behavior, as intended.
3. R-1 to R-11 and R-13 (R-12 has no MVP surface), and the 14 rows of the R-13 table.
4. PF-3, PF-5 to PF-8, PF-11 to PF-14, PF-16, PF-17, PF-19; L-4, L-6 to L-10, L-19, L-20; G-1 to G-4, G-7 to G-9, G-11, G-12; NO-1, NO-3, NO-4; and the PRD memlog L133 changes to the adjustment's reconciliation states and to the confidence level wording. Left out as computation or process with no screen of their own: PF-1, PF-2, PF-4, PF-9, PF-15, G-5, G-6, G-10, NO-2, L-1, L-18, and the deferred L-2. PF-10, PF-18, and PF-20 appear in the extract only as "as filed", so they were not checked.
5. The seven bullets of addendum §7 (addendum L237 to 243).
6. The 20 IA screens, navigation per release, and the alert and digest emails.

**Outright contradictions:** 1.1 (no sign-out on Autorizar acceso, which E already lists as open), 1.2 (D's alert-row puts amounts on alerts), and 6.1 (the statement expected allowance in Release 2). Two proposals would contradict the PRD if adopted: A.1 (the empty review count) and A.8 (statement entry only on marked accounts). Owner rulings these findings re-open: call 2f (M L49) for 1.1, and P2 (M L100) for 6.1.

## Findings

### 1. FRs and NFRs

**1.1 FR-3 Sign-out, conflicting.**
- What: FR-3 requires sign-out on every screen. The spines give Autorizar acceso the wordmark header alone, with no Salir, although the owner reaches that screen signed in with password and TOTP. E leaves the question open.
- Spine: D Layout & Spacing, The shell, "Signed out (call 2f)" (about L609); D Components, app-header (about L688); E Information Architecture, Signed-out screens (about L79); E Open Items, Questions 1 (about L1176). The ruling behind it: M call 2f (L49).
- PRD: FR-3 L285 ("Every screen offers sign-out."); FR-51 L886 (connecting needs the owner's sign-in with password and TOTP); FR-60 L999 (the authorization consent screen is one of the MVP's screens).
- Fix: add Salir at the header's inline end on Autorizar acceso, keeping the nav absent, and close Questions 1; or have the owner record a ruled deviation from FR-3.

**1.2 FR-48 Email alerts and the alert list, conflicting.**
- What: D's alert-row shows "what it reports with any figures as amounts". The PRD gives an alert no amounts, and E agrees.
- Spine: D Components, Domain composites, alert-row (about L808). E Alertas, Content item 1 (about L306) and Component Patterns, alert-row (about L678) already say never an amount.
- PRD: §5.10 L841 ("An alert carries no amounts: only its type, a count or the client's name where FR-48 says, and a link."); NFR-7 L1024.
- Fix: rewrite D's alert-row as E has it: the type in words, the date and time, the client's name or a count where the type carries one (a count, never an amount), and its link.

**1.3 FR-5 Server-side field rules, partial.**
- What: neither spine says that an account's type and currency are fixed once it has transactions, or that no field edits a balance. Cuenta's "Edit details" names no field rules.
- Spine: E Cuenta, Actions (about L194) and Content item 2 (about L184); E Cuentas, Content item 2 (about L164).
- PRD: FR-5 L302.
- Fix: on Cuenta, show type and currency as text rather than fields once the account has transactions, and state that a balance or a debt changes only through transactions, adjustments included.

**1.4 FR-11 Manual transaction entry, partial.**
- What: Nuevo movimiento lists account, date, amount, description, category, and notes. It has no direction (debit or credit), and R-13 parses no sign, so the form cannot record which way the money moved. On a card it takes no cuota count and no purchase rate, though every card purchase is a cuota purchase of one or more cuotas at its own EA rate or the card's.
- Spine: E Movimientos, Content item 2 (about L208).
- PRD: glossary Transaction L146; FR-11 L353; R-4 L224; FR-36 L691; R-13 L233.
- Fix: add a worded direction choice; on a card account, add a cuota count (1 by default) and the purchase's EA rate (by default the card's rate in force on the purchase date).

**1.5 FR-24 Transaction feed, partial.**
- What: the Fuente filter's values are not defined. V4 labels Claude's rows with the client's own name, while the PRD's source has three values (Claude, import, manual), the feed shows Claude's transactions with source Claude, and UJ-6 S3 filters the feed to source Claude. As specified, no single filter value selects every Claude client.
- Spine: E Movimientos, Content item 1 (about L207); E Fixed strings, Source labels (about L569); E Key Flows, UJ-3 S5 (about L950) and UJ-6 S3 (about L998).
- PRD: glossary Source L147; FR-24 L506; FR-55 L932; UJ-6 L82.
- Fix: state that Fuente offers Manual, Claude (every connected client), and Importación, with any per-client choice as an extra. Rows may keep the client's name, which reads as Claude for all three acceptance apps.

**1.6 FR-26 Transfers between own accounts, partial.**
- What: the PRD's "stored transfer rule", which marks an unmatched transfer candidate, has no surface. Categorías y reglas lists only rules that assign a category.
- Spine: E Categorías y reglas, Content item 2 (about L328); E Por revisar, Posible transferencia (about L280).
- PRD: FR-26 L531; FR-30 L601 (seeded rules never treat a transfer word alone as a transfer); FR-31 L612 (rules are viewable and editable in the app).
- Fix: show transfer rules on Categorías y reglas beside the category rules (what each matches, and that it marks a transfer candidate), or log where they live as a question for the owner.

**1.7 FR-28 Duplicates and matches across sources, partial.**
- What: confirming a near-amount match sets the transaction to the row's amount while it keeps its own date and locked rate. The review item and Movimiento mention only the row's description kept beside the transaction's.
- Spine: E Por revisar, Coincidencia por confirmar (about L278); E Movimiento, Content item 5 (about L230).
- PRD: FR-28 L566; PRD memlog L119 (G-1).
- Fix: the Coincidencia por confirmar row shows both amounts and says that Confirmar sets the transaction to the row's amount; Movimiento's write history then shows the change.

**1.8 FR-29 Statement reconciliation, partial.**
- What: once a difference reaches zero, the writes recorded while it was open show beside the result on Cuenta, but not in the Por confirmar item for that statement entry, where FR-29 also places them.
- Spine: E Cuenta, Content item 3 (about L185); E Por revisar, Por confirmar (about L281).
- PRD: FR-29 L583 ("in the confirmation item too").
- Fix: add those writes to the statement entry's Por confirmar item. The allowance's release is finding 6.1.

**1.9 FR-31 Rules as data, partial.**
- What: the offer to save a rule appears only on Por revisar's Sin categoría item. FR-31 makes the offer whenever the owner categorizes an uncategorized transaction, which Movimiento's edit also does.
- Spine: E Por revisar, Sin categoría (about L276); E Movimiento, Content item 1 (about L226).
- PRD: FR-31 L611.
- Fix: Movimiento's edit offers Guardar regla when it fills an empty category.

**1.10 FR-33 Monthly budgets, partial.**
- What: the meter draws "the 80 percent threshold" as its tick, while each budget carries its own threshold, 80 percent by default, set with its limit, as E itself says on the same screen.
- Spine: E Presupuestos, Content items 1 and 3 (about L413 and L415); E Component Patterns, meter (about L684); D Components, meter (about L823).
- PRD: FR-33 L647; glossary Threshold L171.
- Fix: draw the tick at the budget's own threshold, and word Cerca del límite against it.

**1.11 FR-35 Goals and sinking funds, partial.**
- What: a goal row lists name, target amount and currency, target date, and funding account, but no interval, which a sinking fund needs to start its next cycle.
- Spine: E Metas, Content item 1 (about L432).
- PRD: FR-35 L676; glossary Sinking fund L175.
- Fix: add an optional repeat interval to the goal's fields; a goal with one is a sinking fund.

**1.12 FR-36 Credit cards with cuotas, partial.**
- What: (a) marking a credit as a reversal of a purchase has no action anywhere; only Presupuestos mentions a reversal's effect. (b) The card terms omit the business-day shift of a derived payment due date, the previous business day by default, which the payment plan, the alerts, the forecast, and the income event flag read. (c) The cuota count and purchase rate at manual entry are finding 1.4.
- Spine: E Cuenta, Content item 1 and Actions (about L183 and L194); E Movimiento, Actions (about L237); E Presupuestos, Content item 1 (about L413).
- PRD: FR-36 L693 and L695; glossary Account terms L121.
- Fix: add a reversal action to a credit's Movimiento on a card, naming the purchase it reverses; add the shift, with its default, to the card terms.

**1.13 FR-37 Loans and the mortgage, partial.**
- What: the loan and mortgage terms omit the business-day shift of the payment due date. Release 2's schedules name the amortization method and the day-count rule but give no field for either.
- Spine: E Cuenta, Content item 1 (about L183) and Release 2 additions (about L190).
- PRD: FR-37 L711 and L712; glossary Account terms L121.
- Fix: add the shift (the previous business day by default) to the Release 1 loan terms, and the amortization method (equal principal by default) and the day-count rule to the Release 2 additions.

**1.14 FR-44 Cash flow forecast, partial.**
- What: Proyección restates the day confidence rule without its last clause, "or high when no ranked input feeds it".
- Spine: E Proyección, Content item 4 (about L492).
- PRD: FR-44 L801; PRD memlog L133 (the confidence level wording fix).
- Fix: restate the rule in full, so such a day reads alta in the confidence-strip.

**1.15 FR-51 Connecting and scopes, partial.**
- What: D's client-row gives the name, "its scope in words, and its lapse date", with no connection date or last use, and one lapse date where each scope has its own. E carries all of them.
- Spine: D Components, client-row (about L804); E Conexiones y registro, Content item 1 (about L347) and Component Patterns, client-row (about L676).
- PRD: FR-51 L889; NFR-5 L1022.
- Fix: align D's client-row with E: name, scopes, connection date, last use, each scope's lapse date, then Revocar and the range undo.

**1.16 FR-55 Audit log and undo, partial.**
- What: (a) Deshacer states the field refusal rule without FR-55's exception for a create: undoing a write that created a record voids it whatever later edits changed. Read as written, a record edited after its creation could never be undone. (b) D's log-entry lists the date and time, the source, what changed, and the undo, without the tool and the inputs every logged call keeps; E has them.
- Spine: E Deshacer, Content items 1 and 2 (about L368 to L369); E Provenance, confirmation, and undo, Undo (about L1089); D Components, log-entry (about L802); E Component Patterns, log-entry (about L675).
- PRD: FR-55 L931, L933, and L934; PRD memlog L119 (G-3).
- Fix: add "whatever later edits changed" to E's undo of a create, as the refusal rule's stated exception; add the tool and the inputs to D's log-entry.

### 2. Journeys

No findings. All 60 items match `prd.md` character for character, and the climax beats match M's ruling K (L103). UJ-6 S3 ("she filters the feed to source Claude") depends on finding 1.5.

### 3. Money rules

**3.1 R-4, partial.**
- What: every card purchase is a cuota purchase of one or more cuotas, but manual entry takes no cuota count.
- Spine: E Movimientos, Content item 2 (about L208).
- PRD: R-4 L224.
- Fix: as finding 1.4.

**3.2 R-13, partial.**
- What: (a) the decimals refusal names COP only, while R-13 also refuses more decimals than USD's cents or a crypto asset's precision. (b) The table shows the English word "yesterday" typed into a Spanish UI, and neither spine says whether date fields take hoy and ayer, or whether relative words are a tool input only. (c) Neither spine says which declared formats a date field accepts (dd/mm/yyyy and yyyy-mm-dd).
- Spine: E Voice and Tone, Proposed strings, R-13 refusals (about L591); E Money display, Amount bounds and R-13 (about L1059 to L1075).
- PRD: R-13 L233; FR-62 L1012.
- Fix: word the decimals refusal with the code it applies to; state the accepted date formats; have the owner rule on hoy and ayer.

**3.3 R-13 table, its last row, missing.**
- What: E's table has 13 of the PRD's 14 rows. The timestamp row (2026-11-26 03:00 UTC resolves to 2026-11-25, the Bogotá date) is absent.
- Spine: E Money display, the R-13 table (about L1061 to L1075).
- PRD: R-13 table L235 to L250, its last row.
- Fix: add the row, noting that a timestamp arrives through Claude or a file and shows as 25/11/2026.

E shows 31/12/2026 for the row whose PRD result is 2026-12-31. That is the same date in V2's display form, which R-1 sets (day, month, year), so the row counts as carried.

### 4. Post-final rulings

**4.1 PF-7, the Release 1 payment due alert, partial.**
- What: Alertas gives the payment due timing but not the Release 1 rule that skips the alert once a payment to the liability has posted since the last statement cut day (a card) or the previous payment due date (a loan or the mortgage), or since the opening date before the first such date.
- Spine: E Alertas, Release (about L303).
- PRD: FR-48 L852; PRD memlog L96.
- Fix: add the rule in one sentence, so the list's expected Release 1 content is testable.

**4.2 G-1, partial.** A confirmed near-amount match takes the row's amount: finding 1.7.

**4.3 G-3, partial.** Later edits never block undoing a create: finding 1.16 (a).

**4.4 G-8, partial.** Card rates are dated from Release 1, which is carried (E Cuenta, about L183 and L194), but a purchase's own EA rate has no surface at manual entry: finding 1.4. PRD: FR-36 L691; PRD memlog L119.

**4.5 Confidence level wording (PRD memlog L133), partial.** Finding 1.14.

### 5. Addendum §7

**5.1 Satellite duties, partial.**
- What: carried are vendoring unchanged, token roles only, `color-scheme: dark`, F-1 to F-12, and the recorded pass. Not passed on: the condition for the fonts to load (import the Tailwind adapter so the compiled CSS sits beside the fonts file, or have the bundler rewrite font URLs) and the contract's hand-fix list, which E cites only for `color-scheme`.
- Spine: E Notes for the architecture step (about L1220 to L1230), which names font loading only as an architecture call; E Accessibility Floor (about L899); D Typography (about L553, F-2).
- PRD: addendum L237.
- Fix: add both to E's Notes for the architecture step, with D's F-2 (all three faces load) as their check.

**5.2 Registry, missing.**
- What: neither spine records that the Anchor's registry entry for Cuatro Finance changes its source, absorbed-into, and token contract fields, an edit owed in cuatro-portfolio.
- Spine: none; E's Notes for the architecture step (about L1220) would hold it.
- PRD: addendum L238; `prd.md` §10 item 7 (L1157).
- Fix: one handoff line in E's notes, marked as the owner's work in cuatro-portfolio, outside this repository.

### 6. Release placement

**6.1 Configuración, the statement expected allowance, conflicting.**
- What: the spines ship the allowance in Release 2, but FR-29's statement expected review item, which reads "the allowance the owner sets (A-12)", is Release 1; only the item's alert is Release 2. In Release 1 the owner could not set what the item reads.
- Spine: E Configuración, Release and Content item 8 (about L386 and L396) and Actions (about L400); E Release gating, Configuración (about L1125). The ruling behind it: M P2 (L100).
- PRD: FR-29 L585 and L586; §9.3 L1127; §9.3's binding release sequence (L1120).
- Fix: move the allowance (15 days by default, A-12) into Configuración's Release 1 sections beside the current through limit, leaving the alert's on or off setting in Release 2. This re-opens P2, so the owner rules it, or records that Release 1 runs on the A-12 default as a deviation.

**6.2 Cuenta, partial.**
- What: Cuenta lists the card's "interest terms (R-5)" among the Release 1 terms without carving out how a payment above the minimum spreads and whether it shortens or lowers cuotas, which FR-36 marks Release 2 and E's own Release gating lists as a Release 2 addition.
- Spine: E Cuenta, Content item 1 (about L183); E Release gating, Cuenta (about L1116).
- PRD: FR-36 L690 and L699; §9.3 L1130.
- Fix: mark the payment spread terms in item 1 as Release 2.

## Assumptions the PRD already settles

Seven, A.1 to A.7. A.8 and A.9 lean on the PRD without settling, and are not counted.

- **A.1** E State Patterns, Surface walk, Resumen "Nothing to review" (about L747): the review count's slot does not render on an empty queue. Settled against the proposal: FR-32 L637 and FR-45 L817 have the dashboard show the review queue count, and zero is a real count, not an absent value. Show the count, zero included.
- **A.2** E Importar, Content item 3 (about L252): a line adding the groups' counts up to the file's row count. Settled for it: UJ-5 S3 (L78) has the preview state the file's row total and each class's count, with FR-28 L571. D preview-group (about L794) already states it.
- **A.3** E Recurrentes, Content item 1 (about L469): a payment due event shows read only, its terms edited on its Cuenta. Settled for it: FR-41 L870 (a payment due event derives from its liability's account terms) and FR-18 L443 (those terms live on the account). Still open: whether one of its occurrences can be changed or skipped (FR-41 L869).
- **A.4** E Accessibility Floor (about L899): the document language es-CO. Settled for it: FR-62 L1012, with R-1 L221 and NFR-2 L1019; D Typography (about L588) already states it. The document title half stays a proposal.
- **A.5** E Movimientos, Content item 2 (about L208), and E Open Items, Questions 11 (about L1186): Nuevo movimiento records a transfer naming both accounts. Settled for it: §5.11's Risk line (L869) gives every Claude-only path an in-app alternative, manual entry for capture; Claude records transfers (FR-54 L915); a transfer cannot be saved with one side (FR-26 L532).
- **A.6** E Open Items, Questions 1 (about L1176): Salir on Autorizar acceso. Settled for Salir: FR-3 L285 with FR-60 L999 (finding 1.1).
- **A.7** E Verification, FR-61 automated 360 check (about L1141): the cadence "every build that changes a screen". Settled, and wider: NFR-10 L1028 has tests pass before every push and in continuous checks (FR-17 L407), and FR-61 L1007 makes the 360 check automatic per screen.
- **A.8, leaning.** E Cuenta, Content item 3 (about L185), and E Open Items, Questions 12 (about L1187): statement entry only on accounts marked as receiving statements. FR-29 L575 lets the owner reconcile an account with no such limit; the mark drives the statement expected item (L585) and the go/no-go point (§10). The proposal narrows the PRD, so the owner rules it.
- **A.9, leaning.** E Open Items, Questions 7 (about L1182): the QR code's non-text alternative. NFR-3 L1020 (WCAG 2.2 AA) makes one required; its form stays open.

No `[ASSUMPTION]` in D is settled by the PRD: each concerns a visual value the PRD leaves to the UX step.

## Dropped qualitative ideas

- **Q.1 The single source of truth.** "the app stays the single source of truth: every change Claude makes is recorded and visible there" (§1 L29, again at §5.11 L867). The mechanisms are carried (a source on every row, Movimiento's write history, the audit log, Registrada por Claude), but the principle is never stated. Suggest one Foundation line in E that names it and ties those mechanisms to it, with §5.11's guardrails (a per-client write limit, voids instead of deletions, the audit log, undo) as its means.
- **Q.2 Every number trustworthy.** "I want every number to be trustworthy: exact amounts, locked rates, and a record of every change Claude made that I can undo." (§2.1 L47). V3's "the number first, then its date or its source" carries part of it; the promise is not named as the design's aim. Suggest naming it in E's Foundation or Voice and Tone as the test each screen's figures pass.
- **Q.3 Never moves money.** "Never moves money, initiates a payment, or connects to an institution." (§8 L1065). Absent from both spines. It bears on Deudas and Escenarios, where Pagado and a saved monthly extra record and plan but never pay. Suggest a rule that no control pays, moves money, or connects to an institution.
- **Q.4 Capture through the owner, never bank sync** (§1 L33; §8 L1066; decision 2). Implied only by retiring today's sync dots (E about L38 and L622). Suggest stating that no screen shows a sync status or a connect control, and that how current an account is comes from its current through date.
- **Q.5 Honest coverage.** Each tool says what it covers and what it does not (FR-57 L959), and when the app cannot do something, Claude says so and drafts the prompt (§2.1 L49). Carried only in the Claude-side flows (E's UJ-7 edge case and UJ-8 S4) and in scattered app lines (Comparación's statement that it counts only today's debt, the Fuera de la proyección list). Suggest a Voice and Tone rule that every computed screen states what it leaves out, the app's counterpart of the tool descriptions.
- **Q.6 An in-app alternative for every Claude-only path** (§5.11 L869). Used to justify single choices (E about L208 and L217) but not stated as a principle. Stating it also settles Questions 11 (A.5).

Carried, for the record: "Claude reasons, the app computes" (§8 L1068; E about L445, L534, and L970); no recommended label (FR-38; E about L451 and L546; D about L837); no AI chat inside the app (§8 L1067; D about L454; E about L1168); statement text as data (E about L351); a personal tool first, with no public showcase (decision 1; D about L452); dark only and desktop first (D Brand & Style; E Foundation).
