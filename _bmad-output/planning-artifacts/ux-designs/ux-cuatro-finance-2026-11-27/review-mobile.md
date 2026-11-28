# Mobile review: Cuatro Finance UX spines

BMad UX reviewer gate, mobile lens, 2026-11-27.

- **Reviewed.** `EXPERIENCE.md` (draft), `DESIGN.md` (draft) where it sets sizes, and `.working/charts-study.html`.
- **Against.** The mobile-native skill (viewport, input, touch, safe areas; its sections cited as §), checked with this workspace's `.memlog.md`, the vendored contract (`tokens.css`, `tailwind.css`), the portfolio's `RESTYLE-SPEC.md` (cited as R, as DESIGN.md does), the PRD (FR-61, NFR-3, A-14), and the modern web guidance guides by path, with Baseline as each guide states it.
- **Not re-reported.** The findings of `reconcile-prd.md`, `reconcile-portfolio.md`, and `reconcile-current-ui.md`; both spines' Open Items; every inline `[ASSUMPTION]`; the fixes already ruled for the next edit pass.
- **Format.** Each finding gives its severity (downstream impact on the architecture, epics, and build steps), where, what, the evidence, and a fix. "Against ruling" marks a finding that argues with a memlog ruling or a contract rule.

## Verdict

The spines already give a phone most of what it shares with accessibility: 44px targets on both axes, no required gesture, Elegir archivo beside the only drag, worded controls, em thresholds with rows that answer their container, the 200 percent text check at 360, and one single code field at 16px that takes paste and autofill. What they leave out is the layer a phone browser adds on its own: the viewport meta, field text size and keyboards, hover that sticks after a tap, the tap highlight, full height panels under a collapsing toolbar, scroll chaining out of Menú, and unbroken stored text at 360. Two findings are high: field text at 14px makes Safari on iOS zoom on every focus (IN-1, against R's field size, with an override scoped to coarse pointers), and long unbroken stored text overlaps its neighbour at 360, which FR-61 fails on real statement text (NL-1). The rest are rules to state once, most of them one declaration. Nothing here asks for a phone surface, a PWA, or push, and every fix keeps the desktop first rulings. **Ready for the architecture step once IN-1 and NL-1 are ruled and the medium findings are written into the spines.** The fixes can be checked in the CSS; the behaviours themselves (focus zoom, sticky hover, the toolbar, the keyboard, the decimal key, the file picker) only on a phone (VE-1). One known item gains weight on a phone and is not re-reported: EXPERIENCE Open Items, Questions 7 (the QR code's alternative) is also the only route for a setup made on a phone, which cannot scan its own screen.

Counts: 2 high, 9 medium, 5 low.

## Viewport and safe areas

**VP-1 (medium). The document head is unspecified: no viewport meta, no color-scheme meta.**
- Where: EXPERIENCE § Responsive & Platform (L1149 to L1160) and § Accessibility Floor, Structure and announcements (L899); DESIGN § Colors, Dark only (L462).
- What: FR-61's 360 layout exists on a phone only under `width=device-width, initial-scale=1`; without it the phone lays the page out near 980px and shrinks it. Nothing rules out the two usual additions, `maximum-scale=1` and `user-scalable=no`, which break NFR-3 and call 8a. `viewport-fit=cover` without `env()` padding would put the header, and in landscape the sidebar's labels, under the notch. Dark is set as the `color-scheme` property only, so on a slow network the canvas is light until CSS arrives.
- Evidence: the skill, Hard Rule 4, § 7, Never Ship; `visual-design/dark-mode.md` ("MANDATORY: a `<meta name="color-scheme">` in the head"; color-scheme Widely available since 2022-02-03), which L899 cites for the property alone. The study already has the right viewport line (study L5).
- Fix: State the head in § Responsive & Platform: `<meta name="viewport" content="width=device-width, initial-scale=1">` and nothing more, so zoom stays free and `viewport-fit` keeps its default (content stays inside the safe area; no `env()` inset is needed while nothing is pinned to the bottom edge); `<meta name="color-scheme" content="dark">`; `{colors.bg}` on html or body, so the canvas seen in iOS's bounce and the landscape letterbox is the ground; `-webkit-text-size-adjust: 100%` so iOS does not inflate text in landscape (the Tailwind 4.2.2 this repository installs sets it in `preflight.css` L31). A `theme-color` meta is optional: one value matching `{colors.bg}`, an architecture call since it sits outside CSS.

**VP-2 (medium). The menu-dialog's full height and its scrolling are unspecified for a phone.**
- Where: EXPERIENCE § Component Patterns, menu-dialog (L606); DESIGN § Components, menu-dialog (L698) and frontmatter (L186 to L192).
- What: Whatever Open Items 7 rules on its size, the panel "fills the viewport" and "scrolls inside itself" with nothing on how. A native modal keeps the platform's maximum width and height (100 percent less 2em and 6px) until reset. Filled with `100vh`, it is the largest viewport's height, so its end, where Salir sits, can stay under the browser's bottom toolbar, out of reach. `showModal()` does not stop scroll chaining, so reaching the panel's end scrolls the page behind. A phone has no Escape key (Android's back gesture closes a modal, iOS has no equivalent), so on a long list Cerrar scrolls away above.
- Evidence: the skill § 3 and § 6; `ui-behaviors/prevent-page-scroll-under-modal-dialog.md` ("showModal() makes the page inert but does not stop scrolling over the backdrop, or scroll chaining from inside the dialog"; MANDATORY `overscroll-behavior: contain` on `dialog:modal` and on `::backdrop`; never `overflow: hidden` on html or body; overscroll-behavior Limited availability as the guide states it); `ui-components/navbar.md` (dvw and dvh for viewport limits); call 2c (L46).
- Fix: Add to the menu-dialog's rules: it fills the dynamic viewport (inset 0 with the platform's maximum sizes removed, or `100dvh`, never `100vh`); `overscroll-behavior: contain` on the dialog with the guide's backdrop rule, as progressive enhancement; Cerrar stays first and sticks to the top of the panel's own scroll, one tap away at any position (call 2c unchanged); Salir stays reachable at the end.

No finding on the sticky header itself: a sticky (not fixed) app-header with `scroll-padding-top` from its rendered height (DESIGN L610) is the right primitive under a toolbar that collapses on scroll, and the shell pins nothing to the bottom edge. What it needs is a phone check with the keyboard open (VE-1).

## Inputs

**IN-1 (high, against ruling: R L557). Field text at 14px zooms a phone on every focus.**
- Where: DESIGN frontmatter `field` (L297 to L308, typography at L301); § Typography, roles table (L560, body "used by fields"); § Components, field (L754); EXPERIENCE § Component Patterns, field (L644).
- What: Every input, select, and textarea sets `{typography.body}`, 0.875rem (14px). Safari on iOS zooms the page when focus lands on a field under 16px and does not zoom back, so each sign-in step, every filter, Nuevo movimiento, Nueva cuenta, the terms, the statement entry, and the mapping selects leave the layout cropped until the owner pinches out. The otp-field already sets 16px (L328), so one field is safe and the rest are not. The common wrong fix locks zoom (VP-1).
- Evidence: the skill § 4 and Hard Rule 4; the web guidance's one-time code form guide ("Input font size at least 1rem (16px) so mobile browsers do not auto-zoom"); R L557 sets field text at `--t-sm`, which DESIGN follows; `tokens.css` L50 has `--t-base: 1rem`.
- Fix: Under `@media (pointer: coarse)`, field text takes `--t-base`; a fine pointer keeps R's `--t-sm`. Record it in the departures table with its reason and raise it with the contract, since every input-driven Satellite meets the same zoom. Never touch the viewport meta for it.

**IN-2 (medium). No field outside sign-in names its keyboard, and three phone facts meet R-13.**
- Where: EXPERIENCE § Interaction Primitives, Forms (L860); § Money display, R-13 table (L1059 to L1075); § Screens, Cuentas (L164), Cuenta (L183 to L186), Movimientos (L207 to L208), Categorías y reglas (L328).
- What: Only the sign-in fields name their type and autocomplete (L106); amounts, rates, and quantities are "typed as text" with no input mode, so a phone shows letters. Three facts collide with R-13: `type="number"` hands the form an empty value for text the browser cannot parse, so a refused entry could not "keep the typed text" (L1059); on iOS the decimal key of `inputmode="decimal"` follows the device's region, not `lang`, so a phone set to a period region has no comma key for the USD cents R-13 accepts only with a comma; iOS number pads carry no "/" or "-", so a date field on a numeric mode cannot take dd/mm/aaaa. Rule text and the text filter match substrings (FR-24, FR-31), which a phone's autocorrect and capitalisation would alter.
- Evidence: the skill § 4; the web guidance's one-time code form guide (never `type="number"`; inputmode Widely available since 2021-12-07); its sign-in autofill guide (enterkeyhint per step; autocorrect Newly available since 2026-09-11).
- Fix: A table of field kinds in § Interaction Primitives, Forms. Amounts, rates, quantities: `type="text"`, `inputmode="decimal"`, `autocomplete="off"`, normalised on commit and never formatted as the owner types, so paste and the caret stay whole; the phone pass (VE-1) confirms the decimal key reads a comma, else amounts keep the default keyboard. Dates: `type="text"` on the default keyboard (a native date input orders its display by the browser's language, against V2). Masked number: `inputmode="numeric"`, `autocomplete="off"`. Rule text and the text filter: `autocorrect="off"`, `autocapitalize="none"`, `spellcheck="false"`. Filter fields: `enterkeyhint="search"`, since Enter submits (call 3e).

## Touch

**TO-1 (medium). Hover is not gated by capability, so it sticks after a tap.**
- Where: DESIGN § Components, preamble (L684), nav-link (L694), data-table (L722), control (L740), text-link (L750); § Elevation & Depth, the wide row hover (L650); EXPERIENCE § Interaction Primitives, Input (L850); the study (L91, L113, L116, L118).
- What: Every hover rule reads as plain hover. On a touch screen a tap applies hover and keeps it until the next tap elsewhere: a tapped control keeps its accent-hover border (on the Filtros trigger it reads as part of the open state), and on a tablet wide enough for a data-table a tapped row takes the raised ground as if hovered. The study writes the same ungated rules.
- Evidence: the skill § 1, Hard Rules 2 and 3, Never Ship; R L185 says what hover looks like, not when it applies; the installed Tailwind 4.2.2 compiles its hover variant to `@media (hover: hover)`, so hand-written CSS and the study are the gap.
- Fix: One rule in DESIGN § Components' preamble: every hover style applies only under `@media (hover: hover) and (pointer: fine)`; focus-visible keeps its own ring; no look changes. L850's "reachable by tap" then holds by construction.

**TO-2 (low). The tap highlight, double-tap zoom, and long-press selection on controls are left to the platform.**
- Where: neither spine; DESIGN § Components, control, Active (L742).
- What: The platform's tap highlight paints a translucent box over a tapped control, a fill and an alpha the contract never allows (DESIGN L462, L746); a control tapped twice can trigger double-tap zoom; a long press selects a control's uppercase label and can raise the callout. R L187 settles that a press has no separate treatment, so these defaults are the whole touch picture.
- Evidence: the skill § 2, § 5, § 8; `ui-behaviors/drag-and-drop.md` (user-select: Safari needs the `-webkit-` prefixed declaration first); the installed Tailwind's `preflight.css` L45 sets the highlight transparent, so hand-written CSS must state it.
- Fix: In DESIGN § Components' preamble: `-webkit-tap-highlight-color: transparent` on html; `touch-action: manipulation` on controls and links (pinch zoom stays); `user-select: none` with its `-webkit-` form on controls only (control, chooser options, disclosure triggers, pagination, Menú, Cerrar, Salir), never on content, so amounts, descriptions, the code-list (L649), and the audit log's inputs stay selectable. With no press treatment, a submit's busy look (call 4c) is the one press-time signal, so it applies on submit, before the response.

**TO-3 (low, Release 2). A tap on a chart has no defined result.**
- Where: EXPERIENCE § Interaction Primitives, Charts (L874); § Screens, Proyección (L494); DESIGN § Components, Release 2 (L820).
- What: The readout moves on "pointer hover and keyboard focus". A phone has no hover, and L850 makes every hover signal "reachable by tap", yet nothing says what a tap on the plot does. A readout tied to pointer movement shows only while a finger drags, competes with the page's vertical scroll, and sits under the finger.
- Evidence: EXPERIENCE L850, L874; call 5 (L68: the readout enhances and never gates); G3 (L96: no gesture is ever required); the skill § 9.
- Fix: A tap on the plot moves the readout to the nearest day or month and leaves it there until another tap or until focus leaves the chart; a scroll that starts on the chart never moves it (act on a tap, not on movement); a scrub, if ever added, puts `touch-action: pan-y` on the plot. Ver como tabla stays the full route.

**TO-4 (low). The browser's own pull-to-refresh is undecided.**
- Where: EXPERIENCE § Interaction Primitives, Input (L850: "no pull to refresh").
- What: The line names a gesture the app does not build; Chrome on Android and Safari on iOS still offer their own pull-to-refresh and bounce, and the spine does not say whether they stay. A build copying a mobile app baseline sets `overscroll-behavior: none` on the root or adds a touchmove listener, both wrong for a document such as the feed.
- Evidence: the skill § 6 and its Baseline note on scrolling documents; the filters live in the address, so a reload keeps them (call 3e, L56).
- Fix: State that pages keep the browser's pull-to-refresh and bounce (a reload drops only unsaved input and the current status-line, as any reload does), that the menu-dialog and the sidebar-nav contain their overscroll (VP-2), and that no script listens to touchmove.

## Narrow layouts at 360

**NL-1 (high). Long unbroken stored text overlaps its neighbour at 360.**
- Where: DESIGN § Layout & Spacing, 200 percent text at 360 (L620); § Components, data-table (L722), stacked-row (L724); EXPERIENCE § Screens, Movimientos (L207), Conexiones y registro (L351); § Component Patterns, log-entry (L675).
- What: "Nothing truncates; long text wraps" holds only where text has break points. Stored text often has none: a statement description carrying a long reference number, the audit log's inputs as stored text, a rule's substring, a file name, an institution label, with statement text up to 500 characters (A-14). `minmax(0, 1fr)` keeps the track from widening, which is all R asks of it, but the token then runs past its track and over the amount beside it, which FR-61's "no clipped or overlapping text" fails; in a table on automatic layout the token widens its column and the page scrolls sideways.
- Evidence: R L306 to L308 (`minmax(0, …)` against a long unbroken token blowing the grid out); FR-61 (prd.md L1007); A-14 (prd.md L1207); DESIGN L724 (the stacked row's `minmax(0, 1fr)` and `auto` grid).
- Fix: Add to DESIGN § Layout & Spacing: every element that shows stored or typed text (descriptions, notes, names, rule text, log inputs, file names, result-lines, notices) takes `overflow-wrap: anywhere`; amounts and dates keep Open Items 9's rule. Give the FR-61 automated check one fixture with an unbroken token of 80 characters.

**NL-2 (medium). Elegir archivo's own words come from the browser, not from es-CO.**
- Where: EXPERIENCE § Screens, Importar, Upload (L250); § Component Patterns, drop-zone (L647); § Voice and Tone, Fixed strings, Controls (L557); DESIGN § Components, drop-zone (L762).
- What: Elegir archivo is "a native file input rendered as a control", but a native file input draws its button label and its no-file text in the browser's or the system's language, never the page's `lang`; on a phone or browser set to another language the control reads in that language, against the fixed string (call 6a) and FR-62. On a phone the picker also offers the camera and the photo library unless the input names the types it accepts.
- Evidence: R L577 to L579 (a file input renders as a button, a § 1 control); call 6a (L75); FR-62; L250 (the formats come from OQ4).
- Fix: Render Elegir archivo as a `<label>` styled as the control and tied to the input, the native input visually hidden but focusable, the focus ring on the label through `:has(:focus-visible)`, and the chosen file's name in the page's own words; give the input `accept` with the formats once OQ4 names them, so a phone opens its file picker. The drop zone needs nothing more on a phone: nothing can be dropped there, and its line already offers the choice.

**NL-3 (medium, Release 2). Charts have no 360 form, and the study scales its SVGs down.**
- Where: `.working/charts-study.html` (L108, L170, L180, lines 183 and 184); DESIGN § Components, Release 2 (L821), Open Items 16 (L886); EXPERIENCE § Screens, Proyección (L488 to L494), Informe de gastos (L510 to L512); memlog L112.
- What: The study's 360 frame holds only the ranked bars and the meters; Proyección's line chart and small multiples, the confidence strip, Patrimonio neto's panels, the paired columns, and the period chooser have no 360 form in either spine or the study, so the memlog's "plus the 360 reflow" (L112) covers two of four sections. Each study chart is an SVG on a 1120 wide viewBox scaled by `max-width: 100%`, so at a 360 viewport its text and marks render at about 29 percent: a 12px tick near 3.4px, under the 11px label floor and the 14px body floor (DESIGN L574), 2px lines under 1px, 8px markers near 2px.
- Evidence: study L108 (`.chart { max-width: 100%; height: auto; }`), L170 (ticks at `--t-2xs`), line 183 (`width="1120" viewBox="0 0 1120 336"`), line 184 (the narrow frame); DESIGN L574; FR-61.
- Fix: State in DESIGN § Components, Release 2 that a chart lays out at its container's width and never scales its text or strokes; under a 47.5em container the small multiples take one panel per row, an end label that would collide moves above its line's end, the paired columns keep a minimum width by showing fewer months per view, and the period chooser wraps with every option at the tap floor. Render those forms in the study before Open Items 16 adopts its renders.

**NL-4 (medium, Release 2). The one restack form does not fit a matrix.**
- Where: EXPERIENCE § Component Patterns, data-table (L630), stacked-row (L631), chart-table (L690); § Responsive & Platform (L1155); § Screens, Proyección (L494).
- What: The narrow form is a ledger row: the name and its amount, then the other cells in secondary text. A chart-table is a matrix (Proyección's holds, per day, the total, each account, the confidence, and the events that move it; Historia del patrimonio three series per month), and Historial is one too, whatever its ruling. Restacked as a ledger row at 360, each row prints a run of amounts whose column names reach assistive technology but are not shown, and EXPERIENCE says nothing scrolls sideways.
- Evidence: EXPERIENCE L631, L1155; call 8a (L85) bans horizontal page scroll, not a region's; `ui-atoms/responsive-table.md` (a label for every cell in the stacked form, or a named wrapper that scrolls with tabindex 0; the guide states no Baseline).
- Fix: Give the data-table a second narrow form for matrices: one block per row, its row header as the block's title, each value printed beside its visible column name. Or, as the owner's call, one named region that scrolls on the inline axis with its first column sticky, which call 8a allows and L1155 would then name as the one exception.

**NL-5 (low). The feed's controls at 360: Filtros after a submit, and pagination.**
- Where: EXPERIENCE § Component Patterns, filter-form (L633), pagination (L635); § Interaction Primitives, Disclosure (L870); DESIGN § Components, filter-form (L728), pagination (L732).
- What: Under 47.5em the filters fold behind Filtros, one field per line (nine fields with the two ranges); Filtrar reloads the page from the address, and nothing says whether Filtros comes back open, in which case a 360 screen shows the form rather than the result. On a middle page, Anterior, the position, and Siguiente need roughly 370px with their `{spacing.s-lg}` gaps (an estimate from the mono label's size, tracking, and padding), against 320px of content at 360, and nothing says how they wrap.
- Evidence: call 3e (L56), call 3f (L57); DESIGN L728 (one field per line), L732 (controls `{spacing.s-lg}` apart), frontmatter L264 to L283; `--page-pad` at 360 is 20px a side.
- Fix: The result page renders Filtros closed with its count and the result-line right below it; pagination wraps with the position on its own line and Anterior before Siguiente.

**NL-6 (low). The study's targets sit under the floor, and Open Items 16 adopts one of them.**
- Where: `.working/charts-study.html` (L84, L90, L112, L115, L117, line 184); DESIGN Open Items 16 (L886).
- What: The study's chooser options and Ver como tabla are near 39px tall, its nav rows near 37px, Salir near 36px, and the bar names, which are links, keep their 24px line. The spines win over the study, but Open Items 16 adopts its restack of a bar row ("takes its own line under the name"), which carries a 24px link onto its own line.
- Evidence: study L112 and L115 (`--s-xs` padding around 14px text at line-height 1.5), L90, L84, L117; DESIGN L621 and EXPERIENCE L858 (every target `{spacing.tap}` on both axes).
- Fix: In Open Items 16, say that the adopted restack keeps the bar name's link at the tap floor (inline-flex at `--tap`, the underline on an inner span, as text-link at DESIGN L750), and that the study's control and nav geometry is superseded.

## Motion and performance on a phone

**MO-1 (medium). The import preview and the range undo render unbounded lists.**
- Where: EXPERIENCE § Screens, Importar, Preview (L252), Deshacer (L368); § Component Patterns, preview-group (L671); DESIGN § Components, preview-group (L794).
- What: The preview lists every row of a file of up to 5.000 rows (A-14), each showing a category the owner can change, with no paging; the range undo's list is unbounded the same way, while every other list pages at 50. If each row carries its own category select, a large file makes this by far the heaviest page in the app, and a phone is where it fails first.
- Evidence: A-14 (prd.md L1207); FR-9's default of 50 (prd.md L334 to L335); call 3f (L57); `ui-behaviors/dynamic-sort.md` (`content-visibility: auto` with `contain-intrinsic-size` on long lists, virtualise above about a thousand items); `ui-components/navbar.md` (content-visibility Newly available since 2025-09-15).
- Fix: Page each preview group at 50 with the same pagination (each group's count still accounts for every row before the confirm control), or show each row's category as text with one control that opens its field; give long groups and the range undo list `content-visibility: auto` with a `contain-intrinsic-size`.

Motion: no finding. Only transform and opacity animate, the contract collapses every duration under `prefers-reduced-motion: reduce` (`tokens.css` L138 to L145), nothing animates on load, and the pending fix removes the one height tween; a phone's reduce motion setting drives the same query. NFR-9 scores desktop only, and with 50-row pages and no chart in Release 1, a phone needs no budget of its own beyond MO-1.

## Verification

**VE-1 (medium). Nothing in the pass runs on a phone.**
- Where: EXPERIENCE § Verification (L1138, L1141, L1147).
- What: FR-61's automated check and the manual "narrow to 360" step run in a desktop browser or its emulation. A resized desktop window ignores the viewport meta, and emulation reproduces none of the behaviours above: focus zoom on a 14px field, a stuck hover, the tap highlight, the toolbar's effect on viewport units, the keyboard over a focused field under the sticky header, the decimal key, the file picker, scroll chaining out of Menú, and landscape, where most phones are wider than 47.5em and take the sidebar shell.
- Evidence: the skill, Hard Rule 5 and § 11; call 8c (L87) names six checks, all readable in a desktop browser.
- Fix: Run the automated 360 check with mobile emulation (the viewport meta honoured, touch, a coarse pointer), and, as the owner's call extending call 8c, record one pass per release on a real phone, Safari on iOS and Chrome on Android: focus one field of each kind, tap a control and a row, open Menú and scroll to Salir, filter the feed, choose a file, then turn to landscape with the keyboard open.

## Rules for every screen

1. The head carries `width=device-width, initial-scale=1` and `color-scheme` dark, and never a zoom limit.
2. Field text is 16px on a coarse pointer (IN-1, once ruled), and every field declares its kind's keyboard (IN-2).
3. Every hover rule sits under `(hover: hover) and (pointer: fine)`.
4. The tap highlight is transparent; controls and links take `touch-action: manipulation`; only controls take `user-select: none`.
5. Every stored or typed text takes `overflow-wrap: anywhere`; nothing relies on `minmax(0, 1fr)` alone.
6. A full height panel uses `dvh` or inset 0, never `vh`; every dialog and inner scroller contains its overscroll; the root never does, and no script listens to touchmove.
7. `viewport-fit=cover` comes only with `env(safe-area-inset-*)` padding on the header, the page padding, and the menu panel.
8. Charts and tables lay out at their container's width and never scale text to fit.
9. A list that can pass 50 rows pages, or skips offscreen rendering.
10. A screen is done once it has been opened on a phone.
