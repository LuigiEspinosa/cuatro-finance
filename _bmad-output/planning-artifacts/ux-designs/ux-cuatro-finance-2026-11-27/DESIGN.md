---
name: Cuatro Finance
description: 'Visual identity of Cuatro Finance, a personal finance web app for one owner in Colombia, built as a Satellite on the Cuatro design contract 2.0.0: dark only, square, dense rows, meaning carried without hue.'
status: final
updated: 2026-11-29
sources:
  # Every path starts at the folder that holds both repositories, cuatro-finance and cuatro-portfolio.
  - 'cuatro-portfolio/contracts/tokens.css (Contract v2.0.0)'
  - 'cuatro-portfolio/contracts/fonts.css (Contract v2.0.0)'
  - 'cuatro-portfolio/contracts/tailwind.css (Contract v2.0.0)'
  - 'cuatro-portfolio/_bmad-output/planning-artifacts/ux-designs/ux-cuatro-portfolio-2026-08-15/DESIGN.md'
  - 'cuatro-portfolio/_bmad-output/planning-artifacts/ux-designs/ux-cuatro-portfolio-2026-08-15/EXPERIENCE.md'
  - 'cuatro-portfolio/_bmad-output/planning-artifacts/ux-designs/ux-cuatro-portfolio-2026-08-15/RESTYLE-SPEC.md'
  - 'cuatro-portfolio/_bmad-output/planning-artifacts/ux-designs/ux-cuatro-portfolio-2026-08-15/review-accessibility.md (low weight input)'
  - 'cuatro-finance/_bmad-output/planning-artifacts/prds/prd-cuatro-finance-2026-11-26/prd.md'
  - 'cuatro-finance/_bmad-output/planning-artifacts/prds/prd-cuatro-finance-2026-11-26/addendum.md'
  - 'cuatro-finance/_bmad-output/planning-artifacts/ux-designs/ux-cuatro-finance-2026-11-27/.memlog.md (canonical)'
  - 'cuatro-finance/_bmad-output/planning-artifacts/ux-designs/ux-cuatro-finance-2026-11-27/reconcile-*.md and review-*.md (the gate findings the memlog rulings adopt)'
theme: dark-only
anchor-hue: 288
contract: '2.0.0, vendored unchanged as a Satellite (FR-58)'
# App extensions to the design-md frontmatter: the stroke, motion, layer, and breakpoint groups; the
# typography keys fontStretch, textTransform, and fontVariantNumeric; and component values written as
# prose or as a note, each expanded under Components. A base names its component by reference, as in
# {components.data-table}.
colors:
  # The app's CSS consumes var(--token-*) from the vendored contract only. These hex values are
  # reference renders for tools and mocks (the sRGB column of the portfolio's DESIGN.md for the
  # palette entry each role points to in tokens.css) and never appear in the app's CSS.
  bg: '#060509'                  # --token-bg, palette --c-paper
  bg-raised: '#0d0c13'           # --token-bg-raised, palette --c-surface
  bg-raised-2: '#16151c'         # --token-bg-raised-2, palette --c-surface-high
  text: '#eeeef2'                # --token-text, palette --c-ink
  text-secondary: '#98979f'      # --token-text-secondary, palette --c-muted
  border: '#282830'              # --token-border, palette --c-line (decorative only)
  border-interactive: '#656471'  # --token-border-interactive, palette --c-line-strong
  accent: '#8f7ef0'              # --token-accent, palette --c-accent
  accent-hover: '#ada1ff'        # --token-accent-hover, palette --c-accent-bright (hex clipped to sRGB)
  accent-muted: '#564c91'        # --token-accent-muted, palette --c-accent-quiet (decorative only)
  focus: '#c6bdff'               # --token-focus, palette --c-focus (hex clipped to sRGB)
  scrim: '#060509e0'             # --token-scrim, palette --c-scrim (the one translucent value)
typography:
  # The contract's scale, weights, leading and tracking (tokens.css). Every role takes tabular
  # figures (portfolio DESIGN.md L510, call 5). Width is set with font-stretch, never with
  # font-variation-settings (RESTYLE-SPEC section 6, reading I-5).
  display:
    fontFamily: '"Bricolage Grotesque", "Archivo", system-ui, sans-serif'
    fontSize: clamp(2.25rem, 9vw, 4.5rem)   # --t-display
    fontWeight: '800'                         # --w-black
    lineHeight: '0.95'                        # --lh-display
    letterSpacing: -0.05em                    # --tr-display
    fontStretch: 100%
    textTransform: uppercase
    fontVariantNumeric: tabular-nums          # the subset's figures: Notes for the architecture step
  heading:
    fontFamily: '"Bricolage Grotesque", "Archivo", system-ui, sans-serif'
    fontSize: 1.5625rem                       # --t-lg
    fontWeight: '700'                         # --w-bold
    lineHeight: '1.1'                         # --lh-heading
    letterSpacing: -0.03em                    # --tr-heading
    fontStretch: 85%
    textTransform: uppercase                  # by the stylesheet; stored text stays as stored
    fontVariantNumeric: tabular-nums
  subheading:
    fontFamily: '"Bricolage Grotesque", "Archivo", system-ui, sans-serif'
    fontSize: 1.25rem                         # --t-md, the contract's Section level
    fontWeight: '700'                         # --w-bold
    lineHeight: '1.1'                         # --lh-heading
    letterSpacing: -0.03em                    # --tr-heading
    fontStretch: 85%
    textTransform: uppercase                  # by the stylesheet; the dialog question stays as written
    fontVariantNumeric: tabular-nums
  body:
    fontFamily: '"Geist", ui-sans-serif, system-ui, sans-serif'
    fontSize: 0.875rem                        # --t-sm, the body floor
    fontWeight: '400'                         # --w-regular
    lineHeight: '1.6'                         # --lh-body
    letterSpacing: 0em                        # --tr-body
    fontVariantNumeric: tabular-nums
  body-strong:
    # strength by one step of size and by colour, never by weight (the contract's weight gap)
    fontFamily: '"Geist", ui-sans-serif, system-ui, sans-serif'
    fontSize: 1rem                            # --t-base
    fontWeight: '400'                         # --w-regular
    lineHeight: '1.55'                        # --lh-lede
    letterSpacing: 0em                        # --tr-body
    fontVariantNumeric: tabular-nums
  amount:
    fontFamily: '"Geist", ui-sans-serif, system-ui, sans-serif'
    fontSize: 0.875rem                        # --t-sm
    fontWeight: '400'                         # --w-regular
    lineHeight: '1.6'                         # --lh-body
    letterSpacing: 0em                        # --tr-body
    fontVariantNumeric: tabular-nums
  meta:
    fontFamily: '"Geist Mono", ui-monospace, SFMono-Regular, monospace'
    fontSize: 0.75rem                         # --t-2xs
    fontWeight: '400'                         # --w-regular
    lineHeight: '1.4'                         # --lh-label
    letterSpacing: 0.09em                     # --tr-meta
    textTransform: uppercase
    fontVariantNumeric: tabular-nums
  label:
    fontFamily: '"Geist Mono", ui-monospace, SFMono-Regular, monospace'
    fontSize: 0.6875rem                       # --t-3xs, labels only, never prose
    fontWeight: '400'                         # --w-regular
    lineHeight: '1.4'                         # --lh-label
    letterSpacing: 0.14em                     # --tr-label
    textTransform: uppercase
    fontVariantNumeric: tabular-nums
rounded:
  none: '0'      # --r-none, every corner in the app
  hair: 2px      # --r-hair, the contract's optional focus ring radius; no call site here
spacing:
  s-2xs: 0.25rem
  s-xs: 0.5rem
  s-sm: 0.75rem
  s-md: 1rem
  s-lg: 1.5rem
  s-xl: 2.5rem
  s-2xl: 4rem
  s-3xl: 6rem
  page-pad: clamp(1.25rem, 5vw, 4rem)
  tap: 44px            # --tap, the hit target floor on both axes; consumed as the token, never as a literal
  sidebar: 15rem       # app owned: holds Conexiones y registro on one line
  content-max: 80rem   # app owned: the content column's cap
stroke:
  hair: 1px            # --stroke-hair
  boundary: 1px        # --stroke-boundary
  emphasis: 2px        # --stroke-emphasis
  focus: 2px           # --stroke-focus
  focus-offset: 3px    # --focus-offset
motion:
  # The contract's values. Every duration collapses to 1ms under prefers-reduced-motion: reduce.
  # Call site here: a control's hover border-color at dur-micro with ease-toggle (R L199).
  dur-micro: 120ms
  dur-minor: 220ms
  dur-major: 420ms
  dur-exit: 165ms
  ease-entrance: cubic-bezier(0.16, 1, 0.3, 1)
  ease-exit: cubic-bezier(0.33, 1, 0.68, 1)
  ease-toggle: cubic-bezier(0.65, 0, 0.35, 1)
layer:
  base: '1'
  raised: '10'
  dropdown: '100'
  sticky: '200'
  modal: '400'
  toast: '500'
  tooltip: '600'
breakpoint:
  one: 47.5em          # 760px at the default text size; the only width threshold
components:
  # Every component the shared vocabulary names. Values are token or component references, or a
  # note; the prose under Components gives anatomy and states, and this frontmatter wins where the
  # two differ. Every interactive one reaches {spacing.tap} on both axes and shows the focus ring:
  # {stroke.focus} solid {colors.focus} at {stroke.focus-offset}.
  # Shell and navigation
  app-header:
    background: '{colors.bg}'
    rule-below: '{stroke.hair} solid {colors.border}'
    padding-block: '{spacing.s-xs}'
    padding-inline: '{spacing.page-pad}'
    sticky: 'top, {layer.sticky}'
    note: 'inline end: Salir at the wide layout and on Autorizar acceso, Menú below {breakpoint.one}, each a {components.control}; the header wraps when its content does'
  wordmark:
    font-family: '{typography.display.fontFamily}'
    font-size: 0.875rem          # --t-sm
    font-weight: '800'           # --w-black
    font-stretch: 75%
    letter-spacing: -0.015em     # --tr-name
    text-transform: uppercase
    color: '{colors.text}'
    link-underline: '{stroke.hair} solid {colors.border-interactive}'
    link-hover: 'underline recolours to {colors.accent-hover}'
  sidebar-nav:
    width: '{spacing.sidebar}'
    background: '{colors.bg}'
    rule-inline-end: '{stroke.hair} solid {colors.border}'
    sticky: 'below app-header, {layer.sticky}'
    shown-from: '{breakpoint.one}'
    overscroll-behavior: contain
    ring-clearance: 'inline padding of at least {stroke.focus} plus {stroke.focus-offset}'
  nav-link:
    font-family: '{typography.meta.fontFamily}'
    font-size: '{typography.meta.fontSize}'
    letter-spacing: '{typography.label.letterSpacing}'
    text-transform: uppercase
    color: '{colors.text}'
    min-height: '{spacing.tap}'
    padding-inline: '{spacing.s-sm}'
    underline-rest: '{stroke.hair} solid {colors.border-interactive}'
    underline-hover: '{colors.accent-hover}'
    underline-current: '{stroke.emphasis} solid {colors.accent}'
  group-label:
    typography: '{typography.label}'
    color: '{colors.text-secondary}'
    rule-below: '{stroke.hair} solid {colors.border}'
  menu-dialog:
    background: '{colors.bg-raised}'
    border: '{stroke.boundary} solid {colors.border-interactive}'
    backdrop: none
    inset: '0'
    max-size: none
    padding: '{spacing.s-md} {spacing.page-pad}'
    overscroll-behavior: contain
    layer: '{layer.modal}'
    note: 'fills the dynamic viewport, never 100vh; Cerrar sticks to the top of its own scroll, at the inline end, where Menú sits in the header (L193); that scroll takes scroll-padding-top equal to the sticky top rendered height (2.4.11)'
  skip-link:
    typography: '{typography.meta}'
    color: '{colors.text}'
    background: '{colors.bg-raised}'
    underline: '{stroke.hair} solid {colors.border-interactive}'
    min-size: '{spacing.tap}'
    padding-inline: '{spacing.s-md}'
    revealed-at: '{layer.tooltip}'
  # Page structure
  page-title:
    typography: '{typography.heading}'
    color: '{colors.text}'
  headline-figure:
    typography: '{typography.display}'
    size-cap: 'the smaller of the display size and a share of its column in container query units, set so −COP 123.456.789 fits one line (Recorded departures)'
    color: '{colors.text}'
    name: '{typography.label} in {colors.text-secondary}, above the figure'
    dates: '{typography.body} in {colors.text-secondary}'
    sign: 'none at zero or above, the true minus below zero (NFR-2)'
  section-heading:
    typography: '{typography.subheading}'
    color: '{colors.text}'
  # Money and state
  amount:
    typography: '{typography.amount}'
    color: '{colors.text}'
    align: end
    format: 'sign, code, figure'
    note: 'a movement prints both signs; any other total prints the true minus below zero only; an account row position is a word and a positive figure'
  freshness-label:
    typography: '{typography.body}'
    color: '{colors.text-secondary}'
    state: '{components.status-mark}: provisional dashed, manual solid, desactualizado with the dot'
    needs-you-now: '4px {colors.accent} dot before Al día hasta past the limit, which adds its words (A20)'
  status-mark:
    typography: '{typography.label}'
    color: '{colors.text-secondary}'
    border: '{stroke.boundary} {colors.border-interactive}: solid, dashed, or none'
    radius: '{rounded.none}'
    padding: '{spacing.s-2xs} {spacing.s-xs}'
    needs-you-now: '4px dot, border and text in {colors.accent}'
    note: 'a state of four values or fewer only; a type prints as a word with no mark (A1)'
  count:
    color: '{colors.text}'
    font-variant-numeric: tabular-nums
    container: none
    note: 'the real count, zero included'
  # Data
  data-table:
    typography: '{typography.body}'
    header-typography: '{typography.label}'
    header-color: '{colors.text-secondary}'
    header-background: '{colors.bg}'
    header-sticky: '{layer.raised}'
    rule: '{stroke.hair} solid {colors.border}'
    row-min-height: '{spacing.tap}'
    cell-padding: '{spacing.s-sm}'
    row-header: '{typography.body} in {colors.text}, start aligned, like any cell'
    hover: '{colors.bg-raised} ground, on hover under a fine pointer and on focus within'
    voided: 'description and amount struck through, with Anulado'
    restack-below: '{breakpoint.one} container'
    matrix-below: '{breakpoint.one} container: scrolls on the inline axis inside its own named region (A18)'
  stacked-row:
    typography: '{typography.body}'
    second-line: '{colors.text-secondary}'
    padding-block: '{spacing.s-sm}'
    rule: '{stroke.hair} solid {colors.border}'
    note: 'hover: the link underline recolours to {colors.accent-hover}; the ground never changes'
  list-row:
    typography: '{typography.body}'
    padding-block: '{spacing.s-sm}'
    rule: '{stroke.hair} solid {colors.border}'
    background: none
    note: 'hover: the link underline recolours to {colors.accent-hover}; the ground never changes'
  filter-form:
    gap: '{spacing.s-lg}'
    fold-below: '{breakpoint.one} container'
    range: 'a fieldset with no border, its legend a {typography.label}'
  result-line:
    typography: '{typography.body}'
    color: '{colors.text-secondary}'
  pagination:
    position: '{typography.label}'
    gap: '{spacing.s-lg}'
    page-size: 50
    note: 'when the three do not fit one line the position takes its own; Anterior stays before Siguiente'
  category-summary:
    typography: '{typography.body}'
    total: '{typography.amount}, unsigned, under the Gasto column (Composition 8)'
  # Controls and forms
  control:
    background: none
    border: '{stroke.boundary} solid {colors.border-interactive}'
    radius: '{rounded.none}'
    font-family: '{typography.meta.fontFamily}'
    font-size: '{typography.meta.fontSize}'
    letter-spacing: '{typography.label.letterSpacing}'
    line-height: '{typography.label.lineHeight}'
    text-transform: uppercase
    color: '{colors.text}'
    min-size: '{spacing.tap}'
    padding: '{spacing.s-xs} {spacing.s-md}'
    gap: '{spacing.s-lg}'
    hover: 'border {colors.accent-hover}, under a fine pointer only'
    hover-transition: 'border-color {motion.dur-micro} {motion.ease-toggle}'
    busy: 'border {colors.border}, label {colors.text-secondary}; still focusable'
    current: '{stroke.emphasis} solid {colors.accent} underline'
    label-wrap: 'between words; the control grows in block size'
    touch: 'tap highlight transparent, touch-action manipulation, user-select none'
    variants:
      chooser: 'controls in a row on a shared {stroke.hair} {colors.border} rule; the chosen one takes the {stroke.emphasis} {colors.accent} underline'
  text-link:
    primary: '{colors.text}, {stroke.emphasis} {colors.accent} underline'
    secondary: '{colors.text-secondary}, {stroke.hair} {colors.border-interactive} underline'
    in-prose: '{colors.text}, {stroke.hair} {colors.accent} underline; no call site'
    hover: 'underline recolours to {colors.accent-hover}, under a fine pointer only'
    min-size: '{spacing.tap}'
    variants:
      in-table: '{colors.text}, {stroke.hair} {colors.border-interactive} underline'
  field:
    background: '{colors.bg}'
    border: '{stroke.boundary} solid {colors.border-interactive}'
    radius: '{rounded.none}'
    typography: '{typography.body}'
    color: '{colors.text}'
    placeholder: '{colors.text-secondary}'
    min-height: '{spacing.tap}'
    padding: '{spacing.s-xs} {spacing.s-sm}'
    label: '{typography.label} in {colors.text-secondary}, above'
    hint: '{typography.body} in {colors.text-secondary}, above the field'
    error: '{typography.body} in {colors.text}, after the field'
    font-size-coarse-pointer: 1rem                # --t-base under pointer: coarse (A16)
    variants:
      select: 'the browser''s own arrow kept: the platform''s control, not an added icon (Composition 4)'
  checkbox:
    size: '{spacing.s-md}'
    border: '{stroke.boundary} solid {colors.border-interactive}'
    radius: '{rounded.none}'
    checked: '{colors.text} square inside, drawn as a border'
    target: '{spacing.tap} on the wrapping label'
    variants:
      radio: 'the same square box and mark'
  disclosure:
    trigger: '{components.control}'
    edge-closed: '{stroke.hair} solid {colors.border}'
    edge-open: '{stroke.emphasis} solid {colors.accent}'
  drop-zone:
    border: '{stroke.boundary} solid {colors.border-interactive}'
    padding: '{spacing.s-lg}'
    drag-over: 'border {colors.accent-hover}'
    chooser: 'a label styled as {components.control}, tied to the visually hidden file input'
  otp-field:
    base: '{components.field}'
    font-family: '{typography.meta.fontFamily}'
    font-size: '{typography.body-strong.fontSize}'
    letter-spacing: '{typography.label.letterSpacing}'
  code-list:
    font-family: '{typography.meta.fontFamily}'
    font-size: '{typography.body.fontSize}'
    color: '{colors.text}'
    text-transform: none
  qr-code:
    modules: '{colors.bg}'
    field: '{colors.text}'                                # a recorded departure (the QR ruling)
    quiet-zone: 4 modules
    module: 'whole CSS pixels, at least 4px'
    radius: '{rounded.none}'
    forced-color-adjust: none
    setup-key: '{components.code-list} face and size, below the code, then Copiar (A3; Composition 2)'
  # Feedback
  status-line:
    typography: '{typography.body}'
    color: '{colors.text}'
    follow-up: 'a standalone {components.text-link}, secondary form, at {spacing.tap}'
  notice:
    typography: '{typography.body}'
    color: '{colors.text}'
    border: '{stroke.boundary} solid {colors.border-interactive}'
    radius: '{rounded.none}'
    padding: '{spacing.s-sm} {spacing.s-md}'
    needs-you-now: '4px {colors.accent} dot'
  confirm-dialog:
    background: '{colors.bg-raised}'
    border: '{stroke.boundary} solid {colors.border-interactive}'
    backdrop: none
    padding: '{spacing.s-lg}'
    measure: 46ch
    question: '{typography.subheading}, as written'
    consequence: '{typography.body}'
    gap: '{spacing.s-lg}'
    layer: '{layer.modal}'
    variants:
      idle-warning: 'the same box; Seguir conectado first, then Salir (A4)'
  empty-line:
    typography: '{typography.body}'
    color: '{colors.text-secondary}'
    pointer: 'a standalone {components.text-link} after the sentence'
  loading-line:
    typography: '{typography.body}'
    color: '{colors.text-secondary}'
  error-page:
    heading: '{typography.heading}'
    line: '{typography.body} in {colors.text-secondary}'
    note: 'its exits are those of the shell; the body adds none'
  # Domain composites
  account-row:
    base: '{components.data-table}'
    amount: '{typography.amount}'
    current-through: '{components.freshness-label}'
    narrow: 'below a {breakpoint.one} container, each extra detail on a line of its own (Composition 3)'
    archived: 'an Archivadas group at the end'
  debt-summary:
    base: '{components.list-row}'
    amount: '{typography.amount}'
    name: '{components.text-link.variants.in-table}, the link to its Cuenta (Composition 3)'
    totals: 'Deuda total, then Pagos mínimos, above the rows (Composition 3)'
  net-worth-sum:
    amounts: '{typography.amount}'
    total: '{typography.body-strong}'
    rule: '{stroke.hair} solid {colors.border}'
    note: 'Activos, then Deudas with the true minus, then Patrimonio neto (call 1b)'
  review-item:
    base: '{components.data-table}'
    type: 'words, with no structural mark (A1)'
    columns: 'type, subject, amount, then the resolutions; a pair takes two subject rows (Composition 9)'
  preview-group:
    heading: '{typography.subheading}'
    base: '{components.data-table}'
    page: '50 rows, the group count kept (A12)'
  mapping-form:
    fields: '{components.field}'
    raw-rows: '{components.data-table}'
  statement-entry:
    fields: '{components.field}'
    result: '{components.status-mark}'
  undo-preview:
    base: '{components.data-table}'
    warnings: '{components.notice}, above the action'
    page: '50 rows, the whole count stated (A12)'
    narrow-labels: 'Antes and Después as visible {typography.label} labels below a {breakpoint.one} container (Composition 6)'
  log-entry:
    base: '{components.data-table}'
    typography: '{typography.body}'
    note: 'date and time, source, tool and inputs, what changed, then Deshacer'
  client-row:
    base: '{components.data-table}'
  consent-panel:
    client: '{typography.body-strong}'
    max-width: 46ch
    grants: 'two {components.control} items, each naming its whole grant, then No autorizar (A2)'
  alert-row:
    base: '{components.data-table}'
    amounts: none
  # Release 2: none of the components below renders in Release 1
  meter:
    fill: '{colors.text-secondary}, drawn as a border'
    track: '{colors.bg-raised-2}'
    track-outline: '{stroke.hair} solid {colors.border-interactive}'
    threshold: '{stroke.emphasis} {colors.text} tick at the budget threshold, 80 percent by default'
    needs-you-now: '4px {colors.accent} dot'
  line-chart:
    series: '{stroke.emphasis} {colors.accent}'
    context: '{stroke.emphasis} {colors.text-secondary}'
    reference: '{stroke.hair} {colors.border-interactive}'
    grid: '{stroke.hair} {colors.border}'
    marker: 8px square
    joins-and-ends: 'miter joins and butt caps: flat ended, never round, so the 6px and 4px dash holds'
    projected-dash: '6px on, 4px off'
    headline: '{typography.body-strong}'
  small-multiples:
    panel-name: '{typography.label}; a panel named after an account keeps its stored case (L192)'
    hatching: 'opaque, 45 degrees, {stroke.hair} {colors.border-interactive} lines 6px apart (B; L194)'
  ranked-bars:
    bar: '{colors.text-secondary}, drawn as a border'
    previous: '{stroke.emphasis} {colors.text} tick'
    max-thickness: 24px
  paired-columns:
    filled: '{colors.text-secondary}, drawn as a border'
    outlined: '{stroke.emphasis} {colors.border-interactive}'
    narrow: 'the last three months below a {breakpoint.one} container; the chart-table keeps all six (L192)'
  confidence-strip:
    cell: '{colors.text-secondary}, drawn as strokes or borders'
  chart-table:
    base: '{components.data-table}'
    page: '50 rows, the full count stated (A12); a mock cut after 10 rows is elision only (L192)'
  plan-line:
    base: '{components.list-row}'
    amount: '{typography.amount}'
    debt: 'on the payment plan, the debt''s balance after the word Deuda (L192)'
  scenario-form:
    fields: '{components.field}'
    choices: '{components.checkbox.variants.radio}'
---

# DESIGN.md, Cuatro Finance

How Cuatro Finance looks. How it behaves (states, interaction, flows, voice, announcements) lives in [`EXPERIENCE.md`](EXPERIENCE.md), which uses the same token paths and component names.

**Precedence.** This workspace's `.memlog.md` is canonical. Where it is silent, the contract (`tokens.css`, `fonts.css`, `tailwind.css` at 2.0.0) and the portfolio's spines settle the value. This file wins over every mock, the chart reference ref-graficos.html and the superseded chart study in `.working/` included, and where this file restates a PRD rule, the PRD wins. Where a component's frontmatter value and its prose under Components differ, the frontmatter wins (RW-3.7). Every value the draft proposed has been ruled (memlog A1 to A21, B, C); anything still unsettled sits under Open Items with a proposal.

**Figures.** Every example amount, count, and date in this file belongs to the PRD's fictional protagonist, Mariana, and is made up: taken from her journeys where a citation says so (UJ-1, UJ-3 to UJ-8), invented for her otherwise (A5). Limits and defaults, such as the 35-day current-through limit or 50 rows a page, are the PRD's.

**Citations.** "Call 3c", "G2", "P1", "V2", "A16", and "memlog C" are rulings in this workspace's memlog, as are Composition 1 to 9, Late 2 to 9, and the IA rulings (memlog IA); a ruling logged with the reviewer gate is cited by its subject (the headings ruling, the F-9 ruling, the QR ruling, the adoption ruling, the contract fixes ruling), and a bare L number, such as L192, is a line of that memlog. "D" is the portfolio's DESIGN.md, "E" its EXPERIENCE.md, and "R" its RESTYLE-SPEC.md, cited by line (L) or section; the seams S-5 to S-7 are the portfolio's, and review-accessibility with a line number is the portfolio's accessibility review. F-1 to F-12 are the portfolio's restyle floor checks, named here where they read a rule mechanically; "reading" with an ID, as in reading I-5, is a RESTYLE-SPEC reading recorded in the portfolio's restyle floor document. FR and NFR numbers, the UJ journeys, rules with a hyphen such as R-13, and decision 1 are the PRD's, and S3, S4, and S6 are journey steps; PF-3 is a ruling in the PRD step's memlog. IDs such as 1-J, 2-F12, 3-D, or 5-I are rows of this workspace's reconcile-portfolio.md, whose sections "reconcile" also names (reconcile, Assumptions), while a numbered finding such as reconcile 1.10 is reconcile-prd.md's; AX IDs are findings of review-accessibility.md, EC IDs of review-edge-cases.md, IN, NL, TO, and VP IDs of review-mobile.md, and RW IDs of review-rubric.md, each adopted by the ruling cited beside it or by memlog C.

---

## Brand & Style

Cuatro Finance is a **Satellite** of the Cuatro Ecosystem. It adopts Contract 2.0.0 vendored unchanged, consumes the token roles and nothing else, ships dark only, sets type in the contract's three faces, takes its motion from the contract's tokens, and builds the contract's component vocabulary natively (FR-58, settled upstream). It reads as one author with the ecosystem **through the contract alone**: there is no Suite Switcher, no link into the ecosystem, and no footer on any screen in either release (calls 7a, 7d; a recorded departure). The public demo, deferred by decision 1, is the trigger that would bring a Suite control into the header (call 7e).

The product is a **dense, exact personal ledger** for one owner in Colombia: a personal tool first, with no public showcase surface (decision 1). It keeps the ecosystem's Industrial Plate identity (a near-black ground tinted to hue 288, one violet accent used as a highlighter, square corners, hairline rules, mono uppercase labels; D L212 to 215) and points it at data: rows instead of cards, figures in tabular columns, every state in words. Nothing decorates. The register is the portfolio's, evidence rather than adjectives (D L224 to 227), and the order is the ledger's: the number first, then its date or source (V3).

It is designed desktop first and accepted at 1440 by 900 CSS px, and every screen is whole at 360 (FR-61); its CSS is authored at 360 and widens at the one threshold, as D L580 asks (the contract fixes ruling). The interface is Spanish for Colombia (FR-62). It is designed against a named set of anti-patterns: cards, toasts, spinners, skeletons, icons, colour-coded money, and an AI chat inside the app (memlog C).

Motion is behaviour and belongs to EXPERIENCE.md, under the concern that only transform and opacity animate and reduced motion is honoured (memlog C). The contract collapses every duration to 1ms under `prefers-reduced-motion: reduce`. The visual rules are the contract's (the contract fixes ruling): a control's hover recolours its `border-color`, and that property only, at `{motion.dur-micro}` with `{motion.ease-toggle}` (R L199); every other hover recolour is instant; nothing tweens a height at any setting; and no transition names `all`, `outline`, or `outline-color`, so the focus ring never eases in (D L1347, F-6). `{motion.dur-minor}`, `{motion.dur-major}`, `{motion.dur-exit}`, `{motion.ease-entrance}`, and `{motion.ease-exit}` have no call site in this file.

---

## Colors

**Dark only.** One theme is designed, contrast checked, and shipped, with no light block and no slot reserved for one (D L244 to 246). Every value is authored in OKLCH on anchor hue 288 in the contract's `tokens.css`; the hex values in the frontmatter are the sRGB renders the portfolio computed, for tools and mocks only. The app's CSS reads `var(--token-*)` and nothing else: never a `--c-*` palette value, never a literal hex, never a colour with alpha (D L1343, D L355 to 360). There are no local colours (FR-59). `color-scheme: dark` sits on the root so native controls and scrollbars render dark (F-11); the head also carries `<meta name="color-scheme" content="dark">`, so the canvas is dark before the CSS arrives, and `html` and `body` both take `{colors.bg}`, so the canvas a phone shows past the page's edges is the ground (VP-1).

### Roles and their jobs here

| Role | Render | Job in Cuatro Finance | Never |
|---|---|---|---|
| `{colors.bg}` | `#060509` | The page ground, the sticky shell, every field, sticky column headers | `#000`; a raised surface |
| `{colors.bg-raised}` | `#0d0c13` | Dialogs (confirm-dialog, menu-dialog), the skip link, the wide row's ground on hover and `:focus-within`, the chart readout | A card ground |
| `{colors.bg-raised-2}` | `#16151c` | The hover ground inside a raised panel (D L302); the Release 2 meter track's ground, inside its `{colors.border-interactive}` outline (the chart study's render, adopted under B; a recorded departure) | A third elevation |
| `{colors.text}` | `#eeeef2` | Primary copy, headings, amounts, control and nav labels, field text, status lines, the checkbox mark; the QR code's light field (a recorded departure) | `#fff` |
| `{colors.text-secondary}` | `#98979f` | Secondary text (hints, freshness labels, the stacked row's second line, empty and loading lines, result-lines), every mono label, context series, bars, meter fills, confidence cells | The series a chart is about |
| `{colors.border}` | `#282830` | Hairlines that carry no meaning: row separators, label rules, the shell's edges, gridlines. The one exception is a busy control's border, the contract's disabled look (call 4c), where the drop from `{colors.border-interactive}` is itself the signal and the label's `{colors.text-secondary}` carries it too | Any other boundary a person acts on or reads state from (D L375 to 376) |
| `{colors.border-interactive}` | `#656471` | Every boundary a person acts on or reads state from: controls, fields, checkboxes, the drop zone, dialogs, notices, status marks (solid or dashed); nav, wordmark, and secondary link underlines; chart reference lines and hatching; the meter track's outline | Decoration |
| `{colors.accent}` | `#8f7ef0` | The current page underline, primary and in-prose link underlines, the 4px dot, the one state value that needs the owner now, the series a chart is about, the chosen option in a chooser, the open disclosure's edge, `::selection` | A fill or a background (F-8), `::selection` excepted |
| `{colors.accent-hover}` | `#ada1ff` | Hover, exclusively: a recoloured border or underline | Focus |
| `{colors.accent-muted}` | `#564c91` | Decorative only, 2.74:1. No call site: nothing in Cuatro Finance is ornament | Text or state (D L375 to 376) |
| `{colors.focus}` | `#c6bdff` | The focus ring, exclusively | Hover |
| `{colors.scrim}` | `#060509e0` | Between moving imagery and text, only. Cuatro Finance has no imagery, so no call site | A surface; a dialog backdrop (call 4a) |

### Meaning without hue

FR-59 settles that no hue carries meaning: sign, words, position, and structure do. Call 1 turns that into visual rules.

- **Money (call 1a).** A movement's direction is its printed sign, never a hue: an amount takes the colour of the text around it, and nothing is ever coloured by its sign. The sign rule lives in EXPERIENCE.md's Money display and its visual form in amount, under Components (RW-6.2). A transfer carries the word Transferencia and the other account's name.
- **Debt and balance (call 1b).** Position and words carry the difference, never a negative figure on an account: accounts sit in two groups, Activos and Deudas; an asset reads Saldo and a liability Deuda, each with a positive figure, and an overpaid card Saldo a favor. Debt subtracts only in net worth, in net-worth-sum's written sum.
- **Categories (call 1c).** The category name is the only identifier, always printed as words: no swatch, no colour, no per-category mark. Order comes from the data (ranked by amount) or the alphabet (pickers).
- **Chart series (call 1d).** At most two series per chart, told apart by stroke (solid for recorded, dashed for projected or compared) and labelled directly at the line end, never by a colour legend. More than two becomes small multiples or a ranked, labelled bar list.
- **States and types (call 1e, A1).** The word is always printed. A type, such as an alert type, a review item type, or Transferencia, prints as a word with no structural mark (A1, R section 5's split): alerts have eight types in Release 1 and ten in Release 2, and FR-32 has fourteen review item types, past call 1e's four. A state of four values or fewer (goal states, occurrences, reconciliation, a rate's or price's freshness) is a status-mark, its values told apart by the 4px square dot, a solid or dashed border, or the border's presence (R section 5), with at most one value in accent, the one that needs the owner now. Never colour, never opacity (D L340 to 341). Three states carry a structure of their own (the F-9 ruling): a voided transaction's row strikes through its description and amount, archived accounts and categories move to an Archivadas group at the end, and the current-through flag adds words to its dot (A20).
- **No hue is necessary (call 1f).** No contract addition request is written now. If a screen later fails the greyscale check, the request note is written then.

### The accent

The accent is a highlighter (D L345 to 347): it appears only as a stroke or a mark, at the call sites its row in the roles table lists (the series and the open edge are a recorded departure). It is never a fill, a background, a large block, or a control ground. **F-8** reads the no-fill rule mechanically: zero `background`, `background-color`, or `fill` declarations reading an accent role at any state, hover included. The one accent ground is `::selection`, accent behind `{colors.bg}` text (F-11), which F-8 excludes by name. The portfolio's 3 percent of the viewport for the accent is a design intent, not a gate (R L770).

Hover and focus use different tokens on purpose. Accent (6.20:1), accent-hover (9.00:1), and focus (11.70:1) are three legible steps on one hue, so a hovered element and a focused one never look alike (D L279 to 282).

### Contrast targets for the load-bearing pairs

On the three grounds, as the portfolio computed them (D L362 to 382, WCAG relative luminance on the sRGB renders):

| Foreground | On `bg` | On `bg-raised` | On `bg-raised-2` | Floor | Carries |
|---|---|---|---|---|---|
| `text` | 17.54:1 | 16.78:1 | 15.66:1 | 4.5:1, text | Copy, amounts, headings, control and nav labels |
| `text-secondary` | 7.03:1 | 6.73:1 | 6.28:1 | 4.5:1, text | Secondary text and labels, on the wide row hover ground too |
| `text-secondary`, as a mark | 7.03:1 | 6.73:1 | 6.28:1 | 3:1, non-text | Context series, bars, meter fills on their `bg-raised-2` track, confidence cells |
| `accent`, as text | 6.20:1 | 5.93:1 | 5.53:1 | 4.5:1, text | The status mark that needs the owner now |
| `accent`, as a mark | 6.20:1 | 5.93:1 | 5.53:1 | 3:1, non-text | The current page underline, link underlines, the 4px dot, the series a chart is about |
| `accent-hover` | 9.00:1 | 8.61:1 | 8.04:1 | 3:1, non-text | Hover borders and underlines |
| `focus` | 11.70:1 | 11.19:1 | 10.45:1 | 3:1, non-text | The focus ring |
| `border-interactive` | 3.52:1 | 3.36:1 | 3.14:1 | 3:1, non-text | Boundaries, status borders, reference lines (buffer, limit, zero), hatching for days below the buffer, and the meter track's outline, whose end shows the limit (3-D) |
| `border` | 1.39:1 | | | none: decorative | Hairlines only |

Chart and special pairs:

| Pair | Value | Floor | Note |
|---|---|---|---|
| `bg` text on an `accent` ground | 6.20:1 | 4.5:1 | `::selection` |
| `text` tick on a `text-secondary` fill | 2.50:1 | 3:1, not met | Hence the ground gap around every tick (Components, Release 2) |
| `accent` against `text-secondary` | 1.13:1 in lightness; ΔE 15.2 under colour blindness, 15.4 in normal vision | | Hue tells them apart, lightness does not: see the greyscale check |

The 2.50:1 tick pair was computed for this file from the hex renders; the 1.13:1 pair matches the text pair the portfolio computed for the same two roles (D L330); the ΔE figures are the validator run of call 5, which takes the dataviz skill's emphasis form inside the contract's one hue. Run in dark mode on the page ground, the validator also found both greys below the chroma floor, so colour carries one thing only, this series against the rest (call 5a).

### The greyscale check

The greyscale check (call 8c, after F-9) renders each screen desaturated, with the state words masked, and every state must still be told apart. Two facts shape it here. Every state differs by structure, which survives desaturation by construction: a status-mark by the dot, the dash, or the border's presence, so provisional reads by its dashed border, manual by its solid one, and desactualizado by its dot; a voided row by its strike; an archived record by its place in the Archivadas group; the current-through flag by its dot (the F-9 ruling). The accent confirms and the structure signals (R L436 to 437). And accent and text-secondary sit only 1.13:1 apart in lightness, so in greyscale the one thing colour carries in a chart (this series against the rest) disappears: every chart keeps its identities through stroke, panel, position, and direct labels as well (calls 1d, 5).

### Forced colors

Call 8b adopts the forced colors check: under Windows contrast themes or the browser's emulation, every screen still shows the focus ring, the current page, every state, and every chart and meter mark. Its reason: a contrast theme repaints hue and drops background colour, the app's meaning rides on structure that must survive that, and the portfolio publishes no rule for it (5-E; the portfolio's review-accessibility L496 to 519).

- Every meaning-bearing mark is a border, an outline, a stroke, or text, never a background colour alone: the 4px dot, meter fills and the track's outline, bars, paired columns, confidence cells, the selected state, the strike on a voided row, and the checkbox mark.
- Under `forced-colors: active`, the series a chart is about, the 4px dot, the current page underline, the chosen option, and the focus ring take `Highlight`; every other mark, border, and line takes `CanvasText`; a busy control's label takes `GrayText`. Call 8b names system colours without choosing them; this is the mapping the portfolio's accessibility review proposed (low-weight input), adopted under B.
- The QR code keeps its own two colours (`forced-color-adjust: none`), since a scanner needs dark modules on a light field.
- Decorative grounds (the wide row hover, raised panels, the meter track's ground) may vanish without loss.
- The focus ring stays an outline, never a box shadow, so the theme keeps it.
- These rules live in the app's own CSS, since the contract is vendored unchanged.

---

## Typography

Three families, the contract's three, which is the ceiling (D L459): **Bricolage Grotesque** for the headline figure, headings, and the wordmark; **Geist** for everything a person reads, amounts included; **Geist Mono** for structural labels. All three ship in the vendored `fonts.css` as a Latin subset with `font-display: swap` and metric overrides, so a swap does not shift layout. F-2 checks that all three faces load, by the method in EXPERIENCE.md's Verification (1-J). Bricolage ships weights 700 to 800 and widths 75 to 100 percent, Geist 300 to 600, Geist Mono 400 only.

| Role | Face and width | Size | Weight | Leading | Tracking | Case | Used by |
|---|---|---|---|---|---|---|---|
| `{typography.display}` | Bricolage, 100% | `--t-display` | 800 | 0.95 | `-0.05em` | upper (moot on a figure) | headline-figure, only |
| `{typography.heading}` | Bricolage, 85% | `--t-lg` | 700 | 1.1 | `-0.03em` | upper, by the stylesheet | page-title, error-page |
| `{typography.subheading}` | Bricolage, 85% | `--t-md` | 700 | 1.1 | `-0.03em` | upper, by the stylesheet; a dialog's question as written | section-heading, preview-group, the confirm-dialog question |
| `{typography.body}` | Geist | `--t-sm` | 400 | 1.6 | 0 | as written | rows, prose, fields, every feedback line |
| `{typography.body-strong}` | Geist | `--t-base` | 400 | 1.55 | 0 | as written | a chart's headline sentence, the net worth total, the consent client |
| `{typography.amount}` | Geist | `--t-sm` | 400 | 1.6 | 0 | as written | every money value but the headline figure |
| `{typography.meta}` | Geist Mono | `--t-2xs` | 400 | 1.4 | `0.09em` | upper | the skip link; control and nav labels, which take the label role's tracking |
| `{typography.label}` | Geist Mono | `--t-3xs` | 400 | 1.4 | `0.14em` | upper | group labels, column headers, field labels, status marks, the pagination position, chart panel names |

Heading sizes and case follow the headings ruling, with the draft's sizes kept (B): page-title at `--t-lg` and section-heading at `--t-md`, both at or above R section 6's `--t-md` floor for headings, set uppercase by the stylesheet as the contract's heading levels are (D L520 to 521, R L463 to 467), so the markup stays sentence case and assistive technology reads words. A heading that shows stored text, such as an account's name on Cuenta, shows it exactly as stored (call 3a). A dialog's question is a sentence that may hold a stored name, so it keeps the role's size and weight without the transform. `{typography.body-strong}` is Geist at `--t-base` and weight 400, strong by one step of size and by colour, because the contract's weight gap (Rules, Weights) leaves Geist no heavier weight beside body's 400 (D L503 to 504; B).

### Rules

- **At most one display line per page, and it is a figure (call 3a).** `{typography.display}` serves only a page's single headline figure, never a title. In Release 1 that is Resumen's Patrimonio neto.
- **Tabular figures on every number.** Every role sets `tabular-nums` (D L510), so columns align and a changing digit never jitters. For charts the contract wins over dataviz's proportional hero figures (call 5). The display face's and Geist's Latin subsets are taken to carry the feature, so the headline figure aligns like every other number; the contract states glyph counts, not features, so Notes for the architecture step holds the check (B; reconcile, Assumptions).
- **Case.** Uppercase is structural, never emphatic: page titles and section headings, the mono labels (nav, group labels, column headers, control labels, field labels, status marks), and the wordmark, each uppercased by the stylesheet (calls 3a, 7c; the headings ruling). All prose is sentence case. Stored text, such as an all-caps statement description, shows exactly as stored, never transformed (call 3a). Data set in mono is not a label and keeps its case: the backup codes, the TOTP setup key, the code entry, and chart tick values (3-M; a recorded departure).
- **Weights.** The contract's weight gap holds: at least 300 units between neighbouring weights, nothing at 400 against 600, no synthesised bold or italic, no italic headings (D L503 to 504, D L522).
- **Sizes.** The body floor is `--t-sm` (14px): no prose sets smaller. Nothing sets below `--t-3xs` (11px), and that size is for labels only (D L487 to 490). Type is in rem, never px. A field under a coarse pointer sets at `--t-base` (A16; field), and `-webkit-text-size-adjust: 100%` keeps a phone from inflating text in landscape (VP-1).
- **Resize.** `--t-display` is the contract's `clamp(2.25rem, 9vw, 4.5rem)`. Its middle term is pure vw, so between its bounds the headline figure follows the viewport, not the text setting; wherever its 2.25rem floor binds (below about 400 CSS px at the default text size, 800 at 200 percent text) it follows the text setting, so at 360 with text at 200 percent it resolves to 72px. The headline figure caps that size by its column (headline-figure; Recorded departures), and a font-relative middle term with a container bound is a contract change request for the owner to raise, since the contract is vendored unchanged (AX-L4).
- **Measure.** Prose (hints, feedback lines, notices, dialog copy, the consent panel) is capped at the contract's `--measure`, 46ch (D L509). Tables and rows are not prose.
- **Width and optical size.** The widths are set with `font-stretch: 85%` and `100%` (75% for the wordmark), which the contract's `@font-face` range serves, never with `font-variation-settings` (R section 6, reading I-5); optical size follows the rendered size (reading H-13).

### Money, dates, and numbers

- **The amount format (call 1a).** Sign, code, figure, in amount's form under Components. The thousands separator is a dot and the decimal separator a comma, as in Mariana's −COP 48.000 and −USD 6,99 (UJ-3). Amounts are end aligned in any column and sit last in a row.
- **Where an amount may break.** An amount stays whole on one line and never breaks between its code and its figure (L200; amount). The headline figure stays whole too: its size caps at a share of its column set so a nine-digit COP figure with its sign, as −COP 123.456.789, fits one line at 360 with text at 200 percent (headline-figure; Recorded departures). Only a headline figure of ten digits or more may break, after a thousands dot, so nothing overflows; under the text spacing overrides of 1.4.12, a figure of up to nine digits that no longer fits its column may also break after a thousands dot. Nothing truncates and nothing scrolls sideways (calls 3c, 8a), and a figure split elsewhere reads as two values (B). A date stays whole the same way, never split inside dd/mm/aaaa (NL-1).
- **Dates and times (V2).** `dd/mm/aaaa` everywhere, in tabular figures; 24-hour time in the audit log (21:00); a percentage takes a space before its sign (82 %).
- **Masked numbers.** An account number shows only its last four digits (memlog C). No run of bullets or asterisks stands in for the rest, since call 6c admits no such mark; the wording is EXPERIENCE.md's.
- **Real figures only.** A value that is absent renders no slot: never a dash, N/A, or an invented zero (call 4d, D L1371).

### Language and glyphs

- Spanish for Colombia, `lang="es-CO"` on every page, with Colombian financial terms (FR-62, V3). Error pages are Spanish too.
- The contract's Latin subset carries every Spanish letter, ¿ and ¡, the middle dot (U+00B7), and the true minus (U+2212). It lacks U+2192 and U+2197, so no arrow glyph appears anywhere (call 6c); a select's arrow is the browser's own control, drawn by the platform rather than typed, and stays (field; Composition 4, L176).
- The only marks besides letters, digits, and punctuation are the 4px square dot (drawn in CSS, never a glyph), the true minus, the plus, and the middle dot as a separator (call 6c). No character outside the subset appears, so nothing falls back to a system face.

### Punctuation: one recorded departure

The contract typesets UI punctuation: curly quotes, the em dash, the single ellipsis glyph (D L511 to 517). Cuatro Finance records one departure (FR-62; Recorded departures): **no dash as punctuation in any UI string**. A comma, a colon, a middle dot, parentheses, or two sentences take its place. The rest of the contract's rule holds: curly quotes rather than straight ones, the ellipsis glyph rather than three dots.

---

## Layout & Spacing

The contract's 4pt scale, from `{spacing.s-2xs}` to `{spacing.s-3xl}` with `{spacing.page-pad}`, carries every gap and padding. `{spacing.tap}` (44px) is the hit-target floor on both axes, the one length authored in px as a physical guarantee; it is consumed as the token, never written as a literal (D L547 to 567). Two widths are the app's own, because no token gives them (R L301 to 302): `{spacing.sidebar}` is 15rem, which holds the longest nav label, Conexiones y registro, on one line in the mono face with its tracking and padding, and scales with text like every reader-scaled length in the contract; `{spacing.content-max}` caps the content column at 80rem, a cap that never binds at the accepted 1440 width (the column is narrower there) and keeps a table's columns from drifting apart on wider screens (B). `{spacing.s-xl}` and `{spacing.s-2xl}` have no fixed call site; section padding, which varies, may take them.

- CSS Grid for page structure, Flexbox inside components; `gap` for sibling spacing, `margin` only for optical correction; section padding varies, since uniform rhythm is a tell (D L569 to 577).
- Widths are 100 percent with padding, never `100vw` (D L579).

### The shell

- **At 47.5em and wider (call 2a).** A slim sticky app-header across the top; below it, a sticky sidebar-nav at the inline start, beside the content and never over it. The content column sits beside the sidebar, padded by `{spacing.page-pad}` and capped at `{spacing.content-max}`; the header spans the viewport.
- **Below 47.5em (call 2c, authored at 360).** The sidebar goes. The sticky app-header holds the wordmark and the Menú control, which opens menu-dialog.
- **The shell drawn.** [key-resumen.html](mockups/key-resumen.html) shows the shell at 1440 beside its 360 form, Menú in the header.
- **Outside the shell (call 2f, amended under FR-3).** Iniciar sesión shows the wordmark header alone; Autorizar acceso shows the wordmark header with Salir at its inline end, at every width. Neither has nav or a sidebar, and the content is one column at the measure, start aligned under the wordmark at the page padding, never centred (Composition 2, L174), as key-iniciar-sesion.html and key-autorizar-acceso.html draw it.
- **Focus never hidden (call 2e, WCAG 2.4.11).** `scroll-padding-top` equals the sticky header's rendered height, plus the sticky column headers' on a table page (call 3c). The header's height grows with text size and wrapping (app-header), so the padding is measured from the rendered header and column headers, never computed from tokens or fixed (AX-L6, RW-4.5; Notes for the architecture step).
- **Shell geometry (B).** The header pads `{spacing.s-xs}` on the block axis and closes with a `{stroke.hair}` `{colors.border}` rule; the sidebar is divided from the content by the same rule, on the page ground and never on a band (reconcile, Assumptions), and pads its nav rows `{spacing.s-sm}` inline. Every content component that changes form at the threshold (rows, meters, ranked bars, the filter form, the mapping form) answers its container, never the viewport, since the content column is narrower than the viewport whenever the sidebar shows.

### The one breakpoint

`{breakpoint.one}` is 47.5em, which is 760px at the default text size (call 2d), and it is the only width threshold: no second one is minted for a component or a page (R L299 to 300). The shell answers it as a media query; rows and every other content component that changes form answer it as a container query at the same 47.5em (calls 2d, 3c, 8a). Because both are authored in em, 200 percent text moves the shell to its narrow form and every row to its stacked form. The em unit and the container query are a recorded departure. With the 15rem sidebar and the page padding, the content column reaches 47.5em only from a viewport of about 1110 CSS px at the default text size (an estimate), so below that every table but a matrix shows its stacked form beside the sidebar (2-F12).

### Floors and checks

- **360 CSS px.** Every screen whole, with no horizontal page scroll (FR-61). F-12 reads it twice, at the viewports and content-column widths EXPERIENCE.md's Verification lists (2-F12; the contract fixes ruling).
- **200 percent text at 360 (call 8a).** No horizontal page scroll; nothing clipped, overlapping, or unreachable; every action present. Its consequences: both queries, media and container, in em; no global overflow clip that would hide overflow (this replaces the portfolio's `overflow-x: clip` on `html` and `body`, D L578; review-accessibility L293 to 318; a recorded departure); every grid text column is `minmax(0, 1fr)`, so a long unbroken token cannot blow a grid out (R L306 to 308).
- **Unbroken text (NL-1).** `minmax(0, 1fr)` keeps a track from widening but lets an unbroken token run over its neighbour, so every element that shows stored or typed text (descriptions, notes, names, rule text, log inputs, file names, the setup key, result-lines, notices) takes `overflow-wrap: anywhere`. Amounts and dates keep their own break rule (Typography).
- **Targets.** Every interactive element reaches `{spacing.tap}` on both axes, which also clears WCAG 2.5.8's 24px minimum, through `min-height`, `min-width`, and `inline-flex`, measured in a browser rather than read off the CSS (F-10, D L663 to 668). Two targets on one line take `{spacing.s-lg}` of gap. There is no inline exception: a follow-up link (Deshacer, Quitar filtros, the empty-state pointer) stands apart from its sentence at the floor (the contract fixes ruling).
- **The recorded pass.** FR-58's manual pass, its checks, and their methods are in EXPERIENCE.md's Verification (call 8c; A17, A19; AX-L3).

### Dense rows

Rows, never cards (call 3a): every list is rows on hairline separators at every width, and today's card components become rows. A data row is at least `{spacing.tap}` tall with `{spacing.s-sm}` padding and 14px text (`{typography.body}`) (call 3c); every table follows the same density (call 3g), which is the denser step R allows for a list and never below it (R L254 to 263). **Nothing truncates at any width; long text wraps** (call 3c), stored and typed text with `overflow-wrap: anywhere` (NL-1). Amounts sit last and end aligned. A matrix table keeps its columns at 360 and scrolls inside its own region (A18; data-table). The feed at 1440 and its stacked rows at 360 are drawn in [key-movimientos.html](mockups/key-movimientos.html).

### Layers

Seven named levels, and an ad hoc z-index is a defect (D L584). `{layer.base}` is the page. `{layer.sticky}` holds the app-header and the sidebar-nav; sticky column headers sit at `{layer.raised}`. The skip link is revealed at `{layer.tooltip}`, as is the Release 2 chart readout. Native modal dialogs render in the platform's top layer, which `{layer.modal}` names in the ladder; the idle warning may open there above another open dialog. `{layer.toast}` stays unused, since there are no toasts (call 4b), and `{layer.dropdown}` has no call site.

---

## Elevation & Depth

**Depth is lightness and rules. There are no shadows** (D L595 to 601): no glow, no gradient, no alpha. F-7 reads the built CSS for shadows and gradients. The ladder, in order of preference (D L603 to 609):

1. **Lightness.** `{colors.bg}`, then `{colors.bg-raised}`, then `{colors.bg-raised-2}`: two levels at most.
2. **A hairline.** `{stroke.hair}` solid `{colors.border}` separates without lifting.
3. **A strong rule.** `{stroke.boundary}` solid `{colors.border-interactive}` marks something a person acts on or reads state from.
4. **Type weight and scale**, preferred over all of the above wherever it carries.

Where Cuatro Finance uses depth:

- **Dialogs.** confirm-dialog, its idle warning, and menu-dialog sit on `{colors.bg-raised}` inside a `{colors.border-interactive}` boundary. There is **no dimmed backdrop** (call 4a; a recorded departure). The platform's default backdrop tint is removed: `::backdrop` takes no background. key-configuracion.html draws a confirm-dialog this way.
- **The wide row hover.** At the wide layout, a multi-column data-table row takes an opaque `{colors.bg-raised}` ground on hover under a fine pointer (TO-1) and on `:focus-within`; that ground is the row's only hover signal: no lift, scale, alpha, or width change (call 3b). This is a recorded departure from the portfolio's row rule (R L627, D L759). Narrow stacked rows and every other list keep the portfolio's rule: the link's underline recolours and the ground never changes. A row inside a raised panel would take `{colors.bg-raised-2}` instead, that role's stated job (D L302).
- **The skip link** is revealed on `{colors.bg-raised}` (D L740 to 752).
- **The sticky shell** stays on `{colors.bg}`. It is not elevated; a hairline marks its edge.
- The scrim is not a rung on this ladder (D L432 to 434).

### Strokes

| Treatment | Value | Applied to |
|---|---|---|
| Hairline | `{stroke.hair}` solid `{colors.border}` | Row separators, label rules, the shell's edges, gridlines; a busy control's border, the one stateful use (call 4c) |
| Boundary | `{stroke.boundary}` solid `{colors.border-interactive}`; the underlines and the meter track's outline take `{stroke.hair}` in the same colour | Controls, fields, checkboxes, the drop zone, dialogs, notices, status marks; nav, wordmark, skip link, secondary, and in-table link underlines; chart reference lines; the meter track's outline |
| Emphasis | `{stroke.emphasis}` solid `{colors.accent}` | The current page underline, primary link underlines, the chosen option in a chooser, the open disclosure's edge (that edge and the 2px series a chart is about are a recorded departure) |
| Dashed | `{stroke.boundary}` dashed `{colors.border-interactive}` | One value of a state vocabulary, and nothing else (R L339) |
| Hover | The existing border or underline recoloured to `{colors.accent-hover}` | Hover only. A width never changes, since width is a layout property |
| Focus | `{stroke.focus}` solid `{colors.focus}` outline at `{stroke.focus-offset}` | Every keyboard stop, applied instantly (F-6) |

Hairlines and boundaries are 1px and opaque: never a coloured 4 to 6px stripe on one edge (R L343), never alpha, never a box shadow standing in for a rule (D L622 to 623, R L341 to 344). The open disclosure's 2px leading edge is the portfolio's own disclosure indicator (D L819 to 823), not such a stripe. F-3 compares each rule with its own token. A chart's data lines are marks rather than rules: they draw at 2px (call 5), while its dividing strokes (gridlines, reference lines) stay 1px.

---

## Shapes

**Square, everywhere.** `{rounded.none}` on every control, field, checkbox, container, dialog, status mark, bar, and marker: the plate has corners (D L629 to 633). A platform or framework default radius on a form control is overridden to 0 (D L646), and F-5 reads every control, container, and field at rest, and a field also while it holds focus.

- **`{rounded.hair}`** is the contract's optional focus ring radius. It has no call site here: R section 4 lets every control's, link's, and field's ring follow the element's own square corner, which it rules equally conforming (reading Q-1), so every ring in Cuatro Finance is square.
- **The pill radius** the contract declares (`--r-pill`) is unused, as in the portfolio: nothing here is a pill, and this file gives it no token.
- **The 4px dot** is a square at `{rounded.none}` in `{colors.accent}`, drawn as a zero-size box with a 2px accent border rather than as a filled box (R L449, reading I-13). That paints the same square, keeps F-8's grep of accent grounds clean, and survives forced colors, which repaints borders and drops backgrounds. It is drawn in CSS, never typed as a glyph (call 6c), so it carries one visually hidden phrase, requiere atención, the same wherever a dot appears, and its meaning reaches assistive technology (AX-M1).
- **The focus ring** is an `outline`: `{stroke.focus}` solid `{colors.focus}` at `{stroke.focus-offset}`, on `:focus-visible` only, applied instantly, never removed, never replaced by a ground change (R section 4). An outline survives forced colors where a box shadow would not.
- **Chart marks keep the corners.** Bars end square (call 5, against dataviz's 4px rounded ends), markers are 8px squares (call 5a), lines join and end square (B, the chart study's call), and the QR code's modules are square.

---

## Components

Visual specs only: anatomy, tokens, sizing, and how each state looks. What triggers a state, what is announced, and in what order things happen live in EXPERIENCE.md under the same names. Where a frontmatter value and the prose here differ, the frontmatter wins (RW-3.7). Across every component: each interactive element reaches `{spacing.tap}` on both axes and shows the focus ring; a hover changes exactly one property, and every hover style applies only under `@media (hover: hover) and (pointer: fine)`, so a tap never leaves one behind, while focus keeps its own ring (TO-1); nothing is filled with accent; nothing carries an icon (call 6a), a select's own arrow aside, which is the platform's control and not an added icon (field; Composition 4, L176). For touch input, `html` sets `-webkit-tap-highlight-color: transparent`, controls and links take `touch-action: manipulation` (pinch zoom stays), and only controls take `user-select: none` with its `-webkit-` form, so content, amounts, codes, and log inputs stay selectable (TO-2). A variant is named `component, variant`.

### Shell and navigation

**app-header.** A slim band across the top, sticky at `{layer.sticky}` on `{colors.bg}`, padded `{spacing.page-pad}` on the inline axis and `{spacing.s-xs}` on the block axis, and closed beneath by a hairline.

- **Anatomy:** The wordmark sits at the inline start. The global controls sit at the inline end in a fixed order, which is Salir alone in both releases (calls 2a, 7b). On Iniciar sesión the header holds the wordmark alone; on Autorizar acceso, the wordmark and Salir at every width, since that screen has no Menú (call 2f, amended under FR-3). There is no help mechanism in the MVP; a later one takes a fixed slot before Salir (memlog, Help). The header's height is content driven, the controls' `{spacing.tap}` plus the block padding, and the header wraps rather than overflows when its content no longer fits on one line, as at 200 percent text in 360 CSS px (AX-L6).
- **Narrow form:** Below 47.5em the inline end holds Menú instead, and Salir moves into menu-dialog (call 2c).

**wordmark.** Cuatro Finance in the contract's wordmark treatment (call 7c): the display face at `font-stretch: 75%`, weight 800, `--t-sm`, tracked at `--tr-name`, uppercased by the stylesheet, in `{colors.text}`. Inside the shell, it is a link to Resumen and takes the portfolio header's rest underline, `{stroke.hair}` in `{colors.border-interactive}`, which hover recolours to `{colors.accent-hover}` (E L296); it never carries the current page mark, which belongs to the sidebar. On Iniciar sesión and Autorizar acceso it is plain text.

**sidebar-nav.** Shown at 47.5em and wider: a sticky column `{spacing.sidebar}` wide at the inline start, below the header, on `{colors.bg}`, divided from the content by a hairline.

- **Anatomy:** It lists every destination the current release ships, in named groups (call 2b): **Día a día** (Resumen, Por revisar with its count, Movimientos, Cuentas, Importar, Alertas); **Planear**, Release 2 only and absent in Release 1 (Presupuestos, Metas, Deudas, Recurrentes, Proyección, Informe de gastos); **Control** (Categorías y reglas, Conexiones y registro, Configuración). The labels are EXPERIENCE.md's fixed strings. The sidebar scrolls inside itself when taller than the space below the header, contains its overscroll, and keeps inline padding of at least `{stroke.focus}` plus `{stroke.focus-offset}`, so a nav-link's ring never clips (AX-L6, TO-4). It is a recorded departure.

**nav-link.** One destination per row, at least `{spacing.tap}` tall (call 2a). The label is the mono face at `{typography.meta.fontSize}` with `{typography.label.letterSpacing}`, uppercase, in `{colors.text}` (D L835). At rest it carries a `{stroke.hair}` underline in `{colors.border-interactive}`, drawn on an inner span under the text; hover, under a fine pointer, recolours that underline to `{colors.accent-hover}` and never adds one (call 2a, D L838). The current page carries a `{stroke.emphasis}` `{colors.accent}` underline in the same place, plus `aria-current="page"`. Focus shows the ring. A count, where one belongs (Por revisar), sits at the row's inline end. Forced colors: both underlines are borders, so the current page stays marked.

**group-label.** Día a día, Planear, Control: `{typography.label}` in `{colors.text-secondary}`, never accent (call 2a), sitting on the Label's `{stroke.hair}` `{colors.border}` rule beneath it (R section 7, Section variant). Not interactive.

**menu-dialog.** Below 47.5em, Menú opens a native modal dialog named Menú (call 2c, AX-L5).

- **Anatomy:** Its content, in order: Cerrar, the same groups and nav-links as the sidebar, then Salir; it scrolls inside itself. It sits on `{colors.bg-raised}` within a `{stroke.boundary}` `{colors.border-interactive}` boundary, with no dimmed backdrop (call 4a's reasoning applies to every dialog). It fills the dynamic viewport (`inset: 0`, the platform's maximum sizes removed, never `100vh`), so nothing of the inert page shows beside it and Salir at its end stays above a phone's toolbar. It is padded `{spacing.page-pad}` inline and `{spacing.s-md}` on the block axis (B, VP-2). It contains its overscroll, so reaching its end never scrolls the page behind, and Cerrar sticks to the top of its own scroll, one tap away at any position (VP-2). Cerrar sits at the inline end of that sticky top, where Menú sits in the header, so one spot opens and closes the menu (L193). The dialog's own scroll takes `scroll-padding-top` equal to that sticky top's rendered height, measured rather than computed from tokens, since the top grows at 200 percent text, so a focused nav-link never sits under Cerrar (2.4.11). Cerrar and Salir are controls. The dialog, like the sidebar, is a recorded departure.
- **Mock:** [key-menu.html](mockups/key-menu.html) draws it closed over Resumen and then open at 360.

**skip-link.** Saltar al contenido, the first tab stop on every screen (call 2e), in the portfolio's skip link vocabulary (D L740 to 752): `{typography.meta}` in `{colors.text}` on `{colors.bg-raised}`; a `{stroke.hair}` underline in `{colors.border-interactive}` that hover recolours to `{colors.accent-hover}`; `{spacing.tap}` on both axes with `{spacing.s-md}` inline padding; parked above the viewport and revealed on focus at `{layer.tooltip}`; it targets the main content.

### Page structure

**page-title.** The page's one `h1`, in `{typography.heading}` and `{colors.text}`, uppercased by the stylesheet (the headings ruling). Where a page is titled by stored data, such as an account's name, the title shows it exactly as stored, untransformed (call 3a).

**headline-figure.** The one display line a page may hold, used only for its single headline figure (call 3a): in Release 1, Resumen's Patrimonio neto.

- **Anatomy:** The figure sets in `{typography.display}` in `{colors.text}`. It is a total, not a movement, and takes amount's form for a total (NFR-2; amount). Its name sits above it in `{typography.label}` and `{colors.text-secondary}`, as the Hub sets a Plate mark above its display line (D L793 to 799; B): a figure needs a visible name, and call 3a reserves the display role for the figure alone. Its conversion dates follow it as freshness-labels (memlog IA: Patrimonio neto with conversion dates), and anything the total leaves out is named in words beside it (A11). Never a title; never a second one on a page.

**section-heading.** A section's heading, `h2` or below, in `{typography.subheading}` and `{colors.text}`, uppercased by the stylesheet (the headings ruling); stored text in it shows as stored. The visual level stays `--t-md` whatever the semantic level (R section 6). It may carry a count. It also names each step of a screen that runs in steps, such as Iniciar sesión and Importar (AX-L5). A section with nothing to show is omitted, heading and all (call 4d).

### Money and state

**amount.** Every money value except the headline figure: `{typography.amount}` in the colour of the text around it, never coloured by its sign.

- **Anatomy:** EXPERIENCE.md's Money display holds the sign rule (RW-6.2); this entry holds its visual form. A movement takes call 1a's form: sign, code, figure, both signs printed, the true minus (U+2212) and never a hyphen, as in Mariana's lunch, −COP 48.000, and her subscription, −USD 6,99 (UJ-3), and her monthly extra on her card, +COP 300.000 (UJ-4). A total or a forecast (Activos, Patrimonio neto, a forecast balance) prints no sign at zero or above and the true minus below zero (NFR-2, RW-7.1). An account row's position is a word and a positive figure (call 1b): Saldo, Deuda, Saldo a favor, Sobregiro (Late 3). In a column it is end aligned and sits last (call 3c). It breaks only as Typography's amount rule allows. The code and the figure join with a no-break space, so an amount never breaks between them, and the sign attaches to the code; on a detail line, a separator dot ends the item before it, so a dot never starts a line (L200). A computed total names what it leaves out (transfers, pending sides, rate-pending items) in words beside it, in `{typography.body}` and `{colors.text-secondary}` (A11).

**freshness-label.** The date or state that qualifies a value (call 4f, NFR-8): `{typography.body}` in `{colors.text-secondary}`, right after the value.

- **Anatomy:** It reads the rate or price date after every converted value (as in TRM del 27/11/2026).
- **States:** A rate or price in another state carries a status-mark after it, in the F-9 ruling's structure: provisional (rate pending) in a dashed border, manual (a rate or price the owner entered) in a solid border, and desactualizado (a price older than 2 days) in the form of the one value that needs the owner now, led by the 4px dot. The current-through flag reads Al día hasta and the date; past the limit it adds the words hace más de and the limit in days and is led by the 4px `{colors.accent}` dot, with `{spacing.s-xs}` before the words, as in Al día hasta 12/10/2026, hace más de 35 días, so the dot's meaning is also text (A20). An account that receives no statements shows no Al día hasta and never takes the dot: its newest capture date, as in Último movimiento 15/11/2026, stands alone (Late 2). A failed job shows its last success time and the last good value with its date (NFR-11) in the same form.

**status-mark.** A value of a state with four values or fewer (call 1e, A1), in R section 5's form: `{typography.label}`, `{rounded.none}`, padded `{spacing.s-2xs}` on the block axis and `{spacing.s-xs}` inline, never filled, the word always printed.

- **States:** Values differ by structure: a `{stroke.boundary}` solid `{colors.border-interactive}` border; the same border dashed; no border; and, for the one value that needs the owner now, the 4px dot with the portfolio's Live treatment, a solid `{colors.accent}` border and `{colors.accent}` text (D L318). Every other value's word is `{colors.text-secondary}`. Never opacity; not interactive, so no hover. A type, such as an alert type or a review item type, is never a status-mark: it prints as a word with no structural mark (A1). Registrada por Claude, on a cuota purchase or a rule Claude entered, is a status-mark in a solid border on the record's own row, followed by the Confirmar control (G5, RW-3.5). Anulado (a voided movimiento) and Archivada (an archived account or category) print as status-marks with no border (A21), their structure carried by the strike and by the Archivadas group. On a voided Movimiento's own page, Anulado sits beside the h1 and the strike falls on the description and the amount listed under it, both in the header (Composition 8, L180).
- **Forced colors:** the borders and the dot (a border) survive, in the mapping under Colors.

**count.** A number of things, such as Por revisar's items or a preview group's rows: digits in the face and size of the line they sit on, tabular, in `{colors.text}`. No box, no pill, no fill, no accent: a count is never a badge. It is always the real count, never rounded, and zero is a count that prints (D L1371; FR-32, FR-45).

### Data

**data-table.** The wide form of every table (calls 3c, 3g): a semantic table.

- **Anatomy:** Column headers set in `{typography.label}` and `{colors.text-secondary}` (R L627), on `{colors.bg}`, closed beneath by a `{stroke.hair}` `{colors.border}` rule, and sticky under the app-header at `{layer.raised}` so they stay visible. The cell that identifies a row (the description, the account's or client's name, the entry's date and time, the item's subject) is its row header (AX-M2), set like any cell in `{typography.body}` and `{colors.text}`, start aligned at weight 400, never the platform's bold, centred header. Rows are at least `{spacing.tap}` tall with `{spacing.s-sm}` cell padding and `{typography.body}` text, separated by hairlines. Text columns take `minmax(0, 1fr)` and wrap, stored text with `overflow-wrap: anywhere`; nothing truncates. The amount column is last and end aligned. A row with one destination makes that one link the whole row's target (call 3c). Links in cells take the `text-link, in table` form. Above each table, one line in `{typography.body}` and `{colors.text-secondary}` states its fixed order in words; there are no sort controls (call 3d). The fixed orders (call 3g): Movimientos newest first; Cuentas by group, then by name; Por revisar oldest first; Alertas newest first; the audit log newest first; rules in precedence order; the Release 2 spending report ranked by amount. The feed's columns are Fecha, Descripción, Cuenta, Categoría, Fuente, Monto (call 3c); the other tables' column words are EXPERIENCE.md's fixed strings (Composition 1, L173).
- **States:** At the wide layout every row's only hover signal is the opaque `{colors.bg-raised}` ground, on hover under a fine pointer and on `:focus-within` (call 3b, TO-1); a row link's own underline stays as at rest. A voided transaction's row prints Anulado (A21) and strikes through its description and amount in their own colour (the F-9 ruling).
- **Narrow form:** Below a 47.5em container the same markup restacks as stacked-row, except a matrix (A18): Historial's budget history, Deudas' Comparación (L192), and every chart-table keep their columns and scroll on the inline axis inside their own region, named by the table's heading and focusable so the keyboard can scroll it, padded inline to clear the ring; the page never scrolls sideways (WCAG 1.4.10's data table exception).

**stacked-row.** A table row below a 47.5em container (call 3c): the same markup in two lines.

- **Anatomy:** Line one holds the description, which is the row's link, and the signed amount at the inline end, in a `minmax(0, 1fr)` and `auto` grid, so the description wraps and the amount stays whole. Line two holds the date, account, category, and source in `{typography.body}` and `{colors.text-secondary}`, joined by middle dots that the CSS inserts with empty alternative text, so they are not read between cells (AX-M2), wrapping freely. Block padding `{spacing.s-sm}`, flush on the inline axis, hairline separators. Each cell keeps its column name for assistive technology, and the row header stays the row's header (memlog, the note for the architecture step; AX-M2).
- **States:** Hover, under a fine pointer, keeps the portfolio's row rule: the link's underline recolours to `{colors.accent-hover}` and the ground never changes (call 3b).

**list-row.** Every list that is not a table, in R section 2's row treatment: no box, no ground, no radius; a `{stroke.hair}` `{colors.border}` separator; `{spacing.s-sm}` block padding, the denser step R allows and never below it. Hover, under a fine pointer, recolours the row's link underline and nothing else (call 3b).

**filter-form.** The seven FR-24 filters in one form above the table, ending in the Filtrar control (call 3e): fields in one wrapping row, labels above, `{spacing.s-lg}` apart, R section 1's sibling gap. A range (the dates, the amounts) groups its two fields in a fieldset with no border or padding of its own, its `legend` set as a Label (AX-L1). Below a 47.5em container they fold behind the Filtros disclosure, whose trigger says how many filters are active, one field per line inside it; the result page renders Filtros closed, with the result-line right below it (NL-5).

**result-line.** The line between the filters and the table that states the result and the active filters in words, as in 312 movimientos, cuenta Ahorros principal, desde 01/11/2026, followed by Quitar filtros (call 3e): `{typography.body}` in `{colors.text-secondary}`, figures tabular, stored names as stored. Quitar filtros stands apart from the sentence as a text-link in its secondary form, at the tap floor (the contract fixes ruling).

**pagination.** Anterior and Siguiente as controls, `{spacing.s-lg}` apart, with the position between them, as in 1 a 50 de 312, set as a Label (`{typography.label}`, tabular) (call 3f; R builds pagination from controls and a label). Every list that can grow is paged at 50 and states its full count, the import preview's groups and the undo preview included (A12). When the three do not fit one line, as at 360, the position takes its own line and Anterior stays before Siguiente (NL-5). No page size control.

**category-summary.** Movimientos' Por categoría view (P1): the current filter's result grouped by category, transfers excluded and named as left out in words beside the totals (A11), as a data-table ranked by amount (call 1c). Each row holds the category's name in words, which is the row's link and filters the feed, its count of movimientos, and its total as an amount in `{typography.amount}`, printed unsigned under the Gasto column, whose header carries the direction (Composition 8, L180). No swatch, no bar, no mark; Release 2's Informe de gastos adds the comparison and the charts.

### Controls and forms

**control.** Every button, link styled as a button, disclosure trigger, and submit, in R section 1. No ground at any state; a `{stroke.boundary}` solid `{colors.border-interactive}` border on all four sides; `{rounded.none}`. The label is the mono face at `{typography.meta.fontSize}` with `{typography.label.letterSpacing}` and `{typography.label.lineHeight}`, uppercase, in `{colors.text}`. At least `{spacing.tap}` on both axes through `inline-flex`, padded `{spacing.s-xs}` on the block axis and `{spacing.s-md}` inline; siblings sit `{spacing.s-lg}` apart on both axes. A label wraps between words and the control grows in block size, never a `nowrap` label, and siblings stack when they do not fit; a label whose longest word cannot fit at 360 with 200 percent text is reworded (EC-05, call 8a). Every control is worded (call 6a): Menú, Cerrar, Salir, Filtrar, Filtros, Elegir archivo, Mostrar, Copiar, Anterior, Siguiente. States:

- **Hover:** under a fine pointer, the border recolours to `{colors.accent-hover}`, transitioning `border-color` alone at `{motion.dur-micro}` with `{motion.ease-toggle}` (R L199); nothing else changes.
- **Focus:** the ring, square.
- **Active:** no treatment; the action is the feedback.
- **Busy:** the label stays and the control takes the contract's disabled look, a `{colors.border}` border and a `{colors.text-secondary}` label, never opacity (call 4c). It stays focusable and keeps the ring (AX-M3). Forced colors: its label takes `GrayText`.
- **Current:** where a control means "you are here", the `{stroke.emphasis}` `{colors.accent}` underline (R section 1). Never a fill.

No control is ever filled (F-4), and none moves under the pointer.

**control, chooser.** One option chosen from a few, such as Patrimonio neto's range presets 12 meses and Todo (call 5c), or any presets inside Informe de gastos' filter-form (RW-7.2). R's tabs treatment (R L623): the options are controls in a row on a shared `{stroke.hair}` `{colors.border}` rule, in a group named by its label, and the chosen one, exposed as pressed (AX-M4), carries the `{stroke.emphasis}` `{colors.accent}` underline, drawn as a border so forced colors keep it (call 8b). The row wraps when it does not fit, every option at the tap floor (NL-3).

**text-link.** A link that is not a control, in R section 1b's three forms.

- **Anatomy:** **Primary:** `{colors.text}` with a `{stroke.emphasis}` `{colors.accent}` underline, for the destination a surface exists to send the owner to. **Secondary:** `{colors.text-secondary}` with a `{stroke.hair}` `{colors.border-interactive}` underline, for a supporting destination on the same line. **In prose:** `{colors.text}` with a `{stroke.hair}` `{colors.accent}` underline, inside a sentence; it has no call site, since every follow-up stands apart from its sentence (the contract fixes ruling). The underline sits on an inner span under the text, so a `{spacing.tap}` box does not push it away; hover, under a fine pointer, recolours the underline to `{colors.accent-hover}`, never adds or widens one; visited is not styled; link text names its destination out of context. Every link reaches `{spacing.tap}` on both axes through `inline-flex`, with no inline exception (F-10, D L663, R L222 to 227). The follow-ups take the secondary form (the status-line's Deshacer, the result-line's Quitar filtros) or the primary one (Resumen's empty-state pointer, the destination that state exists to send the owner to). Movimientos' view links, Lista and Por categoría, sit beside the result-line: the current view in `{colors.text}` with the `{stroke.emphasis}` `{colors.accent}` underline, the other in the secondary form (Composition 8, L180).

**text-link, in table.** A link inside a data-table cell or a ranked bar row (the feed's description, an account's name, a category's name) is `{colors.text}` with a `{stroke.hair}` `{colors.border-interactive}` underline, recoloured to `{colors.accent-hover}` where the row rule lets the link signal hover. R binds only the separator, the label, and tabular figures in tables (seam S-6), and fifty accent underlines per page would spend the highlighter on every row; the treatment is the chart study's render (B). It reaches the tap floor like every link.

**field.** Every text input, select, and textarea, in R section 9.

- **Anatomy:** Ground `{colors.bg}`, never lighter to suggest an input; a `{stroke.boundary}` `{colors.border-interactive}` border on all four sides; `{rounded.none}`, overriding any platform default; `{typography.body}` in `{colors.text}`, set at `--t-base` (16px) under `@media (pointer: coarse)` so a phone does not zoom on focus, while a fine pointer keeps R's `--t-sm` and zoom is never locked (A16, a recorded departure from R L557); a placeholder, if any, in `{colors.text-secondary}` and never the only label; at least `{spacing.tap}` tall, padded `{spacing.s-xs}` on the block axis and `{spacing.s-sm}` inline. The label sits above the field as a Label (`{typography.label}`, `{colors.text-secondary}`); a hint sits between the label and the field in `{typography.body}` and `{colors.text-secondary}` (call 4e). A password field takes the Mostrar control after it, exposed as pressed while the password shows (call 6a, AX-M4). Password and TOTP fields accept paste and password managers (WCAG 3.3.8), as the PRD requires.
- **States:** rest and hover look alike; focus shows the ring, square, and the border does not also change; an error appears after interaction as words in `{typography.body}` and `{colors.text}` directly after the field, carrying its reason (call 4e, R-13), never colour or an icon alone.

**field, select.** A select takes the field's box, ground, border, and type, and keeps the browser's own arrow: the platform's control, not an added icon, so the no-icon rule (call 6a) leaves it alone, and `appearance: none` never strips it (Composition 4, L176).

**checkbox.** R section 9's box: a square `{spacing.s-md}` on both axes with a `{stroke.boundary}` `{colors.border-interactive}` border at `{rounded.none}` and no fill. Checked draws a `{colors.text}` square inside, never accent, itself drawn as a border so forced colors keep it (call 8b). The `{spacing.tap}` target goes on the wrapping label, which F-10 measures.

**checkbox, radio.** A single choice among options that a form submits with its other fields, such as Escenarios' choice of a monthly or a one-off extra and its choice of a term or an installment reduction (Release 2, scenario-form), takes the same square box and the same inner mark, told apart from a checkbox by its group and its words: the contract has no radio and nothing in it is round (B). Autorizar acceso's grants are controls, not a radio (A2; consent-panel).

**disclosure.** A trigger that shows and hides a region, such as Filtros below 47.5em (call 3e), whose label carries its count, as in Filtros (1 activo), or Deshacer por fechas on a client's row (Compositions 1 and 6, L173, L178).

- **Anatomy:** The trigger is a control, worded, with no chevron and no triangle: the platform's disclosure marker is hidden (call 6a).
- **States:** Open and closed differ by the trigger's leading edge, `{stroke.emphasis}` `{colors.accent}` while open and `{stroke.hair}` `{colors.border}` while closed, the edge reserving its wider state so nothing reflows: the portfolio's disclosure indicator (D L819 to 823) moved onto a control, since this disclosure's trigger is a control rather than a row (B). The accent edge is a recorded departure. The region shows and hides at once, with no height tween at any setting (the contract fixes ruling).

**drop-zone.** The one drag in the app, Importar's upload (G3): a region inside a `{stroke.boundary}` solid `{colors.border-interactive}` boundary, padded `{spacing.s-lg}`, holding one line of words and the Elegir archivo control, the drag's single-pointer alternative (WCAG 2.5.7).

- **Anatomy:** Elegir archivo is a `label` styled as a control and tied to the file input, which stays focusable but visually hidden, so the control reads in the page's own words rather than the browser's; the label shows the ring through `:has(:focus-visible)`, and the chosen file's name follows it in words (NL-2, R section 9).
- **States:** While a file is dragged over the zone, its boundary recolours to `{colors.accent-hover}`, the system's one hover signal; the boundary is never dashed, since a dashed border is a state value (B).

**otp-field.** The TOTP code entry on Iniciar sesión: one field with field's spec, never one box per digit, so paste and password managers work (WCAG 3.3.8). The digits set in the mono face at `{typography.body-strong.fontSize}` with `{typography.label.letterSpacing}`, tabular, and the field's inline size fits the code: the mono face exists in the contract for scannable data (B). At `--t-base` it already meets A16's size under every pointer.

**code-list.** The backup codes, shown once (memlog IA), under the line "Solo se muestran una vez." in `{typography.body}`, one code per line, followed by the Copiar control and the status-line where "Códigos copiados." appears (Composition 2, L174). The codes set in the mono face at `{typography.body.fontSize}` in `{colors.text}`, tabular, never case transformed, so each shows exactly as issued (B; mono data keeps its case, a recorded departure).

**qr-code.** The QR code of the first-time TOTP setup (memlog IA): content rather than chrome, in the spirit of R section 10's media.

- **Anatomy:** Dark modules in `{colors.bg}` on a `{colors.text}` field, with a quiet zone four modules wide, square, at whole CSS pixels per module (at least 4px) with no smoothing (B). Scanners read dark modules on a light field and the contract has no light ground, so the light field is a recorded departure, kept to the code and its quiet zone (the QR ruling). Below it, the setup key shows as mono text in the code-list's face and size, exactly as issued and wrapping anywhere, followed by the Copiar control, for an owner who cannot scan the code (A3, WCAG 1.1.1; Composition 2, L174); the code's text name reads Código QR para tu aplicación de autenticación.
- **Forced colors:** It keeps its two colours under forced colors (`forced-color-adjust: none`).
- **Mock:** The mock key-iniciar-sesion.html draws the setup and the backup codes (named under Layout & Spacing, The shell).

### Feedback

**status-line.** The result of an action, in words, where it happened (call 4b): one line of `{typography.body}` in `{colors.text}` beside the action, as in "Movimiento anulado. Deshacer". Its follow-up stands apart from the sentence as a text-link in the secondary form, at the tap floor (the contract fixes ruling). A failed save reads "No se guardó; nada cambió." (call 4e). The data shows the result too: the row reads Anulado (A21), the audit log holds the write. There are no toasts.

**notice.** A block where a page states something about its own state: a refusal naming its cause (an undo refused, the write limit; call 4e); a write refused because its target changed since the page loaded, naming the write that changed it (A6); the PRD's warnings on Deshacer, above the action (undo-preview); and the error summary of a long form (call 4e).

- **Anatomy:** Words in `{typography.body}` and `{colors.text}` inside a `{stroke.boundary}` `{colors.border-interactive}` boundary, with no fill, at `{rounded.none}`, padded `{spacing.s-sm}` on the block axis and `{spacing.s-md}` inline, capped at the measure; any action inside it is a control or a text-link. The boundary is the contract's mark for something a person reads state from (B; reconcile, Assumptions). Never an icon, never a coloured band.
- **States:** A notice's kind is a type and shows only in its words; the 4px `{colors.accent}` dot leads it only when it needs the owner now (A1).

**confirm-dialog.** Only where call 4a names one (EXPERIENCE.md, Provenance, confirmation, and undo, Every confirmation).

- **Anatomy:** A native modal dialog on `{colors.bg-raised}` within a `{stroke.boundary}` `{colors.border-interactive}` boundary, with no dimmed backdrop. It is named by a question with the verb, as in ¿Revocar el acceso de Claude?, in `{typography.subheading}` kept as written, since the question is a sentence that may hold a stored name; one line in `{typography.body}` states the consequence; Cancelar comes first, then the action named by its verb, never Sí or Aceptar; where the PRD names a choice (a matched void: post the row as new or keep it skipped), one control per choice follows Cancelar, each named by its verb (EC-03); all are controls `{spacing.s-lg}` apart that never shift under the pointer. Its content is capped at the 46ch measure and padded `{spacing.s-lg}`, and the platform centres it (B).

**confirm-dialog, idle warning.** The idle warning (A4, WCAG 2.2.1): the same native modal dialog, box, and spacing, its name kept as written, with one line in `{typography.body}`; Seguir conectado comes first, then Salir, both controls `{spacing.s-lg}` apart (AX-H1). It may open over another open dialog, above it in the top layer.

**empty-line.** A list that can be empty and is (call 4d, R section 8): one line of `{typography.body}` in `{colors.text-secondary}` where a row would sit, with no illustration, icon, heading, or box. Only where the PRD asks for a pointer, as on Resumen's empty state (create an account), a standalone text-link follows the sentence at the tap floor (the contract fixes ruling). A section with nothing to show is omitted instead. A list that cannot be empty by construction (the navigation, Estado del sistema's jobs, the seeded categories) has no empty-line: rendering it empty is a defect (R L534, 4-C).

**loading-line.** The word Cargando: one line of `{typography.body}` (`--t-sm`) in `{colors.text-secondary}` where the content will appear, only where something genuinely waits (call 4c). Never a skeleton, a spinner, or a progress bar; while chart data refetches, the same word, never dimming (call 5).

**error-page.** A page that failed (call 4e, R section 8): a heading in `{typography.heading}`, the page's `h1` and never a display line, and one line in `{typography.body}` and `{colors.text-secondary}`. Its exits are the shell's own (the header's wordmark link with Salir and the sidebar at the wide layout, or with Menú below 47.5em), so the body adds no control (call 4e: the header's exits; RW-3.6). In Spanish, like every page.

### Domain composites

**account-row.** A row of the Cuentas table, inside the Activos or Deudas group (call 1b).

- **Anatomy:** The account's name is the row's link. Its position reads as a word and a positive amount: Saldo for an asset, Deuda for a liability, Saldo a favor for an overpaid card; never a negative figure. An asset below zero reads Sobregiro and a positive amount, in the same form as Saldo a favor, and stays in Activos (Late 3). Its current-through date follows as a freshness-label, as it does for each account on Resumen (Composition 3, L175). No institution mark, swatch, or logo; a masked number shows its last four digits only (memlog C).
- **States:** An archived account moves to a third group, Archivadas, at the end, in the same form, its row also reading Archivada (the F-9 ruling, A21).
- **Narrow form:** Below a 47.5em container the name and the position share the first line, and each extra detail (the type with any masked number, the current-through date, a converted value, its rate or price date) takes a line of its own in `{colors.text-secondary}`, never joined into one line (Composition 3).
- **Mock:** [key-cuentas.html](mockups/key-cuentas.html) draws the groups at 1440 and 360, and Cuenta below them.

**debt-summary.** Resumen's debt summary (memlog IA): list-rows, each naming a liability and showing the word Deuda with a positive amount (call 1b).

- **Anatomy:** Above the rows, two total lines, Deuda total and Pagos mínimos (the total of the minimum payments), each a word at the inline start and an end-aligned amount. Each row's name is its link to Cuenta, in the `text-link, in table` form, and the whole row its target; the payment line reads Pago mínimo for a card and Cuota for a loan or the mortgage, then the fecha límite de pago; below a 47.5em container it takes its own line under the name and the debt (Composition 3, L175). What each row adds beyond that comes from the PRD.

**net-worth-sum.** The written sum on Cuentas (call 1b): Activos, then Deudas with the true minus, then Patrimonio neto, as in Deudas −COP 23.400.000, Mariana's debt across her two cards, her car loan, and her mortgage (UJ-4).

- **Anatomy:** Deudas is the one subtracted term; Activos and Patrimonio neto take amount's form for a total (amount). Three lines, the words at the inline start and the amounts end aligned in one tabular column, a `{stroke.hair}` `{colors.border}` rule above Patrimonio neto, and that line in `{typography.body-strong}`, a ledger's own convention for a total (B). Conversion dates follow as freshness-labels, and anything the sum leaves out is named in words beside it (A11). A liability shown anywhere else keeps its debt positive after the word Deuda.

**review-item.** A row of Por revisar, for one of FR-32's fourteen item types: a data-table row whose type prints as words with no structural mark (A1), with what it concerns and the way to resolve it as a control or a text-link.

- **Anatomy:** It reads across its type, its subject, its amount, end aligned, and its resolutions; a pair (a near duplicate, a match) takes two subject rows, each with its own amount, under one type cell and one resolutions cell that span both, and a line above the controls says what a choice does where it changes a figure, as a near-amount match's Confirmar does (Composition 9, L181; EXPERIENCE.md, Por revisar). Release 2 adds occurrence items and, once FR-42 starts, price-change items, in the same form (memlog IA).
- **States:** A state of four values or fewer that it carries is a status-mark (A1).
- **Narrow form:** Below a 47.5em container the type leads as the item's title, then the subjects, then the resolutions.
- **Mock:** [key-por-revisar.html](mockups/key-por-revisar.html) draws the queue at 1440 and 360.

**preview-group.** One outcome group of the import preview, in G2's order: Nuevos, Coincidencias, Cuotas posteriores, Lado de transferencia, Posibles duplicados, Duplicados, Antes de la apertura. Each group is a heading in `{typography.subheading}` with its count, then its status-line, present and empty until a category change saves (A13), then its rows as a data-table that pages at 50 while the heading keeps the group's full count (A12); a group with no rows is omitted (call 4d). Above the groups, a result-line accounts for every row of the file before anything posts (UJ-5, its climax at S3: all 41 of Mariana's rows). Finished steps stay above the next one until the import is confirmed (Composition 7, L179), as [key-importar.html](mockups/key-importar.html) draws them.

**mapping-form.** Importar's column mapping on first use (G1): one field (a select) per mapping, beside the file's first rows shown raw (FR-27's preview of the parsed rows) as a data-table whose cells show the values as stored, unformatted and never case transformed. At a 47.5em container and wider the two sit side by side, the mapping first; below it they stack in the same order.

**statement-entry.** Cuenta's statement entry and reconciliation (FR-29): fields for the statement's figures, then the result: the reconciliation state as a status-mark (Conciliada is a V3 term) and any difference as an amount.

**undo-preview.** Deshacer's preview, which lists the records an undo will change before it applies (UJ-6, its climax at S4): a data-table of those records, paged at 50 with the whole count stated (A12); then the PRD's warnings (a likely duplicate on undoing a void, an import match posting its row as new, the range undo's list) as notices above the action; then the action controls, where a choice the PRD names (void the duplicate or keep both) is the page's own pair of controls.

- **Anatomy:** An import undo lists its matched rows, which return to skipped, and the transactions they cleared, which return to uncleared, in a second data-table of their own, with a notice saying so (Late 8). The duplicate warning lists both records in its notice, the restored row and the duplicate that its first choice voids, one per line (Composition 6).
- **States:** A refusal is a notice naming its cause. A range with no writes shows an empty-line in the table's place (call 4d).
- **Narrow form:** Below a 47.5em container each restacked row keeps Antes and Después as visible labels, set as Labels before their values, since the column headers no longer show (Composition 6, L178).
- **Mock:** [key-conexiones.html](mockups/key-conexiones.html) draws the preview at 1440 and 360, the duplicate warning, and a refusal.

**log-entry.** A row of the audit log, with its date filter (call 3g): the date and the 24-hour time in tabular figures (21:00, V2); the source in words (Manual, the client's display name, Claude or Claude Code, Importación, or Servidor for a command run on the host; V4); for a tool call, a refused one included, the tool and its validated inputs, shown as stored text that wraps anywhere, an input that holds a list paging at 50 with its count in words, and for a call refused for invalid input only its code and the input's size; for any refused call, its refusal code's fixed string in place of what changed (FR-55, A12, NL-1); what changed; and, where the write is undoable, its way to Deshacer as a `text-link, in table`. Movimiento's write history uses the same row.

**client-row.** A connected client on Conexiones y registro (memlog IA): a data-table row for one grant with the client's display name, its scopes in words, its connection date (with its 24-hour time where two rows share a name), its last use, and each scope's lapse date in tabular figures (FR-51, NFR-5; reconcile 1.15), then its actions as controls, Revocar (through a confirm-dialog, call 4a) and the range undo, Deshacer por fechas, a disclosure trigger whose closed and open edges follow disclosure (G4; Composition 6, L178). A revoked client's row stays, reading Revocado with its date and without Revocar, so its range undo still starts there (A9). Every behaviour here is the PRD's required behaviour, specified in EXPERIENCE.md.

**consent-panel.** Autorizar acceso, outside the shell (call 2f, amended): one column at the measure, start aligned under the wordmark header with Salir (Composition 2, L174), never a card; the mock key-autorizar-acceso.html draws it (named under Layout & Spacing, The shell). The page-title, then the client named in `{typography.body-strong}`, then three controls `{spacing.s-lg}` apart, stacking when they do not fit: two grants, each naming its whole grant (read; read and write), then No autorizar, which ends the request with no grant (A2). When the app does not accept a client, the page says so in a one-line notice and shows no grant control (FR-51; memlog IA, A15).

**alert-row.** A row of Alertas: its type in words with no structural mark (A1), its date and time, the client's display name with the grant's connection date and time, or a count, where the type carries one (a count, never an amount), and its link, where the type has one (EXPERIENCE.md, Alertas).

- **Anatomy:** An alert carries no amounts (FR-48, NFR-7; reconcile 1.2). The failed-sends line sits above the list. The daily counts of Claude writes sit after the alerts in a list of their own, under the section-heading Escrituras de Claude, as list-rows: the day, then that day's counts by type (Composition 9, L181; memlog IA). The current day's row is labelled as today's and shows its count so far, in the same form, final once the Bogotá day ends (Late 9). Release 1 has eight alert types; Release 2 adds two.
- **Mock:** [key-alertas.html](mockups/key-alertas.html) draws the list, the daily counts, and a failed send.

### Release 2

Release 1 renders no chart; each chart ships with its Release 2 screen (memlog). [ref-graficos.html](mockups/ref-graficos.html), the Release 2 reference for charts and meters, draws every chart and meter of Historia del patrimonio, Presupuestos, Metas, Deudas, Proyección, and Informe de gastos at 1440 and at 360, and its choices are adopted as drawn (L192). It replaces the earlier chart study; this file superseded that study's box-shadow tick gap, its accent background dot, its bars, fills, ticks, and cells drawn as backgrounds, and its control and nav geometry below the tap floor (reconcile, Assumptions; NL-6; Mock coverage, L172). Every chart follows call 5a and the dataviz defaults call 5 kept:

- A sentence above the chart states the headline in words, in `{typography.body-strong}`, and is the chart's accessible name. Ver como tabla sits below the chart; the meters have no Ver como tabla, since every figure is printed beside its bar (B).
- The series a chart is about is a 2px `{colors.accent}` stroke; context is `{colors.text-secondary}`. Text never takes a series colour.
- Reference lines (the buffer, labelled Colchón, the limit, and zero) are 1px `{colors.border-interactive}` with their name at the end; gridlines are 1px solid `{colors.border}`; tick labels are mono at `{typography.meta.fontSize}` in `{colors.text-secondary}` without the uppercase transform, while axis and panel names are labels (B).
- No area wash, no dual axis.
- Labels are direct and selective; a legend in words, never a colour legend, appears whenever two series share a chart.
- Filters sit in one row above, the date range first.
- A crosshair snaps to the day or month, and one readout lists every series, value first; a tap sets it as hover and focus do, and the readout enhances and never gates (AX-M5, TO-3). The readout is a `{colors.bg-raised}` panel with a `{colors.border-interactive}` boundary at `{layer.tooltip}`, inside the chart's box and never over its headline sentence (B).
- A chart lays out at its container's width and never scales its text or strokes: its text keeps its type token size at every width, as HTML labels or an SVG drawn at the container's width, never a viewBox scaled down (NL-3, AX-L4).
- Chart lengths in px (bars at most 24px, 8px markers with a 2px ring, the 6px and 4px dash, the hatching's 6px spacing) are fixed graphic geometry (a recorded departure).

**meter** (Release 2). Budgets, goals, and the Release 2 dashboard (call 5e): one row per item with the name, an aligned bar, and the figure as text.

- **Anatomy:** The fill, drawn as a border of the bar's thickness so forced colors keep it, is `{colors.text-secondary}` on an opaque `{colors.bg-raised-2}` track and never runs past the track's end. The track takes a `{stroke.hair}` `{colors.border-interactive}` outline (3.52:1), so its end, which shows the limit, reads on the page ground and under forced colors (3-D; the contract fixes ruling). A budget's own threshold, 80 percent by default, is a 2px tick, `{colors.text}` with a 2px `{colors.bg}` gap on each side, drawn as borders, since the tick sits only 2.50:1 from the fill (FR-33; reconcile 1.10; B).
- **States:** Words carry the state: Cerca del límite against that threshold; Excedido por and the amount, led by the 4px `{colors.accent}` dot.
- **Narrow form:** Below a 47.5em container the bar drops below the name.

**line-chart** (Release 2). Proyección's total and Patrimonio neto (calls 5b, 5c).

- **Anatomy:** Lines are 2px with miter joins and butt caps, flat ended and never round, so the 6px and 4px dash holds (B): the series a chart is about in `{colors.accent}`, context in `{colors.text-secondary}`; recorded solid, projected or compared dashed 6px on and 4px off (call 1d; B); each labelled at its line end, never through a colour legend. A marker is an 8px square drawn as a 2px stroke around a `{colors.bg}` interior, with a 2px ground ring, so the accent never fills (F-8). Proyección draws the total in COP over 90 days as a dashed accent line from a labelled Hoy marker, with its lowest point labelled, and states the lowest balances, their confidence, and the Fuera de la proyección list in words above (call 5b). The total's axis spans its own range, 26 to 34 million COP in Mariana's ledger, while the per-account panels below share one scale from zero (L192). Patrimonio neto draws the net worth as the accent line on top, with year-end points as square markers carrying their recompute date, and offers the presets 12 meses and Todo in a `control, chooser` (call 5c).
- **Narrow form:** Below a 47.5em container an end label that would collide moves above the line's highest point beneath it (NL-3; L192).

**small-multiples** (Release 2). Repeated panels, the form a chart takes when it would need more than two series (call 1d). Proyección shows one panel per asset account, on one shared scale from zero, each with its Colchón reference line, the days below it in opaque 45-degree hatching of 1px `{colors.border-interactive}` lines, 6px apart, the spacing the chart study drew, and the first such day named (call 5b; B; L192, L194). Patrimonio neto sets Activos and Deudas side by side below the net worth line, on a shared scale and one monthly axis (call 5c). Each panel is named in `{typography.label}`, a panel named after an account keeping that account's stored case (L192), carries one series, and keeps line-chart's marks. Below a 47.5em container the panels take one per row (NL-3).

**ranked-bars** (Release 2). Informe de gastos' categories (call 5d): one row per category, ranked by amount.

- **Anatomy:** The name is the row's link, to Movimientos filtered by that category and period (`text-link, in table`); the chosen period is a `{colors.text-secondary}` bar at most 24px thick with square ends, drawn as a border; the previous period is a 2px `{colors.text}` tick on the same row, with a 2px `{colors.bg}` gap on each side, drawn as borders (B); the change sits at the row's end in sign and words. A legend names the bar and the tick in words. The period is chosen in a filter-form in one row above, the date range first, since FR-47 compares any range with the period of the same number of days just before it; any presets inside it are a `control, chooser`, and the comparison period is named in words (call 5d, RW-7.2).
- **Narrow form:** Below a 47.5em container the bar takes its own line under the name, as a meter's does, the name's link keeping the tap floor (B; NL-6).

**paired-columns** (Release 2). Income against spending per month (call 5d): two columns per month, spending filled in `{colors.text-secondary}`, drawn as a border of the column's width so forced colors keep it, and income outlined in a 2px `{colors.border-interactive}` stroke on `{colors.bg}`, each at most 24px wide with square ends, keyed by a legend of fill and outline in words (RW-3.7, B). Below a 47.5em container the columns keep their width and the chart shows the last three months, while its chart-table holds all six (NL-3; L192).

**confidence-strip** (Release 2). Under each Proyección axis (call 5b): one cell per day whose height reads alta, media, or baja (full, half, or a quarter of the cell), each cell in `{colors.text-secondary}` (B) and drawn as strokes or borders so forced colors keep it, with a legend in words.

**chart-table** (Release 2). Every chart's table view (call 5): the Ver como tabla control below the chart shows the chart's values as a data-table, in the chart's order and with the same figures. It is a matrix, so below a 47.5em container it keeps its columns and scrolls inside its own region (A18; data-table). It pages at 50 with its full count stated, like every list that can grow (A12); the chart reference stops its forecast tables after 10 rows behind a band only to keep the mock short, and no built table stops there (L192).

**plan-line** (Release 2). One line of a plan: the goal plan on Metas; the payment plan, Comparación (FR-38), and Escenarios (FR-40) on Deudas (memlog IA). A list-row, or a data-table row, stating when, how much, and what it leaves, with amounts in `{typography.amount}` and dates in tabular figures; on the payment plan each line also shows its debt's balance, Deuda and a positive figure (L192). No plan line, comparison column, or scenario is marked as recommended: no accent, dot, or label ranks one above another (advice language, memlog C).

**scenario-form** (Release 2). Escenarios (FR-40): fields in which the owner types the amounts, since there are no sliders (G3), its single choices as `checkbox, radio`, a submit control, and the result below in words and plan-lines. UJ-4's climax at S6 is such a result: Mariana's card paid off 7 months sooner with COP 640.000 less interest, the buffer held.

---

## Do's and Don'ts

| Do | Don't |
|---|---|
| Consume `var(--token-*)` roles from the vendored contract, unchanged | Write a hex, a `--c-*` palette value, a colour with alpha, or a literal 44px |
| Carry meaning by sign, words, position, and structure | Colour an amount, a category, a state, or a series identity |
| Print both signs on a movement, the true minus, in sign, code, figure order | Show a debt as a negative balance, or use a hyphen as the minus |
| Spend the accent on strokes, underlines, the 4px dot, and the series a chart is about | Fill anything with accent, `::selection` alone excepted |
| Build every list as rows on hairline separators | Use a card, a shadow, or a box around a list |
| Word every control and every state, and keep a select's own arrow, the platform's control (Composition 4) | Use an icon, an emoji, a chevron, an arrow, or a run of bullets, or strip a select's arrow with `appearance: none` |
| Keep at most one display line per page, for the headline figure | Set a title, a label, or a second figure in the display role |
| Set tabular figures on every number | Use proportional hero figures |
| Show stored text exactly as stored | Uppercase prose or stored names |
| Keep the focus ring an instant, square outline | Transition it, remove it, or replace it with a ground change |
| Draw every meaning-bearing mark as a border, an outline, a stroke, or text | Let a background colour alone carry a mark |
| Author both queries, media and container, at 47.5em | Add a second breakpoint or a px threshold |
| Let long text wrap in `minmax(0, 1fr)` columns, stored and typed text with `overflow-wrap: anywhere` | Truncate, ellipsize, or clip overflow globally |
| Put a result in words where it happened | Show a toast, a spinner, a skeleton, or a progress bar |
| Confirm only where call 4a names it, on a raised dialog with no backdrop | Dim the page, or use the scrim as a backdrop |
| Use the contract's steps for every length and layer | Write an ad hoc z-index, radius, or spacing value |
| Punctuate UI strings with commas, colons, middle dots, or parentheses | Put a dash in any UI string |
| Gate every hover style under `(hover: hover) and (pointer: fine)` | Leave a hover style that a tap can strand |
| Give every link the tap floor, a follow-up standing apart from its sentence | Set a link inside a sentence below the floor |
| Transition only a control's `border-color`, at `{motion.dur-micro}` with `{motion.ease-toggle}` | Name `all`, `outline`, or `outline-color` in a transition, or tween a height |
| Set field text at `--t-base` under a coarse pointer | Lock zoom to stop a phone zooming on focus |
| Record every departure in the table below, with its reason and source | Depart from the contract or the portfolio without a row |

### Recorded departures

Every departure from the contract or the portfolio, in one place, each with its reason and its source: a documented seam reads as judgement, a discovered one as an oversight (E L895 to 898; 5-I). A floor check that meets one of these reads it as recorded, not as a failure.

| Departure | From | Reason | Source |
|---|---|---|---|
| A multi-column data-table row takes an opaque `{colors.bg-raised}` ground on hover and on focus within | The portfolio's row rule, where only the link's underline recolours | Inside seam S-6 only the separator, the label, and tabular figures bind (R L627); the Suite Switcher's hover ground is its precedent (D L759) | Call 3b |
| The one breakpoint authored as 47.5em, with content components answering a container query at the same value | The portfolio's one breakpoint, in its own unit and on the viewport (R L299 to 300) | 200 percent text must move the shell and every row to their narrow forms, and the content column beside the sidebar is narrower than the viewport | Calls 2d, 3c, 8a; 5-B |
| No global overflow clip | The portfolio's `overflow-x: clip` on `html` and `body` (D L578) | A global clip hides the overflow the 200 percent check must see; the portfolio's own 360 row ran 126px over at 200 percent text, hidden by it (review-accessibility L293 to 318) | Call 8a |
| No dash as punctuation in any UI string | The contract's typeset em dash (D L511 to 517) | Spanish UI text for Colombia, ruled upstream; a comma, a colon, a middle dot, parentheses, or two sentences take its place | FR-62 |
| The 200 percent text check at 360 CSS px joins the recorded pass | The portfolio's four manual checks (E L791 to 793) | The same 126px overflow at 200 percent text went unseen | Calls 8a, 8c; 5-D |
| The forced colors check joins the recorded pass | The portfolio's four manual checks; the portfolio publishes no forced colors rule | A contrast theme repaints hue and drops background colour, and the app's meaning rides on structure that must survive that | Calls 8b, 8c; 5-E |
| No Suite Switcher, no link into the ecosystem, and no footer, in either release | The portfolio's header pattern and its footer | The switcher serves a visitor arriving sideways (E L888), the registry lists Cuatro Finance as In progress so its own filter would hide it, and decision 1 leaves no public surface; the public demo is the trigger to revisit | Calls 7a, 7d, 7e; 5-F |
| Confirm dialogs, app-owned overlays | The Hub, which has none | Some writes cannot be restored by undo, and the PRD names their warnings and choices | Call 4a; seam S-5 |
| Dialogs with no dimmed backdrop | A modal's dimmed backdrop, the platform default | The scrim is reserved for imagery (D L432 to 434); the raised ground and the interactive border carry the dialog, and the page behind is inert natively | Call 4a; 5-G |
| A sticky sidebar of up to fifteen destinations at the wide layout, and a native modal Menú dialog below 47.5em | The portfolio's two header destinations (D L734 to 738) and its navigation panel, a disclosure that never traps focus (E L736, E L754 to 757) | Fifteen destinations do not fit a two-link header; the modal gives inertness, Escape, and focus return from the platform | Calls 2a, 2c; 5-H |
| The QR code's light field, painted with `{colors.text}` | Dark only and each role's stated job (D L286 to 311) | Scanners need dark modules on a light field and the contract has no light ground; the field is kept to the code and its quiet zone, a graphic that is the content (R L353 to 356) | The QR ruling; 1-C, 3-D |
| The contract adopted screen by screen, with the fix-first screens | Adopt fully or not at all (E L910, S-7) | The PRD mandates it (PRD section 10 item 1, PF-3); patch or replace stays the epics step's call | The adoption ruling; 1-C |
| Field text at `--t-base` (16px) under a coarse pointer | Field text at `--t-sm` (R L557) | Safari on iOS zooms on focus below 16px and does not zoom back; zoom is never locked; every input-driven Satellite meets the same zoom, so it is a candidate for the contract | A16; IN-1 |
| The accent and the Emphasis stroke on the series a chart is about and on the open disclosure's edge | The accent's closed list (D L345 to 347) and Emphasis for the current route and the active link underline only (R L338) | Colour carries one thing in a chart, this series against the rest (call 5a); the open edge is the portfolio's own disclosure indicator (D L819 to 823) moved onto a control. The chooser's underline follows R L623's tabs and is not a departure | Call 5a; B; reconcile, Unrecorded departures 5 |
| Mono data keeps its case: the backup codes, the TOTP setup key, the code entry, chart tick values | Every mono label set uppercase (D L520 to 521) | Data shows exactly as issued or typed; it is not a label | B; 3-M |
| Stored text keeps its case wherever it shows, a page title or a heading included | The contract's heading levels and mono labels set uppercase (D L520 to 521) | Stored text, such as an account's name or an all-caps statement description, shows exactly as stored and is never transformed; it is data, not a label | Call 3a; the headings ruling |
| The meter track's ground on `{colors.bg-raised-2}` | That role's stated job, the hover ground inside a raised panel (D L302) | The chart study's render, adopted; the `{colors.border-interactive}` outline carries the track's end, so the ground is decorative | B; 3-D |
| Chart lengths in px: bars at most 24px, 8px markers with a 2px ring, the 6px and 4px dash, the hatching's 6px spacing (L194), and the QR module's whole pixels | Every reader-scaled length in rem (`tokens.css`) and the contract's steps for every length | Graphic geometry, like the contract's shape and stroke values, not a length a reader scales | Reconcile, Values against the contract files |
| The headline figure's size capped by its column: the smaller of `{typography.display}` and a share of the column's inline size in container query units, the share set against the vendored display face so −COP 123.456.789 fits one line | `--t-display` used as the contract sets it | At 360 CSS px with text at 200 percent the display floor resolves to 72px, and no amount of seven digits or more fits the 280px column at that size, while an amount never breaks between its code and its figure (L200); the cap binds wherever the column is too narrow for the nine-digit figure at the display size, whatever figure is shown: at phone widths with text at 200 percent, and at the default text size beside the sidebar from the breakpoint to a viewport of roughly 900 to 1000 CSS px (an estimate). The cost is that at 360 with text at 200 percent the figure stays at about its default text size, which the contract change request would retire | The headline ruling, memlog L205; AX-L4 |
| F-1 to F-12 on every screen the release ships | The floor scoped to public surfaces (R L741 to 746) | FR-58's recorded pass runs per screen, and the app has no public surface to scope it to (decision 1) | 2-0 |

---

## Notes for the architecture step

Technical calls this file leaves to the architecture step, never decided here (memlog, decision on technical calls):

- **Tabular figures.** The display face's and Geist's Latin subsets are taken to carry the tabular figures feature; verify both on the vendored font files (B; reconcile, Assumptions).
- **Scroll padding.** `scroll-padding-top` follows the rendered height of the sticky header and the sticky column headers at every text size, the header wrapping at 200 percent text in 360 CSS px. How it is measured (for example, a custom property set from the rendered heights) is the architecture step's call; a value computed from the header's tokens alone fails once the header wraps (RW-4.5, AX-L6).
- **Hover gating.** Every hover rule sits under `(hover: hover) and (pointer: fine)`; a framework hover variant compiled to `(hover: hover)` alone needs the pointer condition added (TO-1).
- **The QR code.** How it is drawn (an image or an inline SVG) is open, within the module rules under Components.

---

## Open Items

No item is open. Two owner actions sit outside this file: the contract change requests for the headline figure's font-relative size with a container bound (AX-L4) and for the coarse pointer field size (IN-1). The draft's items 1, 2, 4 to 10, and 12 to 16 were ruled as proposed, item 3 with its sizes kept and set uppercase (memlog B), and item 11 by A1.
