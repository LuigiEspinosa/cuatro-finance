# Reconcile: Cuatro Finance UX spines against the Cuatro contract and the portfolio

Date: 2026-11-27. A read-only check: nothing in the spines was changed.

## Inputs

- Spines under check, in this folder: `DESIGN.md` (886 lines) and `EXPERIENCE.md` (1231 lines), both `status: draft`, updated 2026-11-27.
- Memlog, canonical for the owner's rulings and deviations: `.memlog.md` in this folder (113 lines), cited as "memlog L" or by ruling name (call 3b, G3).
- Contract v2.0.0: `cuatro-portfolio/contracts/tokens.css`, `fonts.css` and `tailwind.css`, each read in full.
- Portfolio spines in `cuatro-portfolio/_bmad-output/planning-artifacts/ux-designs/ux-cuatro-portfolio-2026-08-15/`: `DESIGN.md` (D), `EXPERIENCE.md` (E), `RESTYLE-SPEC.md` (R), cited by line (L). The accessibility review in the same folder (A) is a low weight input, as memlog L31 rules. Read through a session extract and spot-checked in the files: R § The floor (L736 to 785), R § 1b (L209 to 243), R § 2 (L296 to 327), R § 3 (L328 to 357), R § 8 (L526 to 545), E § Seams Inventory and the hand-fix list (L895 to 939), D § The hit-target floor (L547 to 581), D's hit targets (L660 to 679), D's work item (L817 to 826), and D's colour tables (L22 to 33, L266 to 277).
- Portfolio ops records, read through a second session extract with its line citations: `ops/contract-adoption.md` (CA), `ops/restyle-floor.md` (RF), `ops/cs-tracker-token-adoption.md` (CT), cited as KEY:line. Spot-checked in the files: RF:173 to 174, RF:334, RF:480 to 481, CT:318 to 324, CT:361 to 363, CA:931 to 933.
- Read for one question only: `.working/charts-study.html` in this folder (keyword counts and the matching lines).
- Not read, by rule: the re-entry assessment and anything under `.private/`. The two extracts live in the session scratchpad and are not committed.

Citations to this workspace's spines name the file and the section. Classes: **carried**, a spine rule makes the item hold; **partial**, part of it is carried; **missing**, nothing carries it; **conflicting**, a spine rule says the opposite.

## Summary

| Category | Items | Carried | Partial | Missing | Conflicting |
|---|---|---|---|---|---|
| 1. Satellite duties | 12 | 8 | 3 | 0 | 1 |
| 2. Floor checks F-1 to F-12 and the four manual checks | 17 | 12 | 4 | 0 | 1 |
| 3. Contract visual rules | 15 | 12 | 2 | 0 | 1 |
| 4. Behavioural vocabulary | 9 | 8 | 1 | 0 | 0 |
| 5. Deliberate departures | 9 | 6 | 3 | 0 | 0 |
| **Total** | **62** | **46** | **13** | **0** | **3** |

2-F10 and 3-TAP share one root cause and one fix and are counted in both categories; 2-F2 points to 1-J.

No token value in either spine differs from the contract files; two lengths come from outside them (see Values against the contract files). Nine departures are made but not recorded. Nine assumptions are already settled by the contract or the portfolio, five fully and four in part.

## 1. Satellite duties

| ID | Duty | Status | Where the spines carry it |
|---|---|---|---|
| 1-A | Vendor the contract folder unchanged and whole | carried | EXPERIENCE § Foundation (UI system: "vendored unchanged and updated only as a whole"); DESIGN frontmatter `contract` |
| 1-B | Token roles only, never the raw palette | carried | DESIGN § Colors (opening paragraph), § Do's and Don'ts |
| 1-C | Dark only, adopted fully or not at all (S-7) | conflicting | EXPERIENCE § Release gating (Fix-first screens); DESIGN § Components, qr-code |
| 1-D | Hand-fix 1: `color-scheme: dark` on the root (S-11) | carried | DESIGN § Colors; EXPERIENCE § Accessibility Floor (Structure and announcements) |
| 1-E | Hand-fix 2: `::selection`, accent ground with `--token-bg` text (S-12) | carried | DESIGN § Colors (The accent; roles table) |
| 1-F | Hand-fix 3: the `:focus-visible` ring rule (S-2) | carried | DESIGN § Shapes; § Elevation & Depth (Strokes); EXPERIENCE § Interaction Primitives (Focus) |
| 1-G | Hand-fix 4: radius 0 on form controls (S-3) | carried | DESIGN § Shapes; § Components, field |
| 1-H | Hand-fix 5: map a framework's control defaults onto the roles (S-9) | partial | not named |
| 1-I | The three faces, their shipped weights and widths, `swap` with metric overrides (S-10) | carried | DESIGN § Typography (opening paragraph) |
| 1-J | Font loading: the faces actually resolve | partial | DESIGN § Typography (F-2); EXPERIENCE § Foundation, § Open Items (Notes for the architecture step) |
| 1-K | The motion tokens | carried | DESIGN frontmatter `motion`; EXPERIENCE § Interaction Primitives (Motion) |
| 1-L | The reduced motion block, and the motion rules it serves | partial | EXPERIENCE § Interaction Primitives (Motion, Disclosure), § Component Patterns (disclosure); DESIGN § Brand & Style |

### Findings

**1-C. Conflicting: one screen may adopt the contract before the rest, and one light block.**
- Spine: EXPERIENCE § Release gating, "Fix-first screens"; DESIGN § Components, qr-code, and Open Items 13.
- What is wrong: a fix-first screen's redesign may ship early and "pulls FR-58's adoption forward for that screen", so for a time some screens render on the contract and the rest on today's UI. Separately, the qr-code sets dark modules on a `{colors.text}` field: a light block in a dark-only app, painted with a text role.
- Contract or portfolio: E L910 (S-7): "a Satellite adopts fully or not at all: a half-adopted app is worse than an unadopted one"; CT:361 to 363 (the first Satellite adoption moved every theme piece together for that reason); RF:470 to 471 ("no surface stays light"); AD-20 as recorded at CT:782 and RF:437 to 441 (adoption and restyle are separate steps, adoption first).
- Fix: adopt the vendored contract app-wide with the first fix-first screen (dark ground, roles, faces and the five hand-fix lines on every screen), then redesign screen by screen, which is AD-20's order; or record the per-screen adoption as a departure with its reason (PRD §10 item 1, PF-3) and its bound. Record the QR field as a content-graphic exception, the portfolio's reading for a graphic that is the content (R L353 to 356, I-12), with the scanning reason the spine already gives, and keep the light field to the code and its quiet zone.

**1-H. Partial: hand-fix 5 has no counterpart, and the five lines are never listed together.**
- Spine: EXPERIENCE § Accessibility Floor (Structure and announcements) mentions "the contract's hand-fix list" once, without its lines.
- What is wrong: lines 1 to 4 appear as separate rules; line 5, mapping a framework's or library's control defaults onto the token roles, is not named.
- Contract or portfolio: E L924 to 936 (the list, ordered by return per line); CT:318 to 324 (lines 1 and 4 stay even where redundant, because the portfolio's list "is what a Satellite maintainer copies"); CT:295 to 297 and H-9 at RF:124 (the focus rule unlayered, or above any component layer).
- Fix: list the five lines once in EXPERIENCE § Foundation as the adoption floor, line 5 "where the build keeps a framework or library with its own control variables", with the focus rule's layer. The mechanism stays with the architecture step (memlog L22).

**1-J. Partial: font loading is deferred without its known failure.**
- Spine: DESIGN § Typography ("F-2 checks that all three faces load"); EXPERIENCE § Foundation and Notes for the architecture step (font loading is an architecture call, memlog L22).
- What is wrong: neither spine states the duty that the faces resolve from the vendored folder, or how F-2 is read.
- Contract or portfolio: the `tailwind.css` header, lines 9 to 12 (compiled CSS must be written beside `fonts.css` and `fonts/`, "Anywhere else and every face 404s"); CT:459 to 467 (the `url()`s travel unrebased; two supported routes); CT:477 (the one adoption step that fails silently); R L764 (F-2 must not read `getComputedStyle().fontFamily`); RF:801 and RF:938 (`document.fonts.check()` answers true when no face of a family exists, so each face's loaded status and the network are the reading); RF:538 (a face is fetched only when rendered text uses it).
- Fix: in § Verification, read F-2 by each `FontFace` status plus the network, on a screen inside the shell, which renders all three faces (the wordmark, body text, labels). In the notes for the architecture step, carry what the portfolio learned: the whole nine-file folder with `fonts/` and the licence texts (CA:500, CT:47 to 57), the fixed folder name the drift check reads (CT:88), never hand-edited (CT:82), the adapter import for a Tailwind v4 consumer (CT:425 to 429), the font `url()` route, the unitless `--r-none` inside a length `calc()` (CT:133 to 145), and utilities minted from words in prose (RF:237, DW-355).

**1-L. Partial: the motion rules disagree with each other.**
- Spine: EXPERIENCE § Component Patterns (disclosure) and § Interaction Primitives (Disclosure) say "No height tween under reduced motion"; EXPERIENCE § Interaction Primitives (Motion) and DESIGN § Brand & Style say only transform and opacity animate.
- What is wrong: the disclosure lines imply a height tween at the default setting, which the motion rule forbids. Neither spine says whether a hover recolour transitions, and neither carries the ban on `transition: all`.
- Contract or portfolio: E L694 to 695 (only transform and opacity), where a height tween is the Hub work item's one named exception (E L589 to 592); R L199 (a control transitions `border-color` at `--dur-micro` with `--ease-toggle`, "and that property only"); R L191 to 193 and E L705 to 706 (never `transition: all`); CA:931 to 933 and RF:225 (a utility that transitions `outline-color` eased the focus ring in on 35 elements, recorded as an AD-19 finding).
- Fix: drop "under reduced motion" from both disclosure lines (no tween at any setting), or record the tween as the one exception with its duration token; say whether hover recolours are instant or take R L199's `border-color` transition; add that no transition names `all`, `outline`, or `outline-color`, so F-6 holds.

## 2. Floor checks and manual checks

The F-check definitions are R L761 to 774; the four manual checks are E L791 to 793. EXPERIENCE § Verification names F-1 to F-12 in one row, and the four manual checks as four of the FR-58 pass's six.

| ID | Check | Status | Spine rule that makes it pass |
|---|---|---|---|
| 2-0 | The Verification row for F-1 to F-12 | partial | EXPERIENCE § Verification |
| F-1 | Ground `--token-bg`; no `#000` or `#fff` | carried | DESIGN § Colors (roles table) |
| F-2 | All three faces render | partial | DESIGN § Typography; method open (1-J) |
| F-3 | Every rule 1px, opaque, at its own token | carried | DESIGN § Elevation & Depth (Strokes) |
| F-4 | No filled control, hover included | carried | DESIGN § Components, control |
| F-5 | Square corners; a field also while focused | carried | DESIGN § Shapes |
| F-6 | The focus ring on every stop, instant, never removed | carried | DESIGN § Elevation & Depth (Strokes); EXPERIENCE § Interaction Primitives (Focus) |
| F-7 | No shadow, no gradient | carried | DESIGN § Elevation & Depth |
| F-8 | No accent fill outside `::selection` | carried | DESIGN § Colors (The accent); § Shapes (the dot) |
| F-9 | State survives greyscale with the words masked | partial | DESIGN § Colors (The greyscale check) |
| F-10 | Targets 44px on both axes, measured, no overlap | conflicting | DESIGN § Layout & Spacing (Floors and checks) |
| F-11 | `color-scheme: dark`; `::selection` sets both colours | carried | DESIGN § Colors |
| F-12 | Vocabulary geometry and the one breakpoint, at 359, 390, 759 and 761px | partial | DESIGN § Layout & Spacing (Floors and checks; The one breakpoint) |
| M-1 | Keyboard-only traversal | carried | EXPERIENCE § Interaction Primitives (Keyboard, Focus); § Verification, check 1 |
| M-2 | 360px with no horizontal scroll | carried | DESIGN § Layout & Spacing; § Verification, check 2 |
| M-3 | Greyscale | carried | DESIGN § Colors (The greyscale check); § Verification, check 3 (see 2-F9) |
| M-4 | `prefers-reduced-motion` forced | carried | EXPERIENCE § Interaction Primitives (Motion); § Verification, check 4 |

### Findings

**2-0. Partial: one row names twelve checks without their scope, their methods, or the departures a checker will meet.**
- Spine: EXPERIENCE § Verification, "Floor checks F-1 to F-12 pass", each release.
- What is wrong: the row says nothing more, so a checker applies the portfolio's methods and reads recorded departures as failures.
- Contract or portfolio: R L741 to 746 scopes the floor to an application's public surfaces, so applying it to every screen, as here, is stricter than the portfolio and should be said; R L761 to 774 gives each method, and R14 (R L774) adapts F-12.
- Fix: state the scope (every screen the release ships), the adapted methods (1-J for F-2; 2-F12), and the recorded departures beside the checks they touch: the wide row's hover ground under F-4's hover read (call 3b), and 47.5em with the container query under F-12 (call 2d).

**2-F2. Partial: F-2 is named, its method is not.**
- Spine: DESIGN § Typography. Contract or portfolio: R L764; RF:801, RF:938. Fix: see 1-J.

**2-F9. Partial: states carried by words alone fail the masked greyscale check.**
- Spine: DESIGN § Colors (The greyscale check); EXPERIENCE § State Patterns (State vocabularies: Freshness, Transaction); EXPERIENCE § Screens, Cuentas; EXPERIENCE § Verification.
- What is wrong: DESIGN says every state vocabulary differs by structure, "which survives desaturation by construction". Three do not: the freshness words provisional, manual and desactualizado; Anulada, proposed with no border; and Archivada, proposed as a status-mark with no border. With the words masked, each looks exactly like an unmarked value. EXPERIENCE § Verification also describes the manual check as "desaturate and read every state", which reads the words DESIGN masks.
- Contract or portfolio: R L771 (F-9 masks "the legend and the status words"); D L323 to 326 (each value differs from its neighbour by a structural property); the Hub's Archived passes only because every Hub entry carries some status (D L316 to 321), which a transaction or an account here does not.
- Fix: give each lone state a structure (a solid or dashed border on Anulada and Archivada), and for the freshness words either a mark or a stated rule that F-9 reads call 1e's vocabularies and treats call 4f's words as qualifiers outside it. Align the EXPERIENCE sentence with DESIGN's masked method, keeping E L791 to 793's unmasked reading as a second pass if wanted.

**2-F10. Conflicting.** See 3-TAP.

**2-F12. Partial: the four widths cross the shell's threshold, not the rows'.**
- Spine: DESIGN § Layout & Spacing (Floors and checks; The one breakpoint); memlog L47, L51.
- What is wrong: F-12 is read at 359, 390, 759 and 761px, "which straddle the threshold". Rows answer a container query, and at a 761px viewport the content column beside the sidebar is far narrower than 47.5em, so every table is still stacked. With the assumed 15rem sidebar and `--page-pad`, tables take their wide form only from a viewport of roughly 1110 CSS px at the default text size (an estimate built on Open Items 1). F-12 also compares rows with R § 2's grid template, which DESIGN's list-row does not adopt: it takes R § 2's row (no box, a separator, padding), not its template.
- Contract or portfolio: R L774 (the method, and R14's reading for an application that renders no § 2 row); R L269 to 300 (the template and the one breakpoint).
- Fix: read F-12 twice, the shell at the four viewport widths and the rows at content-column widths of 759 and 761px. State either that list-rows use R § 2's template, or, as R14 allows, that the app renders no § 2 row (its tables are seam S-6 and its lists hairline rows), so F-12 reads § 1 and § 1b geometry and the breakpoint. Confirm with the owner that tables stacking up to about 1110px is intended.

## 3. Contract visual rules

| ID | Rule | Status | Where the spines carry it |
|---|---|---|---|
| 3-A | The accent is a highlighter, never a fill (F-8) | carried | DESIGN § Colors (The accent) |
| 3-B | `::selection`, the one permitted accent fill | carried | DESIGN § Colors (The accent) |
| 3-C | Decorative-only roles (`--token-border`, `--token-accent-muted`) | carried | DESIGN § Colors (Decorative only) |
| 3-D | Each role used for its stated job | partial | DESIGN § Colors (roles table); § Components, meter and qr-code |
| 3-E | No gradients | carried | DESIGN § Elevation & Depth |
| 3-F | No shadows | carried | DESIGN § Elevation & Depth |
| 3-G | Alpha only on the scrim | carried | DESIGN § Colors (opening paragraph; roles table) |
| 3-H | The 4px dot, a zero-size box with a 2px accent border | carried | DESIGN § Shapes; EXPERIENCE § Accessibility Floor (Forced colors) |
| 3-I | Square shapes | carried | DESIGN § Shapes |
| 3-J | The focus ring: a 2px `--token-focus` outline at a 3px offset, on `:focus-visible`, instant | carried | DESIGN § Shapes; § Elevation & Depth (Strokes) |
| 3-TAP | The hit-target floor, 44px on both axes | conflicting | DESIGN § Layout & Spacing (Floors and checks, Targets); § Components, text-link |
| 3-K | Tabular figures | carried | DESIGN § Typography (Rules) |
| 3-L | The 46ch measure | carried | DESIGN § Typography (Rules) |
| 3-M | The type ramp and its case | partial | DESIGN § Typography (roles table; Open Items 3) |
| 3-N | Weights inside the shipped faces, nothing synthesised | carried | DESIGN § Typography (Rules) |

### Findings

**3-D. Partial: two roles take jobs outside their stated ones.**
- Spine: DESIGN § Colors (roles table, `{colors.bg-raised-2}`); § Components, meter and qr-code; Open Items 13 and 16.
- What is wrong: the meter track sits on `{colors.bg-raised-2}`, whose job is the hover ground inside a raised panel. On the page ground it is 1.12:1, so the track's end, which shows the limit, is close to invisible, and forced colors drop it as a background. The qr-code field uses `{colors.text}`, a text role, as a ground (1-C).
- Contract or portfolio: D L302 (the role's job); D L268 (surface-high at 1.12:1 on paper); D L298 to 311 (`--token-border-interactive` for any boundary a person reads state from); D L378 to 382 (never change a ground without recomputing its pairings).
- Fix: give the track a `{stroke.hair}` `{colors.border-interactive}` boundary (3.52:1) so its end reads, or state that the figure and the words carry the limit and the track is decorative. Record the QR field as in 1-C.

**3-TAP. Conflicting: links inside a sentence are exempted from the 44px floor.**
- Spine: DESIGN § Layout & Spacing (Floors and checks, Targets): "A link inside a sentence is the one exception, as 2.5.8's inline exception allows"; § Components, text-link ("An in prose link takes the sentence's line").
- What is wrong: the exempted links include the status-line's Deshacer follow-up, the offer that makes undo the safety net (call 4a), and the empty-line's pointer. The same bullet cites D L663 to 668, which reads as if the portfolio allowed the exception.
- Contract or portfolio: D L663 ("Hit targets, every interactive element"), with no inline exception; R L222 to 225 (link geometry is `min-height: var(--tap)` with `inline-flex`, with no exception for the in-prose kind); R L772 (F-10 measures every interactive target on both axes). F-10 will fail on each of these links.
- Fix: give the in-prose link the `--tap` box, with its underline on an inner span (R L226 to 227); or set the follow-up as a control beside the status-line rather than inside its sentence; or record the exemption as a departure with its reason and accept F-10's reading. In every case, take D L663 to 668 out of the bullet that states the exception.

**3-M. Partial: heading case departs from a settled rule and is filed as an open value.**
- Spine: DESIGN § Typography (roles table and the Open Items 3 assumption); Open Items 13 and 16 (mono text left uncased: the code components, the tick labels).
- What is wrong: page-title and section-heading are set "as written"; the portfolio settles headings as uppercase, so this is a departure, not an open value. The uncased mono text meets the same rule.
- Contract or portfolio: D L520 to 521 ("Display, headings, entry names, all mono labels" set uppercase); R L463 to 467 and R L475 (the Display and Section levels set uppercase). Memlog call 3a (L52) names nav, group labels, column headers and controls as uppercase and is silent on headings.
- Fix: put heading case to the owner as a departure with its reason (stored names in titles show as stored, call 3a). For mono, state that data set in mono (codes, tick values) is not a label and keeps its case, and record that as well.

## 4. Behavioural vocabulary

| ID | Rule | Status | Where the spines carry it |
|---|---|---|---|
| 4-A | Rows, never cards | carried | DESIGN § Layout & Spacing (Dense rows); EXPERIENCE § Component Patterns (list-row) |
| 4-B | One display line per page | carried | DESIGN § Typography (Rules); EXPERIENCE § Component Patterns (headline-figure) |
| 4-C | The Empty edge rules (R § 8) | partial | EXPERIENCE § State Patterns (Empty); DESIGN § Components, empty-line |
| 4-D | Loading as a word | carried | EXPERIENCE § State Patterns (Loading); DESIGN § Components, loading-line |
| 4-E | Errors as text beside the field | carried | DESIGN § Components, field; EXPERIENCE § State Patterns (Errors) |
| 4-F | The disabled look, never opacity | carried | DESIGN § Components, control (Busy); EXPERIENCE § Component Patterns (control) |
| 4-G | Current page: the 2px accent underline and `aria-current="page"` | carried | DESIGN § Components, nav-link; EXPERIENCE § Component Patterns (nav-link) |
| 4-H | The skip link, the first tab stop | carried | DESIGN § Components, skip-link; EXPERIENCE § Component Patterns (skip-link) |
| 4-I | The sticky header that never hides on scroll | carried | EXPERIENCE § Component Patterns (app-header); DESIGN § Layout & Spacing (The shell) |

### Findings

**4-C. Partial: one Empty edge row is missing.**
- Spine: EXPERIENCE § State Patterns (Empty) carries four of R § 8's five rows.
- What is wrong: "a list that cannot be empty by construction" has no rule, so a builder may give every list an empty-line.
- Contract or portfolio: R L534 ("No empty state is designed. If it renders empty that is a defect, and a defect must not be dressed as a state").
- Fix: add the row and name the lists it covers here, such as the navigation, Estado del sistema's job list, and the categories, which start from a fixed seed.

## 5. Deliberate departures

| ID | Departure | Status | Spines | Memlog |
|---|---|---|---|---|
| 5-A | The wide row's hover ground, inside seam S-6 | carried | DESIGN § Elevation & Depth (The wide row hover); EXPERIENCE § Component Patterns (data-table), § Inspiration & Anti-patterns | L53 |
| 5-B | The 47.5em unit and the container query | carried | DESIGN § Layout & Spacing (The one breakpoint); EXPERIENCE § Responsive & Platform | L47, L51, L85 |
| 5-C | FR-62's dash deviation | carried | DESIGN § Typography (Punctuation); EXPERIENCE § Foundation, § Voice and Tone | L13, L27 |
| 5-D | The 200 percent text check | carried | DESIGN § Layout & Spacing (Floors and checks); EXPERIENCE § Accessibility Floor | L85 |
| 5-E | The forced colors check | partial | DESIGN § Colors (Forced colors); EXPERIENCE § Accessibility Floor | L86 |
| 5-F | No Suite Switcher | carried | DESIGN § Brand & Style; EXPERIENCE § Inspiration & Anti-patterns | L80, L84 |
| 5-G | Dialogs with no dimmed backdrop | carried | DESIGN § Elevation & Depth (Dialogs); EXPERIENCE § Component Patterns (confirm-dialog) | L61 |
| 5-H | The nav sidebar and the narrow Menú dialog | partial | DESIGN § Layout & Spacing (The shell); EXPERIENCE § Component Patterns (sidebar-nav, menu-dialog) | L44, L46, L51 |
| 5-I | The spines' own list of recorded departures | partial | EXPERIENCE § Inspiration & Anti-patterns | none |

### Findings

**5-E. Partial: the forced colors check is recorded without a reason.**
- Spine: DESIGN § Colors (Forced colors); EXPERIENCE § Accessibility Floor (Forced colors); memlog L86.
- What is wrong: all three state what the check requires, not why it joins the portfolio's checks. The 200 percent check, by contrast, carries its reason: the Hub's 360 row overflowing at 200 percent text (memlog L85; DESIGN § Layout & Spacing).
- Contract or portfolio: the portfolio spines publish no forced-colors rule; the portfolio's accessibility review (low weight, A L496 to 519) found that contrast themes collapse the hue channel and the underline hierarchy.
- Fix: add one sentence of reason, for example that contrast themes repaint hue and background colour, the app's meaning rides on structure that must survive that, and the portfolio publishes no rule for it.

**5-H. Partial: the shell's two departures from the portfolio's navigation are ruled but not recorded as departures.**
- Spine: DESIGN § Layout & Spacing (The shell); EXPERIENCE § Component Patterns (sidebar-nav, menu-dialog); memlog L44, L46, L51.
- What is wrong: the sticky sidebar with up to fifteen destinations (call 2a) and the narrow Menú as a native modal dialog that contains focus (call 2c) are owner rulings, and the dialog's platform reason is noted (L51), but neither spine names them as departures, and no reason is recorded for the sidebar.
- Contract or portfolio: D L734 to 738 (two destinations, in the header); E L736 and E L754 to 757 (focus is never trapped, and the Hub's one navigation panel is a disclosure, not a menu).
- Fix: add both to the departures list with the owner's reasons. Candidates: fifteen destinations do not fit a two-link header, and a modal gives inertness, Escape and focus return from the platform.

**5-I. Partial: the list of recorded departures holds four of at least ten.**
- Spine: EXPERIENCE § Inspiration & Anti-patterns ("Recorded departures from the Hub").
- What is wrong: it lists the wide row hover, confirm-dialogs inside seam S-5, the dash deviation, and no Suite Switcher. Recorded elsewhere but missing from the list: 47.5em with the container query; replacing the portfolio's global `overflow-x: clip` (D L578), which DESIGN § Layout & Spacing records with its reason; the 200 percent and forced colors checks; the sidebar and the Menú dialog; dialogs with no dimmed backdrop. Not recorded anywhere: the items under Unrecorded departures.
- Contract or portfolio: E L895 to 898 (a documented seam reads as judgement, a discovered one as an oversight).
- Fix: complete the list, one line per departure with its reason and its ruling.

## Unrecorded departures

Made by the spines and recorded nowhere as a departure from the contract or the portfolio:

1. Links inside a sentence below the 44px floor (3-TAP), against D L663, R L222 to 225 and F-10.
2. Contract adoption one screen at a time for fix-first screens (1-C), against S-7 (E L910).
3. The qr-code's light field painted with a text role (1-C, 3-D), against dark only and the role jobs (D L286 to 311; RF:470 to 471).
4. Headings set as written and mono text left uncased (3-M), against D L520 to 521, R L463 to 467 and R L475.
5. The accent and the Emphasis stroke beyond the portfolio's closed lists: the series a chart is about (call 5a) and the open disclosure's edge (Open Items 12). D L345 to 347 limits the accent to link underlines, the Live mark and the active nav rule, "and nothing else"; R L338 limits Emphasis to the current route and the active link underline, "Nothing else". The chosen option of a chooser follows R L623's tabs and is not a departure.
6. Desktop-first authoring (FR-61), against D L580: "Mobile-first. Every layout is authored at 360px and expanded upward." It is recorded upstream as FR-61, not as a departure from D.
7. The meter track on `bg-raised-2` at 1.12:1 (3-D), against D L302 and D L298 to 311.
8. Motion stricter than R § 1: with only transform and opacity animating, the control's `border-color` transition (R L199) is dropped without saying so (1-L).
9. F-1 to F-12 applied to every screen rather than to the public floor (2-0), stricter than R L741 to 746.

## Values against the contract files

- Every frontmatter value in DESIGN matches `tokens.css` and `fonts.css`: the type scale, the weights (Bricolage 700 and 800, Geist 400 only, Geist Mono 400), leading, tracking, `--measure`, the space scale and `--page-pad`, `--tap`, `--r-none` and `--r-hair`, the strokes and `--focus-offset`, the motion durations and curves, and the seven layers. The family stacks match `--f-display`, `--f-body` and `--f-mono`, and every `font-stretch` (75, 85 and 100 percent) sits inside Bricolage's shipped 75 to 100 percent.
- The hex renders match the portfolio's sRGB column (D L22 to 33, L266 to 277); `#060509e0` is the portfolio's 8-bit render of the scrim's 0.88 (D L277, L426). None of them reaches the app's CSS (DESIGN frontmatter comment).
- No font weight falls outside the shipped faces. No radius other than 0 is used: `--r-hair` has no call site and `--r-pill` is left out, as in the portfolio.
- Two lengths come from outside the contract. `breakpoint.one: 47.5em` is a recorded departure (5-B). The chart lengths are px literals: bars at most 24px, 8px square markers with a 2px ring, and the projected dash at 6px on and 4px off (DESIGN frontmatter `ranked-bars` and `line-chart`; § Components, Release 2; Open Items 16). The contract authors every reader-scaled length in rem (`tokens.css`, the hit-target comment at lines 94 to 99), 24px and 8px equal `--s-lg` and `--s-xs` only at the default root size, and DESIGN's own § Do's and Don'ts asks for "the contract's steps for every length". Fix: name them fixed graphic geometry, as the contract treats its shape and stroke values, or express them through `--s-lg` and `--s-xs`. The QR module's whole-pixel size is graphic geometry by nature.

## Assumptions the contract or the portfolio already settles

| Assumption | Where | Settled by | Extent |
|---|---|---|---|
| Open Items 3: heading size and case; the headline figure's name | DESIGN § Typography; § Components, page-title and headline-figure | Case: D L520 to 521, R L463 to 467, R L475 (uppercase). Section heading at `--t-md`: R L463 to 467. A label above a display line: the Hub's error surface sets a Plate mark above its display line (D L793 to 799, E L541 to 548), in R § 7's Label form | In part: page-title at `--t-lg` stays open |
| Open Items 4: body-strong at weight 400 | DESIGN § Typography | `fonts.css` (Geist 300 to 600); D L503 to 504 (a gap of at least 300 units, nothing at 400 against 600); D L522 and R L478 to 479 (no synthesised bold) | Fully |
| Open Items 6: the shell's edges | DESIGN § Layout & Spacing (The shell) | A restyled app's bars, nav and footer sit on the page ground over hairlines, never on a band (RF:480 to 481) | In part: the padding, the layers and the sidebar's scrolling stay open |
| Open Items 8: notice | DESIGN § Components, notice | Text in `--token-text` on a Boundary, square: RF:334, RF:173 to 174; the Boundary's job, D L298 to 311 | Fully |
| Open Items 11: vocabularies past four values | DESIGN § Colors (Meaning without hue); EXPERIENCE § Open Items, question 3 | R L433 to 435: split the vocabulary, or accept it as dense data UI under S-6 | In part: the owner picks one of R's two outcomes |
| Open Items 12: control variants | DESIGN § Components (checkbox, radio; disclosure; drop-zone) | The square radio: F-5 (R L767), D L629. The disclosure edge: D L819 to 822 (the work item), in tension with R L338 and with DESIGN's own Strokes rule "never a coloured stripe on one edge", a ban R L343 limits to 4 to 6px stripes | In part: the drop zone's drag-over look stays open |
| Document language and titles | EXPERIENCE § Accessibility Floor (Structure and announcements) | es-CO: memlog C (L108), FR-62, and DESIGN § Typography (Language and glyphs), which already states `lang="es-CO"`. Titles name the screen: A-13 (E L786) | Fully |
| Archivada as a status-mark with no border | EXPERIENCE § Screens, Cuentas | The portfolio's Archived treatment (D L316 to 321) | Fully as a treatment; see 2-F9 |
| The dot alone carries the current through flag | EXPERIENCE § Screens, Resumen | D L323 to 326 (the dot is load-bearing); R L436 to 437 (the accent confirms, the structure signals) | Fully |

Not settled by either source: Open Items 1, 2, 5, 7, 9, 10, 13, 14, 15 and 16. Two notes on them:

- Open Items 5 asks whether the display face's subset carries tabular figures. The same question applies to Geist, which sets every amount, since `fonts.css` states glyph counts and not features.
- Open Items 16 adopts the chart study's renders. The study draws the tick's ground gap with a `box-shadow` (F-7), the 4px dot as an accent background (F-8), and bars, fills, ticks and confidence cells as backgrounds, which forced colors drop (call 8b). The spine's own text overrules each of these; Open Items 16 should say that the study is superseded on those points.

## Dropped qualitative ideas

Carried: "reads as one author" and "evidence rather than adjectives" (DESIGN § Brand & Style); "never invent a metric" (DESIGN § Typography, Real figures only; § Components, count); "one signal per element" (DESIGN § Components: "a hover changes exactly one property"); "uppercase is structural, never emphatic" (DESIGN § Typography); "measured in a browser rather than read off the CSS" (DESIGN § Layout & Spacing).

Dropped:

1. "Honesty over completeness", with NFR-9's under-promise (E L305; E L408 to 409). The spines live by it (freshness words, estimates labelled as estimates, the forecast's Fuera de la proyección list, no recommended label) without naming it. Naming it in Voice and Tone beside V3 would give those rules their reason.
2. "The accent is confirmation; the structure is the signal" (R L436 to 437; D L331 to 332). The rules follow it but never say it, and it is why the greyscale check can pass.
3. "A documented seam reads as judgement while a discovered one reads as an oversight" (E L895 to 898). It is the reason the departures list must be complete (5-I).
4. "Raise it rather than deciding it in an implementation" (R L152 to 154), with a component that recurs across applications as evidence that the specification should be better (R L135 to 137). The spines route only a new hue back to the contract (call 1f); a vocabulary piece the app adds (the radio, the meter, the chart marks, the notice) has no route back to the portfolio.
5. "If it would look wrong with a border around it, it is a Link" (R L160 to 164), the test that sorts controls from links.
6. "Name the properties. Never `transition: all`" (E L705 to 706; R L191 to 193). See 1-L.

## Outside this check

The inventory of today's UI (the paragraph What the redesign replaces, and the Replaces column of Component Patterns) describes today's sign-in and code entry screens. It is worth a read against the Security rule, which lets those topics appear only as the PRD's required behaviour.
