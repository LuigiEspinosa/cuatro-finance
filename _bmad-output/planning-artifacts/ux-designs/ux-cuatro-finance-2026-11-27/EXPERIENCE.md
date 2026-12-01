---
name: Cuatro Finance
status: final
updated: 2026-12-01
design: DESIGN.md
form-factor: 'web, desktop first, accepted at 1440 by 900 CSS px, every screen whole at 360 CSS px'
ui-system: 'the Cuatro design contract v2.0.0, vendored unchanged as a Satellite, its component vocabulary built natively; token roles only; dark only'
sources:
  # every path is relative to the folder that holds both repositories
  - 'cuatro-finance/_bmad-output/planning-artifacts/prds/prd-cuatro-finance-2026-11-26/prd.md'
  - 'cuatro-finance/_bmad-output/planning-artifacts/prds/prd-cuatro-finance-2026-11-26/addendum.md'
  - 'cuatro-finance/_bmad-output/planning-artifacts/prds/prd-cuatro-finance-2026-11-26/.memlog.md (lines 94 to 133)'
  - 'cuatro-portfolio/contracts/ at v2.0.0 (tokens.css, tailwind.css, fonts.css, registry.json)'
  - 'cuatro-portfolio/_bmad-output/planning-artifacts/ux-designs/ux-cuatro-portfolio-2026-08-15/EXPERIENCE.md'
  - 'cuatro-portfolio/_bmad-output/planning-artifacts/ux-designs/ux-cuatro-portfolio-2026-08-15/RESTYLE-SPEC.md'
  - 'cuatro-finance/_bmad-output/planning-artifacts/ux-designs/ux-cuatro-finance-2026-11-27/.memlog.md'
---

# EXPERIENCE.md, Cuatro Finance

How Cuatro Finance behaves: what each screen holds, in what order, in which states, and how the owner moves through it. How it looks (colour roles, type, space, strokes, motion values, every component's visual spec) is in [`DESIGN.md`](DESIGN.md), referenced here by token path in braces (as `{colors.text-secondary}` or `{spacing.tap}`) and by component name, exactly as the shared vocabulary gives them.

**This file wins on conflict** with any mock, wireframe, or render made from it (L21; portfolio EXPERIENCE.md L24 to 25).

**Reading order.** A new reader starts at Key Flows, which walks the PRD's eight journeys through the screens they touch, then turns to those screens.

**Figures.** "Mariana is fictional, and so is every detail and number below. She is 34, a UX researcher in Bogotá, and stands in for the owner." (PRD §2.3). Every example figure in this file comes from her journeys or is marked as hers and made up (A5, L136).

Citation keys. The PRD is cited by FR, NFR, UJ (S marks a step, as UJ-4 S5), R-n, A-n, OQ (its open questions, also written Open Question n), its glossary by term, its sections (§), and "decision n" as the PRD itself cites it; the addendum is cited by section. PF-n, G-n, L-n, and NO-n, each with a hyphen, are rulings in the PRD step's memlog (PRD memlog L94 to L133), cited as the PRD extract cites them; "PRD memlog" with a line cites that memlog. This workspace's memlog is canonical and is cited by its ruling names and lines, as (call 3c, L54) or (G1, L94): a bare L-number is one of its lines and G1 to G5 are its rulings, so L10 is never the PRD's L-10 and G2 never the PRD's G-2. F-1 to F-12 name the contract's floor checks (PRD glossary, Contract floor), and the F-9 ruling and the F-10 fix are this memlog's rulings on two of them (L124, L127). The portfolio spines are cited as portfolio EXPERIENCE.md or RESTYLE-SPEC.md with their lines. A bare number such as 3.3.7 is a WCAG 2.2 success criterion. Platform behaviors cite a guide under `.claude/skills/modern-web-guidance/guides/` by its path and its Baseline status as the guide states it; beside a sign-in or TOTP rule, the guide is named by its title instead.

Rulings. Every proposal the draft carried was ruled at triage (A1 to A21, B, and C, L132 to L154) and now reads as spec text; where the PRD settled a proposal otherwise, the PRD's answer stands (B, L153). The fourteen items ruled after triage (Late 1 to Late 14, L157 to L170) read as spec text where each applies, so nothing is left open. The composition rulings taken from the Release 1 key-screen mocks (Composition 1 to 10, L173 to L183) read as spec text the same way. Content on each screen is laid out in the order the approved IA lists it (L90 to L93).

Sections. Beyond the standard sections, this file adds five invented sections, Money display; Provenance, confirmation, and undo; Release gating; and Verification (C, L109), plus Screens (Late 14, L170); and two triggered sections, Responsive & Platform and Inspiration & Anti-patterns (C, L109). Each kind of rule has one owning section: Component Patterns owns each component's behavior; State Patterns owns state treatments, and its Surface walk lists every state; Interaction Primitives owns input, keyboard, focus, the write rules, forms, filters, paging, dialogs, and charts; Money display owns formats, signs, positions, rounding, rates, and dates; Provenance, confirmation, and undo owns sources, confirmations, undo, and refusals. Screens restates, for the reader of one screen, rules that the shared sections own, and where the two differ the owning section wins.

## Foundation

**Form factor.** Web, desktop first. Screens are designed and tested for desktop and accepted at 1440 by 900 CSS px (FR-61, A-14). Every screen is whole at 360 CSS px, also at 200 percent text (call 8a, L85): no horizontal page scroll, no clipped or overlapping text, and every action the desktop layout offers (FR-61). Screens are designed desktop first and authored at 360, then expanded upward (L127). There is no phone surface, PWA install, push notification, or offline mode in the MVP (PRD §8; C, L108). On the go, the owner reaches the data through Claude's own apps, not through this one (PRD §2.2).

**One breakpoint**, `{breakpoint.one}`, authored as 47.5em, which is 760px at the default text size (call 2d, L47). The shell switches on an em-based media query and rows switch on a container query at the same value (L51; call 8a), so 200 percent text moves the shell to its narrow form (accessibility/respect-os-text-scale.md; css/size-aware-styling.md, Baseline: container queries (size) Widely available since 2023-02-14). It is the file's only width threshold, written `{breakpoint.one}` or the breakpoint wherever it applies.

**UI system.** The Cuatro design contract v2.0.0, adopted as a Satellite: the contract folder is vendored unchanged and updated only as a whole; the UI uses only token roles, the contract fonts, and the contract motion tokens, and defines no raw palette value or local colour; the UI is dark only; the contract's component vocabulary is built natively in this repository and nothing else is imported from cuatro-portfolio (FR-58; L10). Meaning never rests on hue: sign, words, position, and structure carry it, and every screen passes the greyscale check (FR-59; L11). No hue proved necessary, so no contract addition request is written; one is written only if a screen later fails the greyscale check (call 1f, L43). The adoption floor on every screen is the contract's hand-fix list, all five lines: `color-scheme: dark` on the root; `::selection` with the `{colors.accent}` ground and `{colors.bg}` text; the `:focus-visible` ring rule, unlayered or above any component layer; radius 0 on form controls; and, where the build keeps a framework or library with its own control variables, those defaults mapped onto the token roles (portfolio EXPERIENCE.md L924 to 936). The primitives under the native components, how the contract is vendored and built, and font loading are architecture calls, not decided here (L22; Notes for the architecture step).

**The single source of truth.** The app stays the single source of truth: every change Claude makes is recorded and visible here, through the source on every row, Movimiento's write history, the audit log, and Registrada por Claude, with §5.11's guardrails (a per-client write limit, voids instead of deletions, the audit log, undo) as its means (PRD §1, §5.11). Every figure is meant to be trustworthy: exact amounts, locked rates, and a record of every change Claude made that the owner can undo (PRD §2.1). No control pays, moves money, initiates a payment, or connects to an institution; Deudas' plan and a saved monthly extra record and plan only (PRD §8). Capture comes through the owner, never bank sync, so no screen shows a sync status or a connect control, and how current an account is comes from its current through date (PRD §1, §8; decision 2). Every Claude-only path has an in-app alternative: Nuevo movimiento for capture, Importar and Cuenta's reconciliation for statements, and the screens for every computed figure (§5.11).

**The PRD wins.** Where a screen cites an FR for a rule, the PRD's text is the rule; this file adds what the screen shows, in what order, and through which component. If a restated rule here ever differs from the PRD, the PRD wins.

**Language.** Spanish for Colombia (es-CO) only, addressed with tú, with Colombian financial terms (FR-62; V1, L104; V3, L106). Dashes and emoji follow Voice and Tone, Punctuation.

**Visual reference.** [`DESIGN.md`](DESIGN.md) holds the visual identity and every component's visual spec. This file holds behavior only.

**What the redesign replaces.** Today's UI holds a dashboard with a net worth headline and up to four account cards, an accounts page of cards in a two-column grid with a dashed add tile, an account page with a card header and date-grouped transaction rows that carry a grey placeholder square for an icon, add and edit dialogs over a blurred backdrop, and a delete that asks for the account's name to be typed. Sign-in and every other security surface are specified from the PRD's required behavior alone (FR-1, FR-63, FR-64), never by comparison with today's screens. Amounts are coloured green and red, account types carry coloured badges and sync dots, the whole UI sets in a mono face, a fixed left sidebar links to five pages that do not exist, strings mix Spanish and English, and an icon library supplies the glyphs. The redesign replaces all of it: no screen keeps the old palette or components (FR-60), cards become rows (call 3a, L52), colour-coded money becomes signed amounts with words (call 1a, L37), dialogs remain only for the confirmations call 4a names, and the icon library leaves once no screen uses it (L79).

## Information Architecture

Twenty screens: FR-60's seventeen plus three detail screens (L89). Release 1 ships fourteen, Release 2 adds six. Every surface an FR needs and FR-60 does not list sits on a named screen (L17).

| Screen | Release | Entry points | Holds (IA placements, L89 to L93; P1 and P2, L99 to L100) |
|---|---|---|---|
| Iniciar sesión | R1 | The root address when signed out; any address when signed out or after the session ends; Salir; a connecting client's sign-in (UJ-2) | Sign-in and TOTP, first-time TOTP setup with a QR code, backup codes shown once, attempts refused, session ended |
| Autorizar acceso | R1 | Only from a connecting client's sign-in, after password and TOTP; never from navigation | The client's name, the grant of read or of read and write, No autorizar (A2), the refusal of any other client; Salir in its header (call 2f amended, L122) |
| Resumen | R1 minimal; R2 adds | Nav (Día a día); the wordmark; the root address when signed in; landing after sign-in | The empty-state pointer, Patrimonio neto with conversion dates, the debt summary, the review count, each account's current through date; R2 adds budget status and the lowest forecast balance |
| Cuentas | R1; R2 adds | Nav; Resumen's empty-state pointer | The Activos and Deudas groups, new account, the net worth sum; R2 adds Historia del patrimonio (FR-46) |
| Cuenta | R1; R2 adds | An account row's name link on Cuentas or Resumen; a review item's link, Estado de cuenta esperado's link to the statement entry included; a payment due row on Alertas | Terms, opening values and adjustments, statement entry and reconciliation (FR-29), the manual crypto price and UVR, archive or delete, the in-place confirmation of a Claude-entered cuota purchase (FR-65); R2 adds the cash buffer (FR-43), schedules (FR-36, FR-37), and the estimated minimum |
| Movimientos | R1 | Nav; a Por categoría row; Cuenta's header link, filtered to that account; R2 Informe de gastos category links | The feed with its filters, Nuevo movimiento (FR-11), the Por categoría view (P1) |
| Movimiento | R1; R2 adds | A feed row's description link; a review item's link; a refusal's link on Deshacer; the other side of a transfer; a status-line's link to a saved transaction | Edit, void, notes, rule, source, transfer and spread line, pending rate, its write history, each write undoable; R2 adds the goal contribution or withdrawal mark on a transfer and the lender's split on a loan or mortgage payment |
| Importar | R1 | Nav; a Cuenta link that passes its account | Upload, mapping, preview, confirm, the rejected file (G1, G2), the waiting batches (A8) |
| Por revisar | R1; R2 adds | Nav, with its count; Resumen's review count | FR-32's item types with their resolutions; R2 adds occurrence items, and price changes once FR-42 starts |
| Alertas | R1; R2 adds | Nav; the link in an alert email, which lands on the list that holds the alert | The list, the daily counts of Claude writes, failed sends; R1 eight alert types, R2 adds two |
| Categorías y reglas | R1 | Nav | Categories, rules in precedence order, apply to existing transactions, the in-place confirmation of a Claude-entered rule (FR-65) |
| Conexiones y registro | R1 | Nav; a client, write limit, security revocation, or access recovery row on Alertas | Clients, scopes, lapse dates, revoke, the range undo started from a client's row, the audit log (G4) |
| Deshacer | R1 | The Deshacer link in a status-line; an undo on an audit log entry or in a record's write history; the range undo on a client's row | The undo preview, refusals, the PRD's warnings |
| Configuración | R1; R2 adds | Nav; a backup or restore check row on Alertas; a pending rate's link to Tasas | R1: Seguridad, Estado del sistema, Tasas, Exportar, the current through limit, the statement expected allowance; R2 adds Alertas y resumen semanal and Festivos (P2 corrected, L121) |
| Presupuestos | R2 | Nav (Planear) | The meters, Historial (FR-34), the budget threshold |
| Metas | R2 | Nav (Planear); a marked transfer's goal name on Movimiento | Goals and the goal plan |
| Deudas | R2 | Nav (Planear) | The payment plan, Comparación (FR-38), Escenarios (FR-40) |
| Recurrentes | R2 | Nav (Planear) | Events, occurrences, subscriptions, proposals (detection gated, FR-42) |
| Proyección | R2 | Nav (Planear) | The 90-day forecast (call 5b) |
| Informe de gastos | R2 | Nav (Planear) | Ranked categories, income against spending (call 5d) |

**Navigation groups** (call 2b, L45). The sidebar-nav lists every destination the current release ships, in named groups, in this order:

| Group | Release 1 | Release 2 |
|---|---|---|
| Día a día | Resumen, Por revisar (with its count), Movimientos, Cuentas, Importar, Alertas | the same |
| Planear | absent | Presupuestos, Metas, Deudas, Recurrentes, Proyección, Informe de gastos |
| Control | Categorías y reglas, Conexiones y registro, Configuración | the same |

Navigation offers only the screens the current release ships, and no link leads to a missing page (FR-60). In Release 1 the Planear group and its label do not render at all.

**Detail screens.** Cuenta sits under Cuentas, Movimiento under Movimientos, and Deshacer under Conexiones y registro (L89). None is a nav destination. On a detail screen the parent's nav-link carries the current mark, so the owner keeps their place in the nav (Component Patterns, nav-link).

**Screens without the nav.** Iniciar sesión shows only the wordmark header, since nothing is signed in yet. Autorizar acceso shows the wordmark header with Salir at its end and no nav, since the owner reaches it signed in and every screen offers sign-out (FR-3; call 2f amended, L122). On both the wordmark is plain text (call 7c, L82). After Salir, all of these show Iniciar sesión, never a page of the ended session: Back, a restored tab, and every other open tab (FR-3).

**The root address.** It sends the owner to Resumen when signed in and to Iniciar sesión when signed out, and renders no content of its own (FR-13; call 2f, L49).

**The error page.** A page error shows a heading, one line, and the header's exits (call 4e, L65); its body holds no control of its own, since the shell around it already carries every exit (the wordmark to Resumen, the nav or Menú, Salir), and its line points to the navigation. A request for a record that does not exist, or is not the owner's, gets one and the same not-found response (FR-4). Signed out, every address other than Iniciar sesión and Autorizar acceso leads to Iniciar sesión (FR-2), so the error page renders only inside the signed-in shell; Autorizar acceso states its own failures in the consent-panel (Screens, Autorizar acceso).

**Page titles.** Every screen has one h1 (NFR-3). The h1 reads the screen's IA name on every screen but the three detail screens (on Cuenta the account's name, on Movimiento the stored description, on Deshacer the word Deshacer), and the document title reads the h1's text followed by " · Cuatro Finance", so on every screen but the detail screens the nav label, the h1, and the browser tab agree.

## Screens

One subsection per IA screen, in IA order. Each gives the purpose, the release scope, the content in the approved order, the components, the actions, the states (listed in State Patterns, Surface walk), and the FRs and NFRs it answers. Every signed-in screen sits in the shell (Component Patterns, Shell and navigation; calls 2a to 2e, L44 to L48). A control label the memlog does not fix is listed in Voice and Tone under Screen strings (B, L153). Every screen that writes follows Interaction Primitives, Writes (A6 to A12), and each screen's States line points to its rows in State Patterns, Surface walk, which holds every state.

### Iniciar sesión

**Purpose.** The owner proves who they are with email, password, and a TOTP code before any screen opens (FR-1, FR-2, NFR-4). A connecting Claude client sends the owner here first (FR-51, UJ-2 S2).

**Release.** Release 1, whole. No sign-up surface exists in any release (FR-2), and no sign-in method beyond password with TOTP is offered (FR-8).

**Content, in IA order** (L90).
1. Sign-in and TOTP. Step one holds the email field and the password field (with Mostrar) and the submit control. Step two holds the code field and its submit control. A wrong TOTP code, or a backup code already used, leaves TOTP incomplete, so no screen opens (FR-1). A backup code works in place of the TOTP code, each code once (FR-1). The step two field accepts a TOTP code or a backup code and its hint above says so; one field keeps paste and autofill whole with no mode switch, and its input mode follows the backup code format, which is an architecture call. The page-title names step one; each later step carries a section-heading that names it, and that heading takes focus when the step changes (A14): Código de verificación for step two, Configura tu autenticador for the setup, and Tus códigos de respaldo for the backup codes (Composition 1, L173). When a Claude client is connecting, a line above the form names it, and the connection asks for password and TOTP even while a session is open (FR-51); for a client outside the allowlist, or a request older than 10 minutes, no line shows, and Autorizar acceso refuses it after sign-in (FR-51; spine AD-16).
2. First-time TOTP setup: the qr-code, then the code field; TOTP activates only after the owner enters one valid code (FR-1). Below the qr-code the setup key shows as mono text, labelled Clave de configuración, with Copiar, for an owner who cannot scan the code (A3; Composition 2, L174). The qr-code's text name reads Código QR para tu aplicación de autenticación (Composition 2). The setup's code field takes its own hint, El código de tu aplicación de autenticación, since no backup code exists yet (Composition 1, L173).
3. Backup codes, shown once at setup in a code-list with Copiar; each works once (FR-1). The list carries the line Solo se muestran una vez., and after Copiar its status-line reads Códigos copiados. (Composition 2, L174). A control below the list leads on to Resumen. The page that shows them is reached once: a reload or Back lands on Resumen without the codes and without making new ones, with one line saying that new codes come from Regenerar códigos de respaldo in Configuración (A7).
4. Attempts refused: after the limits, further attempts are refused for 15 minutes, and after the wait a correct attempt succeeds (FR-64, A-13). A notice says so in words above the form, where only the email stays filled (Fields; Composition 2, L174).
5. Session ended: a session ends after 30 minutes idle or 24 hours in any case (NFR-4); two minutes before the idle end the idle warning opens on whatever screen is in use (State Patterns, Global rules, Session ended; A4); the next request after a session ends lands here with a notice saying the session ended, and signing in again returns the owner to the address they were on, filters included (A4). When the Access session has also ended, Cloudflare's Access login comes first (outside the app), then Iniciar sesión with its notice; a form posted in that state keeps what was typed (A4; spine AD-5).

**Components.** app-header (wordmark as plain text, no nav, call 2f), page-title, section-heading, field, otp-field, qr-code, code-list, control, notice, status-line.

**Fields** (3.3.8, NFR-3). The email field is type email with autocomplete username and no spellcheck; the password field takes autocomplete current-password, accepts paste and password managers, and offers Mostrar; the code field is a single field with autocomplete one-time-code and a hint above it, never split into one box per digit (the guides Build a sign-in form that follows best practice and SMS OTP form verification; Baseline: email input types Widely available since 2015-07-29, inputmode Widely available since 2021-12-07; the OTP guide's WebOTP layer Limited availability and out of scope, since the codes come from an authenticator). Nothing the owner typed is asked for twice: a failed step keeps the email filled (3.3.7). After a refused attempt only the email stays filled and the password field clears, the security exception 3.3.7 allows; a password manager can fill it again (Composition 2, L174).

**Actions.** Submit step one; submit the code; activate TOTP at setup; Copiar the setup key; Copiar the backup codes; Mostrar the password; continue to Resumen.

**States.** State Patterns, Surface walk, Iniciar sesión.

**FRs and NFRs.** FR-1, FR-2, FR-3, FR-8, FR-13, FR-51, FR-64; NFR-3 (1.1.1, 2.2.1, 3.3.7, 3.3.8), NFR-4.

Mock: key-iniciar-sesion.html, which also draws the idle warning.

### Autorizar acceso

**Purpose.** When a Claude client connects, this screen names the client and takes the owner's grant (FR-51). It is reached only after sign-in with password and TOTP (FR-51, UJ-2 S2).

**Release.** Release 1, whole.

**Content, in IA order** (L90).
1. The client's display name (V4; spine AD-16) in the consent-panel's opening line.
2. The grant: read, or read and write; write always comes with read (glossary, Scope). Two controls each name their whole grant, Permitir lectura and Permitir lectura y escritura, rather than a choice and a separate submit, followed by No autorizar, which ends the request with no grant (A2). Once one of the three is activated, all three take the busy look and the request completes with that choice, once (A7).
3. The refusal: any client outside the app's two-entry allowlist (Claude and Claude Code; spine AD-16) is refused (FR-51); the consent-panel then states the refusal in one line and shows no grant control. A request already granted or declined, or no longer valid, shows one line saying so and that connecting starts again from that client (UJ-2 S1), in the same one-line form as the refusal (A7).

**Components.** app-header (wordmark as plain text, Salir, no nav; call 2f amended, L122), page-title, consent-panel, control, notice.

**Actions.** Grant read; grant read and write; No autorizar; Salir. On a grant the client continues its own connection, and the owner's next step happens in Claude (UJ-2 S3). After No autorizar the request ends with no grant, and the panel says so in one line (A2).

**States.** State Patterns, Surface walk, Autorizar acceso.

**FRs and NFRs.** FR-3, FR-51, FR-64; NFR-5 (each scope's grant lapses: write 30 days after issue, read 90).

Mock: key-autorizar-acceso.html.

### Resumen

**Purpose.** The landing screen after sign-in (FR-45): the owner's position, what is owed and due, what waits for a decision, and how current each account is.

**Release.** Release 1 minimal: landing, net worth, debt summary, review queue count, current through dates. Release 2 adds this month's budget status and the forecast's lowest balance (FR-45; §9.3).

**Content, in IA order** (L90).
1. The empty-state pointer: with no accounts, Resumen shows only an empty-line, Aún no tienes cuentas, followed by the standalone text-link Crea la primera en Cuentas at the tap floor, which lands on the open Nueva cuenta form (FR-45; call 4d, L64; F-10 fix, L127; V1).
2. Patrimonio neto: the headline-figure, the page's one display line (call 3a, L52), printed under Money display's rule for totals. Every currency converts to COP before adding (USD at the latest TRM, crypto at the latest price) and debts subtract (FR-45). The conversion dates follow the figure in secondary text (NFR-8; call 4f, L66). A part the total cannot count (an account with no TRM or price yet, an opening value still waiting for the owner's confirmation) is named in words beside the figure, with a link to fix it on its Cuenta or on Tasas, and a total that counts a pending rate reads provisional (A11; FR-20, FR-65).
3. The debt summary (debt-summary): total debt, next payment due dates, and the minimum payments of the latest statements (FR-45), as Mariana's Deuda total COP 23.400.000 (UJ-4 S5). Debt reads as a positive figure carried by the word Deuda, never as a negative figure (call 1b, L39); a card with a credit balance stays out of total debt; in Release 1 it still shows its latest statement's entered minimum, and from Release 2 it shows no minimum (FR-36); a liability that is archived or holds no debt shows no next due date (Late 4, L160). One row per liability account, ordered by fecha límite de pago, soonest first, with that order stated in words above the rows (call 3d). Each row's name links to its Cuenta, and the summary shows the total of the minimum payments below total debt, as Mariana's Pagos mínimos COP 1.960.000 (UJ-4 S5); a loan or the mortgage reads its installment as Cuota where a card reads Pago mínimo (Composition 3, L175).
4. The review count: the count of Por revisar items as a text-link to Por revisar, zero included, since zero is a real count (FR-32, FR-45); UJ-6 S1 shows 4.
5. Each account's current through date (FR-45): one list-row per account, its name linking to Cuenta, the words Al día hasta and the date, and beside them, after the words último movimiento, the date of the newest transaction Claude or the owner captured on the account (glossary, Current through date); an import never moves that date (Composition 5, L177). Inside the limit the row adds no words and no dot. Past the limit (A-12, 35 days by default, set in Configuración) the row adds words and the accent dot, as in Al día hasta 12/10/2026, hace más de 35 días, so the dot's meaning is also text (call 4f amended by A20, L151). An account that receives statements reads Al día hasta its opening date until its first reconciliation, since its opening balance is the balance at the end of that date (FR-18); an account that receives none shows no current through date and is never flagged, its newest capture date standing alone; an archived account leaves this list; compute responses read the same rule (FR-53; Late 2, L158).
6. (Release 2) Budget status: one meter per budgeted category with spent, limit, and percent (FR-45; call 5e, L73). The Release 2 parts come after the Release 1 parts.
7. (Release 2) The lowest forecast balance in the next 90 days, with that day's confidence level and what the forecast leaves out (FR-45, FR-44).

**Components.** page-title, empty-line, text-link, headline-figure, amount, freshness-label, notice, debt-summary, count, list-row, status-mark; Release 2 meter.

**Actions.** Links only: to Cuentas, Por revisar, each Cuenta, and Tasas when a TRM is missing. Resumen holds no form.

**States.** State Patterns, Surface walk, Resumen.

**FRs and NFRs.** FR-13, FR-20, FR-21, FR-32, FR-45; Release 2 FR-33, FR-44; NFR-8, NFR-9 (Resumen is one of the two screens scored by Lighthouse desktop: performance at least 90, accessibility 100).

Mock: [key-resumen.html](mockups/key-resumen.html).

### Cuentas

**Purpose.** Every account in two groups with its position, the way to add one, and the net worth sum (FR-18; call 1b, L39).

**Release.** Release 1. Release 2 adds Historia del patrimonio (FR-46; call 5c, L71).

**Content, in IA order** (L91).
1. The Activos and Deudas groups: a section-heading per group and one account-row per account, in a fixed order by group then by name, with that order stated in words above the rows (call 3g, L58).
   - An asset row reads Saldo and its figure; a liability row reads Deuda and a positive figure, Deuda COP 0 when nothing is owed; an overpaid card reads Saldo a favor and stays in Deudas; an asset below zero reads Sobregiro and a positive figure, stays in Activos, and lowers the Activos line (call 1b; Late 3, L159; Money display, Positions).
   - Each row carries the account's name as both its one link (to Cuenta) and its row header, its type in words (Cuenta de ahorros, Cuenta cripto, Tarjeta de crédito, Crédito, or Crédito hipotecario), the institution label the owner typed when there is one, the masked number (the last four digits, NFR-7; a crypto account has none), its current through date, and its position in its own currency, under the columns Cuenta, Tipo, Al día, and Posición (Composition 1, L173).
   - The current through date reads as on Resumen, Al día hasta and the date, with A20's words and the accent dot past the limit; an account that receives no statements shows no current through date (Composition 3, L175; Late 2, L158).
   - A crypto row shows the quantity at its asset's precision with its code first, as in Saldo XYZ 0,0125 (Composition 5, L177), and its COP value at the latest price, the price date after it (FR-21); a USD row shows its COP value and the TRM date the same way, so every converted value on the page follows one form (NFR-8).
   - Archived accounts move to an Archivadas group at the end, each row reading Archivada, and still count in net worth (FR-12; F-9 ruling, L124; A21).
2. New account (FR-18): name, type, currency (for a crypto account, its one crypto asset), institution label, opening balance and opening date (for a liability, the starting debt), whether it receives statements (a checkbox), and the masked number (a full number typed keeps only its last four digits), each field of the kind Interaction Primitives, Forms names. The opening values are set once here; any later change is an adjustment on Cuenta (FR-18). The form sits behind a disclosure, Nueva cuenta, below the groups, shown open when there is no account, and Resumen's pointer lands on it. Creating a liability opens its Cuenta at the terms, since terms live on the account (FR-18). A crypto account's opening value takes its quantity and that holding's COP cost together, so the average cost exists from the start (FR-21; Late 5, L161). A repeated submit creates one account (A7).
3. The net worth sum (net-worth-sum), written out as Activos, Deudas −COP 23.400.000, Patrimonio neto, with Mariana's debt total from UJ-4 S5 (call 1b): the one place debt subtracts. USD counts at the latest TRM and crypto at the latest price, each date shown (FR-20, FR-45, NFR-8). The Activos line and Patrimonio neto print under Money display's rule for totals, and the sum names in words any part it cannot count, as Resumen does (A11).
4. (Release 2) Historia del patrimonio: small-multiples on one monthly axis, Patrimonio neto as the accent line on top and Activos and Deudas side by side below on a shared scale; year-end points as square markers carrying the date each was last recomputed; range presets 12 meses and Todo as a `control, chooser` (call 5c; FR-46). A sentence above states the headline in words and names the chart; Ver como tabla sits below it (call 5a, L69).

**Components.** page-title, section-heading, account-row, amount, freshness-label, status-mark, notice, disclosure, field, checkbox, control, net-worth-sum, empty-line, status-line, loading-line; Release 2 small-multiples, line-chart, chart-table, `control, chooser`.

**Actions.** Open an account; create an account; Release 2 choose the chart range and open its table view.

**States.** State Patterns, Surface walk, Cuentas.

**FRs and NFRs.** FR-5, FR-12, FR-18, FR-19, FR-20, FR-21, FR-45 (the same net worth); Release 2 FR-46; NFR-7, NFR-8.

Mock: [key-cuentas.html](mockups/key-cuentas.html); Historia del patrimonio (Release 2) in [ref-graficos.html](mockups/ref-graficos.html), its Cuentas section.

### Cuenta

**Purpose.** One account's whole record: what it is, its terms, its opening values and adjustments, its statements and reconciliation, its prices, and its end (archive or delete).

**Release.** Release 1, with FR-36 and FR-37 as record keeping (cuota counts, purchase rates and dated card rates, due days, statement minimums, splits). Release 2 adds the cash buffer (Colchón, FR-43), the installment schedules (FR-36, FR-37), and the estimated minimum (R-6) (L89).

**Content, in IA order** (L91), after a header: the h1 is the account's name, followed by its type in words, its position (Saldo, Deuda, Saldo a favor, or Sobregiro), and a text-link to Movimientos filtered to this account; every part below reads against that header. Edit details changes only the fields its form shows and keeps every other (FR-5, FR-12); once the account has transactions its type and currency show as text, not fields, and a balance or a debt changes only through transactions, adjustments included (FR-5).
1. Terms, on a liability only, under the section-heading Condiciones, each a field in the order FR-36 lists them for a card and FR-37 for a loan or the mortgage, the paying account (Cuenta que paga) and the derived payment due date's business-day shift included, the previous business day by default (FR-18, FR-36, FR-37; Composition 1, L173). A paying account that was archived shows with its word, Archivada, and a link to change it (A9). A card also lists its running cuota purchases as list-rows under the heading Compras en cuotas (Composition 1), each with its original amount, cuota count, cuotas already billed, and cuotas pending; the card also shows the latest statement's Pago mínimo and fecha límite de pago (FR-36). Every rate change is dated, every EA rate shows its monthly equivalent beside it, and a rate outside 0 to 100 percent EA is refused with its reason (FR-22, FR-36). How a payment above the minimum spreads, and whether it shortens or lowers cuotas, are Release 2 terms (FR-36; §9.3). A term Claude entered waits for the owner in Por revisar and takes effect only once confirmed; meanwhile the value in force shows, with a line beside it naming the waiting value and linking to its review item (FR-65).
2. Opening values and adjustments: the opening balance and opening date, or the starting debt, as set at creation; any later change is an adjustment with a reason, listed here and shown in the feed and in reconciliation (FR-18). A Claude-entered opening value or adjustment waits for the owner's confirmation (FR-65); while an account Claude created waits for its opening value, it shows no position figure and reads Pendiente de confirmar with a link to its Por confirmar item (FR-65; A11). An adjustment that would change a reconciled statement's cleared balance, by taking effect, changing, or being voided, warns first in a confirm-dialog naming each statement it affects, and each statement's Conciliada mark comes off until its difference is zero again (FR-29; A10).
3. Statement entry and reconciliation (FR-29), on an account marked as receiving statements, under the section-heading Estados de cuenta, its statements newest first (B, L153): the statement-entry form (closing balance, labelled Deuda al cierre on a liability (Composition 1, L173), and closing date; for a card, also the minimum payment and the printed payment due date, which override the computed ones for that cycle), then the result.
   - Statements go in date order, so a closing date on or before the latest statement's (for the first, the opening date) or in the future is refused, naming the date it must follow (FR-29; NFR-13).
   - When an entry for that statement already waits in Por revisar, the form says so and links to it instead of adding a second (A6).
   - The result is computed: it recomputes after every write in its period, reads Conciliada whenever the difference is zero, and otherwise shows the difference with the pending list (the period's uncleared transactions, adjustments aside) and any unmatched Claude captures beside it (FR-29; A10).
   - The result names who entered the closing balance and who confirmed it, and, once the difference reaches zero, the writes recorded while it was not zero (FR-29).
   - The Conciliada mark comes off only when a write changes a reconciled statement's cleared balance, never for a notes or category edit; every path that can change that balance warns first, and a write through Claude shows here as the write that removed the mark (A10).
4. The manual crypto price and UVR. On a crypto account: the quantity at its asset's precision, shown exactly and never rounded to zero; its value at the asset's latest USD price converted at the latest TRM, the price date shown; the average cost per unit in COP, the unrealized gain or loss, and each sell's realized gain or loss, never spending or income (FR-21); a dated manual price, labelled manual and used only while no newer fetched price exists (FR-21). FR-21's buy, sell, and fee-in-the-asset entries sit here with the holding, since the IA names no other place (B, L153). At a quantity of zero the average cost and the unrealized gain render no slot while realized gains stay (call 4d), and a sell or a fee above the quantity held is refused, naming that quantity (FR-21). On a UVR mortgage, only if FR-23 applies: the balance in UVR units (6 decimal places) and its COP value at the day's UVR; the last known value with its date when the day's is missing; a manual UVR entry, logged (FR-23).
5. Archive or delete (FR-12): an account with transactions can be archived and keeps its history and its balance in net worth; only an account without transactions offers delete, and voided transactions count as transactions here, since they stay in history (FR-55). Delete asks first in a confirm-dialog; after it the owner lands on Cuentas, whose status-line names the deleted account, with no Deshacer (call 4a, L60; A13). Archive acts at once and offers its Deshacer link in a status-line (call 4a).
6. The in-place confirmation of a Claude-entered cuota purchase (FR-65; G5, L98): the purchase's row carries the status-mark Registrada por Claude and a Confirmar control. It is optional: the purchase is already in effect, logged and undoable, and confirming records the owner's confirmation in its provenance.

**Release 2 additions** (L89). Colchón comes first in an asset account's record, since an asset has no terms; schedules and the estimated minimum sit inside item 1 beside what they extend. Colchón: the cash buffer of an asset account, set only by the owner, zero when unset, changed by no write tool (FR-43). Schedules: each purchase in more than 1 cuota and each loan or mortgage shows its installment schedule as FR-36 and FR-37 compute it, labelled as an estimate, with the payoff date; the terms gain the amortization method (equal principal by default, level installment the alternative), the day-count rule, and the payment spread terms (FR-36, FR-37); where the entered installment or remaining term differs from what the debt and EA rate compute, both show and the owner picks which the schedule uses, a `checkbox, radio` choice (FR-37). The estimated minimum: between statements a card shows the R-6 estimate, labelled as an estimate at medium confidence (FR-36). A liability with a credit balance has no minimum payment (FR-36). A short or missed payment is flagged (FR-37).

**Components.** page-title, section-heading, amount, freshness-label, status-mark, field, checkbox, control, list-row, statement-entry, notice, confirm-dialog, status-line, text-link, empty-line, loading-line, error-page; Release 2 data-table (schedules), `checkbox, radio`.

**Actions.** Edit details; enter or change terms; add a running cuota purchase; record a dated rate change; enter an adjustment with its reason; enter a statement; confirm a Claude-entered cuota purchase; follow a waiting value to its review item; enter a manual price or UVR; record a crypto buy, sell, or fee; archive; delete. Release 2: set Colchón; pick the installment value a schedule uses.

**States.** State Patterns, Surface walk, Cuenta.

**FRs and NFRs.** FR-4, FR-5, FR-12, FR-18, FR-20, FR-21, FR-22, FR-23 (conditional), FR-29, FR-36, FR-37, FR-55, FR-65; Release 2 FR-43 and the rest of FR-36 and FR-37; NFR-7, NFR-8, NFR-13.

Mock: [key-cuentas.html](mockups/key-cuentas.html), which draws Cuenta for a card below Cuentas.

### Movimientos

**Purpose.** The feed: every transaction from every source, found by filters (FR-24); the in-app entry of a new one (FR-11); and, in Release 1, spending by category for any period (P1, L99).

**Release.** Release 1, whole. Release 2's Informe de gastos links its category names here, filtered by category and period (call 5d, L72).

**Content, in IA order** (L91; P1).
1. The feed.
   - The filter-form holds FR-24's seven filters in one GET form above the table: account, category, date range, amount range, source, status (voided or not: Sin anulados or Con anulados, Composition 1, L173), and text in the description or notes, with Filtrar; Enter submits from any field (call 3e, L56).
   - Fuente offers Manual, Claude (every connected client), and Importación, plus each connected client by its display name, which adds its connection date and 24-hour Bogotá time wherever it reads the same as another choice, Claude included, while each row's Fuente shows the client's display name (FR-24, FR-55; V4; spine AD-16).
   - The account and category filters list archived records in an Archivadas group, and the category filter also offers Sin categoría (A9).
   - The date range and the amount range each sit in a fieldset whose legend names it.
   - The amount range compares magnitudes, whatever the direction, in the account's currency when one account is chosen and in COP at locked rates across accounts, its hint naming the currency in force; an inverted range is refused with its reason (FR-24).
   - The text filter matches a substring, ignoring case and accents (FR-24).
   - Below the form, the result-line states the result and the active filters in words, an amount range's currency included, as in 312 movimientos, cuenta Ahorros principal, desde 01/11/2026, followed by the standalone link Quitar filtros at the tap floor; one role="status" announces the count (call 3e; F-10 fix, L127).
   - After Filtrar, under the breakpoint, the result page renders Filtros closed with its count, as in Filtros (1 activo), and the result-line right below it (Composition 1).
   - The one fixed order, newest first, is stated in words above the table (call 3d, L55).
   - At the wide layout the feed is a data-table with the columns Fecha, Descripción, Cuenta, Categoría, Fuente, and Monto, last and right aligned; mono column headers stay visible under the sticky header (call 3c, L54).
   - The description is each row's one link and the whole row is its target, opening Movimiento.
   - Below a `{breakpoint.one}` container the same markup restacks as stacked-row: the description and the signed amount, then the date, account, category, and source in secondary text (call 3c).
   - Nothing truncates at any width; long text wraps.
   - A transfer row carries the word Transferencia and the other account's name and never counts as spending or income (call 1a, L38): its Categoría cell reads Transferencia a Tarjeta 1 on the side money leaves and Transferencia desde Ahorros principal on the side it reaches, in Mariana's ledger.
   - Voided transactions stay hidden unless the status filter shows them (FR-24); a shown one reads Anulado, its description and amount struck through (A21; F-9 ruling, L124).
   - An adjustment shows its reason (FR-18).
   - Paging is Anterior and Siguiente with the position, as in 1 a 50 de 312, at 50 per page (call 3f, L57; A-14), each transaction once per pass through the pages (FR-10); the address holds a stable position rather than a count of rows to skip, so Back, reload, and Siguiente keep that guarantee while Claude writes (FR-10; Notes for the architecture step).
2. Nuevo movimiento (FR-11): account, direction, date (required, defaulting to today's Bogotá date), amount, description, category, and notes, each field of the kind Interaction Primitives, Forms names.
   - The direction is a `checkbox, radio` choice, Débito or Crédito, whose hint names its effect on the chosen account: a débito takes money out of an asset account or raises a liability's debt; a crédito does the opposite (glossary, Transaction; FR-11).
   - On a card account the form also takes the cuota count, 1 by default, and the purchase's EA rate, by default the card's rate in force on the purchase date (FR-36, R-4).
   - The form sits behind a disclosure, Nuevo movimiento, above the filters, and its fields stay as typed after an error (3.3.7).
   - It also records a transfer between two of the owner's accounts, naming both, the second in a Cuenta destino field (Composition 8, L180); when the destination account's currency differs from the source's, a Monto destino field takes the destination side's amount, so both sides keep their own amounts and the implied rate is stored (FR-26), for three reasons: a card payment is a transfer, FR-26 refuses a one-sided transfer, and manual entry is the in-app alternative when Claude is unreachable (§5.11).
   - The account field offers active accounts only (A9).
   - Amount and date parse under R-13 and refused text names its reason.
   - Before saving, the likely-duplicate check runs (FR-56, A-5), and a date on or before the account's opening date is caught as well, since the opening balance already holds that day (FR-18, FR-28); either one opens the confirm-dialog ¿Guardar de todos modos?, listing the candidate or naming the opening date, and the owner saves anyway or cancels (FR-11; B, L153).
   - A saved transaction shows in the list without a reload where it matches the filters and the page, and its status-line names it with a link to its Movimiento whatever the view (FR-11).
   - A failed save stores nothing (FR-11), and a repeated submit saves once (A7).
3. Por categoría (P1): a view that groups the current filter's result by category, for any period, transfers excluded, each row filtering the feed to that category (category-summary). Order comes from the data, ranked by amount, stated in words (call 1c, L40). Two text-links above the table, Lista and Por categoría, switch the view, which the address keeps with the filters; the current one carries `aria-current="page"` and the 2px current underline (Composition 8, L180; DESIGN.md, text-link). Each row shows its count of movimientos and the category's total in COP at locked rates, printed unsigned under the columns Categoría, Movimientos, and Gasto (Composition 8); uncategorized spending shows as its own row, Sin categoría, which filters the feed to that value, and the view states in words that transfers are left out (A11). A credit in a spending category, such as a refund, nets against that category's spending for the period, and its row shows the net figure (Late 6, L162).

**Components.** page-title, filter-form, disclosure, field, `checkbox, radio`, control, result-line, data-table, stacked-row, amount, status-mark, pagination, category-summary, text-link, confirm-dialog, status-line, notice, empty-line, loading-line.

**Actions.** Filter; clear the filters; page; open a transaction; record a new transaction or transfer; switch between the list and Por categoría.

**States.** State Patterns, Surface walk, Movimientos.

**FRs and NFRs.** FR-9, FR-10, FR-11, FR-18, FR-20, FR-24, FR-25, FR-26, FR-28, FR-36, FR-53 (spending by category, the Release 1 figure with no other screen, §5.11), FR-55, FR-56; NFR-9 (Movimientos is the second Lighthouse screen); NFR-3 (3.3.7).

Mock: [key-movimientos.html](mockups/key-movimientos.html)

### Movimiento

**Purpose.** One transaction's record: what it is, where it came from, how it was categorized, and every write that touched it, each undoable (FR-25, FR-55).

**Release.** Release 1; Release 2 adds the goal mark and the lender's split, below.

**Content, in IA order** (L91).
1. Edit: description, category, date, amount, and notes (FR-25); the account, the currency, and the direction never change (PF-14).
   - Amount and date parse under R-13.
   - Changing the date of either side of a transfer changes both; in one currency, changing one side's amount changes the other's; across currencies the other side stays and the implied rate is recomputed (FR-25).
   - Correcting a USD transaction's date or amount re-locks it at the TRM of the corrected date (R-2).
   - An edit acts at once and offers its Deshacer link in a status-line (call 4a, call 4b).
   - A save on a record that another write changed since the page loaded changes nothing and names that write (A6).
   - A category that was archived or merged away stays as chosen, marked by its word, until the owner changes it (A9).
   - An edit that changes a reconciled statement's cleared balance (the amount of a cleared transaction) warns first in a confirm-dialog naming the statement, and the statement's Conciliada mark comes off until its difference is zero again; a notes, category, description, or date edit never warns, since the cleared balance places a cleared transaction by its row's date (FR-29; A10).
   - Filling an empty category offers Guardar regla in the status-line, which opens the rule form on Categorías y reglas with the rule's text prefilled from the description (FR-31; 3.3.7).
   - On a card, a credit offers Marcar como reversión, naming the purchase it reverses: it ends that purchase's remaining cuotas and lowers its category's spending in the purchase month, never counting as income (FR-36).
2. Void: a plain void acts at once, Movimiento anulado. Deshacer, and the row reads Anulado, its description and amount struck through (call 4b; A21; F-9 ruling, L124). On the voided Movimiento itself, Anulado and the strikethrough sit in the header: Anulado beside the h1, the strike on the description and the amount listed under it (Composition 8, L180). Voiding a transaction that a statement row cleared by a match asks first, in a confirm-dialog, whether the row posts as new or stays skipped (FR-25; call 4a; L-10). Voiding a transaction that its own statement row posted keeps that row skipped with no prompt (G-2). Voiding either side of a transfer voids both (FR-25). A void that changes a reconciled statement's cleared balance warns as an edit does (A10). A voided Movimiento offers no edit and no void, except for its notes; its write history offers the void's undo, which restores it (FR-55). Its notes stay editable, logged and undoable like any write, so the owner can record why it was voided (Late 7, L163).
3. Notes: free text, kept with the transaction (FR-25).
4. Rule, under the section-heading Regla: the rule that categorized it (FR-31). The rule's text links to Categorías y reglas; a category the owner set by hand renders no rule slot.
5. Source, under the section-heading Fuente: Manual, the connected client's display name, or Importación (V4, L107; spine AD-16). A matched transaction keeps the statement row's description beside its own; a near-amount match took the row's amount, and its write history shows that change (FR-28).
6. Transfer and spread line: a transfer names the other side's account, as a link to the other side's Movimiento; across currencies, the implied rate and its spread against the TRM of its date show as an informational line, never as spending or income (FR-26). A generated side waits outside balances until its own row arrives or the owner gives its amount (FR-26).
7. Pending rate: a USD transaction whose TRM is not yet available posts with its rate pending, counts at the latest TRM, and reads provisional until the rate arrives; then it shows its locked rate and that rate's date (FR-20; call 4f). When no TRM covers its date 3 days after it, the line carries a text-link to Tasas for that date; the freshness-label itself stays non-interactive (FR-20, A-12).
8. Its write history, under the section-heading Historial de cambios (Composition 1, L173): every write from any source, with before and after values (FR-25, A-10), as log-entry rows in the audit log's columns, newest first, as in the audit log, each with its undo, which opens Deshacer (FR-55).

**Release 2 additions** (B, L153; Late 10, L166). Both sit after item 6, beside the transfer they extend.
- The goal mark (FR-35, FR-54; B, L153): a transfer into or out of a goal's funding account offers Marcar como aporte or Marcar como retiro, with a Meta field naming the goal. A mark acts at once and offers its Deshacer link in a status-line (call 4b); a contribution raises the goal's progress and a withdrawal lowers it (FR-35). A marked transfer shows its mark as text, Aporte a Portátil nuevo or Retiro de Portátil nuevo, the goal's name linking to Metas. A transfer that fulfils a planned contribution is already that goal's contribution (FR-35): it shows Aporte a and the goal's name as text and offers no Marcar como aporte.
- The lender's split (FR-37; Late 10, L166): on a loan or mortgage payment, the section-heading División del pago holds Intereses and Cargos fields with Guardar, refused when together they exceed the payment, naming its amount, as Pago por dividir is. Saving is an audited write that replaces the computed split for that installment, and the computed split shows beside it, labelled as an estimate, until a lender's split replaces it.

**Components.** page-title, field, control, text-link, amount, freshness-label, status-mark, log-entry, confirm-dialog, status-line, notice, loading-line, error-page; Release 2 section-heading (División del pago).

**Actions.** Edit; void; edit notes; save a rule from a filled category; mark a credit on a card as a reversal; open the rule; open the other side of a transfer; give a generated side's amount; undo any write. Release 2: mark a transfer as a goal contribution or withdrawal; enter a payment's lender split.

**States.** State Patterns, Surface walk, Movimiento.

**FRs and NFRs.** FR-4, FR-20, FR-25, FR-26, FR-28, FR-29, FR-31, FR-36, FR-55; Release 2 FR-35, FR-37, FR-54; R-2, R-13.

Mock: [key-movimientos.html](mockups/key-movimientos.html), which draws Movimiento after the feed, before and after a void.

### Importar

**Purpose.** Bring one statement file's rows into the ledger through staging, so nothing posts until every row is accounted for and the owner confirms (FR-27, FR-28). For an account that offers a spreadsheet export, this is the preferred path; a PDF statement goes through Claude as the fallback (FR-27).

**Release.** Release 1, whole.

**Content, in IA order** (L92), in the step order of G1 (L94), which keeps UJ-5's order. Each step carries a section-heading that names it, Archivo, Columnas, Vista previa, and Confirmación, and after each step focus moves to the next step's heading (A14). A finished step stays on the page above the next one until the import is confirmed (Composition 7, L179).
1. Upload: the account, then the file.
   - The account field offers active accounts only (A9); on a repeat import it is prefilled with the account last imported into, or with the one a Cuenta link passes.
   - The drop-zone takes one dropped file, and its single pointer alternative is Elegir archivo (G3, L96; 2.5.7; RESTYLE-SPEC L577 to 579): a label styled as a control and tied to the native file input, which stays visually hidden but focusable, its focus ring drawn on the label, so the control reads in the page's own words and the chosen file's name shows beside it in them too; once OQ4 names the formats, the input states them so a phone opens its file picker.
   - The drop-zone's line says that a chosen or dropped file is read at once (3.2.2).
   - Limits: 10 MB or 5000 rows (A-14); the supported statement file formats are the ones named in the owner's institution note, written before the import epic (OQ4).
   - The app never asks for or stores a statement password (FR-27).
   - A batch that waits, staged by the owner or by Claude, is listed above the drop-zone with who staged it and when, and opening it returns to its preview, so a reload, a second tab, or a session end lands on the same batch (A8).
   - An account holds one waiting batch at a time, and a new upload for it is refused, naming the waiting batch (L200); a waiting batch stays until it is confirmed or discarded with Descartar, which posts nothing and logs who discarded it (A8).
2. Mapping, on the account's first import: the mapping-form beside the file's first rows shown raw (FR-27's preview of the parsed rows; G1). It holds the date, description, and amount columns (or separate debit and credit columns), any cuota count and cuota number columns, the sign convention, the lines to skip above and below the table, and the number and date formats. The mapping is saved per account and reused, so a later file skips this step (FR-27; 3.3.7).
3. Preview: the classified rows, grouped by outcome in this order: Nuevos, Coincidencias, Cuotas posteriores, Lado de transferencia, Posibles duplicados, Duplicados, Antes de la apertura (G2, L95). A line above the groups adds the group counts up to the file's row count, as in 41 filas: 29 nuevos, 3 coincidencias, 1 lado de transferencia, 2 posibles duplicados y 6 duplicados., so the preview accounts for every row before anything posts (UJ-5 S3). Each preview-group states its full count and pages at 50 (A12), its rows under the columns Fecha, Descripción, Categoría, and Monto, plus Acción on a group whose rows the owner can still post (Composition 1, L173). Every row shows the category it will get from the rules, and the owner can change it before confirming; a change saves to the staged row at once, in place, with no reload and no focus move, and the group's status-line announces it, so paging and reload keep it (FR-27; 3.3.7; 3.2.2). A Duplicados or Antes de la apertura row is listed and skipped, and the owner can still post it with Registrar como nuevo (FR-28; Composition 1). A Posibles duplicados row is flagged for review, never silently skipped or posted (FR-28). A Coincidencias row within 15 percent of a Claude capture's amount is offered as a match for review, never posted silently (FR-28, A-11). Every skipped, flagged, and matched row is shown before the owner confirms (FR-28).
4. Confirm: nothing posts until the owner, or Claude with write scope, confirms; posted rows get the source Importación (FR-27; V4). Confirm tests every row again: when any outcome changed since the preview loaded, nothing posts and the preview refreshes with the changed rows named; when the batch was already confirmed, by Claude or in another tab, the page says by whom and when, with the import's Deshacer link, and posts nothing (A6 to A8). A batch on an account archived meanwhile cannot confirm and says why (A9). Rows that would post into a reconciled period, a listed duplicate posted anyway included, warn first in a confirm-dialog naming each statement whose mark comes off (A10). Matched transactions become cleared; flagged rows wait in Por revisar, and each Claude capture in the statement period with no row joins Por revisar as an unmatched Claude capture (FR-28). The result appears in a status-line that takes the steps' place and names all three outcomes, as in 30 movimientos registrados, 3 confirmados por el extracto, 2 en Por revisar., with the import's Deshacer link (call 4b; A13; Composition 7, L179). A batch Claude confirmed reads as confirmed by Claude, with when (A8).
5. The rejected file: a row inside the mapped table that fails to parse rejects the whole file, naming the row and the reason, and nothing posts (FR-27; UJ-5 edge). A file over the limits, of an unsupported type, with no data rows, or no longer fitting its mapping is refused with the reason, naming the limit or the missing column, and a drop of several files at once is refused, naming the one-file rule (FR-27). The owner can remap, and the remap opens with the saved mapping filled in (FR-27; 3.3.7; Composition 7, L179). The refusal is a notice at the top of the step, and the chosen account stays chosen (3.3.7).

**Components.** page-title, section-heading, field, drop-zone, control, mapping-form, data-table (the raw rows), preview-group, list-row, amount, notice, confirm-dialog, status-line, pagination, loading-line, empty-line.

**Actions.** Choose the account; drop or choose a file; open or discard a waiting batch; map the columns; change a row's category; post a listed duplicate or a row before the opening date; confirm the import; remap.

**States.** State Patterns, Surface walk, Importar.

**FRs and NFRs.** FR-12, FR-26 (transfer side links), FR-27, FR-28, FR-29, FR-31, FR-36 (later cuota links); A-11, A-14; NFR-3 (2.5.7, 3.2.2, 3.3.7).

Mock: [key-importar.html](mockups/key-importar.html)

### Por revisar

**Purpose.** The one review queue: every item waiting for the owner's decision, each with its resolutions as controls (FR-32). Items that need the owner wait here while the owner is away (NFR-13).

**Release.** Release 1 holds twelve item types. Release 2 adds the occurrence items, and the price change item once FR-42 starts (FR-32; L89).

**Content, in IA order** (L92): FR-32's item types, one review-item per open item, oldest first; the list's result-line above it states the count and the order in words (call 3g, L58).
- Each review-item reads its type, then what it is about (the transaction, the staged row, or the input, linked to its record), then its amount, then its resolutions as controls, under the columns Tipo, Descripción, and Monto with the resolutions last; a pair (a near duplicate, a match) takes two subject rows under one type, each with its own amount (Composition 1, L173; Composition 9, L181).
- Every resolution is logged and undoable (FR-32, FR-55), except Confirmar on a Tasa o precio fuera de rango item, which is final and whose status-line shows no Deshacer link (R-2).
- A resolution checks its item first: on an item no longer open (closed by Claude, a reconciliation, an undo, a void, or another tab) it changes nothing, and the item's row says who closed it and when, as in Resuelto por Claude a las 21:04, with that resolution's Deshacer link (A6, A8).
- A resolved item's place shows its status-line, with the Deshacer link, until the next action (call 4b), and focus moves to the next item, or to the list's result-line when none is left (A14); the next load drops it and updates the nav and Resumen counts.
- Any resolution that posts a row into a reconciled period warns first in a confirm-dialog naming the statement (A10).
- Claude with write scope can resolve any item except a Claude-entered input awaiting confirmation, which only the owner confirms, and a rate or price outside its range, which only the owner resolves, both in the app (FR-20, FR-32, FR-65).
- An item closes, logged, when an undo or a void removes what it is about (FR-32).
- The list pages at 50 and states its full count (FR-9; A12).

The type titles and resolution labels below follow V1 (infinitive controls); the PRD fixes the resolutions, not their words (B, L153).

| Item type (FR-32) | Title | Resolutions as controls (FR-32) |
|---|---|---|
| Uncategorized transaction | Sin categoría | A category field with Guardar; the status-line then carries Guardar regla, which opens the rule form on Categorías y reglas with the rule's text prefilled (FR-31; 3.3.7) |
| Near duplicate | Posible duplicado | Conservar ambos; Conservar uno (FR-28) |
| Match to confirm (two or more candidates, two or more rows contending for one transaction, or an amount within 15 percent) | Coincidencia por confirmar | The item shows both amounts and says that Confirmar sets the transaction to the row's amount when they differ, in the line Screen strings gives; Confirmar on the chosen candidate, after which any other row contending for that transaction posts as new; Rechazar, so the rows post as new (FR-28) |
| Unmatched Claude capture | Registro de Claude sin coincidencia | Conservar; Anular (FR-28) |
| Unmatched transfer candidate | Posible transferencia | An account field with Vincular; No es transferencia (FR-26) |
| Claude-entered input awaiting confirmation (an account term, a statement entry, an opening balance, a starting debt, or an adjustment) | Por confirmar | Each Claude entry is its own item. It shows the value in force as it is now beside the waiting one, and for a statement entry the writes recorded while its difference was open (FR-29). Confirmar, one tap that confirms a statement entry's values together, first naming any write that changed the value in force since Claude's entry; Rechazar, so it never takes effect and the previous value stays in force; Rechazar on a statement entry Claude entered new, with no earlier value in force, discards it (FR-65; A6; Composition 9, L181) |
| Statement expected | Estado de cuenta esperado | Clears by itself when the statement reconciles; Descartar; a text-link to the statement entry on Cuenta, or, while an entered statement for that period has an open difference, to that result instead (FR-29) |
| Re-locked rate | Tasa actualizada | Marcar como vista (FR-20, R-2) |
| Fetched rate or price outside its source's band around the last good value, which is not stored (owner only) | Tasa o precio fuera de rango | Confirmar, so the fetched value is stored, a final step that offers no Deshacer (FR-32, R-2); Descartar, so the last good value stays in use with its date (FR-20, FR-32) |
| Re-lock that would pass A-14's bound, which is not applied | Reajuste fuera de límite | Corregir movimiento, a text-link to the transaction on Movimiento, where the owner corrects it (R-2, A-14). It closes, logged, when a write to that transaction leaves its converted COP value within A-14's bound, or when the transaction is voided. |
| Loan or mortgage payment awaiting its split (Release 1 only) | Pago por dividir | Interest and charges fields with Guardar, refused when together they exceed the payment, naming its amount; Todo a capital (FR-37). Items open at the Release 2 launch stay until resolved; from Release 2 a lender's split is entered on the payment's Movimiento instead (Late 10, L166) |
| Statement row whose matched transaction Claude voided | Fila sin movimiento | Registrar como nuevo; Mantener omitida (FR-25) |
| (Release 2) Occurrence with two or more fulfilling transactions; missed occurrence | Ocurrencia por resolver | Elegir on one transaction, or Ninguno; for a missed one, Vincular the transaction that fulfilled it, or Confirmar no cumplida (FR-41) |
| (Release 2, once FR-42 starts) Price change on a confirmed subscription | Cambio de precio | Aceptar nuevo monto; Mantener monto; Cargo aparte (FR-42) |

UJ-4 S4 lands on the Por confirmar item for a statement entry: one tap confirms it, and the closing balance equalling the cleared balance reconciles the card. UJ-6 S2 lands on four item types in turn. The queue's empty state is UJ-6 S5's "The queue is empty".

**Components.** page-title, review-item, amount, status-mark, text-link, field, control, confirm-dialog, notice, result-line, status-line, empty-line, loading-line, pagination.

**Actions.** Every resolution in the table; open the record an item is about; undo a resolution.

**States.** State Patterns, Surface walk, Por revisar.

**FRs and NFRs.** FR-9, FR-20, FR-25, FR-26, FR-28, FR-29, FR-31, FR-32, FR-37, FR-55, FR-65; Release 2 FR-41, FR-42 (gated); NFR-13.

Mock: [key-por-revisar.html](mockups/key-por-revisar.html)

### Alertas

**Purpose.** The app's record of every alert, which also goes out by email, plus each day's count of Claude's writes by type and any send that failed (FR-48).

**Release.** Release 1 ships the list, the email channel, and eight alert types, always on with no per-type setting: payment due (3 days ahead and on the day, A-9), new connected client, failed backup or restore check, repeated failed attempts, write limit reached, a grant revoked for security (a rotated refresh token was presented, which revokes its grant), an access recovery run on the server (a provisioning or TOTP recovery run on the host), and backup storage nearly full (the backup storage forecast passes 60 percent of the free tier) (FR-48). Release 2 adds two types, budget threshold or limit, and statement expected; their on or off setting sits in Configuración (P2 corrected, L121), on by default (Late 11, L167).

**Content, in IA order** (L92).
1. The list: one alert-row per alert, newest first, the order stated in words (call 3g), under the columns Tipo, Fecha, Hora, and Detalle, the link in Detalle. Each row names its type in words: Pago próximo, Nuevo cliente conectado, Copia de seguridad fallida or Prueba de restauración fallida (one type, naming the part that failed), Intentos fallidos repetidos, Límite de escrituras alcanzado, Conexión revocada por seguridad, Recuperación de acceso desde el servidor, and Espacio de copias casi lleno; from Release 2, Umbral de presupuesto alcanzado or Límite de presupuesto alcanzado (one type, naming its level) and Estado de cuenta esperado. Each row also names its date and 24-hour Bogotá time (V2, L105), the client's display name and the grant's connection date and 24-hour Bogotá time for a new connected client, write limit, or security revocation alert, and a count for a type that carries one (how many categories crossed, for a budget alert; how many accounts, for statement expected) (FR-48). An alert carries no amounts (FR-48; NFR-7). Each row's link, where its type has one, opens where the alert points: Cuenta for payment due, Conexiones y registro for a client, write limit, or security revocation alert, Estado del sistema for a backup or restore check, Por revisar for a statement expected alert (Release 2), the run's audit log entry on Conexiones y registro for an access recovery run on the server; a repeated failed attempts or nearly full backup storage alert points only to its own row, which carries no link. A link with no account or client reads the name of the screen it opens. The list pages at 50 and states its full count (A12).
   - In Release 1 a payment due alert is skipped once a payment to that liability (a transfer into it, never a refund or a reversal) has posted since its reference date: for a card, the last statement cut day; for a loan or the mortgage, the previous payment due date; before the first such date, the opening date (FR-48; PF-7); a liability that is archived or holds no debt raises no payment due alert, and the type stays always on (Late 4, L160).
   - (Release 2) A budget alert is one alert-row per run and level, carrying FR-48's count and opening Presupuestos, where the meters name the categories; each category still alerts at most once per level and month (Late 12, L168).
2. The daily counts of Claude writes, in their own list after the alerts, under the section-heading Escrituras de Claude (Composition 9, L181): on each day Claude writes anything, one list-row records that day's count of Claude writes by type, a Bogotá day, newest first; these are never emailed (FR-48; NFR-2). The current day's row shows its count so far, labelled as today's, as in Hoy, 27/11/2026 with 2 movimientos registrados hasta ahora, and becomes final once the Bogotá day ends (Late 9, L165).
3. Failed sends: a send that failed shows in the app (FR-48, NFR-11). The alert's own row reads Envío fallido with the accent dot, the one alert state that needs the owner now, and, while any send has failed, a line above the list states how many sends failed.

The alert email (not an app screen) holds the alert type, the client's display name and the grant's connection date and 24-hour Bogotá time for a new connected client, write limit, or security revocation alert, a count for the types that carry one, and a link to the app, and never an amount, balance, merchant, or account detail (FR-48, NFR-7). A new connected client alert is sent within 5 minutes, a scheduled one within 1 hour of its job (A-13).

**Components.** page-title, alert-row, status-mark, count, list-row, text-link, empty-line, loading-line, pagination.

**Actions.** Open what an alert points to; page.

**States.** State Patterns, Surface walk, Alertas.

**FRs and NFRs.** FR-15, FR-48, FR-51, FR-54, FR-63, FR-64; Release 2 FR-29, FR-33; NFR-7, NFR-11.

Mock: [key-alertas.html](mockups/key-alertas.html)

### Categorías y reglas

**Purpose.** The categories transactions are filed under (FR-30) and the rules that file them (FR-31). Categories are told apart by their names, never by hue (FR-59; call 1c, L40).

**Release.** Release 1, whole.

**Content, in IA order** (L92).
1. Categories: one list-row per category, its name printed as words with no swatch, colour, or per-category mark, in alphabetical order (call 1c). The seed is a fixed list covering Colombian spending and income, GMF, interest earned, withholding on returns, the cuota de manejo, card insurance, and Efectivo included (FR-30). The owner adds, renames, merges, and archives; a merge moves every transaction, rule, and budget of the merged category to the surviving one (a month where both held a budget gets their sum as its limit) and records what it moved, so its undo splits it back (FR-30, FR-55). An archived category takes no new assignment and its rules stop matching (FR-30). Rename, merge, and archive act at once and offer their Deshacer link in a status-line (call 4a). Archived categories move to an Archivadas group at the end, each row reading Archivada (F-9 ruling, L124; A21); pickers on forms that create a record drop them, while filters and edit forms keep them (A9).
2. Rules, in precedence order, the order they apply, stated in words above them (call 3g): more narrowing conditions first, then longer text, then the newest rule (FR-31). Each rule shows its text (a substring of the description, ignoring case and accents), its optional account and amount range, and the category it assigns (FR-31). Rules categorize every new transaction on entry, whatever its source, and fill only an empty category (FR-31). The stored transfer rules show beside them under their own section-heading: each states what it matches and that a matching row with no counterpart becomes an unmatched transfer candidate in Por revisar, never a transfer on the matched text alone (FR-26, FR-30, FR-31). A rule saved from Por revisar or Movimiento arrives here with its text and category prefilled (FR-31; 3.3.7).
3. Apply to existing transactions: a new or edited rule refiles existing transactions only when the owner applies it (FR-31). The result, with its count, appears in a status-line with its Deshacer link (call 4b), and that Deshacer page states its whole count and pages at 50 (A12). Refiling changes only categories, so it never warns and never takes a reconciled mark off (A10).
4. The in-place confirmation of a Claude-entered rule (FR-65; G5, L98): the rule's row carries the status-mark Registrada por Claude and a Confirmar control. The rule is already in effect; confirming records the owner's confirmation in its provenance.

**Components.** page-title, section-heading, list-row, field, control, disclosure, status-mark, status-line, text-link, empty-line, loading-line.

**Actions.** Add, rename, merge, archive a category; create and edit a rule; view and edit a transfer rule; apply a rule to existing transactions; confirm a Claude-entered rule.

**States.** State Patterns, Surface walk, Categorías y reglas.

**FRs and NFRs.** FR-26, FR-30, FR-31, FR-54, FR-55, FR-65; FR-59.

Mock: [key-categorias-reglas.html](mockups/key-categorias-reglas.html)

### Conexiones y registro

**Purpose.** Which Claude clients are connected and with what scopes, and the audit log of every tool call and every write, from which any write can be undone (FR-51, FR-55).

**Release.** Release 1, whole.

**Content, in IA order** (L92; G4, L97).
1. Clients: one client-row per connected client, which is one grant (one completed authorization), named by its display name (Claude or Claude Code; V4; spine AD-16), with its scopes, its connection date, its last use, and the date each scope's grant lapses (FR-51), ordered by connection date, newest first, the order stated in words, under the section-heading Conexiones and the columns Cliente, Permisos, Conectado, Último uso, Vigencia, and Acciones (Composition 1, L173); the result-line above them counts them in words, as in 3 clientes, 2 conectados, 1 revocado. A grant's write scope lapses 30 days after issue and its read scope 90; a client unused for 30 days is disconnected; the owner then reconnects from that client with password and TOTP (NFR-5, NFR-13). A lapsed scope, a disconnected client, and a revoked one read as words on their row, Revocado with its date for the last, saying that reconnecting happens from that client; each keeps its row and its range undo, and only a connected client offers Revocar (A9). Where two rows share a name, the row, the revoke question, and the range undo's preview add the connection date and time (FR-51). While a client is past its write limit, its row says so in words with the Bogotá time writes are accepted again (FR-54, A-13).
2. Scopes and lapse dates sit on each client-row, item 1 (L92 lists them apart; they are the row's content).
3. Revoke: each connected client-row offers Revocar, which asks first in a confirm-dialog named ¿Revocar el acceso de Claude? with one line stating the consequence (call 4a, L61). Revocation takes effect on the client's next call (NFR-5). After it, the row reads Revocado, its status-line says so, and focus moves to the next client-row, or to the list's result-line when none is left (A9, A14).
4. The range undo, started from a client's row, a revoked one's included: the owner enters a date range in that row's disclosure, Deshacer por fechas; the range covers whole Bogotá days with both ends included, submitting it opens the preview list on Deshacer, and Deshacer on that page is its own confirmation (G4; FR-55; Composition 1 and 6, L173, L178). A range in which the client wrote nothing shows the empty-line Ningún registro en estas fechas. and no apply control. It needs no audit log client filter (G4; §9.2 defers that filter).
5. The audit log: one log-entry per tool call, a refused one included (connected client, tool, time, and its validated inputs; a call refused for invalid input shows its code and the input's size only, never its content), and per write from any source, with before and after values (FR-55, A-10), newest first, with its date filter (call 3g; FR-55), under the section-heading Registro and the columns Fecha, Fuente, Herramienta, Entradas, Cambio, and Deshacer (Composition 1, L173). A refused call's Cambio cell shows its refusal code's fixed string (spine AD-6). Times read in 24-hour Bogotá time (V2). Statement text in an entry shows exactly as stored, as data (call 3a; §7.2). A call whose inputs are long states their size in words, as in 5.000 filas, and shows them whole behind a disclosure on the row, paged at 50 (A12). Every write entry offers its undo, which opens Deshacer; a write a job derived (a rate lock or re-lock, an official TRM replacing a manual one, a missed mark, a statement expected item) offers none, since it is never undone on its own (FR-55). The audit log is the owner's alone (NFR-7). The date filter follows the feed's GET form pattern (call 3e), with its result-line and the standalone link Quitar filtros; it covers whole Bogotá days, both ends included. The log pages at 50 and states its full count (A12).

**Components.** page-title, section-heading, client-row, status-mark, control, confirm-dialog, field, filter-form, result-line, log-entry, disclosure, data-table, stacked-row, pagination, status-line, empty-line, loading-line.

**Actions.** Revoke a client; start a range undo for a client; filter the log by date; open a long entry's inputs; undo a logged write.

**States.** State Patterns, Surface walk, Conexiones y registro.

**FRs and NFRs.** FR-20, FR-23, FR-25, FR-48, FR-51, FR-54, FR-55; NFR-5, NFR-7, NFR-13.

Mock: key-conexiones.html, which Deshacer's Mock line links to.

### Deshacer

**Purpose.** Before any undo applies, the owner sees every record it will change, with before and after values; a refused undo says why; a risky one warns (FR-55). It is the page UJ-6 S4 turns on.

**Release.** Release 1, whole.

**Content, in IA order** (L92).
1. The undo preview (undo-preview): every record the undo will change, with before and after values, its whole count stated in words and paged at 50, the apply control naming that count when the count runs past one page (A12); the undo restores only the fields that write changed (FR-55).
   - A line above the table names the write, and the before and after values sit under the columns Antes and Después, which below a `{breakpoint.one}` container stay on each restacked row as visible labels (Composition 6, L178).
   - The page is its own confirmation: its control Deshacer applies it, and no extra dialog opens, warnings included (call 4a, L60).
   - Undoing a write that created a record voids that record whatever later edits changed, and it stays in history (FR-55; PF-14; G-3).
   - Undoing a merge splits it back, and undoing one side of a transfer reverts both (FR-55).
   - Undoing an owner's confirmation or rejection returns the input to waiting, with the previous value in force (FR-65).
   - A range undo lists every record it will change, newest first, lists and skips each single undo the rules refuse, and applies only the listed writes it does not skip (FR-55).
   - Deshacer checks every listed record again as it applies: when one changed since the page loaded, nothing changes and the preview refreshes with a notice naming the change, or shows the refusal when a field no longer holds the write's value (FR-55; A6, A8).
   - When a range undo's preview refreshes because that client wrote since, Revocar sits beside it while the client holds write scope, with its confirm-dialog (call 4a; FR-51).
   - After an applied undo, Back or reload shows it as applied, with its own Deshacer link, never a second apply (A7).
   - An undo is itself a logged write and can be undone (FR-55).
   - Undoing a whole import voids what it posted and keeps those rows skipped (FR-25), returns its matched rows to skipped, and returns the transactions they cleared to uncleared with their own amounts; the preview lists those apart and says so (Late 8, L164). A row the import linked as a transfer side is voided alone, and the counterpart it linked to returns to unlinked, never voided, since the import did not create it (FR-55).
2. Refusals: when a field no longer holds the value that write set, the undo is refused and names the write that changed it; a later write that was itself undone no longer blocks it (FR-55). Undoing a create is refused only while other live records reference the record (transactions on an account; transactions, rules, or budgets in a category; contributions to a goal; fulfilled occurrences of a recurring event; a transfer link a later write made, named by that write), and it names them; later edits never block it, and the owner can archive an account or a category instead (FR-55; G-3, G-4). The refusal is a notice that names its cause, with links to what it names (call 4e).
3. The PRD's warnings, each a notice on this page above Deshacer; where the PRD names a choice, the page's own pair of controls takes Deshacer's place, and no extra dialog opens (call 4a; the page is its own confirmation). Undoing a void when a transaction posted since is a likely duplicate of the restored one offers Deshacer y anular el duplicado (the duplicate's clearing row, if any, then clears the restored one) and Deshacer y conservar ambos (FR-55); its notice lists both records, the restored row and the duplicate that Deshacer y anular el duplicado voids, each with its date, account, source, and amount (Composition 6, L178). Undoing an import match states that the statement row will post as new (FR-55; UJ-6 edge). A range undo's notice states how many writes of that client it undoes (FR-55). An undo that changes a reconciled statement's cleared balance names each statement whose mark comes off until its difference is zero again (FR-29; A10).

After an undo applies, the result appears in a status-line with its own Deshacer link, and focus moves to it (call 4b; A14). A text-link under the result returns to the page the undo started from.

**Components.** page-title, undo-preview, data-table, amount, notice, control (Revocar among them), confirm-dialog, status-line, text-link, pagination, empty-line, loading-line, error-page.

**Actions.** Apply the undo; choose between the PRD's pair of controls where a warning names a choice; follow a refusal to what blocks it; Revocar the client beside a refreshed range undo preview; return to where the undo started.

**States.** State Patterns, Surface walk, Deshacer.

**FRs and NFRs.** FR-25, FR-29, FR-30, FR-51, FR-55, FR-65; R-2; A-10.

Mock: [key-conexiones.html](mockups/key-conexiones.html), which draws Deshacer after Conexiones y registro: the preview, the duplicate warning, and a refusal.

### Configuración

**Purpose.** The owner's settings that belong to no single record, and what the system's own jobs are doing (P2, L100). Per-account values stay on Cuenta, and the budget threshold on Presupuestos (P2).

**Release.** Release 1 sections: Seguridad, Estado del sistema, Tasas, Exportar, the current through limit, and the statement expected allowance, since FR-29's statement expected item reads that allowance from Release 1 on. Release 2 adds Alertas y resumen semanal, which holds the statement expected alert's on or off setting, and Festivos (P2 corrected, L121).

**Content, in IA order** (P2), one section-heading per section. Each section saves through its own Guardar, never on change, so a choice never moves focus or reloads the page (3.2.2).
1. Seguridad (FR-63): Regenerar códigos de respaldo and Mover TOTP, each as FR-63 defines it. Each begins, every time, with a re-authentication step under the section-heading Confirma que eres tú that asks for the current password and a TOTP code: a Contraseña field (autocomplete current-password, with Mostrar) and a Código field (an otp-field, a code from the current authenticator), then Continuar; the change goes through only within 5 minutes of that entry (FR-63; spine AD-16). A wrong password or code changes nothing and says so in one line, and both fields clear, the security exception 3.3.7 allows. Then each asks in a confirm-dialog, since undo cannot restore either (call 4a's criterion; B, L153). New codes show once in a code-list with Copiar; the page that shows them is reached once, and a reload or Back lands on Seguridad without the codes and without making new ones, with one line saying that new codes come from Regenerar códigos de respaldo (A7). After the re-authentication step, a move shows the qr-code with the setup key as mono text and Copiar (A3), then takes one valid code from the new one; the current authenticator stays in force until that code, so a move left halfway changes nothing (FR-1, FR-63); a move whose re-authentication is more than 5 minutes old when the new code arrives changes nothing and starts again at Confirma que eres tú (FR-63; spine AD-16). A completed move ends every other session, and its status-line says so (spine AD-16).
2. Estado del sistema (NFR-11, FR-15, FR-20, FR-48): one list-row per scheduled job in the addendum's job list, each with its last success time; the list is fixed, so it never renders empty. The Release 1 jobs read TRM, Precios de cripto, Recordatorios de pago, Estados de cuenta esperados, Copia de seguridad, Prueba de restauración, Antigüedad de la copia y de la prueba, Conexión con Claude, and Envío de alertas (Composition 1, L173); Release 2 adds Ocurrencias no cumplidas, the daily missed occurrence job (FR-41, A-11; spine AD-34). While the AI connection is switched off, Conexión con Claude reads Conexión desactivada, its own state and never a failure (spine AD-31). A failed job shows its last success time, and a job in use with no success within twice its interval shows as failed (NFR-11). The restore check's last result reads Superada when it passed (Composition 1) and Fallida otherwise, agreeing with Superada (FR-15; A21; L200). Failed alert sends are counted here (FR-48). The last good rate or price still in use shows with its date (FR-20; call 4f), and a date waiting for a manual TRM links to Tasas for it (FR-20). A failed job reads Fallido with the accent dot, the one job state that needs the owner now; a job that is fine shows only its last success time.
3. Tasas (FR-20): when no TRM covers a date 3 days after it, the app offers manual entry of that date's TRM, recorded in the audit log (A-12). Values that use it read manual (call 4f). When the official TRM arrives it replaces the manual one and re-locks, as an audited write, the transactions that used it, flagged in Por revisar (FR-20, R-2).
4. Exportar (FR-15): every existing record type exports as files, the audit log included (addendum §3.8), writing stored values exactly, with a currency code on every amount (FR-15). Exportar lists one download link per record type, each streamed when followed; a download that fails before it starts opens the error-page with No se pudo exportar; nada cambió. and its cause; one cut off mid-stream ends as a failed download in the browser (call 4e); text cells follow FR-15's formula rule.
5. The current through limit, in its own section, Límite de Al día hasta, with the field Límite en días: the age, in days, past which an account's current through date is flagged, 35 by default (A-12; FR-53). Resumen's flag and every compute response read it. The limit and the allowance take two separate sections, never one combined section (Composition 1, L173).
6. The statement expected allowance, in its own section, Estado de cuenta esperado, with the field Plazo en días (Composition 1): the days after a statement's expected closing within which a reconciliation must follow before a statement expected item joins Por revisar, 15 by default, set here from Release 1, while its alert waits for Release 2 (A-12; FR-29; P2 corrected, L121).
7. (Release 2) Alertas y resumen semanal: an on or off setting for the budget and statement expected types only, with a line stating that the eight Release 1 types stay always on (FR-48; NO-3); the weekly digest, off by default, which when on goes out on Monday at 07:00 Bogotá with counts only and a link (FR-49, A-12). Both alert types are on by default (Late 11, L167).
8. (Release 2) Festivos: the owner adds or removes a Colombian public holiday; the change applies to every business-day shift and re-shifts only future occurrences (FR-41, R-9). Until then Release 1 uses the holiday data without overrides (L-7).

**Components.** page-title, section-heading, otp-field, qr-code, code-list, field, checkbox, control, confirm-dialog, list-row, status-mark, freshness-label, text-link, status-line, notice, loading-line.

**Actions.** Re-authenticate, then regenerate the backup codes or move TOTP; Copiar the setup key or the codes; enter a manual TRM; download each record type's file; set the current through limit; set the statement expected allowance. Release 2: turn the two alert types and the digest on or off; add or remove a holiday.

**States.** State Patterns, Surface walk, Configuración.

**FRs and NFRs.** FR-1, FR-15, FR-20, FR-29, FR-48, FR-53, FR-63; Release 2 FR-41, FR-49; NFR-11, NFR-13.

Mock: key-configuracion.html, which the confirm-dialog row in Component Patterns names.

### Presupuestos

**Purpose.** Monthly spending limits per category, how the month is going against them, and how past months went (FR-33, FR-34).

**Release.** Release 2 only; absent from Release 1 navigation (call 2b).

**Content, in IA order** (L93).
1. The meters (call 5e, L73): one meter per budgeted category, in alphabetical order stated in words, so each category keeps its place month to month. Each shows the category's name, an aligned bar, and a figure; the budget's own threshold, 80 percent by default, drawn as a tick; the words carry the state: Cerca del límite at or above the threshold, Excedido por followed by the amount, with the accent dot, only above the limit; a zero limit shows no percent and reads Excedido por once anything is spent (call 4d); the fill never runs past the track; under the breakpoint the bar drops below the name. Progress, carried limits, the month's confirmation, and the alerts follow FR-33, and transfers never count (FR-33, FR-48).
2. Historial (FR-34): each closed month's frozen limit and actual spending per category, month over month, as FR-34 defines them; a data-table with one row per category and one column per closed month, newest first, since call 5 names no chart for it. At 360 the table scrolls inside its own labelled region, under WCAG 1.4.10's data table exception, and the page never scrolls sideways (A18).
3. The budget threshold: the percentage of a limit at which an alert fires, 80 percent by default, set with each category's limit (FR-33; glossary, Threshold; P2).

**Components.** page-title, section-heading, meter, amount, status-mark, field, control, data-table, status-line, empty-line, loading-line.

**Actions.** Set or change a limit and its threshold; confirm the month's carried limits.

**States.** State Patterns, Surface walk, Presupuestos.

**FRs and NFRs.** FR-30 (a merge sums limits), FR-33, FR-34, FR-48.

Mock: [ref-graficos.html](mockups/ref-graficos.html), its Presupuestos section.

### Metas

**Purpose.** Savings goals, how far each has come, and the plan that says whether it arrives on time (FR-35).

**Release.** Release 2 only.

**Content, in IA order** (L93).
1. Goals: one row per goal with its name, target amount and currency (the funding account's by default), target date, funding account (a COP or USD savings account), and an optional repeat interval, which makes the goal a sinking fund, and its progress as a meter (call 5e). Progress and the reached and missed states follow FR-35 and A-7. A goal in another currency shows the TRM date beside its progress, and it reads Alcanzada only while its converted progress covers the target, returning to its plan state with its rate date when it no longer does (FR-35; PF-11). A sinking fund starts its next cycle when its target date passes and carries its remainder into it (FR-35). The owner or Claude creates a goal (FR-35). Marking a transfer as a contribution or a goal withdrawal (FR-54) is a control on that transfer's Movimiento, a Release 2 addition (B, L153).
2. The goal plan (FR-35), under the section-heading Plan de la meta (L192): for each goal, the monthly contribution needed (rounded up to the peso or the cent, NFR-1), whether the planned contributions by the target date cover the rest, and any month where a planned contribution would take its source account below its cash buffer; each month is a plan-line, and the plan names what the forecast leaves out beside its confidence (FR-35, FR-44). Planned contributions are recurring events, so they also appear on Recurrentes and in Proyección (FR-35, FR-41).

**Components.** page-title, section-heading, list-row, meter, amount, status-mark, freshness-label, plan-line, field, control, status-line, empty-line, loading-line.

**Actions.** Create and edit a goal; open its planned contributions on Recurrentes.

**States.** State Patterns, Surface walk, Metas.

**FRs and NFRs.** FR-35, FR-41, FR-44, FR-54; NFR-1.

Mock: [ref-graficos.html](mockups/ref-graficos.html), its Metas section.

### Deudas

**Purpose.** This month's payment plan, the payoff comparison, and the payment scenarios, all computed by the app (FR-38 to FR-40). Claude reasons, the app computes: nothing here carries a recommendation (C, L108; FR-38).

**Release.** Release 2 only. Release 1's debt record keeping lives on Cuenta, and its debt summary on Resumen.

**Content, in IA order** (L93).
1. The payment plan (FR-39), under the section-heading Plan de pagos (L192): one plan-line per payment due this month, in the order FR-39 places them (minimum payments first, then the monthly extra by the payoff method), each with its payment due date, its debt's balance as Deuda and a positive figure (L192), and, in words, the rule that placed it and each flag FR-39 defines: a buffer breach; extra held back, with its first breach day and cause; a shortfall; due before the next income event; no income event in the horizon; and paid (FR-39). A card and its linked USD card account with one combined minimum share one line (FR-39). A line above the plan states the total debt and the month's total of minimum payments, the two figures UJ-4 S5 reads. The owner, or Claude, sets the monthly extra, its paying account, and the payoff method, the method a `checkbox, radio` choice (FR-54).
2. Comparación (FR-38): for a monthly amount the owner types (no slider, G3) and submits with Comparar (L192), avalanche and snowball side by side as two value columns of one data-table, one row per figure, which at 360 keeps its columns and scrolls inside its own labelled region as a matrix (A18; L192), with what FR-38 requires stated in words: what each method optimizes (avalanche pays the least interest; snowball closes small debts first), the interest difference, each one's saving against the minimum payments, and that it counts only today's debt. Neither carries a recommended or a wrong label. An amount below the sum of the minimum payments is refused, naming how much it falls short; a schedule that never pays off says so (FR-38).
3. Escenarios (FR-40): the scenario-form compares the minimum with paying more, typed and run with Calcular (L192), each option of FR-40 a `checkbox, radio` choice: a monthly extra or a one-off amount, one debt or all, and, for a loan or the mortgage, a term reduction or an installment reduction. Each option shows the figures FR-40 lists, including the paying account's lowest forecast balance with that day's confidence and what the forecast leaves out, and flags the first day below its cash buffer (FR-40). A chosen option is saved as the monthly extra with Guardar como extra mensual, or a one-off as a planned event (FR-40, FR-41; L192). A saved option plans; no control here pays or moves money (PRD §8).

**Components.** page-title, section-heading, plan-line, amount, status-mark, freshness-label, scenario-form, field, `checkbox, radio`, control, data-table, notice, status-line, empty-line, loading-line.

**Actions.** Set the monthly extra, its paying account, and the payoff method; compare methods for an amount; run and save a scenario.

**States.** State Patterns, Surface walk, Deudas.

**FRs and NFRs.** FR-36, FR-37, FR-38, FR-39, FR-40, FR-41, FR-43, FR-44, FR-54.

Mock: [ref-graficos.html](mockups/ref-graficos.html), its Deudas section.

### Recurrentes

**Purpose.** What repeats or is planned: income, expenses, payment dues, planned contributions, their dated occurrences, subscriptions, and, once detection starts, proposals (FR-41, FR-42).

**Release.** Release 2 only. Subscription detection is gated: it starts once the ledger holds six months of card and account history (FR-42; §9.3).

**Content, in IA order** (L93).
1. Events (FR-41): each recurring event with the fields FR-41 lists (direction, amount, account or accounts, start date, optional end date, frequency, and business-day shift), and each planned event, a one-off with an amount, an account (both accounts for a one-off transfer), and a date. A payment due event derives from its liability's terms, so it shows here read only, its terms edited on its Cuenta (FR-41, FR-18).
2. Occurrences (FR-41): each event's dated occurrences, open, fulfilled (within A-11's tolerances, paid in the plan, its payment due alerts silenced), or missed once its date passes unfulfilled, never projected into the past, as FR-41 defines them. One occurrence of any event, a payment due event's included, can be changed or skipped (FR-41). A payment below the minimum is a short payment (FR-37).
3. Subscriptions (FR-42): each a recurring expense event, showing its merchant, amount, currency, frequency, next expected charge, and yearly cost in COP. Only the owner flags one as unwanted, and the app never does so on its own. The owner or Claude adds a subscription, yearly ones included, since six months of history cannot reveal them (FR-42).
4. Proposals (FR-42, once detection starts): each proposal shows the charges and intervals behind it, and the owner or Claude confirms or dismisses it. Before detection starts, this part is omitted (call 4d).

**Components.** page-title, section-heading, list-row, data-table, amount, status-mark, field, control, status-line, empty-line, loading-line.

**Actions.** Create and edit an event or a planned event; change or skip one occurrence; add a subscription; flag one unwanted; confirm or dismiss a proposal.

**States.** State Patterns, Surface walk, Recurrentes.

**FRs and NFRs.** FR-36, FR-37, FR-41, FR-42; A-11.

Mock: none; this section is the reference (Mock coverage, L172).

### Proyección

**Purpose.** The projected daily balance of each account and of the total in COP for the next 90 days, with how sure each day is (FR-44; call 5b, L70).

**Release.** Release 2 only.

**Content, in IA order** (L93; call 5b).
1. In words, above the charts: the lowest balances (per asset account against its own cash buffer, the total apart), their confidence, and the Fuera de la proyección list of what the forecast leaves out, unestimated categories included as their own state, separate from low confidence (FR-44; call 5b); with nothing left out it reads Fuera de la proyección: nada. (L192).
2. The total in COP over 90 days as a dashed accent line (projected) from a labelled Hoy marker, its lowest point labelled, USD at the latest TRM with its date (call 5b; FR-44), on an axis that spans the total's own range, 26 to 34 million COP in Mariana's ledger (L192).
3. Small multiples below, one per asset account, on one shared scale from zero (L192), each with its Colchón reference line, the days below it hatched, and the first such day named (call 5b; FR-44). An account with no cash buffer set shows Colchón COP 0, the PRD's zero when unset (FR-43; L192). A crypto account's panel holds its value at the latest price, flat while no event moves it, and that value counts in the total, as Mariana's Cripto does (L192).
4. A confidence-strip under each axis: one cell per day whose height reads alta, media, or baja (call 5b). A day's confidence is the lowest level of any input feeding that account's balance from today through that day, or alta when no ranked input feeds it (FR-44; PRD memlog L133).

Each chart follows call 5a: a sentence above states its headline and is its accessible name; Ver como tabla sits below it and opens its chart-table; the crosshair snaps to the day, and one readout lists every series, value first, with the day's confidence and the recurring events and estimates that move it (FR-44), which the chart-table holds in its Eventos y estimaciones column (L192). The readout enhances and never gates: the table holds everything it shows (call 5, L68), and the readout follows Interaction Primitives, Charts, for keyboard, pointer, tap, and Escape. The per-day positions sit too close to meet 2.5.8 on their own, so Ver como tabla is their equivalent (Accessibility Floor). Under the breakpoint the charts take their narrow forms (Responsive & Platform).

**Components.** page-title, line-chart, small-multiples, confidence-strip, chart-table, amount, freshness-label, loading-line, empty-line.

**Actions.** Open a chart's table view; move the readout by pointer, tap, or keyboard.

**States.** State Patterns, Surface walk, Proyección.

**FRs and NFRs.** FR-35, FR-39, FR-41, FR-43, FR-44.

Mock: [ref-graficos.html](mockups/ref-graficos.html), its Proyección section.

### Informe de gastos

**Purpose.** Spending by category for a chosen period against the period before, and income against spending per month (FR-47; call 5d, L72).

**Release.** Release 2 only. Release 1's spending by category is Movimientos' Por categoría view (P1).

**Content, in IA order** (L93; call 5d), after the period control in one row above: a filter-form with the date range first, any presets a `control, chooser` inside it, and the comparison period named in words (a calendar month compares with the previous calendar month, and any other range with the same number of days just before it; FR-47).
1. Ranked categories: ranked-bars, ranked by amount and stated in words, the chosen period a bar and the previous period a tick on the same row, the change in sign and words at the row's end. Each category name links to Movimientos filtered by that category and period, so the drill-down reuses the feed (call 5d). Uncategorized spending is its own row, Sin categoría, and a credit in a spending category nets against that category's spending, each row showing the net figure, as on Por categoría (Late 6, L162).
2. Income against spending per month: paired-columns, spending filled and income outlined, with a legend keyed by fill and outline (call 5d). Below a `{breakpoint.one}` container the chart shows the last three of its six months, while its chart-table holds all six (L192).

Transfers never count as spending or income, and the report says so beside the charts (FR-47; A11). Each chart follows call 5a (headline sentence, Ver como tabla, readout) and Interaction Primitives, Charts.

**Components.** page-title, filter-form, `control, chooser`, ranked-bars, paired-columns, chart-table, amount, text-link, loading-line, empty-line.

**Actions.** Choose the period; open a category's transactions; open a chart's table view.

**States.** State Patterns, Surface walk, Informe de gastos.

**FRs and NFRs.** FR-24 (the drill-down), FR-47.

Mock: [ref-graficos.html](mockups/ref-graficos.html), its Informe de gastos section.

## Voice and Tone

Microcopy. Visual voice (type, case set by the stylesheet) lives in DESIGN.md.

- **V1, address** (L104): tú, as in Aún no tienes cuentas. Controls are infinitives: Guardar, Anular.
- **V2, dates and times** (L105): dd/mm/aaaa everywhere, in tabular figures; 24-hour time, as in the audit log (21:00); a percentage takes a space before its sign (82 %). Every shown time is Bogotá time, whatever the device's zone, and a date filter or range covers whole Bogotá days, both ends included (NFR-2).
- **V3, tone** (L106): plain and exact. The number first, then its date or its source. No exclamation marks, no praise, no blame. An error names the cause and the fix. Colombian terms per FR-62 (cuota, fecha de corte, fecha límite de pago, TRM, EA) plus Saldo, Deuda, Patrimonio neto, Colchón, Estado de cuenta, Pago mínimo, Conciliada.
- **V4, source labels** (L107): Manual; the connected client's display name, Claude or Claude Code (Screen strings, Client display names; spine AD-16); Importación; Servidor, for the provisioning and TOTP recovery commands run on the host (spine AD-3).
- **Honesty over completeness** (A11; PRD §2.1; FR-57). Every computed figure names what it leaves out, in words beside it; an estimate reads as an estimate; a figure the app cannot compute is not shown. This is the app's counterpart of the tool descriptions that say what each tool does not cover.
- **Case** (call 3a, L52): sentence case for all prose; uppercase only for structural labels (nav, group labels, column headers, controls), set by the stylesheet and never typed into the string; stored text, such as an all-caps statement description, shows exactly as stored.
- **Punctuation** (FR-62; L13, L27): no em dash, no en dash used as a dash, and no double hyphen in any string, a recorded deviation from the contract's typography rule (L13), and no emoji anywhere (L27); a comma, a colon, parentheses, a middle dot, or two sentences instead. Negative amounts take the true minus sign; every sign follows Money display, The sign rule.
- **Advice** (C, L108): Claude reasons, the app computes. The app states figures and the rule that produced them, and never labels an option recommended, best, or wrong (FR-38).

| Do | Don't |
|---|---|
| Aún no tienes cuentas | No hay cuentas disponibles. ¡Crea una ahora! |
| −COP 48.000 | A hyphen for the minus, a bare $, or 48.000 in a red colour |
| Deuda total COP 23.400.000 (Mariana's debt, UJ-4 S5) | −COP 23.400.000 anywhere but the net worth sum |
| Movimiento anulado. Deshacer, the second a link to that write's Deshacer page | A toast reading ¡Listo!, or an instant undo |
| No se guardó; nada cambió. | Ocurrió un error inesperado |
| ¿Revocar el acceso de Claude? with Cancelar and Revocar | ¿Estás seguro? with Sí and No |
| 82 % · 21:00 · 27/11/2026 | 82% · 9:00 p. m. · 27 nov |
| Cargando, one line where the content will appear | A spinner, a skeleton, or a progress bar |
| Avalancha paga menos intereses; bola de nieve cierra primero las deudas pequeñas | A Recomendado label on either method |

### Fixed strings

Every string the memlog fixes. Spelled exactly as here.

| Kind | Strings | Source |
|---|---|---|
| Shell | Cuatro Finance (wordmark) · Saltar al contenido · Menú · Cerrar · Salir | calls 2c, 2e, 6a, 7b, 7c |
| Nav groups | Día a día · Planear · Control | call 2b |
| Nav labels | Resumen · Por revisar · Movimientos · Cuentas · Importar · Alertas · Presupuestos · Metas · Deudas · Recurrentes · Proyección · Informe de gastos · Categorías y reglas · Conexiones y registro · Configuración | call 2b; IA (L89) |
| Controls | Filtrar · Filtros · Anterior · Siguiente · Elegir archivo · Mostrar · Copiar · Cancelar · Deshacer (on its own page) · Confirmar · Guardar · Anular · Revocar · Ver como tabla · Nuevo movimiento · No autorizar · Seguir conectado · Deshacer por fechas (the range undo's disclosure on a client's row) · Registrar como nuevo (posting a listed row, or a matched void's row, as new) · Comparar · Calcular · Guardar como extra mensual | calls 3e, 3f, 4a, 4b, 5a, 6a; V1; G5; IA; A2; A4; Composition 1 (L173); the last three, L192 |
| Links | Quitar filtros · Deshacer (in a status-line, to that write's Deshacer page) · Por categoría · Lista (Movimientos' two views) | calls 3e, 4b; P1; F-10 fix, L127; Lista, Composition 8 (L180) |
| Feed columns | Fecha · Descripción · Cuenta · Categoría · Fuente · Monto | call 3c |
| Other table columns | Cuentas: Cuenta · Tipo · Al día · Posición. Por revisar: Tipo · Descripción · Monto, then the resolutions. Conexiones: Cliente · Permisos · Conectado · Último uso · Vigencia · Acciones. Registro, and a Movimiento's Historial de cambios: Fecha · Fuente · Herramienta · Entradas · Cambio · Deshacer. The import preview: Fecha · Descripción · Categoría · Monto, plus Acción on a group whose rows can still post. Por categoría's total column: Gasto. Deshacer's preview: Antes · Después. Proyección's chart-table: Eventos y estimaciones | Composition 1 (L173); Gasto, Composition 8 (L180); Antes and Después, Composition 6 (L178); Eventos y estimaciones, L192 |
| Account types | Cuenta de ahorros · Cuenta cripto · Tarjeta de crédito · Crédito · Crédito hipotecario | Composition 1 (L173) |
| Groups and sections | Activos · Deudas · Archivadas · Patrimonio neto · Historia del patrimonio · Historial · Comparación · Escenarios · Seguridad · Estado del sistema · Tasas · Exportar · Alertas y resumen semanal · Festivos · Condiciones · Compras en cuotas · Estados de cuenta · Historial de cambios · Límite de Al día hasta · Estado de cuenta esperado (Configuración's limit and allowance, two sections) · Plan de pagos · Plan de la meta (the plans' section headings) | calls 1b, 5c; IA (L89, L93); P2; F-9 ruling, L124; Composition 1 (L173); the plans, L192 |
| Field labels | Deuda al cierre (a liability's closing balance) · Cuenta que paga · Cuenta destino (a transfer's second account) · Monto destino (the destination amount, shown only when the two currencies differ) | Composition 1 (L173); Cuenta destino, Composition 8 (L180) |
| Filter values | Sin anulados · Con anulados (the status filter) | Composition 1 (L173) |
| Jobs, Estado del sistema | TRM · Precios de cripto · Recordatorios de pago · Estados de cuenta esperados · Copia de seguridad · Prueba de restauración · Antigüedad de la copia y de la prueba · Conexión con Claude · Envío de alertas (the Release 1 jobs) | Composition 1 (L173) |
| Iniciar sesión | Código de verificación · Configura tu autenticador · Tus códigos de respaldo (the step headings) · Solo se muestran una vez. (with the backup codes) · Códigos copiados. (the status-line after Copiar) · Código QR para tu aplicación de autenticación (the qr-code's text name) · El código de tu aplicación de autenticación (the setup code field's hint) | Composition 2 (L174); the step headings and the hint, Composition 1 (L173) |
| Import groups | Nuevos · Coincidencias · Cuotas posteriores · Lado de transferencia · Posibles duplicados · Duplicados · Antes de la apertura | G2 |
| Positions and kinds | Saldo · Deuda · Saldo a favor · Sobregiro · Transferencia | calls 1a, 1b; Late 3 |
| State words | Anulado (a movimiento) · Archivada (an account or a category) · Revocado (a client) · Registrada por Claude · Cerca del límite · Excedido por (plus the amount) · Conciliada · Superada (a restore check that passed) · Fallida (a restore check that failed) | calls 4b, 5e; G5; V3; A9; A21; Composition 1 (L173); Fallida, L200 |
| Freshness words | provisional · manual · desactualizado · Al día hasta (plus the date) · hace más de (the limit) días | call 4f; A20 |
| Loading word | Cargando | call 4c |
| Empty line | Aún no tienes cuentas | V1; call 4d |
| Error | No se guardó; nada cambió. | call 4e |
| Patterns | ¿Revocar el acceso de Claude? (a confirmation's name: a question with the verb) · Movimiento anulado. Deshacer (a status-line) · 312 movimientos, cuenta Ahorros principal, desde 01/11/2026 (a result-line) · 1 a 50 de 312 (a pagination position) · Filtros (1 activo) (Filtros with its count of active filters) · 30 movimientos registrados, 3 confirmados por el extracto, 2 en Por revisar. Deshacer (an import's result) · XYZ 0,0125 (a crypto quantity, its code first) | calls 4a, 4b, 3e, 3f; Composition 1 (L173); the import result, Composition 7 (L179); the crypto quantity, Composition 5 (L177) |
| Chart words | Hoy · Colchón · Fuera de la proyección · Fuera de la proyección: nada. (nothing left out) · alta · media · baja · 12 meses · Todo | calls 5b, 5c; the empty list, L192 |
| Source labels | Manual · Claude · Claude Code · Importación · Servidor; Claude as the Fuente filter's value for every client | V4; PRD §2.3; FR-24, FR-55 |
| Terms | cuota · fecha de corte · fecha límite de pago · TRM · EA · Estado de cuenta · Pago mínimo | FR-62; V3 |

### Screen strings

Adopted at triage (B, L153), plus the strings the key-screen mocks draw where they follow a spine section or a ruling, each with its source beside it; V1 to V4 govern how they are written. Every figure and account ending here is Mariana's, fictional (PRD §2.3; A5).

| Where | Strings |
|---|---|
| Shell, the idle warning | Tu sesión se cerrará en 2 minutos por inactividad. (the dialog's name, no countdown) · Lo que no hayas guardado se perderá. · Seguir conectado · Salir |
| Iniciar sesión | Correo · Contraseña · Código (hint above: El código de tu aplicación de autenticación o un código de respaldo) · Iniciar sesión (submit) · Verificar · Activar · Ir a Resumen · Clave de configuración (the setup key's label) · Claude quiere conectarse a Cuatro Finance. Inicia sesión para continuar. · Demasiados intentos. Intenta de nuevo en 15 minutos. · Tu sesión terminó. Inicia sesión de nuevo. · Correo o contraseña incorrectos. · Los códigos de respaldo se muestran una sola vez. Para tener nuevos, usa Regenerar códigos de respaldo en Configuración. |
| Autorizar acceso | Claude pide acceso a tus datos de Cuatro Finance. · Permitir lectura · Permitir lectura y escritura · No autorizar · No autorizaste el acceso de Claude. · Este cliente no puede conectarse a Cuatro Finance. · Esta solicitud ya no está activa. Conéctate de nuevo desde Claude. (the request's display name) |
| Client display names | Claude (the hosted client, shared by claude.ai web, Claude Desktop, Claude's phone apps, and Cowork) · Claude Code (the app's two-entry allowlist, never fetched text; V4; FR-51; spine AD-16) · Claude, conectado el 20/11/2026 a las 21:40 (two connected clients with one name, told apart by connection date and 24-hour Bogotá time) |
| Resumen | Crea la primera en Cuentas · Deuda total · Pagos mínimos (the total of the minimum payments, Composition 3) · 4 por revisar · 0 por revisar · TRM del 27/11/2026 · precio del 26/11/2026 · último movimiento 20/11/2026 (beside Al día hasta) · Último movimiento 15/11/2026 (standing alone, Late 2) · Al día hasta 12/10/2026, hace más de 35 días · No incluye la cuenta cripto: aún no tiene precio. |
| Cuentas and Cuenta | Nueva cuenta · termina en 4321 (Mariana's made-up ending) · 1,81 % mensual (beside an EA rate) · Diferencia · Pendientes · Ingresado por · Confirmado por · Pendiente de confirmar · Archivar · Eliminar · ¿Eliminar la cuenta Ahorros principal? · Cuenta Ahorros principal eliminada. · La fecha de cierre debe ser posterior al 31/10/2026. · Ya hay un estado de cuenta esperando tu confirmación. |
| Ordered lists (the fixed order stated in words) | Más recientes primero · Más antiguos primero · Por grupo y por nombre · En el orden en que se aplican · Por orden alfabético · Por fecha límite de pago · Por monto, de mayor a menor |
| Empty lines | Aún no tienes movimientos. · No hay nada por revisar. · Aún no hay alertas. · Aún no hay clientes conectados. · Ningún registro en estas fechas. · Aún no tienes presupuestos. · Aún no tienes metas. · Aún no tienes eventos recurrentes. · Sin gastos en este periodo. |
| Movimientos | Débito · Crédito · Sin categoría (the filter value) · ¿Guardar de todos modos? · La fecha es igual o anterior a la apertura de la cuenta (01/11/2026). · Movimiento guardado. Deshacer · ¿Registrar la fila del estado de cuenta como movimiento nuevo? (the void of a matched transaction, with Registrar como nuevo and Mantener omitida) · Guardar regla · Marcar como reversión · Transferencia a Tarjeta 1 · Transferencia desde Ahorros principal (a transfer's two sides in the Categoría cell, call 1a) · Regla · Fuente (Movimiento's section headings) · Algunos movimientos cambiaron de lugar; vuelve a la primera página para verlos. (the result-line notice when rows moved during a pass through the pages, spine AD-12; any other list paged by its sort key says the same of its own records) · Release 2: Marcar como aporte · Marcar como retiro · Meta · Aporte a Portátil nuevo · Retiro de Portátil nuevo (a marked transfer, on Mariana's goal from UJ-8) · División del pago · Intereses · Cargos |
| Importar | Archivo · Columnas · Vista previa · Confirmación (the step headings) · Suelta el archivo aquí o elige uno. Se lee en cuanto lo eliges. · 41 filas: 29 nuevos, 3 coincidencias, 1 lado de transferencia, 2 posibles duplicados y 6 duplicados. · Confirmar importación · Descartar · Confirmada por Claude el 27/11/2026 a las 21:04 · Suelta un solo archivo. · El archivo no tiene filas. |
| Por revisar | The titles and resolution labels in the Por revisar table · Guardar regla · Resuelto por Claude a las 21:04 · Confirmar deja el movimiento en −COP 45.900, el monto de la fila. (a near amount match's line, the fixture change, L182 to L183) |
| Categorías y reglas | Renombrar · Combinar · Archivar · Nueva categoría · Editar · Aplicar a movimientos existentes · Nueva regla (controls, V1) · Reglas de transferencia (the stored transfer rules' heading) · categoría Domicilios · cuenta Tarjeta 2 · de COP 20.000 a COP 80.000 (a rule's conditions, in the result-line's wording) |
| Alertas and Configuración | Tipo · Fecha · Hora · Detalle (the alert list's columns) · Pago próximo · Nuevo cliente conectado · Copia de seguridad fallida · Prueba de restauración fallida · Intentos fallidos repetidos · Límite de escrituras alcanzado · Conexión revocada por seguridad · Recuperación de acceso desde el servidor · Espacio de copias casi lleno (the Release 1 alert types) · Umbral de presupuesto alcanzado · Límite de presupuesto alcanzado · Estado de cuenta esperado (the Release 2 alert types) · Escrituras de Claude (the daily counts' heading, Composition 9) · Hoy, 27/11/2026 · 2 movimientos registrados hasta ahora (today's row, Late 9) · 1 envío fallido (the failed sends line) · Envío fallido · Fallido · Regenerar códigos de respaldo · Mover TOTP · Confirma que eres tú (the re-authentication step's heading) · Contraseña · Código (hint above: El código de tu aplicación de autenticación) · Continuar · Contraseña o código incorrectos. (a refused re-authentication) · ¿Regenerar los códigos de respaldo? · Los códigos actuales dejarán de funcionar. · Regenerar · ¿Mover TOTP a otra aplicación? · Los códigos de la aplicación actual dejarán de funcionar. · Mover (each dialog's action, call 4a) · La nueva aplicación ya está activa; los códigos de la anterior dejaron de funcionar y se cerraron las demás sesiones. (the status-line after a move, spine AD-16) · Conexión desactivada (Conexión con Claude's row while the AI connection is switched off, spine AD-31) · Límite en días · Plazo en días (the limit's and the allowance's fields) · Movimientos · Cuentas · Registro (examples of Exportar's download links, one per record type, each named by its record type as the screens name it, the audit log as Registro) · No se pudo exportar; nada cambió. |
| Conexiones y registro | 3 clientes, 2 conectados, 1 revocado (the clients' result-line) · Lectura vence el 18/02/2027 · Escritura vence el 20/12/2026 (a scope's lapse date) · Revocado el 23/11/2026 · Para volver a usarlo, conéctate de nuevo desde Claude. (the row's display name) · Límite de escrituras alcanzado. Acepta escrituras de nuevo a las 22:00. · 5.000 filas · Entrada no válida: 312 bytes; su contenido no se guarda. (a call refused for invalid input, its Entradas cell; FR-55) |
| Deshacer | Escritura de Claude del 26/11/2026 a las 19:42: registró Taxi. (the line naming the write) · Deshacerla cambia 1 movimiento: queda anulado y sigue en el historial. (its count in words) · Deshacer y anular el duplicado · Deshacer y conservar ambos · La fila del estado de cuenta se registrará como movimiento nuevo. |
| Deudas and Metas | Avalancha · Bola de nieve · Sin pago total · Solo cuenta la deuda de hoy, sin compras nuevas. · Retenido por el colchón · Faltante · Antes del próximo ingreso · Sin ingreso en el horizonte · Pagado · En camino · Fuera de camino · Alcanzada · No alcanzada |
| Recurrentes | Pendiente · Cumplida · Omitida · No cumplida · No deseada |
| Error page | Página no encontrada · Revisa la dirección o usa la navegación. |
| R-13 and field refusals | Tiene más decimales de los que admite COP. (the code in force: COP, USD, or the crypto asset's) · Cada grupo de miles lleva tres dígitos. · El separador ' no se acepta. · El punto no marca decimales; usa la coma. · Esa fecha no existe. · La tasa debe estar entre 0 y 100 % EA. · El monto supera 99.999.999.999,99. · El mínimo del rango supera el máximo. · Los intereses y cargos superan el pago de (the payment's amount). · Supera la cantidad que tienes, XYZ 0,0125. (the code first, Composition 5) |

## Component Patterns

Behavioral. Visual specs live in DESIGN.md under each component's name. "Replaces" names what the component takes over from today's UI, where anything; it decides nothing, and it stays empty for every security component.

### Shell and navigation

| Component | Use | Behavioral rules | Replaces |
|---|---|---|---|
| app-header | Every screen | Sticky at `{layer.sticky}` and never hides on scroll (portfolio EXPERIENCE.md L415 to 416). Wordmark left; the right group is Salir alone in both releases (call 7b); a later help mechanism takes a fixed slot before Salir (L50). On Iniciar sesión: the wordmark only; on Autorizar acceso: the wordmark and Salir (call 2f amended, L122). Under the breakpoint: the wordmark and Menú (call 2c). It may wrap to two rows at 200 percent text, so `scroll-padding-top` is measured from its rendered height, never computed from tokens, and focus is never hidden under it (call 2e; Notes for the architecture step) | No header today |
| wordmark | Every screen | Signed in, a link to Resumen whose accessible name is its text; signed out, plain text (call 7c) | The product name in the sidebar |
| sidebar-nav | Signed-in screens at `{breakpoint.one}` and up | Sticky below the header, beside the content and never over it; lists every destination the current release ships, in its named groups (calls 2a, 2b). A nav landmark; its links stay in the Tab order, with no menu roles and no arrow-key handling (ui-components/navbar.md). When it scrolls inside itself, it contains its overscroll and its inline padding leaves the focus ring's 5px clear | The fixed full-height sidebar with links to missing pages |
| nav-link | sidebar-nav, menu-dialog | A row at least `{spacing.tap}` tall. The current page carries the `{stroke.emphasis}` `{colors.accent}` underline plus `aria-current="page"`; on a detail screen the parent's link carries the same underline with `aria-current="true"`, since "page" would misstate the address (Information Architecture, Detail screens); hover recolours the existing hairline and never adds one (call 2a). Por revisar shows its count after its label, inside the link's accessible name, so Label in Name holds (call 6b) | The violet-ground active link |
| group-label | sidebar-nav, menu-dialog | Names a nav group and is never a control or a link; never accent (call 2a). Each group is a list named by its label | None |
| menu-dialog | Signed-in screens under the breakpoint | A native modal dialog named Menú, opened by Menú: Cerrar first and focused on open, then the same groups, then Salir; the panel scrolls inside itself; no swipe; choosing a destination navigates and closes it; Escape closes it and returns focus to Menú (call 2c). It fills the dynamic viewport (inset 0 with the platform's maximum sizes removed, or `100dvh`, never `100vh`), so Salir at its end stays reachable under a phone's toolbar; it and its backdrop take `overscroll-behavior: contain` as progressive enhancement, so its end never scrolls the page behind; Cerrar sticks to the top of the panel's own scroll, at that top's inline end, where Menú sits in the header, one tap away at any position, so one spot opens and closes the menu (ui-behaviors/prevent-page-scroll-under-modal-dialog.md, overscroll-behavior Limited availability; L193). The panel's own scroll takes `scroll-padding-top` equal to the rendered height of that sticky top, measured rather than computed from tokens, since it grows at 200 percent text, so a focused link never sits under Cerrar (2.4.11). No light dismiss, as with the confirm-dialog. Inertness, Escape, and focus return come from the platform (L51; ui-components/dialog.md, Rule 1; ui-components/navigation-drawer.md, inert Widely available since 2023-04-11). Mock: [key-menu.html](mockups/key-menu.html) | No narrow menu today |
| skip-link | Every screen | Saltar al contenido is the first tab stop on every screen (call 2e); revealed on focus at `{layer.tooltip}`; moves focus to the main landmark, which takes focus (portfolio EXPERIENCE.md L422, L737) | None |

### Page structure

| Component | Use | Behavioral rules | Replaces |
|---|---|---|---|
| page-title | Every screen | The one h1 (NFR-3). Never set as the display line (call 3a) | Ad hoc page titles |
| headline-figure | Resumen (Release 1) | At most one per page, only for the page's single headline figure, never for a title (call 3a); printed under Money display's rule for totals; its freshness-label follows it | The colour-coded headline amount |
| section-heading | Any screen with sections; each step of Iniciar sesión and Importar | Heading levels never skip; a section with nothing to show is omitted, heading and all (call 4d). A step's heading names it and takes focus when the step changes (A14) | Card titles |

### Money and state

| Component | Use | Behavioral rules | Replaces |
|---|---|---|---|
| amount | Every money value | Signed and formatted by Money display (the sign rule for transactions, Positions for accounts and totals); tabular figures; right aligned in tables; never colour (calls 1a, 1b) | CurrencyDisplay's green, red, and muted coding |
| freshness-label | After every converted value; each account's current through date | The rate or price date in secondary text right after the value; the words provisional, manual, desactualizado, each with its structure (State vocabularies; F-9 ruling, L124); Al día hasta and the date, adding hace más de and the limit in days with the accent dot past the limit (call 4f; A20); the newest capture date shown with it counts only what the owner or Claude captured, so an import never moves it (Composition 5, L177). Not interactive | The sync dot and relative sync time |
| status-mark | A state vocabulary of four values or fewer | The word is always printed; at most four values per vocabulary, told apart by the 4px square dot, a solid or dashed border, or the border's presence; at most one value earns accent, the one that means "needs you now"; never colour, never opacity; not interactive (call 1e). A type with more than four values (an alert type, a review item type) prints as a word with no mark (A1). The dot is drawn in CSS, never a glyph (call 6c), and carries one visually hidden phrase, requiere atención, the same wherever it appears | AccountBadge's coloured pills |
| count | Por revisar's nav label, Resumen, result-lines, preview-groups | A real count in tabular figures, never rounded (portfolio EXPERIENCE.md L288). The nav count renders only while the queue holds items; Resumen shows the count, zero included (FR-32, FR-45) | The account count line |

### Data

| Component | Use | Behavioral rules | Replaces |
|---|---|---|---|
| data-table | Multi-column tables at the wide layout (feed, audit log, preview, schedules, histories) | A semantic table. One fixed order stated in words above it; no sort controls (call 3d). Rows at least `{spacing.tap}` tall, padded as DESIGN.md, Components, data-table sets them; column headers stay visible under the sticky header, with scroll padding covering both (call 3c). Where a row has one link, the whole row is its target. Hover and focus within take an opaque `{colors.bg-raised}` ground, the row's only hover signal, with no lift, scale, alpha, or width change (call 3b). Nothing truncates; long text wraps, unbroken stored text included (Accessibility Floor, Text at 200 percent). Each table is named by its section-heading or a caption, and the cell that identifies a row (the description, the client's name, the entry's date and time, the account's name, the item's subject) is its row header, kept in the stacked form; a repeated control keeps its visible name and takes `aria-describedby` pointing at that row header, and a field inside a row is labelled by its column header and its row header. Below a `{breakpoint.one}` container it restacks as stacked-row, with every cell's column name still exposed to assistive technology (L59; ui-atoms/responsive-table.md, which states no Baseline). A matrix (Historial, Deudas' Comparación, a chart-table) does not restack: at 360 it scrolls on the inline axis inside its own labelled region, its first column sticky, under WCAG 1.4.10's data table exception, and the page never scrolls sideways (A18) | Date-grouped transaction lists |
| stacked-row | The narrow form of a data-table row | Two lines: the row's name and its signed amount, then the other cells in secondary text (call 3c); same DOM as the table row; the middle dots between cells take empty alternative text, so they are not read; keeps the row rule call 3b keeps for narrow rows, so hover only recolours the link's underline (call 3b) | TransactionRow and its placeholder icon |
| list-row | Every other list | A row with a separator, never a card, at every width (call 3a). Hover recolours the link's underline only (RESTYLE-SPEC L314 to 315). Wholly clickable only when it has one destination (RESTYLE-SPEC L310 to 311) | Cards, tiles, and grouped lists |
| filter-form | Movimientos, the audit log, Informe de gastos | One GET form with Filtrar; Enter submits from any field but a textarea, and Enter on a select submits by script; the filters live in the address, so Back, reload, and a shared address keep them (call 3e; 3.3.7). Each range sits in a fieldset whose legend names it, and every filter field declares `enterkeyhint="search"` (Interaction Primitives, Forms). Under the breakpoint it folds behind the Filtros disclosure, which says how many filters are active, as in Filtros (1 activo), and the result page renders it closed, with the result-line right below it (call 3e; Composition 1, L173) | None |
| result-line | Under every filter-form; above each list a write can shrink (Por revisar, the clients) | States the result count and the active filters in words, followed by the standalone link Quitar filtros at the tap floor; one `role="status"` element, already in the page and empty before its text arrives, announces the count once per change (call 3e; F-10 fix, L127; ui-behaviors/dynamic-sort.md, no Baseline stated for `role="status"`). It is where focus lands when a list's last item leaves (A14) | None |
| pagination | Every list that can grow | Anterior and Siguiente with the position, as in 1 a 50 de 312, in tabular figures; no page size control (call 3f); 50 per page with the full count stated (A-14; A12); each record once per pass through the pages (FR-10). Anterior does not render on the first page, nor Siguiente on the last. When the controls do not fit one line, the position takes its own line and Anterior stays before Siguiente | Today's cap of 50 transactions |
| category-summary | Movimientos, Por categoría | One row per category of the current filter's result, ranked by amount, transfers excluded and said so; uncategorized spending is a row of its own, Sin categoría; each row filters the feed to its category (P1; A11). Its columns are Categoría, Movimientos, and Gasto, and each total prints unsigned under Gasto (Composition 8, L180) | None |

### Controls and forms

| Component | Use | Behavioral rules | Replaces |
|---|---|---|---|
| control | Every boxed affordance: buttons, submits, the file input's label, disclosure triggers | Always worded, never icon-only; the visible name is the accessible name (calls 6a, 6b). At least `{spacing.tap}` on both axes. A label wraps between words and the control grows in block size, never a nowrap label, its siblings stacking when they no longer fit; a label whose longest word cannot fit at 360 with 200 percent text is reworded. Hover recolours the border only, and only under a hovering fine pointer (Interaction Primitives, Input). A busy submit keeps its label and takes the contract's disabled look, `{colors.border}` border and `{colors.text-secondary}` label, never opacity (call 4c); it stays focusable, exposes `aria-disabled="true"`, takes the look the moment it is pressed, and ignores a second activation (A7). Submit is never disabled for validity (call 4e) | Filled, ghost, destructive, and icon-size buttons |
| control, chooser | A choice that changes a view at once: Historia del patrimonio's 12 meses and Todo, Informe de gastos' period presets | A group named by its label, each option a button with `aria-pressed`, the chosen one pressed; Tab moves between options; choosing keeps focus on the option, and the chosen option lives in the address where the view has one (WCAG 4.1.2) | None |
| text-link | Links in prose and rows, and every follow-up | Self-describing text (RESTYLE-SPEC L232 to 233); hover recolours the existing underline and never adds one. What would look wrong with a border around it is a link, never a control (RESTYLE-SPEC L160 to 164). A follow-up (Deshacer in a status-line, Quitar filtros, the empty-state pointer, Guardar regla) stands alone after its sentence, never inside it, at the tap floor on both axes (F-10 fix, L127) | Violet links and arrow glyphs |
| text-link, in table | The one link of a data-table row (a feed description, a log entry's record) | The row's row header and its one link; the whole row is its target (call 3c); its name holds outside the row's context, since it is the record's own text | None |
| field | Every form input | A visible label above; hints above the field, each linked through `aria-describedby`, the error after it while shown (call 4e; forms/validate-input-after-interaction.md, MANDATORY hints above). An optional field says so in its label, opcional, one convention per form, and each range sits in a fieldset whose legend names it. Errors appear only after interaction, through `:user-invalid` (forms/required-field-feedback.md, Baseline: `:user-valid` and `:user-invalid` Widely available since 2023-11-02), and every refusal, R-13's included, shows as worded text beside the field carrying the reason and sets `aria-invalid`; one polite announcer for the page (accessibility/accessible-error-announcement.md). Each kind's type, input mode, and autocomplete follow Interaction Primitives, Forms. Text is 16px under a coarse pointer so a phone never zooms on focus, and zoom is never locked (A16). What the owner typed stays after an error (3.3.7), with the one exception Iniciar sesión, Fields, states. A select follows field, select | Inputs and selects with English validation text |
| field, select | A choice from a list in a form or a filter | A native select in the field's label and hint pattern. It keeps the browser's own arrow: it is the platform's control, not an added icon, so call 6a's no-icon rule leaves it alone (Composition 4, L176). In the filter form, Enter on it submits by script (call 3e); its options follow Interaction Primitives, Writes, for archived, merged, and revoked records (A9) | None |
| checkbox | Receives statements, settings toggles | A native checkbox whose target is its wrapping label, at least `{spacing.tap}`; the checked mark is never accent (RESTYLE-SPEC L571 to 575). A setting saves through its section's Guardar, never on change (3.2.2) | Native checkboxes in the add dialog |
| checkbox, radio | A single choice inside a form that saves with it: Nuevo movimiento's direction, Deudas' payoff method, the scenario-form's options, the installment value a schedule uses | Native radios in a fieldset whose legend names the choice; the arrow keys move between options as the platform does; the choice takes effect only with the form's submit; each option's target is its wrapping label, at least `{spacing.tap}` | None |
| disclosure | Filtros, Nueva cuenta, Nuevo movimiento, a long log entry's inputs, Deshacer por fechas on a client's row | An expanded or collapsed state exposed to assistive technology, toggled by Enter or Space; the collapsed content is out of the Tab order; the control names what it opens (Filtros with the count of active filters; Deshacer por fechas opens the range undo's date fields, whose submit opens the preview on Deshacer, Composition 6, L178). The element is an architecture call (L22); the pattern is navbar.md's nested group, a button with `aria-expanded` and `aria-controls` (ui-components/navbar.md, no Baseline stated for it). No height tween at any setting (L127) | None |
| drop-zone | Importar | Accepts one dropped file and says that a file is read at once (3.2.2); Elegir archivo is its single pointer alternative and the only tab stop (G3; 2.5.7): a label styled as a control, tied to the visually hidden but focusable native input, its focus ring on the label (`:has(:focus-visible)`), so its words are the page's own and never the browser's; the chosen file's name shows beside it once picked. The zone is never the only way in. A rejected file is refused in a notice at the top of the step, naming the row or the limit and the reason (call 4e; Screens, Importar) | None |
| otp-field | Iniciar sesión, Seguridad | A single input, autocomplete one-time-code, with a hint above it; accepts paste and the password manager's code; never split into boxes (the guide SMS OTP form verification, inputmode Widely available since 2021-12-07) | |
| code-list | Backup codes | Shown once, with the line Solo se muestran una vez.; plain selectable text; Copiar copies every code and confirms in a status-line, Códigos copiados. (call 6a; Composition 2, L174) | |
| qr-code | TOTP setup | An image with a text name saying what it is for, Código QR para tu aplicación de autenticación (Composition 2, L174); shown with the code field that activates TOTP after one valid code (FR-1). Its text alternative is the setup key below it, mono text with Copiar (A3; Composition 2) | |

### Feedback

| Component | Use | Behavioral rules | Replaces |
|---|---|---|---|
| status-line | Beside the action that caused a result, or in the place of a record that left | A `role="status"` line in words, already in the page and empty before its text arrives, that stays until the next action and carries the follow-up, as in Movimiento anulado. Deshacer; never a toast, a banner stack, or a notification region; the contract's toast layer stays unused (call 4b). Its Deshacer is a standalone link at the tap floor to that write's Deshacer page, never an instant undo (FR-55). Also carries a failed save, No se guardó; nada cambió. (call 4e). After a submit that loads a new page, focus lands on the status-line; after an in-place update, the status-line announces the result (A13) | Saving labels and success alerts |
| notice | Refusals, warnings, and page-level states | Persistent words naming the cause and the fix, placed where the state applies (call 4e); never a toast, never colour alone. Deshacer's warnings are notices above its action (call 4a), and a write refused because its target changed names the write that changed it (A6) | The destructive alert |
| confirm-dialog | Only the confirmations call 4a names, outside Deshacer (Provenance, confirmation, and undo, Every confirmation) | A native modal dialog named by a question with the verb; one line stating the consequence, tied to the dialog as its description through `aria-describedby`; Cancelar first and focused; the action named by its verb, never Sí or Aceptar, and where the PRD names a choice (a matched void: Registrar como nuevo or Mantener omitida) two actions follow Cancelar, each named by its verb; a bulk write names every statement it affects in one dialog (A10); controls that never shift under the pointer; no light dismiss; Escape cancels the whole write; once an action is pressed the dialog keeps its controls in the busy look until the result, then closes onto the status-line; no dimmed backdrop, the raised ground and the interactive border carrying it while the page behind is inert natively (call 4a). ui-components/dialog.md, Rule 1 and its destructive confirmation; Invoker commands Newly available since 2025-12-12; `closedby` Limited availability and not needed, since the modal default already closes on Escape without light dismiss. Two are drawn in key-configuracion.html | The blurred-overlay dialog and the type-the-name delete |
| confirm-dialog, idle warning | Every signed-in screen, two minutes before the 30-minute idle end (A4) | The same native modal dialog, named by one sentence that states the time in words, with no live countdown; one line says that unsaved input will be lost; Seguir conectado comes first and focused, then Salir (A4; WCAG 2.2.1). It may open over another open dialog (Interaction Primitives, Dialogs). Timing, Escape, and what Seguir conectado does follow State Patterns, Global rules, Session ended | |
| empty-line | A list that can be empty | One line of secondary text in a row's place, with no illustration, icon, heading, or box; where the PRD asks for a pointer (Resumen's create an account), a standalone text-link follows the sentence (call 4d; F-10 fix, L127). A list that cannot be empty by construction (the navigation, Estado del sistema's job list, the seeded categories) gets no empty-line: rendering empty there is a defect (RESTYLE-SPEC L534) | The no-accounts message and the dashed add tile |
| loading-line | Only where something genuinely waits | The word Cargando, one line of text where the content will appear, styled as DESIGN.md, Components, loading-line sets it; never a skeleton, spinner, or progress bar (call 4c). A Cargando that follows the owner's own action is announced once through the page's polite status element, and the region it stands in carries `aria-busy="true"` until its content arrives; a Cargando present when a page loads is not announced | The spinning loading icon |
| error-page | A page that cannot render; a record not found | A heading, one line, and the header's exits (call 4e), with no control of its own in the body, since the shell carries every exit; one h1; a missing record and another owner's record get one and the same response (FR-4) | The framework's default not-found page |

### Domain composites

| Component | Use | Behavioral rules | Replaces |
|---|---|---|---|
| account-row | Cuentas | Name as the one link and the row header, type in words, institution label when typed, masked number, current through date, position in words and figure (Composition 3, L175); a liability row is never signed (call 1b); an archived row sits in Archivadas, reading Archivada (L124; A21) | AccountCard and AccountBadge |
| debt-summary | Resumen | Total debt and the total of the minimum payments, then each liability's next payment due date and its latest statement's minimum payment, a loan's or the mortgage's reading Cuota (FR-45; Composition 3, L175); each name links to its Cuenta; debt read through the word Deuda, never a negative figure; a credit balance stays out of total debt and, from Release 2, shows no minimum (FR-36) | None |
| net-worth-sum | Cuentas | The written sum Activos, Deudas −COP, Patrimonio neto; the only place debt subtracts; each converted part dated; any part it cannot count named beside it (call 1b; NFR-8; A11) | The unconverted net worth headline |
| review-item | Por revisar | Type in words with no mark (A1), subject with its link as the row header, its amount, then resolutions as controls; a pair takes two subject rows, each with its amount (Composition 9, L181); an owner-only item cannot be resolved by Claude (FR-32, FR-65); the item closes when an undo or a void removes its subject. A resolution checks the item first, and an item closed elsewhere names who closed it and when (A6, A8). Once resolved, its place shows the status-line with the Deshacer link and focus moves to the next item (A14) | None |
| preview-group | Importar | One group per outcome in G2's order, with its full count, paged at 50 (A12); each row shows its category, changeable and saved to the staged row at once, in place, with no reload and no focus move, and announced by the group's status-line through `role=status` (3.2.2; 4.1.3), the field labelled by its column and its row; a skipped row offers posting it anyway (FR-28) | None |
| mapping-form | Importar, first use and remap | The mapping fields beside the file's first rows shown raw; saved per account and reused; a remap opens with the saved mapping filled in (FR-27; 3.3.7) | None |
| statement-entry | Cuenta | Closing balance and date, plus a card's minimum payment and printed due date; a closing date on or before the latest statement's (for the first, the opening date) or in the future is refused, naming the date it must follow (NFR-13); the reconciliation result beside it, recomputed after every write in its period (A10); a write that changes a reconciled statement's cleared balance confirms first, and the statement reads Conciliada again as soon as its difference is zero (A10); a Claude-entered entry waits for one confirmation for all its values (FR-29, FR-65) | None |
| undo-preview | Deshacer | Every record the undo will change with before and after values, its whole count in words, paged at 50 (A12); only the fields that write changed; the PRD's warnings as notices above the action, and a named choice as the page's own pair of controls; the single apply control otherwise; the page is its own confirmation, the range undo started from a client-row included, so no dialog opens (call 4a; G4); it refreshes when a listed record changed before the undo applied (FR-55; A8). Below the breakpoint each row keeps Antes and Después as visible labels, and a duplicate warning lists both the restored row and the duplicate its first choice voids (Composition 6, L178) | None |
| log-entry | Audit log, a record's write history | Client or source, tool, 24-hour Bogotá time, inputs as stored text, before and after values; long inputs state their size in words and open whole behind a disclosure, paged at 50 (A12); a call refused for invalid input shows its code and the input's size only (FR-55); its undo, except for a write a job derived (FR-55) | None |
| client-row | Conexiones y registro | One grant: its display name, scopes, connection date (with its 24-hour time where two rows share a name), last use, each scope's lapse date; Revocar while connected; the range undo, Deshacer por fechas, a disclosure whose date fields, once submitted, open the preview on Deshacer, kept on a revoked row that reads Revocado (FR-51; G4; A9; Composition 6, L178); the write limit in words while it holds (FR-54) | |
| consent-panel | Autorizar acceso | The client's display name, then the two grant controls and No autorizar (A2); for any other client, or a request no longer awaiting a grant, the refusal line alone (FR-51) | |
| alert-row | Alertas | Type in words, date and 24-hour time, the client's display name with the grant's connection date and time, or a count, where the type carries one, its link where the type has one; never an amount (FR-48). The daily counts of Claude writes are not alert-rows: they sit in their own list after the alerts (Composition 9, L181) | None |

### Release 2

| Component | Use | Behavioral rules | Replaces |
|---|---|---|---|
| meter | Presupuestos, Metas, Resumen (Release 2) | One row per item: name, aligned bar, figure; the item's own threshold as a tick (a budget's, 80 percent by default, FR-33); words carry the state; the fill never runs past the track; under the breakpoint the bar drops below the name (call 5e). No Ver como tabla, since every figure is printed beside its bar (B, L153). Meaning-bearing fills draw as borders or outlines under forced colors (call 8b) | None |
| line-chart | Proyección, Historia del patrimonio | At most two series, recorded solid and projected or compared dashed, labelled at the line's end, never by a colour legend (call 1d); a sentence above is its accessible name; Ver como tabla below; the crosshair snaps to the day or month and one readout lists every series, value first; the readout enhances and never gates, and follows Interaction Primitives, Charts; never a dual axis (calls 5, 5a). Proyección's total keeps an axis spanning its own range, and the chart reference ref-graficos.html draws every chart (L192) | None |
| small-multiples | Proyección, Historia del patrimonio | More than two series become panels on one shared axis, each named (call 1d); Proyección's panels carry the Colchón line and hatched days below it (call 5b), share one scale from zero, and a panel named after an account keeps its stored case (L192) | None |
| ranked-bars | Informe de gastos | Categories ranked by amount; the chosen period a bar and the previous a tick on the same row; the change in sign and words at the row's end; each name links to the feed (call 5d) | None |
| paired-columns | Informe de gastos | Income against spending per month, spending filled and income outlined, with a legend keyed by fill and outline (call 5d); the fill drawn as a border, so forced colors keep it (call 8b). Under the breakpoint it shows the last three months while its chart-table holds all six (L192) | None |
| confidence-strip | Proyección | One cell per day under each axis, its height reading alta, media, or baja, a day with no ranked input reading alta (FR-44); drawn as outlines under forced colors (calls 5b, 8b) | None |
| chart-table | Every chart | Opened by Ver como tabla, which takes `aria-expanded` with `aria-controls` on its chart-table; holds every value the chart and its readout show; follows the data-table rules, and as a matrix scrolls inside its own labelled region at 360 (call 5a; A18). It pages at 50 and states its full count (A12): the chart reference cuts its forecast tables after 10 rows only to stay short, and the built table never stops there (L192) | None |
| plan-line | Deudas, Metas | One line per planned payment or contribution: what, when, how much, and the rule that placed it, in words (FR-39, FR-35); on the payment plan each line also shows its debt's balance as Deuda and a positive figure (L192) | None |
| scenario-form | Deudas, Escenarios | Amounts typed, never a slider (G3); a monthly extra or a one-off, for one debt or all, and term or installment reduction for a loan or mortgage, each a `checkbox, radio` choice; save as the monthly extra or a planned event (FR-40) | None |

## State Patterns

Three parts: Global rules state each kind of state once, State vocabularies fix each family's words and marks, and the Surface walk lists every state of every surface.

### Global rules

- **Confirmations** (call 4a, L60 to 61). Undo is the safety net (FR-55), so a confirmation step (a confirm-dialog, or a notice on Deshacer) appears only where the PRD names a warning or a choice, or where undo cannot restore; each one, and where it shows, is listed in Provenance, confirmation, and undo, Every confirmation. Everything else (a plain void, archive, merge, edits) acts at once and offers its Deshacer link.
- **Results** (call 4b, L62). Each result appears in a status-line (Component Patterns, status-line). The data shows it too: the row reads Anulado, struck through, and the audit log holds the write. Focus and announcements follow Interaction Primitives, Update model (A13, A14).
- **Loading** (call 4c, L63). A loading-line appears only where something genuinely waits, and a busy submit takes the control's busy look (Component Patterns, loading-line and control). Charts show Cargando too, never dimming while data refetches (call 5, L68).
- **Empty** (call 4d, L64). A list that can be empty shows an empty-line, and a section with nothing to show is omitted (Component Patterns, empty-line and section-heading). An absent value renders no slot, never a dash, N/A, or an invented zero.
- **Errors** (call 4e, L65). Field errors, a failed save, and a page error follow their rows in Component Patterns (field, status-line, error-page); focus after a failed submit follows Interaction Primitives, Focus. A refusal (an undo refused, the write limit) names its cause as the PRD requires. There is no offline mode: a failed save says nothing changed (C, L108).
- **Stale and freshness** (call 4f, L66; NFR-8). Every converted value carries its rate or price date in secondary text right after it. A word marks every other state, with its structure: provisional (rate pending, FR-20) with a dashed border, manual (a rate or price the owner entered) with a solid border, desactualizado (a price older than 2 days) with the accent dot (F-9 ruling, L124). A TRM is stale only when no stored TRM covers the date it is used for (NFR-8). An account past its current through limit reads Al día hasta, the date, and hace más de and the limit in days, with the accent dot (A20). A failed job shows its last success time and the last good value with its date (NFR-11).
- **Provisional totals** (FR-20). A total that includes a transaction with its rate pending counts it at the latest TRM and reads provisional until the rate locks.
- **What a total leaves out** (A11). Every computed total names in words beside it what it does not count: transfers, pending sides, unestimated categories, rate-pending items, an account with no rate or price yet, an opening value still waiting for the owner.
- **Writes and changed pages** (A6 to A9, A12). The states that the write rules (Interaction Primitives, Writes) produce: refused as changed (a notice names the write that changed the target, beside its current value, and what the owner typed stays); already done (a repeat or a reload shows the first result); a waiting batch or preview with who acted and when; relisted (a preview whose records changed refreshes); an archived, merged, or revoked record kept by its word; a long list paged at 50 with its full count.
- **Session ended** (NFR-4; A4). A session ends after 30 minutes idle or 24 hours in any case. Two minutes before the idle end, the idle warning opens on whatever screen is in use: a native modal dialog named by one sentence that states the time in words, with no live countdown, saying that unsaved input will be lost, with Seguir conectado first and focused, then Salir. Seguir conectado, or Escape, which does the same (Late 13, L169), makes an authenticated request, which restarts the idle clock by NFR-4's own definition, so the extension repeats without limit. The 24-hour end gives no warning, under 2.2.1's 20-hour exception. The next request after a session ends lands on Iniciar sesión with its notice, and signing in again returns the owner to the address they were on, which keeps its filters. When the Access session has also ended, Cloudflare's Access login comes first (outside the app), then Iniciar sesión with its notice; a form posted in that state keeps what was typed (A4; spine AD-5). After Salir, all of these show Iniciar sesión: Back, a restored tab, and every other open tab (FR-3). The idle warning is drawn in the last section of key-iniciar-sesion.html.
- **Not found** (FR-4). A record that does not exist and a record that is not the owner's get the same error-page.
- **Attempts refused** (FR-64). Sign-in, TOTP, and authorization attempts past the limits are refused for 15 minutes; a notice says so, and after the wait a correct attempt succeeds.

### State vocabularies

Call 1e (L42) fixes the rule and A1 (L132) its scope, both as Component Patterns, status-mark states them. With the words masked, every value below still differs from its neighbours by structure, which is what the greyscale check reads (F-9 ruling, L124): the accent confirms, and the structure signals (RESTYLE-SPEC L436 to 437).

| Vocabulary | Values and marks | Source |
|---|---|---|
| Rate or price freshness | The date alone (no border) · provisional (dashed border) · manual (solid border) · desactualizado (the accent dot) | Words, call 4f; structures, F-9 ruling (L124) |
| Current through | Al día hasta and the date (no mark) · past the limit, Al día hasta, the date, and hace más de and the limit in days (the accent dot) | Call 4f amended by A20 (L151) |
| Budget meter | No word under the threshold; Cerca del límite at or above it; Excedido por plus the amount, above the limit, with the accent dot | Fixed, call 5e; FR-33 |
| Transaction | Anulado, its description and amount struck through, shown only when the status filter shows voided transactions | A21 (L152); F-9 ruling (L124) |
| Account and category | Archivada, in an Archivadas group at the end of its list | A21; F-9 ruling (L124) |
| Reconciliation, per statement, computed after every write in its period (A10) | Por confirmar (the accent dot: only the owner confirms) · Diferencia abierta (dashed border) · Conciliada (solid border, whenever the difference is zero) · Sin conciliar (no border: a write changed a reconciled statement's cleared balance, named on Cuenta, until the difference is zero again) | Words and marks, B (L153); Conciliada a fixed term (V3); A10 (L141) |
| Goal | Fuera de camino (the accent dot) · En camino (no border) · Alcanzada (solid border, only while progress covers the target) · No alcanzada, with the amount still missing (dashed border) | FR-35's on track, reached, and missed; B (L153) |
| Occurrence | No cumplida (the accent dot) · Pendiente (no border) · Cumplida (solid border) · Omitida (dashed border) | FR-41's open, fulfilled, skipped, and missed; B (L153) |
| Review item | The type is the item's title in words, with no mark | A1 (L132) |
| Alert | The type is printed in words with no mark; the one marked state is Envío fallido, with the accent dot | A1 (L132); B (L153) |
| Job, Estado del sistema | Fallido with the accent dot; a job that is fine shows only its last success time | B (L153) |

### Surface walk

Every IA surface and every state it has; each screen's States line points here, so this table is the one list. "Global" points to the rule above. A row that removes or replaces the control that acted names where focus lands (A14).

| Screen | State | Treatment |
|---|---|---|
| Shell | Idle warning | Two minutes before the idle end: the idle warning dialog, Seguir conectado first and focused, then Salir; it may open over another dialog (A4) |
| | Session ended | Global |
| | Menú open | menu-dialog; the page behind is inert |
| Iniciar sesión | Field error | Global errors; a wrong email or password reads as one line naming both; only the email stays filled (3.3.7) and the password field clears, the security exception the criterion allows (Composition 2, L174) |
| | TOTP incomplete | A wrong TOTP code or a used backup code leaves TOTP incomplete: the code field shows its error and no screen opens (FR-1) |
| | Step changed | The next step's section-heading takes focus (A14) |
| | Client connecting | A line above the form names the client; password and TOTP are asked even with a session open (FR-51) |
| | Setup awaiting its first code | The qr-code with the setup key below it and Copiar, then the code field with its setup hint; TOTP is not active until one valid code (FR-1; A3; Composition 1 and 2) |
| | Backup codes shown | The code-list, once, with Solo se muestran una vez.; after Copiar its status-line reads Códigos copiados.; a reload or Back lands on Resumen without the codes and without making new ones (FR-1; A7; Composition 2, L174) |
| | Attempts refused | Global; the notice sits above the form, where only the email stays filled (Composition 2) |
| | Session ended | Global; the notice sits above the form; signing in returns to the address the owner was on (A4) |
| | Busy submit | Global loading |
| Autorizar acceso | Ready | The client's name, the two grant controls, and No autorizar; Salir in the header |
| | Refused client | The consent-panel states the refusal in one line and shows no grant control (FR-51) |
| | Declined | After No autorizar, one line says that no access was given (A2) |
| | No longer awaiting a grant | Already granted or declined, or no longer valid: one line saying so and that connecting starts again from that client, with no grant control (A7) |
| | Attempts refused | Global (FR-64 counts authorization attempts) |
| | Busy submit | All three controls take the busy look, and the request completes once (A7) |
| Resumen | Empty | No account: only the empty-line and its standalone pointer (FR-45) |
| | Populated | The IA order on the screen |
| | Loading | Global, per section |
| | Error | The error-page |
| | Provisional, manual, desactualizado | Global freshness on Patrimonio neto and every converted value |
| | A part left out | An account with no rate or price yet, or an opening value still waiting: named beside Patrimonio neto, with a link to fix it (A11) |
| | Current through past the limit | Al día hasta, the date, and hace más de and the limit in days, with the accent dot, on that account's row (A20) |
| | No reconciled statement | An account that receives statements reads Al día hasta its opening date until its first reconciliation; one that receives none shows no current through date and is never flagged, its newest capture date standing alone; an archived account leaves the list (Late 2, L158). The newest capture date counts only what the owner or Claude captured, so an import never moves it (Composition 5, L177) |
| | A liability archived or with no debt | The debt summary shows no next due date for it (Late 4, L160) |
| | Nothing to review | The count reads 0 por revisar, since zero is a real count (FR-32, FR-45) |
| | (Release 2) No budget, no forecast input | The section is omitted (call 4d) |
| Cuentas | Empty | No account: the empty-line Aún no tienes cuentas in the groups' place and the Nueva cuenta form open |
| | One group empty | A group with no account is omitted (call 4d) |
| | Loading | Global |
| | Field error, save failed, busy submit | Global; a repeated submit creates one account (A7) |
| | Provisional, manual, desactualizado | Global freshness on rows and on the net worth sum |
| | A part left out | Named beside the net worth sum (A11) |
| | Archived account | In the Archivadas group at the end, reading Archivada, still counted in net worth (FR-12; L124) |
| | Asset below zero | Sobregiro and a positive figure, in Activos, its amount lowering the Activos line (Late 3, L159) |
| | Deleted account | Landing here after a delete: the status-line names the deleted account, with no Deshacer, and takes focus (A13) |
| | (Release 2) Chart loading | Global loading in the chart's place |
| Cuenta | Not found | Global |
| | Loading | Global |
| | Waiting for confirmation | A Claude-entered term, opening value, adjustment, or statement entry: the value in force shows, and the waiting one points to its review item (FR-65) |
| | Opening value waiting | An account Claude created shows no position figure and reads Pendiente de confirmar, linking to its item (FR-65) |
| | Registrada por Claude | A Claude-entered cuota purchase in effect: the status-mark and Confirmar (G5) |
| | Reconciled; difference open | Conciliada whenever the difference is zero; otherwise the difference with the pending list and unmatched Claude captures beside it (FR-29; A10) |
| | Warning before a write that changes a reconciled statement's cleared balance | confirm-dialog naming each statement (call 4a; A10); after it, the statement reads Sin conciliar and names the write, and turns Conciliada again once its difference is zero (A10) |
| | Closing date refused | The field error names the date it must follow (FR-29; NFR-13) |
| | Entry already waiting | The form says so and links to the waiting item instead of adding a second (A6) |
| | Rate refused | The field error names the 0 to 100 percent EA range (FR-22) |
| | Sell or fee above the quantity | Refused, naming the quantity held (FR-21) |
| | Zero quantity | The average cost and the unrealized gain render no slot; realized gains stay (call 4d) |
| | Archived | Takes no new transactions; leaves pickers, the forecast, and the payment plan (FR-12) |
| | Delete absent | An account with transactions, voided ones included, offers archive, not delete (FR-12, FR-55) |
| | Desactualizado, manual, last known UVR | Global freshness on the crypto value and the UVR value (FR-21, FR-23) |
| | Refused as changed; field error, save failed, busy submit | Global |
| | (Release 2) Estimate | A schedule or estimated minimum reads as an estimate; the estimated minimum at medium confidence (R-6) |
| | (Release 2) Both installment values | Both show, and the owner picks (FR-37) |
| | (Release 2) Short or missed payment | Flagged in words (FR-37) |
| Movimientos | Empty | No transaction: an empty-line |
| | No match | The result-line reads the zero count with its filters and the Quitar filtros link |
| | Loading | Global, in the table's place |
| | Provisional | Global, on a row whose rate is pending and on totals that include it |
| | Voided shown | The status filter shows them; each reads Anulado, struck through |
| | Likely duplicate; a date on or before the opening | The confirm-dialog ¿Guardar de todos modos?, listing the candidate or naming the opening date; save anyway or cancel (FR-11) |
| | Range refused | An inverted amount range: the field error names it (FR-24) |
| | Field error, save failed, busy submit | Global; the form keeps what was typed; a repeated submit saves once (A7) |
| | Saved | The status-line names the new transaction with a link to its Movimiento; the list shows it without a reload where it matches the filters and the page (FR-11) |
| Movimiento | Not found | Global |
| | Loading | Global |
| | Voided | Reads Anulado, struck through, both in the header: Anulado beside the h1, the strike on the description and the amount (Composition 8, L180); no edit and no void, except for its notes, which stay editable, logged and undoable (Late 7, L163); the write history keeps the void, undoable (FR-55) |
| | Provisional | Rate pending, counting at the latest TRM until it locks (FR-20); from the third day, a link to Tasas for that date |
| | Generated side pending | Outside balances until its row arrives or the owner gives its amount (FR-26) |
| | Warning before a write that changes a reconciled statement's cleared balance | confirm-dialog naming the statement (call 4a; A10) |
| | Matched void | confirm-dialog: post the row as new, or keep it skipped (FR-25) |
| | Rule offered | After an empty category is filled, the status-line carries Guardar regla (FR-31) |
| | (Release 2) Marked for a goal | The mark as text, Aporte a or Retiro de, the goal's name linking to Metas; undoable from the status-line and the write history (FR-35, FR-55) |
| | (Release 2) A planned contribution | A transfer that fulfils a planned contribution reads Aporte a and the goal's name as text, with no Marcar como aporte (FR-35) |
| | (Release 2) Split refused | A field error under Cargos naming the payment's amount when interest and charges exceed it (FR-37) |
| | (Release 2) Computed split | The computed split beside División del pago, labelled as an estimate, until a lender's split replaces it (FR-37) |
| | Refused as changed; field error, save failed, busy submit | Global |
| Importar | No account | An empty-line pointing to Cuentas |
| | Waiting batch | Listed above the drop-zone with who staged it and when; opening it returns to its preview (A8) |
| | Reading the file | Global loading under the drop-zone, announced once |
| | Step finished | It stays above the next step, whose heading takes focus, until the import is confirmed (A14; Composition 7, L179) |
| | Mapping needed | The mapping-form beside the raw rows (first use, or a file that no longer fits); its heading takes focus (A14) |
| | Preview | The preview-groups with their full counts, each paged at 50; its heading takes focus (A12, A14) |
| | Relisted | An outcome changed before confirm: nothing posts, and the preview refreshes with the changed rows named (A6, A8) |
| | Already confirmed | By Claude or in another tab: who and when, with the import's Deshacer link; nothing posts again (A7, A8) |
| | Archived account | The batch cannot confirm and says why (A9) |
| | Warning before posting into a reconciled period | confirm-dialog naming each statement (A10) |
| | Rejected | A notice naming the row and the reason, or the limit, the missing column, the empty file, or the one-file rule; nothing posts (FR-27) |
| | Remap | The mapping-form opens with the saved mapping filled in (3.3.7; Composition 7, L179) |
| | Confirmed | The status-line with what posted, what the statement confirmed, and what waits (Composition 7, L179), and its Deshacer link, takes the steps' place and focus (A13) |
| | Discarded | The batch leaves the waiting list, logged; nothing posts (A8) |
| | Busy submit | Global; confirm runs once (A7) |
| Por revisar | Empty | The queue is empty (UJ-6 S5): an empty-line |
| | Open items | The review-items, oldest first, under the result-line |
| | Loading | Global |
| | Resolved | The item's place shows the status-line with its Deshacer link until the next action; focus moves to the next item, or to the result-line when none is left (A14) |
| | Closed elsewhere | A resolution on an item no longer open changes nothing; its row says who closed it and when, with that resolution's Deshacer link (A6, A8) |
| | Closed by an undo or a void | The item leaves the list, logged (FR-32) |
| | New statement entry rejected | Rechazar discards it, since no earlier value is in force (Composition 9, L181) |
| | Warning before posting into a reconciled period | confirm-dialog naming the statement (A10) |
| | Split refused | Interest and charges above the payment: the field error names its amount (FR-37) |
| | Refused undo | A resolution's undo blocked by a later write: Deshacer's refusal notice names it (FR-55) |
| | Save failed | Global |
| Alertas | Empty | No alert yet: an empty-line |
| | Failed send | Envío fallido on the alert's row, with the accent dot; the line above the list counts failed sends |
| | Today's count | The current day's row of Claude writes shows its count so far, labelled as today's, final once the Bogotá day ends (Late 9, L165) |
| | Loading | Global |
| Categorías y reglas | Loading | Global |
| | Archived category | In the Archivadas group, reading Archivada; takes no new assignment (FR-30) |
| | Merged, applied, renamed | The status-line with its Deshacer link |
| | Registrada por Claude | A Claude-entered rule in effect: the status-mark and Confirmar (G5) |
| | Rule arriving prefilled | From Guardar regla: the rule form with its text and category filled (FR-31; 3.3.7) |
| | Field error, save failed, busy submit | Global |
| Conexiones y registro | No client | An empty-line |
| | Scope lapsed; disconnected | Words on the client's row; reconnecting happens from that client (NFR-5) |
| | Revoke | confirm-dialog (call 4a); then the row reads Revocado and keeps its range undo, and focus moves to the next client-row, or to the result-line when none is left (A9, A14) |
| | Range undo dates | Deshacer por fechas opens the date fields in a disclosure on the client's row; submitting them opens the preview on Deshacer (G4; Composition 6, L178) |
| | Write limit reached | Words on the client's row with the Bogotá time writes are accepted again (FR-54) |
| | Empty log for the filter | The result-line with its zero count |
| | Long inputs | Their size in words; the disclosure opens them whole, paged at 50 (A12) |
| | Loading | Global |
| Deshacer | Preview | The undo-preview, its count in words, and its apply control |
| | Loading | Global |
| | Warned | The PRD's warning as a notice above Deshacer; a named choice as the page's own pair of controls (call 4a); the duplicate warning lists both the restored row and the duplicate its first choice voids (Composition 6, L178) |
| | Whole import | Its matched rows return to skipped and the transactions they cleared to uncleared, with their own amounts, listed apart with a notice saying so (Late 8, L164) |
| | Range with no writes | The empty-line Ningún registro en estas fechas. and no apply control |
| | Relisted | A listed record changed: the list refreshes before anything applies, with a notice naming the change (FR-55; A8) |
| | Refused | A notice naming the blocking write, or the records that reference the one to void (FR-55) |
| | Applied | The status-line with its own Deshacer link takes focus; Back or reload shows it as applied, never a second apply (A7, A14) |
| | Not found | Global |
| Configuración | Loading | Global |
| | Before regenerating or moving TOTP | The re-authentication step, Contraseña and Código, then the confirm-dialog (FR-63; spine AD-16; B, L153) |
| | Re-authentication refused | One line says so, both fields clear, and nothing changes (FR-63) |
| | Codes regenerated | The new code-list, once; the old codes no longer work; a reload or Back lands on Seguridad without the codes (FR-63; A7) |
| | Move in progress | The current authenticator stays in force until the new one's first valid code; a move left halfway changes nothing (FR-63) |
| | Move completed | A status-line says the new authenticator is in force, the old one's codes no longer work, and the other sessions ended (FR-63; spine AD-16) |
| | Job failed | Fallido with its last success time (NFR-11) |
| | Restore check failed | The result reads Fallida (FR-15; L200) |
| | Failed sends | Counted in Estado del sistema |
| | Last good value in use | The value with its date (FR-20) |
| | Manual rate | Values that use it read manual (call 4f) |
| | Connection off | Conexión con Claude reads Conexión desactivada, its own state and never a failure (spine AD-31) |
| | Export links; download failed | One download link per record type, each streamed when followed; a download that fails before it starts opens the error-page with No se pudo exportar; nada cambió. and its cause (FR-15) |
| | Field error, save failed, busy submit | Global |
| Presupuestos | No budget | An empty-line |
| | Loading | Global |
| | Near or over the limit | The meter's words (call 5e) |
| | Zero limit | No percent; Excedido por once anything is spent |
| | Carried forward; confirmed | Words on the month (FR-33) |
| | Provisional; save failed | Global |
| Metas | No goal | An empty-line |
| | Loading | Global |
| | Goal states | The goal vocabulary above |
| | Flagged month | Words on the plan-line, naming what the forecast leaves out (FR-35) |
| | Next cycle | A sinking fund starts its next cycle with its remainder carried into it (FR-35) |
| | Rate date; provisional | A different target currency shows the TRM date; Alcanzada holds only while the converted progress covers the target (FR-35) |
| Deudas | No debt | An empty-line |
| | Plan line flags | Breach, held back with its first breach day and cause, shortfall, due before income, no income in the horizon, paid: each in words (FR-39) |
| | Amount refused | The field error names how much it falls short (FR-38) |
| | No payoff | Said in words (FR-38) |
| | Loading | Global |
| Recurrentes | No event | An empty-line |
| | Loading | Global |
| | Occurrence states | The occurrence vocabulary above; a short payment in words (FR-37) |
| | Detection not started | The proposals part is omitted (call 4d) |
| | Unwanted; proposed; dismissed | Words on the subscription or proposal (FR-42) |
| Proyección | Loading | Global, in each chart's place |
| | Young ledger | Unestimated categories named in the Fuera de la proyección list, kept separate from low confidence (FR-44) |
| | Below the buffer | Hatched days, the first named (call 5b) |
| | No asset account | An empty-line, since the page has nothing to project |
| Informe de gastos | No spending in the period | An empty-line in the charts' place |
| | Provisional, loading | Global |
| Error page | Page error; not found | A heading, one line, the header's exits |
| Root address | Signed in; signed out | Resumen; Iniciar sesión (FR-13) |

## Interaction Primitives

**Input.** Keyboard, pointer, and touch, with no gesture ever required (G3, L96; C, L108). The one drag is Importar's drop-zone, whose single pointer alternative is Elegir archivo. There are no sliders (scenario amounts are typed), no swipe, no long-press, no drag to reorder, and no hover-only affordance: every hover signal has a focus equivalent and is reachable by tap (portfolio EXPERIENCE.md L741 to 749). Every hover style applies only under `(hover: hover) and (pointer: fine)`, so a tap never leaves a control or a row looking hovered, and focus-visible keeps its own ring. The app builds no pull to refresh of its own: pages keep the browser's pull to refresh and bounce, the menu-dialog and a self-scrolling sidebar-nav contain their overscroll, and no script listens to touchmove.

**Keyboard.** Full traversal in DOM order with no positive tabindex (portfolio EXPERIENCE.md L753 to 761). The skip-link is the first tab stop on every screen. Nav links are plain links in the Tab order, with no menu roles and no arrow-key movement (ui-components/navbar.md). Enter or Space activates a control. Enter submits a form from any single-line field, as the platform does; a textarea keeps Enter for a new line, and in the filter form Enter on a select submits by script (call 3e). The MVP defines no keyboard shortcuts; every action is a worded control reachable by Tab.

**Update model** (A13). The outcome line is the line that names an outcome: the status-line after a write, the result-line after a filter. After a submit that loads a new page, focus lands on that line, or on the h1 where the page has neither; after an in-place update, its `role="status"` announces the outcome. Every status-line and result-line exists in the page, empty, before its text arrives. Filter submits and writes keep the address in step, so Back and reload restore the filters (call 3e). Whether a result renders in place or as a new page is the architecture step's call (Notes for the architecture step), except a category change in Importar's preview, which saves in place (Screens, Importar).

**Focus.** The ring is `{stroke.focus}` in `{colors.focus}` at `{stroke.focus-offset}`, on `:focus-visible` only, at full strength the moment focus lands, never transitioned, never removed, never replaced by a ground change (RESTYLE-SPEC L369 to 395). Focus is never hidden: `scroll-padding-top` is measured from the rendered sticky header, which may wrap at 200 percent text, and on tables it covers the sticky column headers too (calls 2e, 3c). Focus is contained only inside a native modal dialog, by the platform. When a dialog closes, focus returns to the control that opened it (call 2c; ui-components/dialog.md). After an action whose result appears in a status-line beside a control that stays, focus stays on that control (ui-behaviors/dynamic-sort.md). When the control that acted disappears, focus moves to the next item in its list, or to the list's result-line when none is left; after an applied undo, to its status-line; after each step of a screen with steps, to the next step's section-heading (A14). After a failed submit, focus moves to the first invalid field, or to the error summary on a long form (call 4e); the long forms are the mapping-form, a liability's terms, and Nueva cuenta.

**Writes** (A6 to A9, A11, A12). Claude writes while the owner works, so every screen that writes (Movimiento, Nuevo movimiento, Cuenta, Importar, Por revisar, Categorías y reglas, Conexiones y registro, Deshacer, Configuración) follows these rules.
- Check again at submit (A6): a save, a resolution, a confirm, or an undo whose target changed since the page loaded changes nothing, and a notice names the write that changed it beside the current value; what the owner typed stays (3.3.7). This is FR-55's undo refusal applied to every write.
- One-use submissions (A7): a busy control takes no second activation and keeps focus; every create, confirm, resolve, apply, revoke, and regenerate is accepted once; a repeat, a reload, or Back and submit again shows the first result and writes nothing again.
- Staged work (A8): import batches, undo previews, and review items record who acted and when, which every screen and Claude read, so a reload, a second tab, or a session end sees the same thing; a preview whose records changed refreshes before anything applies; a batch Claude confirmed shows as confirmed by Claude.
- Archived, merged, and revoked records (A9): pickers on forms that create a record drop them; filters, references, and edit forms keep them, marked by their word (Archivada, Revocado); a saved address that names a merged category shows the surviving one in its result-line; a revoked client keeps its row as Revocado, so its range undo still starts there. Picker options carry the type and the masked number beside the name, so two accounts with one name read apart.
- What a total leaves out (A11): every computed total names in words beside it what it does not count (transfers, pending sides, unestimated categories, rate-pending items, an account with no rate or price yet, an opening value still waiting for the owner).
- Lists that grow (A12): every list that can grow pages at 50 and states its full count, the import preview's groups, the audit log's long inputs, and Deshacer's lists included; a confirmation that covers more than one page names its whole count.

**Escape.** Escape closes the menu-dialog and returns focus to Menú (call 2c); cancels a confirm-dialog, as Cancelar does (call 4a); acts as Seguir conectado on the idle warning (A4; Late 13, L169); and, in Release 2, dismisses a chart's readout without moving focus or the pointer. Nothing else listens for Escape.

**Pointer and targets.** Every target is at least `{spacing.tap}` on both axes (NFR-3). A row with one link makes the whole row its target (call 3c); a row with more than one destination never does (RESTYLE-SPEC L310 to 311). Controls never shift under the pointer, in dialogs above all (call 4a). The one set of positions under the floor is Proyección's per-day positions in Release 2, which meet 2.5.8 through its Equivalent exception, Ver como tabla.

**Forms.** Labels, hints, validation, and what stays after an error follow the field row in Component Patterns, and submit follows the control row. A date field defaults to today's Bogotá date where the PRD says so (FR-11). Each field kind declares its keyboard:

| Field kind | Type and keyboard | Other rules |
|---|---|---|
| Amount, rate, quantity | `type="text"`, `inputmode="decimal"`, never `type="number"`, which would empty a refused entry instead of keeping the typed text | `autocomplete="off"`; parsed under R-13 and normalised on commit, never formatted while typing, so paste and the caret stay whole; if the phone pass finds no comma on the decimal key, amounts keep the default keyboard |
| Date | `type="text"` on the default keyboard, never a native date input, whose display order follows the browser's language | Accepts dd/mm/aaaa and aaaa-mm-dd (R-13), and hoy and ayer as R-13's relative words in Spanish; Claude's tools keep their own (Late 1, L157) |
| Masked account number | `type="text"`, `inputmode="numeric"` | `autocomplete="off"`; keeps only the last four digits (FR-18) |
| Rule text, the feed's text filter | `type="text"` | `autocorrect="off"`, `autocapitalize="none"`, `spellcheck="false"`, since both match substrings (FR-24, FR-31) |
| Every filter field | Its kind's type | `enterkeyhint="search"`, since Enter submits (call 3e) |
| Email, password, code | As Iniciar sesión, Fields | Paste and password managers accepted (3.3.8) |
| Notes | A textarea | Enter adds a line |

**Filters.** As Component Patterns, filter-form and result-line.

**Paging.** Anterior and Siguiente with the position in words and tabular figures; no infinite scroll and no page size control (call 3f). The address holds a stable position rather than a count of rows to skip, so Back, reload, and Siguiente return the same rows while others are added or voided (FR-10); the position and total are counted as each page loads (Notes for the architecture step).

**Status lines.** As Component Patterns, status-line.

**Dialogs.** Three kinds, all native modal dialogs that make the page behind inert: the menu-dialog (call 2c), the confirm-dialog (call 4a), and the idle warning (A4). None dismisses on a click outside. One dialog at a time, except the idle warning, which may open over an open dialog, since the idle end does not wait.

**Disclosure.** As Component Patterns, disclosure.

**Drop zone.** A dropped file and a file chosen with Elegir archivo take the same path into the mapping or the preview (G1, G3), read at once, as the drop-zone's line says beforehand (3.2.2). No modern-web-guidance guide covers a file drop zone, so the native file input carries the behavior, behind a label that shows the page's own words.

**Charts (Release 2).** Pointer hover, a tap, and keyboard focus move one readout that lists every series, value first, snapping to the day or month (call 5a). A focused chart moves its readout one day or month per arrow key; its focus stop takes a role that receives arrow keys and takes its name from the headline sentence, the role an architecture call (B, L153). A tap moves the readout to the nearest day or month and leaves it there until another tap or until focus leaves the chart; a scroll that starts on the chart never moves it. The readout never covers the focused point, stays while the pointer is over it, closes with Escape, and is `aria-hidden`: it enhances and never gates, and Ver como tabla opens the chart-table, which holds every value and is the path for assistive technology (call 5, L68; WCAG 1.4.13).

**Motion.** Only transform, opacity, and a control's `border-color` on hover animate (RESTYLE-SPEC L199; L127). Nothing animates on load, and the focus ring never animates. The durations, the easing, and their collapse under `prefers-reduced-motion: reduce` are the contract's motion tokens (C, L108; portfolio EXPERIENCE.md L717 to 720), set out in DESIGN.md, Brand & Style.

## Accessibility Floor

**Target.** WCAG 2.2 AA in full (NFR-3), stricter than the contract's stated 2.1 AA, for every component the app builds: FR-58 builds the vocabulary natively here, so no 2.1 AA statement covers this app's tables, forms, dialogs, live regions, or charts (A19). On top of it, the contract floor: 44px targets on both axes, a visible focus ring that appears instantly and is never removed, reduced motion honoured, no horizontal scroll at 360px, a skip-link first, one h1 per page, and body text of 14px or more (NFR-3).

**The six criteria new in WCAG 2.2**, met on every screen (L18, L32; PF-19):

| Criterion | How every screen meets it |
|---|---|
| 2.4.11 Focus Not Obscured (Minimum) | `scroll-padding-top` is measured from the rendered sticky header on every screen, and on every data-table it also covers the sticky column headers (calls 2e, 3c); the sidebar sits beside the content, never over it (call 2a); the menu-dialog, the confirm-dialog, and the idle warning are modal panels that make the page behind inert, so focus cannot rest under them, and inside the menu-dialog the panel's own scroll padding equals its sticky Cerrar top's rendered height, so a focused link never sits under it; there is no toast or popover (call 4b). The one non-modal overlay is Release 2's chart readout, which never covers the focused point. ui-atoms/state-aware-sticky-headers.md gives the scroll padding technique; its stated Baseline (container scroll-state queries, Limited availability) covers only stuck-state styling, which this spine does not use |
| 2.5.7 Dragging Movements | The one drag is Importar's drop-zone, and Elegir archivo is its single pointer alternative; no slider exists, so scenario amounts are typed; nothing is reordered by dragging (G3). In Release 2 a tap sets a chart's readout, never a drag along the axis, and Ver como tabla holds everything the readout shows |
| 2.5.8 Target Size (Minimum) | Every target is at least `{spacing.tap}`, 44 by 44 CSS px, above the criterion's 24 (L32; NFR-3), measured in a browser rather than read off the CSS (portfolio EXPERIENCE.md L741 to 746). Proyección's per-day positions (about 11 CSS px apart at 1440, 3 at 360) meet it through the criterion's Equivalent exception: Ver como tabla reaches every day at the floor |
| 3.2.6 Consistent Help | No help mechanism exists in the MVP; field hints stay inline, outside 3.2.6; a later help mechanism takes a fixed header slot before Salir, the same place on every screen (L50) |
| 3.3.7 Redundant Entry | Column mappings are saved per account and reused, and a remap opens with the saved mapping filled in (FR-27); filters live in the address (call 3e); a preview's category changes save to the staged row at once; a rule saved from Por revisar or Movimiento starts from the transaction's text; every field keeps its value after an error (call 4e); a failed sign-in step keeps the email, while the password field clears, the security exception the criterion allows, and a password manager can fill it again (Composition 2, L174). Importar's prefilled account on a repeat import is a convenience, not this criterion, since a new import is a new process |
| 3.3.8 Accessible Authentication (Minimum) | The password and TOTP fields accept paste and password managers (NFR-3): the email field takes autocomplete username, the password current-password with Mostrar, the code one-time-code in a single field (the guides Build a sign-in form that follows best practice and SMS OTP form verification; inputmode Widely available since 2021-12-07). The setup key below the QR code keeps a setup possible without scanning, a phone's own screen included (A3; Composition 2, L174) |

**Timing (2.2.1).** The 30-minute idle end is a time limit the content sets, so the idle warning gives it the criterion's Extend option: two minutes ahead, a dialog that states the time in words with no countdown and says unsaved input will be lost, with Seguir conectado first, which restarts NFR-4's idle clock and repeats without limit (A4). The 24-hour end falls under the criterion's 20-hour exception and gives no warning (A4).

**Meaning without hue.** Sign, words, position, and structure carry every meaning, and every screen passes the greyscale check with the words masked (FR-59; F-9 ruling, L124). Every control's visible name is its accessible name, so 2.5.3 Label in Name holds by construction (call 6b). The only marks are the 4px square dot drawn in CSS, the true minus and the plus, and the middle dot as a separator, all inside the contract's font subset or drawn in CSS (call 6c); a select's arrow is the browser's own control, not a mark the app adds, so it stays (Composition 4, L176). The dot carries one visually hidden phrase, requiere atención, the same wherever it appears, so its meaning reaches assistive technology (WCAG 1.1.1, 1.3.1); on the current through row the words say it as well (A20). Whether a Spanish screen reader voice speaks the true minus and the plus at its default punctuation level is checked in the recorded pass; if a sign is dropped, the amount carries a hidden word, menos or más, beside an `aria-hidden` sign, so call 1a's visible form stays (Verification).

**Forced colors** (call 8b, L86). Under Windows contrast themes or the browser's emulation, every screen still shows the focus ring, the current page, every state, and every chart and meter mark. Meaning-bearing marks (the dot, meter fills, bars, confidence cells, the selected state) are drawn as borders, outlines, strokes, or text, never as a background colour alone; under `forced-colors: active`, chart and meter marks take system colours. Decorative grounds (the wide row hover, raised panels) may vanish without loss. The focus ring stays an outline. These rules live in the app's own CSS, since the contract is vendored unchanged. The accent dot is a zero-size box with a 2px border, so it survives as a border (RESTYLE-SPEC L449). This app adds the forced colors check to the portfolio's checks because contrast themes repaint hue and background colour, this app's meaning rides on structure that must survive that, and the portfolio publishes no rule for it.

**Text at 200 percent** (call 8a, L85). Every screen at 360 CSS px with text at 200 percent shows no horizontal page scroll; nothing is clipped, overlapping, or unreachable; every action is present. So the shell and row thresholds are authored in em, no global overflow clip hides overflow, and grid text columns take `minmax(0, 1fr)` (accessibility/respect-os-text-scale.md: breakpoints must not assume the default text size; em-based media queries or container queries instead). Every element that shows stored or typed text (descriptions, notes, names, rule text, log inputs, file names, result-lines, notices) breaks a long unbroken token anywhere (`overflow-wrap: anywhere`), so a long reference number never runs over the amount beside it, while amounts and dates keep DESIGN.md's break rule (Typography, Money, dates, and numbers). Reflow also holds at 320 CSS px (1.4.10), and every screen keeps working under text spacing of line height 1.5, paragraph spacing 2em, letter spacing 0.12em, and word spacing 0.16em (1.4.12), where a headline figure that no longer fits its column may break after a thousands dot. The headline figure's `{typography.display}` size follows the text setting wherever its 2.25rem floor binds (below about 400 CSS px at the default text size, 800 at 200 percent text, so at 360 always) and the viewport between there and its ceiling; at 360 with text at 200 percent that floor is 72px, at which no amount of seven digits or more fits the 280px column, so the headline caps its size by its column: a figure of up to nine digits stays on one line, and one of ten or more may break only after a thousands dot (DESIGN.md, Recorded departures). A font-relative middle term is a contract change request (Notes for the architecture step). Chart text keeps its type token's size at every width (Responsive & Platform).

**Structure and announcements.** One h1 per screen, heading levels never skipping (portfolio EXPERIENCE.md A-7); each step of a screen with steps has its own section-heading. Every dialog has a name: the menu-dialog is Menú, a confirm-dialog its question, with its consequence line as its description, and the idle warning its sentence. A data-table keeps its table semantics in its stacked form, every cell's column name exposed (L59), with a row header per row and a name per table (Component Patterns, data-table). Results and counts are announced through `role="status"` (status-line, result-line), each present and empty before its text arrives (A13); a Cargando that follows the owner's own action is announced once; field errors through one polite announcer (call 4e). A choice's state is exposed: a chooser's options and Mostrar through `aria-pressed`, the current view of Movimientos through `aria-current="page"`, Ver como tabla through `aria-expanded` (WCAG 4.1.2). The UI is dark only, with `color-scheme: dark` on the root and in the document head, so native controls, scrollbars, and the first paint follow (visual-design/dark-mode.md, Baseline: color-scheme Widely available since 2022-02-03; the contract's hand-fix list; Responsive & Platform). The document language is es-CO on every page, error pages included (FR-62; R-1; NFR-2), and each document title names its screen (Information Architecture, Page titles).

## Key Flows

The PRD's journeys, mirrored by name and step (K, L103; L15), with Mariana, introduced in this file's opening, as their protagonist. Her accounts: a COP savings account, a savings pocket kept as a second COP savings account, a USD savings account, two credit cards with cuotas (one with a linked USD card account), a car loan, a mortgage, and a crypto account holding one crypto asset. Steps are quoted from the PRD; the line under each names the screen and components it touches, or "In Claude" where the step happens outside the app. The climax is the beat K fixes. The journeys show the whole MVP; a step on a Release 2 surface says so.

### UJ-1. Mariana sets up her accounts on a Sunday afternoon.

1. "On her laptop she signs in with her password and TOTP code; the dashboard is empty and points her to accounts."
   Iniciar sesión (field, otp-field, control); Resumen (empty-line with its text-link).
2. "She adds each account with its opening balance and date, and marks which ones receive statements."
   Cuentas (disclosure Nueva cuenta, field, checkbox, control, account-row).
3. "For each card she enters the statement cut day, payment due day, EA rate, the savings account that pays it, and the cuota purchases still running on her last statement, each with its original amount, cuota count, and cuotas already billed; these purchases leave the opening balance as it is."
   Cuenta, terms (field, list-row, control).
4. "For the car loan and the mortgage she enters the EA rate, installment, payment due day, remaining term, extra payment rule, and paying account."
   Cuenta, terms (field, control).
5. "Her crypto account holds 0,0125 units of a crypto asset bought for COP 4.100.000."
   Cuentas, Nueva cuenta, the opening quantity and its COP cost together (field; Late 5, L161); Cuenta, the crypto holding (amount, freshness-label).
6. "She sets a cash buffer of COP 1.500.000 on her main COP savings account."
   Cuenta, Colchón (field), Release 2 (FR-43); absent in Release 1.
7. **Climax.** "The dashboard now shows her net worth with the dates of the TRM and the crypto price it used."
   Resumen (headline-figure, freshness-label); mock: [key-resumen.html](mockups/key-resumen.html).

**Failure path.** "she types a card's rate as "24,0"; the app stores 24,0 percent EA and shows the monthly equivalent, 1,81 percent, beside it, so a monthly rate typed as EA would stand out at once."
Cuenta, terms: the rate field shows 1,81 % beside 24,0 % EA as soon as the value is committed (FR-22).

### UJ-2. Mariana connects Claude.

1. "In claude.ai she adds a custom connector with her Cuatro Finance address."
   In Claude.
2. "The app's sign-in opens; she enters her password and TOTP code, and the consent screen names the client, Claude, before she grants read and write."
   Iniciar sesión (field, otp-field, the line naming the connecting client); Autorizar acceso (consent-panel, control Permitir lectura y escritura; Salir in the header).
3. **Climax.** "Back in Claude she asks for her net worth, and Claude answers with the app's figure and its rate date."
   In Claude. The figure and its date are the ones Resumen shows, from the same money layer (FR-19).
4. "Minutes later an email names the new client; the connected-clients page lists Claude with both scopes, today's date, and the date each scope's grant lapses."
   The alert email (outside the app); Alertas (alert-row); Conexiones y registro (client-row).

**Edge case.** That evening she connects Claude Code on her laptop; its sign-in completes and it connects.
Iniciar sesión; Autorizar acceso names Claude Code; Conexiones y registro lists it as a second client-row.

**Failure path** (A15, L146). A client outside the app's two-entry allowlist (Claude, Claude Code) asks to connect: after her password and TOTP, Autorizar acceso refuses it in one line and shows no grant control, so nothing connects (FR-51).
Autorizar acceso (consent-panel, the refusal line alone; Salir in the header).

### UJ-3. Mariana tells Claude about her day.

1. "After dinner, in Claude Desktop, she writes: "Today I paid 48.000 for lunch from my savings account, and my music subscription charged USD 6,99 to my dollar account.""
   In Claude.
2. "Claude records both through the AI connection: the lunch on her COP savings account, dated today in Bogotá and filed under Restaurantes by her rules; the subscription on her USD savings account at its locked rate, where it fulfils this month's occurrence of the subscription's recurring expense event."
   In Claude. The fulfilled occurrence shows on Recurrentes, Release 2 (FR-41).
3. "Each record call finds no likely duplicate, so it stores the transaction and echoes it, and Claude shows her the echo."
   In Claude.
4. "Claude adds that Restaurantes is at 82 percent of this month's budget, a figure from the app."
   In Claude. The same figure is Presupuestos' meter, Release 2 (FR-33).
5. **Climax.** "Both transactions sit in the feed with source Claude, each undoable."
   Movimientos (data-table: −COP 48.000 under Restaurantes and −USD 6,99, each with Fuente Claude per V4, both found by the Fuente value Claude); Movimiento (log-entry with its undo); mock: [key-movimientos.html](mockups/key-movimientos.html).

**Failure path.** "when she adds "and 35.000 for a taxi on my card", Claude asks which of her two cards before recording; a record call naming only "my card" would store nothing and return both cards."
In Claude. Nothing reaches the feed until she names the card (FR-56).

### UJ-4. Mariana's card statement arrives and she asks how far she can go.

1. "The card offers no spreadsheet export, so she unlocks the statement PDF, drops it into Claude Desktop, and asks: "How bad is my debt, and should I pay just the minimum or can we afford more?""
   In Claude.
2. "Claude reads the statement and stages its 23 rows: 9 match transactions she had told Claude about, 2 are later cuotas of purchases already in the ledger and link to them, 1 is a near duplicate, and 11 are new, including a laptop stand bought in 6 cuotas."
   In Claude. The classes are the ones Importar's preview groups show (FR-28; G2).
3. "She says go ahead; Claude confirms the import and enters the statement's closing balance and closing date, minimum payment, and payment due date, which wait in the review queue."
   In Claude. Por revisar receives a Por confirmar item for the statement entry, and the near duplicate waits there too (review-item).
4. **In-app beat** (K). "She confirms the statement entry with one tap in the app; the closing balance equals the cleared balance, so the card reconciles."
   Por revisar (review-item, Confirmar, status-line); Cuenta (statement-entry result, computed: Conciliada, since the difference is zero, A10); mock: [key-por-revisar.html](mockups/key-por-revisar.html), its Por confirmar section.
5. "Claude then asks the app for her debts and this month's payment plan: COP 23.400.000 of debt across both cards, the car loan, and the mortgage, with COP 1.960.000 of minimum payments due."
   In Claude. The same figures are Deudas' payment plan, Release 2 (FR-39).
6. **Climax.** "It compares avalanche and snowball, which both put the extra on the card first, and runs two payment scenarios for the card: the minimum, or the minimum plus COP 300.000 a month, which the scenario reports as paying the card off 7 months sooner with COP 640.000 less interest while the paying account's lowest balance stays above its cash buffer."
   In Claude. The same compute is Deudas' Comparación and Escenarios, Release 2 (FR-38, FR-40).
7. "Claude recommends the extra 300.000, quoting the figures and the provenance line the compute response returned."
   In Claude. The app labels no option recommended; Claude reasons, the app computes (FR-38; C).
8. "She agrees; Claude saves it as her monthly extra, paid from her main COP savings account, and the payment plan and forecast update."
   In Claude. Deudas' plan-lines and Proyección show it, Release 2; the write sits in the audit log, undoable (FR-55).

**Failure path.** "if the extra would take the paying account below its cash buffer on any of the next 90 days, the scenario says so and Claude proposes a smaller amount."
In Claude. On Deudas, Escenarios flags the first day below the buffer (scenario-form result, FR-40), Release 2.

### UJ-5. Mariana imports her bank's export in the app.

1. "At her desk she downloads the month's XLS export of her COP savings account and opens import."
   Importar (field, where she chooses the account, since a first import has none prefilled; drop-zone, Elegir archivo).
2. "The first time, she maps the date, description, and amount columns, the sign convention, the header lines to skip, and the number format; the app saves the column mapping for this account."
   Importar (mapping-form beside the file's first rows shown raw).
3. **Climax.** "The preview shows 41 rows: 6 duplicates listed and skipped, 2 near duplicates for review, 3 matches to transactions Claude had recorded, 1 row that links as the savings side of a payment already on her card, and 29 new rows."
   Importar (preview-group: Nuevos 29, Coincidencias 3, Lado de transferencia 1, Posibles duplicados 2, Duplicados 6, adding up to 41 before anything posts); mock: [key-importar.html](mockups/key-importar.html).
4. "She confirms: 30 rows post with source import (the 29 new rows and the transfer side), the 3 matched transactions become cleared, and the 2 near duplicates wait in the review queue."
   Importar (control, status-line); Movimientos (Fuente Importación); Por revisar (two Posible duplicado items).

**Failure path.** "one row inside the mapped table holds an amount the format cannot read; the app rejects the file, names the row and the reason, and posts nothing."
Importar (notice naming the row and the reason; the account stays chosen, 3.3.7).

### UJ-6. Mariana reviews the week and undoes a mistake.

1. "On Sunday the dashboard shows 4 items in the review queue."
   Resumen (count as a text-link to Por revisar).
2. "She files one uncategorized transaction and accepts the app's offer to save a rule, keeps one of a near duplicate pair, confirms a match, and links an unmatched transfer candidate to her USD account."
   Por revisar (four review-items, each resolved by its controls; each result shows in the item's place as a status-line with its Deshacer link, focus moving to the next item, A14; the rule offer is the status-line's Guardar regla, which opens the rule form on Categorías y reglas prefilled).
3. "Then she filters the feed to source Claude for this week and finds a taxi recorded on the wrong card."
   Movimientos (filter-form with Fuente set to Claude, which covers every connected client, and the date range; result-line; data-table).
4. **Climax.** "She undoes it from the audit log, after the app lists the record the undo will change, and records it herself on the right card."
   Conexiones y registro (log-entry, its undo); Deshacer (undo-preview, Deshacer); Movimientos (Nuevo movimiento); mock: [key-conexiones.html](mockups/key-conexiones.html).
5. **Resolved.** "The queue is empty and both cards reconcile."
   Por revisar (empty-line); Cuenta (Conciliada on both cards, recomputed after the undo and her new entry, A10).

**Failure path.** "undoing a transaction that a later import matched warns that the matched statement row will post as a new transaction, and applies only after she confirms."
Deshacer (undo-preview with the warning as a notice above Deshacer; the page is its own confirmation, so pressing Deshacer is her confirmation and no extra dialog opens, call 4a).

### UJ-7. Mariana resets the month's budget split with Claude.

1. "On the 1st, once last month has closed, she asks Claude how her budget went and how to split the new month."
   In Claude.
2. "Claude reads six months of budget history: Domicilios over its limit in 4 of 6 months, Ropa under in 5."
   In Claude. The same history is Presupuestos' Historial, Release 2 (FR-34).
3. **Climax.** "It proposes moving COP 120.000 from Ropa to Domicilios and holding Restaurantes."
   In Claude, the proposal drawn from six months of history, all through Claude (K).
4. "She agrees, and Claude writes this month's budgets."
   In Claude. Presupuestos' meters show the new limits, Release 2; the writes sit in the audit log, undoable.

**Failure path.** "she asks for a weekly budget for Mercado. Claude explains that budgets are monthly in this version and drafts a development prompt for weekly budgets, written generically with a fictional owner and no figures from her ledger, which she reviews before taking it to the repository."
In Claude. The app stores nothing for a capability gap (FR-57).

### UJ-8. Mariana plans a laptop upgrade.

1. "She tells Claude she wants a new laptop in about 8 months, around COP 6.000.000."
   In Claude.
2. "Claude asks the app for her income events, recurring expense events, minimum payments, budgets, and forecast, then for a goal plan: COP 750.000 a month reaches the target on time."
   In Claude. The same goal plan is Metas', Release 2 (FR-35).
3. "She asks whether to keep the money in her savings pocket or buy USD each month."
   In Claude.
4. "Claude talks it through in qualitative terms, says the comparison is not from the app because no tool computes it, and names any figure she offers as hers, not the app's."
   In Claude.
5. "She picks the pocket."
   In Claude.
6. "Claude creates the goal "Portátil nuevo" with a monthly contribution from her main COP savings account into the pocket."
   In Claude. Metas lists the goal; Recurrentes lists its planned contribution, Release 2.
7. **Climax.** "The goal shows on track, and its contributions appear in the forecast."
   Metas (list-row, meter, status-mark); Proyección (line-chart, small-multiples), Release 2.

**Failure path.** "in the month a yearly insurance payment lands, the contribution would break her cash buffer; the goal plan flags that month, and with her agreement Claude lowers that month's contribution and raises the two months around it, each a change to one occurrence."
Metas (the flagged plan-line); Recurrentes (the three occurrences, each changed on its own), Release 2.

## Money display

**Formats** (R-1, NFR-2). es-CO conventions: a period groups thousands and a comma marks decimals. COP shows no decimals; USD shows two (A-8); a crypto quantity keeps its asset's precision, shown exactly and never rounded to zero (FR-21); a UVR balance shows 6 decimal places with the label UVR (R-8). A COP amount carries the code COP and a USD amount the code USD, never a bare "$"; a crypto quantity carries its asset's code, printed first like any code, as in XYZ 0,0125 for Mariana's made-up asset (R-1; Composition 5, L177). A four-digit COP amount reads 1.234, and COP never shows a stray ",00" (NFR-10). Every figure takes tabular figures and sits right aligned in a column (call 1a).

**Amounts on one line** (L200). An amount never breaks between its code and its figure: the two join with a no-break space (U+00A0), and the sign attaches to the code, as in −COP 48.000. In a detail line, the separator dot ends the item before it, so no line starts with it.

**The sign rule** (call 1a, L37). A transaction's amount sits in one signed column, and the sign shows the effect on the owner's position: money leaving an asset, or added to a debt, reads minus; money arriving, or debt paid down, reads plus. Both signs are always printed, the true minus U+2212 (never a hyphen) and an explicit plus, in sign, code, figure order: −COP 48.000, +COP 300.000, −USD 6,99 (Mariana's lunch, her monthly extra arriving on the card, and her subscription; UJ-3, UJ-4). A liability's rows are never signed from the debt's side: a card purchase of COP 35.000 reads −COP 35.000 on the card, and a card payment reads +COP on the card and −COP on the paying account, both as Transferencia with the other account's name (call 1a, L38).

**Positions** (call 1b, L39). Position and words carry debt, never a negative figure. Accounts sit in two groups, Activos and Deudas. An asset reads Saldo and its figure; a liability reads Deuda and a positive figure, Deuda COP 0 when nothing is owed; an overpaid card reads Saldo a favor, stays in Deudas, lowers the Deudas line, and is left out of total debt; from Release 2 it shows no minimum, while Release 1 shows its latest statement's entered minimum (FR-36). Debt subtracts only in net worth, written out as the sum Activos, Deudas −COP 23.400.000, Patrimonio neto, with Mariana's debt total, which Resumen's debt summary reads as Deuda total COP 23.400.000 (UJ-4 S5). A total or a forecast (Patrimonio neto, the Activos line, a projected balance), which is neither a transaction nor an account's position, prints no sign at zero or above and the true minus below zero (NFR-2). An asset account below zero reads Sobregiro and a positive figure, as Saldo a favor serves an overpaid card; it stays in Activos and its amount lowers the Activos line (Late 3, L159).

**Transfers** (call 1a; FR-26). A transfer row carries the word Transferencia and the other account's name, and never counts as spending or income. Across currencies, the implied rate and its spread against the TRM are an informational line on the transfer, never spending or income.

**Rounding for display** (NFR-1 is the rule). What the owner sees of it: stored COP keeps its centavos and shows rounded half-even to the peso, never changing what is stored (L-8); a shown total rounds the exact sum, so the sum of its rows can differ from it by a peso; divided amounts carry the residue on the last part; the goal plan's contribution needed rounds up (FR-35); the export writes stored values, never the display rounding (FR-15).

**Rates** (FR-22, R-3; V2). Every interest rate is entered and stored as an EA rate and shows its monthly equivalent beside it to 2 decimal places, as in 24,0 % EA beside 1,81 %. A percentage takes a space before its sign.

**Dates and times** (V2; R-9; NFR-2). dd/mm/aaaa everywhere, in tabular figures; every date is a Bogotá calendar date; a transaction entered at 21:00 in Bogotá keeps that Bogotá date (FR-11); times are 24-hour Bogotá time, whatever the device's zone. A date field accepts the two forms R-13 declares, dd/mm/aaaa and aaaa-mm-dd, and hoy and ayer, R-13's relative words in Spanish, each read as a Bogotá date; Claude's tools keep their own (Late 1, L157).

**Freshness words**: as State Patterns, Global rules, Stale and freshness.

**Amount bounds and R-13 as the owner sees them.** Amounts go up to 99.999.999.999,99 in COP or USD, and one unit more is refused (A-14, NFR-10). Text parses one way (R-13); an accepted value shows in its normalised form, and a refused one keeps the typed text in the field with the refusal beside it, never rounded; a decimals refusal names the code it applies to, COP, USD, or the crypto asset's:

| Typed | Declared as | What the owner sees |
|---|---|---|
| 48.000 | COP | COP 48.000 |
| 48000 | COP | COP 48.000 |
| 1.500.000,50 | COP | Accepted and stored in centavos; shows COP 1.500.000, rounded half-even to the peso for display (L-8) |
| 1.500.000,555 | COP | Refused: more decimals than COP's centavos |
| 1.50.000 | COP | Refused: a group is not three digits |
| 1'500.000 | COP | Refused: the apostrophe separator is not accepted |
| 6,99 | USD | USD 6,99 |
| 6.99 | USD | Refused: a group is not three digits, and a period never marks decimals |
| 0,00012 | an asset held to 8 decimal places | 0,00012 after the asset's code, as in XYZ 0,00012 |
| 0,000000001 | an asset held to 8 decimal places | Refused: more decimals than the asset allows |
| 31/12/2026 | dd/mm/yyyy | 31/12/2026 |
| 2026-02-30 | yyyy-mm-dd | Refused: no such date |
| yesterday | relative date | The Bogotá date before today; R-13's own test row, a word Claude's tools keep, while a date field takes ayer (Late 1, L157) |
| 2026-11-26 03:00 UTC | timestamp | 25/11/2026, the Bogotá date; a timestamp arrives through Claude or a file, never typed |

The refusal wording in Spanish is in Voice and Tone, Screen strings.

## Provenance, confirmation, and undo

**Sources** (V4; FR-24; FR-55). Every transaction shows its source: Manual, the connected client's display name, or Importación; the feed's Fuente filter offers Claude for every connected client at once, so UJ-6 S3's "source Claude" is one choice. Every account term, cuota purchase, rule, statement entry, opening balance, starting debt, and adjustment records its provenance: the owner in the app, Claude through a named connected client, or an import (FR-65). The reconciliation names who entered the closing balance and who confirmed it (FR-29).

**Owner-only confirmation** (FR-65). An account term, a statement entry, an opening balance, a starting debt, or an adjustment that Claude enters waits in Por revisar as a Por confirmar item and takes effect only when the owner confirms it with one tap in the app; a statement entry's values confirm together. Rejecting it leaves the previous value, if any, in force; a statement entry Claude entered new, with no earlier value in force, is discarded (Composition 9, L181). Only the owner confirms, never Claude (FR-32). Each Claude entry waits as its own item, showing the value in force as it is now; when that value changed after Claude's entry, Confirmar names the write that changed it before it applies (A6). Undoing a confirmation or a rejection returns the input to waiting, with the previous value in force. Every other Claude write takes effect at once, logged and undoable.

**In-place confirmation** (G5, L98). FR-65's optional confirmation of a Claude-entered cuota purchase or rule happens on the record itself, on Cuenta or on Categorías y reglas: the record's row carries the status-mark Registrada por Claude and a Confirmar control. FR-32's queue stays as listed.

**Owner actions in the app.** No write tool deletes or archives an account, merges or archives a category, sets a balance or a debt directly, sets a cash buffer, changes an opening balance, opening date, or starting debt other than by an adjustment, flags a subscription as unwanted, or changes sign-in, TOTP, connected clients, or alert settings; these stay owner actions in the app (FR-54). A deletion requested through Claude becomes a void (FR-54).

**Undo** (FR-55). The owner can undo any logged write from the app, except a write a job derives from state, which is never undone on its own and offers no undo: a rate re-lock (R-2), a first rate lock or an official TRM replacing a manual one with its re-locks (FR-20), a missed mark (FR-41), and a statement expected item (FR-29). An undo reverts one write call as a unit: it first lists every record it will change, with before and after values, on Deshacer, and restores only the fields that write changed. Every Deshacer link, a status-line's included, opens that write's Deshacer page; nothing undoes at once. Undoing a write that created a record voids that record whatever later edits changed, so it stays in history. Undoing a whole import also returns its matched rows to skipped and the transactions they cleared to uncleared with their own amounts, listed apart on Deshacer, which says so (Late 8, L164). An undo, a range undo included, is itself a logged write and can be undone. Deshacer's page is its own confirmation, its warnings included (call 4a).

**Refusals** (FR-55, FR-54). An undo is refused, naming the write that changed a field it would restore, or naming the live records that reference a record it would void; the owner can archive an account or a category instead. A Claude client past its write limit (100 write calls an hour, 500 a day, A-13) changes nothing; the owner sees the first refusal in each hour or day as a write limit alert naming the client in Alertas, and each refused call in the audit log.

**Range undo** (FR-55; G4). Started from a client's row in Conexiones y registro, a revoked client's included (A9): a date range of whole Bogotá days, entered in the row's Deshacer por fechas disclosure (Composition 6, L178), then the preview list on Deshacer (every record it will change, that client's writes newest first, each refused single undo listed and skipped, the whole count stated and paged at 50), then Deshacer on that page, which is its own confirmation; if a listed record changed after the list was made, the list refreshes first (A8).

**Every confirmation, and where it shows.** On Deshacer each is a notice above the action, and a named choice is the page's own pair of controls, with no extra dialog; everywhere else each is a confirm-dialog (call 4a):

| Confirmation | Choice | Where | Source |
|---|---|---|---|
| Revoking a client | Revoke, or cancel | Conexiones y registro, confirm-dialog | call 4a (L61) |
| Deleting an account | Delete, or cancel | Cuenta, confirm-dialog | call 4a (L60); A13 |
| Voiding a transaction a statement row cleared by a match | Post the row as new, or keep it skipped; a void through Claude leaves this choice in Por revisar | Movimiento, confirm-dialog | FR-25 |
| Undoing a void when a transaction posted since is a likely duplicate | Deshacer y anular el duplicado, or Deshacer y conservar ambos | Deshacer, notice and pair of controls | FR-55 |
| Undoing an import match | The statement row will post as new; Deshacer is the confirmation | Deshacer, notice | FR-55, UJ-6 |
| A write that changes a reconciled statement's cleared balance (a create, a change, or a void, adjustments included) | Confirm the write, which takes the mark off each statement it names until its difference is zero again | Movimiento, Cuenta, Importar, Por revisar: confirm-dialog; Deshacer: notice | FR-29; A10 |
| The range undo | Deshacer applies the listed writes, except the refused ones it lists as skipped | Deshacer, notice with the count | FR-55 |
| A likely duplicate, or a date on or before the opening date, at manual entry | Save anyway, or cancel | Movimientos, confirm-dialog | FR-11, FR-18; B (L153) |
| Regenerating the backup codes; moving TOTP | Go ahead, or cancel | Configuración, confirm-dialog | FR-63; B (L153) |

## Release gating

The release sequence is binding: Release 1, the working ledger, launches at its first deploy; Release 2, the planning features, starts only after one statement cycle is reconciled on every account that receives statements (§9.3, §10). FR-60's rule holds in each release (Information Architecture, Navigation groups).

| Screen | Release 1 ships | Release 2 adds |
|---|---|---|
| Iniciar sesión | Everything on it | Nothing |
| Autorizar acceso | Everything on it | Nothing |
| Resumen | The empty-state pointer, Patrimonio neto with conversion dates, the debt summary, the review count, each account's current through date | Budget status (meters), the lowest forecast balance with its confidence and what the forecast leaves out |
| Cuentas | The two groups, new account, the net worth sum | Historia del patrimonio (FR-46) |
| Cuenta | Terms as record keeping (cuota counts, purchase rates and dated card rates, due days, statement minimums, splits), opening values and adjustments, statements and reconciliation, the manual crypto price and UVR (UVR only if FR-23 applies), archive or delete, the in-place confirmation | Colchón (FR-43), installment schedules, the estimated minimum, payment spread terms, the credit balance rule, and the short or missed payment flags (FR-36, FR-37) |
| Movimientos | The feed, Nuevo movimiento, Por categoría | Nothing new on the screen; Informe de gastos links into it |
| Movimiento | Everything on it | The goal contribution and withdrawal marks (see Metas); on a loan or mortgage payment, the lender's split, which replaces the computed one as an audited write (Late 10, L166) |
| Importar | Everything on it | Nothing |
| Por revisar | Twelve item types | Occurrence items; price change items once FR-42 starts; Pago por dividir stops arising once the computed schedule supplies the split, and items open at the launch stay until resolved (FR-37; Late 10, L166) |
| Alertas | Eight always-on types, daily Claude write counts, failed sends | Budget threshold or limit, statement expected, both on by default (Late 11, L167); a budget alert as one row per run and level with its count, opening Presupuestos (Late 12, L168) |
| Categorías y reglas | Everything on it | Nothing (a merge sums budgets once budgets exist) |
| Conexiones y registro | Everything on it | Nothing |
| Deshacer | Everything on it | Undo of Release 2 writes, by the same rules |
| Configuración | Seguridad, Estado del sistema, Tasas, Exportar, the current through limit, the statement expected allowance (P2 corrected, L121) | Alertas y resumen semanal, the statement expected alert's setting among them; Festivos |
| Presupuestos, Metas, Deudas, Recurrentes, Proyección, Informe de gastos | Absent | Each whole; Recurrentes' proposals only once FR-42's trigger is met |

**Navigation per release.** As Information Architecture, Navigation groups.

**No link to a missing page.** In Release 1 no part of any screen links to a Release 2 screen, and no Release 2 section renders as empty, disabled, or announced: it is simply absent (call 4d). The same holds for the gated FR-42 proposals and price change items, and for FR-23's UVR fields if Open Question 1 resolves no ("the UVR fields are removed", FR-23).

**Fix-first screens.** Replacing a fix-first defect's screen with its redesigned version, after this UX step, counts as fix-first work and pulls FR-58's adoption forward for that screen; patch or replace stays the epics step's call (§10 item 1; PF-3). Adopting the contract one screen at a time this way is a recorded departure from the portfolio's rule to adopt fully or not at all (L126; DESIGN.md, Recorded departures).

## Verification

| Check | What passes | When |
|---|---|---|
| FR-58 manual pass (call 8c, L87; A17) | Pass or fail recorded per screen, for seven checks: keyboard reach and operation with visible focus; 360 CSS px wide; greyscale with the words masked; reduced motion forced; 200 percent text at 360 CSS px; forced colors; one pass on a real phone browser | Each release, for the screens it ships |
| WCAG 2.2 AA in full (NFR-3; A19) | Every A and AA criterion, the six new in 2.2 met as Accessibility Floor states, for every component the app builds: an automated rule engine run on every screen inside the journey checks (NFR-10; the engine is an architecture call), and the manual pass operating each component | Each release, recorded beside the FR-58 pass |
| The contract's floor checks (NFR-3; addendum §7) | F-1 to F-12 on every screen the release ships, stricter than the portfolio's public-surface scope. F-2 reads each face's `FontFace` status and the network, never the computed font family, on a screen inside the shell, where the wordmark, body text, and labels render all three faces. F-12 reads twice (L127): the shell at viewports of 359, 390, 759, and 761 CSS px, which straddle its threshold at the default text size, and the rows at content-column widths of 759 and 761 CSS px, which straddle theirs. The app renders no row on RESTYLE-SPEC § 2's grid template (its tables sit in seam S-6 and its lists are hairline rows), so F-12 reads § 1 and § 1b geometry and the breakpoint, as RESTYLE-SPEC's R14 allows (RESTYLE-SPEC L774). Recorded departures read as passes beside the checks they touch: the wide row's hover ground under F-4's hover read (call 3b), and `{breakpoint.one}` in em with the container query under F-12 (call 2d) | Each release |
| FR-61 automated 360 check | At 360 CSS px, and at 320 for WCAG 1.4.10, every screen shows no horizontal page scroll, no clipped or overlapping text, and every action the desktop layout offers, checked automatically per screen under mobile emulation (the viewport meta honoured, touch, a coarse pointer), with one fixture holding an unbroken 80-character token | Before every push and in the continuous checks, with the rest of the tests (NFR-10; FR-17) |
| Desktop acceptance (FR-61, A-14) | Every screen accepted at 1440 by 900 CSS px | Each release |
| Lighthouse (NFR-9) | Resumen and Movimientos score performance at least 90 and accessibility 100 on desktop | Each release |
| Journey checks (NFR-10) | One end-to-end check per journey drives the screens, TOTP through a test authenticator, Claude's steps sent as tool calls | Release 1 runs the checks for the journey steps it ships; UJ-7 and UJ-8 come with Release 2 |
| es-CO output (NFR-10) | Four-digit COP amounts read 1.234, no stray ",00" on COP, the COP or USD code on every amount, no bare "$" | Each release |
| Text spacing (1.4.12) | Every screen keeps working with line height 1.5, paragraph spacing 2em, letter spacing 0.12em, and word spacing 0.16em applied; a headline figure that no longer fits its column under them may break after a thousands dot (DESIGN.md, Money, dates, and numbers) | Each release |
| Signs spoken (call 1a; Accessibility Floor, Meaning without hue) | With at least one screen reader per tested platform, a Spanish voice speaks the true minus and the plus on a transaction's amount | Each release |

The seven manual checks, stated for one screen:

1. Keyboard: with the pointer untouched, operate every control, dialog, and disclosure by keyboard, see the ring at every stop with nothing hidden under the header, and record where focus lands after each result.
2. 360: narrow to 360 CSS px and confirm that nothing scrolls sideways.
3. Greyscale: desaturate, mask the status words and legends, and tell every state apart by structure; then read the words unmasked as a second pass (F-9).
4. Reduced motion: force it and see nothing move.
5. Text at 200 percent: in a 360 CSS px viewport, set the browser's default text size to 32px, or the operating system's text scale to 200 percent, and reach every action. Resumen is checked with headline figures of 7, 8, and 9 digits, a negative one included, each on one line, and one of 10 digits, which may break only after a thousands dot (DESIGN.md, Money, dates, and numbers). Page zoom never stands in for it: zooming a 720px window to 200 percent yields 360 CSS px at the default text size and scales no text.
6. Forced colors: switch to a Windows contrast theme or the browser's emulation and see the ring, the current page, every state, and every mark.
7. A real phone: on Safari on iOS and Chrome on Android, focus one field of each kind, tap a control and a row, open Menú and scroll to Salir, filter the feed, choose a file, then turn to landscape with the keyboard open (A17).

## Responsive & Platform

**One breakpoint**: as Foundation, One breakpoint.

| Width | Shell | Content |
|---|---|---|
| 360 CSS px, the floor, at 100 and 200 percent text | The sticky header holds the wordmark and Menú; the menu-dialog holds the groups and Salir | Data-tables restack as stacked-row, and a matrix table scrolls inside its own labelled region (A18); an account row gives each extra detail its own line, and an undo preview row keeps Antes and Después as visible labels (Composition 3 and 6); filters fold behind Filtros; a meter's bar drops below its name; nothing truncates, the page never scrolls sideways, every action is present |
| Under the breakpoint | As at 360 | As at 360, filling the width |
| The breakpoint and up | A slim sticky header and a sticky left sidebar below it, beside the content (call 2a) | Rows inside a container narrower than the breakpoint still restack, since rows answer their container |
| 1440 by 900 CSS px | The acceptance size (FR-61) | The page's maximum width is the app's own (RESTYLE-SPEC L301 to 302), `{spacing.content-max}` in DESIGN.md |

**The document head** (FR-61; NFR-3). Every page carries `<meta name="viewport" content="width=device-width, initial-scale=1">` and nothing more, so zoom stays free and `viewport-fit` keeps its default, content inside the safe area; no zoom limit is ever set (call 8a; A16). `<meta name="color-scheme" content="dark">` sits in the head, so the canvas is dark before the stylesheet arrives, and `{colors.bg}` grounds the root, so a phone's bounce and a landscape letterbox show the ground (visual-design/dark-mode.md). Text size adjustment stays at 100 percent, so a phone does not inflate text in landscape. A `theme-color` meta is an architecture call.

**On a phone browser.** No phone surface exists (C, L108), but every screen works in one: field text is 16px under a coarse pointer, so focus never zooms the page (A16); every hover style waits for a hovering fine pointer (Interaction Primitives, Input); the menu-dialog fills the dynamic viewport and contains its scroll (Component Patterns, menu-dialog); Elegir archivo opens the phone's file picker (Screens, Importar); and every list that can grow pages at 50, the import preview included, so no page renders thousands of rows (A12). The seventh manual check opens each screen on a real phone (Verification; A17).

**Charts at narrow widths** (Release 2). A chart lays out at its container's width and never scales its text or strokes to fit. Under a `{breakpoint.one}` container the small multiples take one panel per row, an end label that would collide moves above the highest point of the line beneath it, the paired columns keep their minimum width by showing the last three months while their chart-table holds all six, and the period control wraps with every option at the tap floor; a chart-table, and Deudas' Comparación, scroll inside their own labelled region as matrices (A18; L192). The chart reference ref-graficos.html draws every chart's 360 form.

**Platform.** As Foundation, Form factor and UI system.

## Inspiration & Anti-patterns

**Lifted from the portfolio, the ecosystem's reference.** The row as the unit at every width, never a card (RESTYLE-SPEC L249 to 251); state carried by structure, the dot, the dashed border, and the border's presence, with one accent value at most (RESTYLE-SPEC L424 to 442); the accent as a highlighter, never a fill (RESTYLE-SPEC L770, F-8); worded controls and no icon set (RESTYLE-SPEC L628); the Empty edge and the loading word (RESTYLE-SPEC L531 to 537, L625); the focus ring that is instant and never removed (RESTYLE-SPEC L369 to 395); one display line per page (RESTYLE-SPEC L469); the skip-link first; hover that recolours and never adds.

**Recorded departures from the contract and the portfolio.** They sit in one table, each with its reason and its source, under the Recorded departures heading of DESIGN.md's Do's and Don'ts ([`DESIGN.md`](DESIGN.md#recorded-departures)).

**Anti-patterns** (C, L109). Cards; toasts; spinners; icons (a select's own arrow is the platform's control, not an icon, and stays; Composition 4, L176); colour-coded money; an AI chat inside the app (decision 4: Claude is the AI). With them, from the rulings: skeletons and progress bars (call 4c); a dimmed backdrop and light dismiss on a confirmation, and Sí or Aceptar as its action (call 4a); an undo that applies at once from a status-line (FR-55); per-category swatches or colours (call 1c); a colour legend for chart series, dual axes, area washes, and rounded bar ends (calls 1d, 5); sort controls, infinite scroll, and truncation (calls 3c, 3d, 3f); sliders, swipes, and any required gesture (G3); a zoom limit in the viewport meta, `100vh` panels, and hover that sticks after a tap (A16); a recommended label on a payoff method (FR-38); dash punctuation and emoji in any string (FR-62).

## Open Items

No UX ruling is open: every item is ruled, the last fourteen by the memlog's Late 1 to Late 14 (L157 to L170), each now spec text where it applies. The spine waits on four answers, each already stated where it applies. Upstream, FR-23's UVR fields wait on the PRD's Open Question 1 (Screens, Cuenta, item 4; Release gating), and Importar's statement file formats on OQ4 (Screens, Importar, item 1). On the manual pass: whether the phone's decimal key offers a comma (Interaction Primitives, Forms), and whether a Spanish voice speaks the true minus and the plus (Accessibility Floor, Meaning without hue).

## Notes for the architecture step

Logged by the memlog as technical calls, not decided here (L22).

- The narrow nav rests on the native modal dialog (inertness, Escape, and focus return from the platform); the shell threshold is an em-based media query and the row threshold a container query, both at `{breakpoint.one}` (L51, call 8a).
- The feed's stacked form must keep every cell's column name available to assistive technology, since changing the display of table elements can strip table semantics; the whole-row target rests on the row's one link (L59).
- Today's icon library leaves with the old UI once no screen uses it (L79).
- Importar's seven preview groups are presentation; the PRD's four staged row classes stay the data model (G2, L95).
- The disclosure's element, the primitives under every native component, how the contract is vendored and built, and font loading are architecture calls (L22).
- The open-advisory response record gets no app screen unless the architecture step places it in the app (P3, L101; NFR-6).
- The forced colors rules live in the app's own CSS, since the contract is vendored unchanged (call 8b).
- The update model (A13): whether a filter submit or a write renders in place or as a new page is this step's call, with one constraint: a category change in Importar's preview saves in place, with no reload and no focus move, announced through `role=status`. Either way, every status-line and result-line exists, empty, before its text arrives; the address stays in step with the filters; and a result that arrives with a new page moves focus to its outcome line, or to the h1 where it has none.
- The write rules A6 to A8 need their mechanisms: record versions, so a save, a resolution, or an undo can tell that its target changed since the page loaded; one-use submissions, so a repeat or a reload writes nothing again; and a state of its own for import batches, undo previews, and review items, with who acted and when.
- Paging holds a stable position in the address rather than a count of rows to skip, so FR-10's guarantee holds while Claude writes; the position and the total are counted as each page loads.
- `scroll-padding-top` is measured from the rendered sticky header and the sticky column headers, since the header wraps at 200 percent text; a value computed from tokens holds only while the header stays on one row.
- Font loading: the faces resolve only when the compiled CSS sits beside the contract's fonts file, by importing the Tailwind adapter or through a bundler that rewrites font URLs, or every face fails to load (addendum §7). The whole contract folder is vendored, `fonts/` and the licence texts included, under its fixed folder name and never hand-edited; the unitless `--r-none` inside a length `calc()` and utilities minted from words in prose are the known traps. Verification states how F-2 reads it.
- The hand-fix list applies as Foundation lists it; the mechanism for its fifth line and the focus rule's layer are this step's call.
- A chart's focus stop takes a role that receives arrow keys, named by its headline sentence (Release 2).
- Whether the write limit's hour is a rolling window decides the Bogotá time a client-row states.
- Shared client identities are settled (FR-51; spine AD-16): two rows with one name are told apart by their connection date and 24-hour Bogotá time.
- The current through rule for an account with no reconciled statement (memlog Late 2) is the one compute responses read (FR-53).
- A `theme-color` meta, if one is added, takes one value matching `{colors.bg}`.

Handoffs outside this repository, the owner's work in cuatro-portfolio:

- The Anchor's registry entry for Cuatro Finance changes its source, absorbed-into, and token contract fields once it is a Satellite (addendum §7; PRD §10 item 7).
- Two contract change requests: a font-relative middle term in the display size, so the headline figure follows the text setting, with a bound by its container so a figure stays on one line in a narrow column, which would retire this app's recorded cap (Accessibility Floor, Text at 200 percent; DESIGN.md, Recorded departures); and field text at 16px under a coarse pointer, which every input-driven Satellite meets (A16).
