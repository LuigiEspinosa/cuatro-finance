# Review: the accessibility and platform lens on the architecture spine

Date: 2026-11-29. Reviewer gate, accessibility and platform lens. Read-only: nothing in the spine was changed.

Inputs read: ARCHITECTURE-SPINE.md (all), .memlog.md (the rulings, not reopened here), EXPERIENCE.md (Foundation, Component Patterns, State Patterns' Global rules, Interaction Primitives, Accessibility Floor, Verification, Responsive and Platform, Notes for the architecture step), DESIGN.md (Forced colors, Data, Controls and forms, Recorded departures, Notes for the architecture step), PRD NFR-3 and NFR-9, and the modern web guidance guides cited below by path under `.claude/skills/modern-web-guidance/guides/`.

## Verdict

Pass with required changes: the native mechanisms the spine picks can deliver WCAG 2.2 AA and the UX floor, but four high gaps (where the floor checks run, focus after a client navigation, the idle warning's Extend option, and a blocking gate that refuses the forced colors rules) need settling before stories start, and the per-screen checks need definitions before they can pass honestly.

Counts: critical 0, high 4, medium 10, low 10.

Baseline statuses: every status AD-23 lists matches its guide (dialog Widely since 2022-03-14; details Widely since 2020-01-15; container size queries Widely since 2023-02-14; inert Widely since 2023-04-11; `:has()` Widely since 2023-12-19; `:user-invalid` Widely since 2023-11-02; color-scheme Widely since 2022-02-03; autocomplete Widely since 2015-07-29; inputmode Widely since 2021-12-07; invoker commands Newly since 2025-12-12; Popover Newly since 2025-01-27; view transitions Newly since 2025-10-14; `closedby`, overscroll-behavior, and cross-document view transitions Limited). The gaps are missing citations and unlisted features (A11Y-M10, A11Y-L8).

## Critical

None.

## High

### A11Y-H1. The floor checks F-1 to F-12 have no stated home, and the inherited AD-19 row contradicts the UX cadence

- **Rule:** NFR-3 (the floor checks are the contract's automated checks); EXPERIENCE.md Verification, "The contract's floor checks" row (F-1 to F-12 on every screen the release ships, each release; F-12 read twice); DESIGN.md Recorded departures, last row.
- **AD:** Inherited Invariants (AD-19 row), AD-20, AD-27.
- **Gap:** The inherited row says "F-1 to F-12 are recorded once by hand after the redesign", while the UX and DESIGN's recorded departure require them on every screen each release. AD-27 names only F-12, and only its shell read (359, 390, 759, 761); the row read at content-column widths of 759 and 761 is missing. F-2's method sits in AD-20 with no runner. The runtime reads (F-4 hover, F-5 at focus, F-6 the ring at every stop, F-10 targets) have no runner, and F-9 (greyscale) is manual. The reconcile asked the spine to "name which floor checks run automatically and which sit in the recorded pass" (reconcile-ux.md, F-13); that part did not land.
- **Change:** Amend the inherited row to "each release, on every screen it ships (DESIGN.md Recorded departures)". Add one mapping to AD-27: static in AD-20's local test and built-CSS scan (F-1, F-3, F-5 at rest, F-7, F-8, F-11); runtime in the per-screen pass in all three engines (F-2 on a shell screen, F-4 under a fine pointer, F-5 while a field holds focus, F-6 by tabbing every stop and reading the computed outline, F-10, and F-12 both reads, the row read at a viewport whose content column, not the viewport, measures 759 and 761); recorded pass (F-9).

### A11Y-H2. Focus after a navigation has no owner under the App Router

- **Rule:** WCAG 2.4.3, 4.1.3; EXPERIENCE.md Update model (A13) and Focus (after a submit that loads a new page, focus lands on the outcome line or the h1); the floor's skip-link first.
- **AD:** AD-5, AD-22.
- **Gap:** AD-5 says focus moves to the result-line or the h1 after a filter or paging navigation, but not who moves it, whether those navigations are document loads or client navigations, where focus goes after "Creating a record navigates to it" (the UX puts it on the new page's status-line), or what happens after a nav link in the sidebar or the menu-dialog. On a client navigation the platform moves nothing: focus stays on the clicked nav link, or returns to Menú when the dialog closes, so the skip-link is no longer the first stop and the outcome line is never read. The App Router also mounts its own route announcer, an assertive live region that reads a changed document title, which will speak beside or over any focus move. The menu-dialog must also close on a client navigation, since the shell persists.
- **Change:** State in AD-5 one shell hook, keyed on the address, that runs after every navigation of either kind: it closes the menu-dialog, then focuses the outcome line (the result-line, or the status-line a create's redirect carries) or the h1, each taking `tabindex="-1"`, and otherwise resets focus to the document start so the skip-link comes next. Name the route announcer's interplay (the title names the screen, so a title change reads first) and record what a Spanish voice speaks in the manual pass. Journey assertion: after each filter, paging, create, and nav step, `document.activeElement` is the named target.

### A11Y-H3. The idle warning's Extend option lacks three mechanisms

- **Rule:** WCAG 2.2.1 (Level A); EXPERIENCE.md State Patterns, Session ended (A4; Late 13: Escape does what Seguir conectado does).
- **AD:** AD-4, AD-21.
- **Gap:** (a) Escape and Android's back gesture close a modal dialog by firing `cancel` and then `close` (ui-components/dialog.md, which also says not to add an Escape key handler). The spine does not route the idle warning's `cancel` to the keep-alive, so Escape would close the warning and let the session end. (b) The page carries the deadline, but the window slides on every authenticated request: in-place server actions and client navigations slide it without a new document, so the tab's deadline goes stale and the warning opens while the owner is working; other tabs hear only of Seguir conectado. (c) The spine does not say where the sliding window lives. better-auth extends a session's expiry only once its `updateAge` has passed (one day by default), longer than the 30-minute window, so unless the guard keeps its own last-request time or the configuration sets `updateAge` to 0 with a 30-minute expiry, Seguir conectado extends nothing.
- **Change:** AD-4 states that the idle dialog's `cancel` event runs the same keep-alive as Seguir conectado; every authenticated response (page, server component payload, server action result) carries the new deadline and the shell posts it on the BroadcastChannel; the warning recomputes from the absolute deadline on `visibilitychange`, since timers in hidden tabs throttle and stop during sleep; and it names the sliding mechanism. Checks: an integration test that a request at minute 29 keeps the session past minute 30, and a journey step with Playwright's clock that opens the warning, asserts focus on Seguir conectado, presses Escape, and asserts the keep-alive call and a later deadline.

### A11Y-H4. The literal gate refuses the forced colors rules

- **Rule:** EXPERIENCE.md Accessibility Floor, Forced colors; DESIGN.md Forced colors (system colours Highlight, CanvasText, GrayText; the QR code's `forced-color-adjust: none`).
- **AD:** AD-20 (with AD-27's "every gate blocks").
- **Gap:** AD-20's local test refuses any colour literal outside DESIGN.md's Recorded departures, and that table has no row for the system colour keywords or for `forced-color-adjust: none`. The first forced colors rule therefore fails CI, so it is either dropped (a floor failure) or the gate is loosened by hand.
- **Change:** AD-20 names the exemption: system colour keywords are allowed only inside `@media (forced-colors: active)` blocks in `app/globals.css`, and the test asserts that block exists with the mapped selectors (the focus outline, the current page underline, the dot's border, the chosen option, chart and meter marks, the busy label) and the QR code's `forced-color-adjust: none`.

## Medium

### A11Y-M1. The row threshold's em resolves against the container, not the text setting

- **Rule:** EXPERIENCE.md Foundation, One breakpoint (shell and rows at the same value); F-12; WCAG 1.4.4, 1.4.10.
- **AD:** AD-22.
- **Gap:** In a container query condition, em resolves against the query container's computed font size (CSS Containment 3), unlike a media query's em, which uses the initial font size. If a content container computes a size other than 1rem (a 14px body step, say), 47.5em lands near 665px, rows restack at a different width from the shell, and F-12's row read at 759 and 761 straddles nothing.
- **Change:** Author the container query as 47.5rem, which follows the text setting like the media query's em while the root font size is left to the browser (accessibility/respect-os-text-scale.md, section 5), or require every query container to compute 1rem. The F-12 row read then asserts the switch.

### A11Y-M2. The Filtros open state can change after focus has moved

- **Rule:** DESIGN.md filter-form and EXPERIENCE.md filter-form (the result page renders Filtros closed under the breakpoint, the result-line right below it); WCAG 2.4.11, 2.4.3.
- **AD:** AD-21.
- **Gap:** The details renders open and the shell closes it from the media query. If the close lands after hydration, at 360 the open form (seven fields, one per line) pushes the result-line below the fold, the focus move scrolls to it, and the collapse then moves it up by the form's height; where scroll anchoring does not hold it, the focused result-line ends above the viewport or under the header.
- **Change:** Set the open state before first paint (a small inline script right after the details reading `matchMedia("(width >= 47.5em)")`, with the hydration warning suppressed on that one element), run the result-line focus move only after it, and toggle on the query's `change`. The per-screen pass at 360 asserts Filtros closed on a result page and the result-line focused and wholly below the header.

### A11Y-M3. The stacked table's column-name technique is unnamed

- **Rule:** WCAG 1.3.1; EXPERIENCE.md data-table and the L59 note; DESIGN.md stacked-row (no visible labels on line two); ui-atoms/responsive-table.md (states no Baseline); accessibility/accessible-generated-content.md.
- **AD:** AD-21.
- **Gap:** "Exposes each cell's column name" names no technique. The responsive-table guide hides `thead` with `display: none` (dropping the column headers from the tree) and injects visible labels with `::before`; accessible-generated-content.md forbids carrying labels in `content` (WCAG F87); DESIGN's stacked row shows no labels. Two stories can pick two techniques.
- **Change:** Name one: the header row stays in the accessibility tree, visually hidden by the clip pattern and never `display: none`, with the table, rowgroup, row, columnheader, rowheader, and cell roles restated, so each cell keeps its header through the table model; no label text in `content`. Check: a Playwright aria snapshot of one feed row at 360 in all three engines asserts table, row, rowheader, cell, and the column header names.

### A11Y-M4. The whole-row target covers in-row controls

- **Rule:** EXPERIENCE.md Pointer and targets (call 3c) and data-table (a repeated control described by its row header; a field inside a row); WCAG 2.5.8 and pointer operability.
- **AD:** AD-21.
- **Gap:** The rule tests "a row with one link", but UX rows can hold one link plus a control or field (the preview's category select, a repeated control). A link hit area stretched over the row sits above them, so a press on the select or the control lands on the link. Positioning a table-row box, which the overlay needs in the wide form, is also the part of this pattern engines have handled differently.
- **Change:** Read "a row whose only interactive element is one link"; any other row takes no overlay, or every other control sits above it in stacking order. Check, in each engine: `elementFromPoint` at a non-link cell of a one-link row returns the link, and at an in-row control returns the control.

### A11Y-M5. The 360 and 320 pass cannot pass as written and misses what the UX asks

- **Rule:** EXPERIENCE.md Verification, FR-61 automated check (no clipped or overlapping text, every action the desktop layout offers, under mobile emulation with touch and a coarse pointer); NFR-3's 44px floor; WCAG 2.5.8 (Equivalent exception), 1.4.10.
- **AD:** AD-27.
- **Gap:** (a) "Every interactive box at least 44px" measures boxes, but the UX's targets are hit areas: a one-link row's target is the row while the link's own box is one text line; the file input is visually hidden by design with its label as the target; the skip-link sits off-screen until focused; Proyección's per-day positions pass through 2.5.8's Equivalent exception. As written the gate fails every feed row or gets loosened. (b) No overlapping text and every desktop action present are not asserted. (c) Only the resting state is read: not the menu-dialog open and scrolled to Salir, Filtros open, a refused form, or a confirm-dialog. (d) Playwright's `isMobile`, which honours the viewport meta, is not supported in Firefox.
- **Change:** Define a target as its effective hit area, sampled with `elementFromPoint`, and name the exemptions above. Assert that the set of link and control names at 360, Menú opened, equals the set at 1440, and that no two text boxes intersect. Add the four states. Name Chromium and WebKit for the emulated pass (Firefox at the plain 360 and 320 widths). Before reading hover, assert `(hover: hover) and (pointer: fine)` is false under the emulation.

### A11Y-M6. The axe run misses screens and states, and pins no criteria

- **Rule:** EXPERIENCE.md Verification, WCAG 2.2 AA row (an automated rule engine on every screen); NFR-3.
- **AD:** AD-27.
- **Gap:** "Every screen a journey visits" leaves out any screen no journey reaches and every state the journeys do not stop in (open dialogs, open disclosures, refused forms, the stacked forms at 360). No tag set is named, so the run follows the engine's defaults.
- **Change:** Run axe inside the per-screen pass as well, over A11Y-M5's states, with the tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, and `wcag22aa`, failing on any violation.

### A11Y-M7. Nothing asserts 2.4.11, and 200 percent text and text spacing have no home

- **Rule:** WCAG 2.4.11, 1.4.4, 1.4.12; EXPERIENCE.md Verification (check 5; the Text spacing row, each release).
- **AD:** AD-22 (whose Prevents names focus under a wrapped header), AD-27, Consistency Conventions (Documentation).
- **Gap:** The scroll padding mechanism is specified, but no check asserts a focused element clears the sticky header, after Tab or after a programmatic focus move. Text spacing appears in neither AD-27 nor the release record.
- **Change:** Add a focus walk to the per-screen pass: Tab through every stop, and after each focus rule (result-line, next item, status-line), assert the focused box's top lies below the bottom of the sticky header and of any sticky column headers, at 360 and 1440. Run it with text at 200 percent where the engine allows (Firefox through `firefoxUserPrefs` `font.size.variable.x-western` 32; Chromium through the DevTools protocol's `Page.setFontSizes`), first asserting that the shell went narrow at 1440, which proves em media queries followed. Add the text spacing override at 360 (line height 1.5, paragraph spacing 2em, letter spacing 0.12em, word spacing 0.16em) with the no-clip, no-overlap assertions.

### A11Y-M8. Hover gating is ruled but never checked

- **Rule:** EXPERIENCE.md Interaction Primitives, Input; DESIGN.md Notes, Hover gating (TO-1); F-4.
- **AD:** AD-20.
- **Gap:** The local test and the built-CSS scan check neither the redefined variant nor stray `:hover` rules, and Tailwind compounds (`group-hover`, `peer-hover`) or a hand-written rule can emit `:hover` outside the query.
- **Change:** The built-CSS scan refuses any selector holding `:hover` that is not nested in `@media (hover: hover) and (pointer: fine)`, and the local test asserts the `@custom-variant hover` line.

### A11Y-M9. The form validation mechanism is unstated

- **Rule:** WCAG 3.3.1, 3.3.3, 4.1.2; FR-62; EXPERIENCE.md field (call 4e) and Focus; forms/required-field-feedback.md and accessibility/accessible-error-announcement.md (`:user-valid` and `:user-invalid` Widely since 2023-11-02).
- **AD:** AD-21, AD-5.
- **Gap:** (a) Native constraint validation shows the browser's own bubble in the browser's UI language, not es-CO, and stops the submit before the server's reason; the spine does not say whether forms carry `novalidate`. (b) The guide's bridge (`aria-invalid="false"` until `:user-invalid` matches, since Firefox and Safari expose an empty required field as invalid from load; the error id in `aria-describedby` only while shown) is unnamed. (c) After a refused submit, the guide moves focus to the first invalid field so its error is read, and keeps the one announcer for errors on leave or change; the spine does not keep the announcer quiet on submit.
- **Change:** Forms carry `novalidate` and keep their constraint attributes, so `:user-invalid` still styles after interaction and only es-CO messages show. One shared field component carries the guide's bridge. A refused submit moves focus to the first invalid field, or to the long form's summary, and the announcer speaks only for errors on leave or change.

### A11Y-M10. AD-23 breaks its own citation rule and leaves a Newly feature without its fallback

- **Rule:** AD-23 ("a commitment to a browser feature names its guide and the Baseline status the guide states"); EXPERIENCE.md stacked-row (middle dots with empty alternative text).
- **AD:** AD-23, AD-21, AD-22.
- **Gap:** AD-23 lists features without guide ids and omits features the spine and UX rely on:
  - alt text for generated content, Newly available since 2024-07-09 (accessibility/accessible-generated-content.md), for the stacked row's dots; under AD-23 it needs a working fallback;
  - ResizeObserver, Widely since 2020-07-28 (ui-behaviors/swipe-to-remove.md);
  - Clipboard `writeText` for Copiar, Widely since 2020-03-24 (ui-components/copy-button.md);
  - dynamic viewport units for the menu-dialog, Widely since 2022-12-05 (css/responsive-design.md);
  - overscroll-behavior on the dialog and its backdrop, Limited (ui-components/dialog.md; ui-behaviors/prevent-page-scroll-under-modal-dialog.md), already enhancement-only but uncited.
  BroadcastChannel, `forced-colors`, and `text-size-adjust` have no guide in this folder, and the spine does not say so (the UX does, for the drop zone). `text-size-adjust` is outside Baseline; WebKit takes only the `-webkit-` form DESIGN.md writes. `:has()` is Widely since 2023-12-19, but css/child-state-based-styling.md requires a fallback when the styling is critical, and the drop zone's focus ring is critical.
- **Change:** Give each listed feature its guide id. Add the features above. State the fallback for the dots, which is a plain `content` declaration before the `content: "·" / ""` one, as the guide shows. Mark the three uncovered features as having no guide. Back the drop zone's `:has(:focus-visible)` ring with `:focus-within` on its label, with the input inside the label.

## Low

### A11Y-L1. The shared dialog component's contract is thin

- **Rule:** WCAG 4.1.2, 2.4.3; EXPERIENCE.md Structure (every dialog named; the consequence line as description) and Dialogs (the idle warning may open over an open dialog).
- **AD:** AD-21.
- **Change:** The one component takes the heading it is labelled by and the consequence line it is described by. It puts `autofocus` on Cerrar, Cancelar, and Seguir conectado, as the guides' examples do (ui-components/dialog.md, ui-components/navigation-drawer.md). It supports one nested idle warning, and it never renders the `open` attribute, so a re-render cannot leave a non-modal dialog (dialog.md: never open with the attribute). Verify in Chromium that when the idle warning opens over another dialog with no user activation between them, one Escape does not close both, since close requests can group dialogs opened without activation. If it does, record that the confirmation beneath it cancels, and nothing writes.

### A11Y-L2. The QR code's name needs a mechanism

- **Rule:** WCAG 1.1.1; EXPERIENCE.md qr-code; DESIGN.md qr-code.
- **AD:** AD-21.
- **Change:** "Named by its text" becomes `role="img"` with the accessible name "Código QR para tu aplicación de autenticación" (an `aria-label`, or qrcode.react's `title` prop together with the role). The setup key with Copiar stays its text alternative, and the SVG carries `forced-color-adjust: none` per DESIGN.md.

### A11Y-L3. The code field's text keyboard needs its companions

- **Rule:** WCAG 3.3.8; EXPERIENCE.md Iniciar sesión, Fields; forms/sms-otp-form.md (its MANDATORY single input with `inputmode="numeric"`; inputmode Widely since 2021-12-07).
- **AD:** AD-16.
- **Change:** Record the departure from the guide's numeric input mode and its reason (backup codes). Add `autocapitalize="none"`, `autocorrect="off"`, and `spellcheck="false"`, so a phone does not alter a backup code. Let the setup field, which takes only a TOTP code, keep `inputmode="numeric"` as the guide says. Name the `username` and `current-password` tokens beside the code field, since 3.3.8 rests on all three.

### A11Y-L4. The chart's application stop should point to its table

- **Rule:** WCAG 4.1.2, 1.3.1; EXPERIENCE.md Charts (the readout is `aria-hidden`; Ver como tabla is the path for assistive technology; nothing else listens for Escape).
- **AD:** AD-21.
- **Change:** `role="application"` passes keys through, and the readout is hidden, so a screen reader user on the stop hears only its name. Add `aria-describedby` on the stop pointing to a one-line hint that names Ver como tabla. Scope the chart's Escape listener to the stop.

### A11Y-L5. The language rules miss two places

- **Rule:** WCAG 3.1.1, 3.1.2; EXPERIENCE.md Structure (es-CO on every page, error pages included); FR-62.
- **AD:** AD-20, AD-24.
- **Change:** `app/global-error.tsx` renders its own `html` and `body` in place of the root layout. State that it carries `lang="es-CO"` and the two head metas of AD-22. Registro's Herramienta column shows English tool names (AD-18), and Entradas may show English input keys. Give those a `lang="en"` so a Spanish voice does not misread them.

### A11Y-L6. The matrix region omits focusability

- **Rule:** WCAG 2.1.1, 1.4.10; EXPERIENCE.md data-table (A18); DESIGN.md data-table, Narrow form; ui-atoms/responsive-table.md (`tabindex="0"`, `role="region"`, `aria-labelledby`).
- **AD:** AD-21.
- **Change:** Name `tabindex="0"`, `role="region"`, the label from the table's heading, and the inline padding that clears the ring. If a matrix cell ever holds a focusable element, add `scroll-padding-inline-start` equal to the sticky first column's width.

### A11Y-L7. Two live region timings are unstated

- **Rule:** WCAG 4.1.3; EXPERIENCE.md status-line and confirm-dialog (closes onto the status-line).
- **AD:** AD-22.
- **Change:** The shared status-line clears and then sets its text, so the same message twice in a row is still a change. After a dialog action, it sets the text once focus has returned from the closing dialog, since text set in the same frame as a focus move is often dropped.

### A11Y-L8. The OS text scale path of check 5 needs the text-scale meta or a caveat

- **Rule:** WCAG 1.4.4; EXPERIENCE.md Verification, check 5 (browser default 32px, or the OS text scale at 200 percent); accessibility/respect-os-text-scale.md (`<meta name="text-scale" content="scale">`, Limited availability, Chrome 146 and Edge 146).
- **AD:** AD-22.
- **Change:** Mobile browsers ignore the OS text scale without that meta (the guide), so a tester using the OS path on a phone sees default text and records a false pass. Either add the meta as an enhancement, with no root font size set anywhere, or state in AD-22 that check 5 uses the browser's default text size wherever the meta is absent.

### A11Y-L9. Under forced colors, an absent border must be absent

- **Rule:** EXPERIENCE.md status-mark (states told apart by the border's presence); DESIGN.md Forced colors.
- **AD:** AD-20.
- **Change:** Forced colors paints a transparent border in a system colour, so a state drawn as "transparent border" to avoid a layout shift becomes the bordered state. Require the absent state to be `border-style: none`, with its space reserved by padding, and have the built-CSS scan refuse transparent border colours.

### A11Y-L10. The release record's contents and the pre-push run are unnamed

- **Rule:** EXPERIENCE.md Verification (the seven manual checks per screen; Text spacing; Signs spoken; WCAG 2.2 AA operated per component; the FR-61 check "before every push").
- **AD:** Consistency Conventions (Documentation), AD-27.
- **Change:** Have the release record row list the seven checks, text spacing, signs spoken, the per-component WCAG operation, and F-9, each recorded pass or fail per screen. Add the per-screen 360 and 320 pass's local command to the pre-push list in the AGENTS.md update AD-27 already schedules, since the commands listed there now (typecheck, tests, lint) run no browser check.
