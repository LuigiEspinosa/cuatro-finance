# Review: privacy and security compliance

Date: 2026-11-27. Lens: privacy and security compliance at the UX reviewer gate. Scope: every file in this workspace, checked against the owner's Privacy and Security rulings (memlog L23, L24), the Writing ruling (L27), and the gate brief's checks for names, figures, security, and writing. This is a report only: no other file was changed.

**Method.** Every file was read in full. The chart study's two long frame lines were read through a script that prints their text, labels, and attribute values. Scripts then swept every file for: each non-ASCII character by code point (dashes, emoji, symbols); each double hyphen; a list of Colombian and international banks, wallets, card networks, payment brands, exchanges, brokers, crypto assets, merchants, and hosting vendors; every capitalized token, to catch names the list misses; workstation paths, handles, emails, and URLs; ports, routes, HTTP verbs, headers, and credential words; security topics on the same line as a path-like token; money-like figures, each traced to the PRD's journeys (prd.md L59 to L90) or to a PRD default; and income, pay schedule, employer, and tax terms. Not read, by rule: the re-entry assessment, anything under `.private/`, and the reconcile and review files beside the PRD.

**Severity.** This lens reads the context file's scale as what the commit would publish. Critical: owner-private data, or a way to exploit the app. High: text that sets the shipped app's security behavior against the required one. Medium: text that describes the shipped app's security screens without that comparison, or a protected kind of figure that traces neither to Mariana nor to a PRD default, so only the owner can confirm it is invented. Low: a breach of a rule's letter that discloses nothing.

## Verdict per file

| File | Verdict | Findings |
|---|---|---|
| DESIGN.md | Not clean | 1 medium (5 lines) |
| EXPERIENCE.md | Not clean | 1 high, 2 medium, 2 low (12 line instances on 11 lines) |
| .memlog.md | Not clean, needs the owner's decision | 1 medium (2 lines) |
| reconcile-prd.md | Clean | none |
| reconcile-portfolio.md | Clean | none |
| reconcile-current-ui.md | Not clean | 1 medium (2 lines) |
| .working/charts-study.html | Clean | none |
| imports/ | Empty folder | none |

Totals: 0 critical, 1 high, 5 medium, 2 low, so 8 findings. No institution, card network, payment brand, exchange, merchant, employer, real crypto asset, real person, handle, or workstation path appears anywhere. Every file passes the writing check: there is no em dash, en dash, double hyphen used as a dash, or emoji. The chart study's only double hyphens are class names.

## Findings

### PS-1. High. EXPERIENCE.md, Foundation, What the redesign replaces (L38), and Component Patterns, otp-field, Replaces (L648)
- Kind: a description of the shipped app's security UI.
- What: L38 describes today's sign-in screens and their code entry. L648's Replaces cell repeats that detail on the same row as the otp-field rule, so the row reads as a comparison between the shipped sign-in and the required one.
- Why: the Security ruling (memlog L24) allows these topics only as the PRD's required behavior and never as what the shipped app lacks. The pending ruling that Foundation drops its description of today's sign-in screens (memlog L127) names L38 only, so L648 is not covered. reconcile-portfolio.md L275 raised this text as worth a read, outside its findings.
- Fix: drop the sign-in clause from L38, as ruled. Set L648's Replaces cell to None.

### PS-2. Medium. reconcile-current-ui.md, L3 and the table row at L22
- Kind: a description of the shipped app's security screens, tied to repository locations.
- What: the Today cell at L22 inventories the shipped app's security screens. L3 names the two repository directories the inventory came from, so the file locates those screens in the repository.
- Why: memlog L24 (security only as the PRD's required behavior, and never a security topic beside a file path). No ruling covers this file.
- Fix: replace the Today cell at L22 with a neutral label that describes nothing shipped, such as "Security, specified by the PRD only", and keep the redesign column, which already cites FR-1, FR-63, and FR-64. Drop the directory names from L3.

### PS-3. Medium. EXPERIENCE.md, Component Patterns, code-list (L649) and qr-code (L650), Replaces
- Kind: a description of the shipped app's security UI.
- What: both cells name the shipped app's counterpart of a TOTP setup or backup code component.
- Why: memlog L24, as for PS-1. No ruling covers these cells.
- Fix: set both cells to None. Optionally, state once above the Component Patterns tables that the Replaces column stays empty for security components.

### PS-4. Medium. DESIGN.md, Colors, Meaning without hue (L485, L486); Typography, Money, dates, and numbers (L580); Components, amount (L712) and account-row (L786)
- Kind: figures that trace neither to Mariana nor to a PRD default.
- What: the sign rule and position examples use three amounts that appear nowhere in the PRD's journeys: an income-like credit (L485, L580, L712), an asset balance, and a debt balance (L486, L786). The figures beside them do trace to Mariana (her lunch, her subscription, her debt total). DESIGN.md has no statement that its figures are invented.
- Why: memlog L23 (examples use the fictional protagonist with made-up numbers, and no balance or income of the owner). PRD L59 to L90 hold every figure of Mariana's, and none of the three is among them.
- Fix: the owner confirms the three were invented. Then either add one line under Precedence saying every figure in this file belongs to the PRD's fictional Mariana and is made up, or swap each one for a figure from the journeys. For the plus example, her monthly extra paid to the card reads plus on the card.

### PS-5. Medium. EXPERIENCE.md, Cuentas, content item 1 (L163); Voice and Tone, Do and Don't (L540); Money display, The sign rule (L1045) and Positions (L1047)
- Kind: figures that trace neither to Mariana nor to a PRD default.
- What: the same three amounts as PS-4. They sit outside Key Flows, and the PRD statement quoted at L903 declares only the journeys fictional.
- Why: memlog L23; PRD L59 to L90.
- Fix: as for PS-4, with the one-line statement placed in Foundation or at the head of Money display.

### PS-6. Low. EXPERIENCE.md, Voice and Tone, Proposed strings, Cuentas and Cuenta (L581)
- Kind: an account number fragment not tied to Mariana.
- What: the masked number string shows a four-digit ending that is not in the PRD and is not attributed to anyone.
- Why: memlog L23 (never an account number). It reads as a placeholder, so a disclosure is unlikely, but only the owner can confirm it.
- Fix: the owner confirms it is invented. Then mark it beside the string as Mariana's made-up number.

### PS-7. Low. EXPERIENCE.md, Iniciar sesión, Fields (L106); Component Patterns, otp-field (L648); Accessibility Floor, 3.3.8 row (L891)
- Kind: a security topic beside a file path.
- What: each line states the sign-in or TOTP field rules and cites the skill guides behind them by repository file path.
- Why: memlog L24 (never pair a security topic with a file path). The paths lead to web guidance, not to app code, so nothing is disclosed. The breach is of the rule's letter only.
- Fix: on these three lines, cite the guides by name rather than by path. Alternatively, the owner records that a web guidance citation is not a file path under the rule, and EXPERIENCE.md L24's citation convention stands as is.

## Memlog: needs the owner's decision

A memlog line can never be edited or removed, so each breach here needs the owner's ruling.

### PS-M1. Medium. .memlog.md L37 (call 1a) and L39 (call 1b)
- Kind: figures that trace neither to Mariana nor to a PRD default.
- What: the owner's rulings on the sign rule and on debt and balance carry the three amounts from PS-4 and PS-5: the income-like credit at L37, and the asset balance and debt balance at L39.
- Why: memlog L23; PRD L59 to L90.
- Decision needed: if the three were invented when ruled, the lines stand and the fixes for PS-4 and PS-5 carry the attribution. If any of them is one of the owner's real figures, the line cannot change, so the owner rules how the memlog is published.

## Checked and not counted

- Every other figure traces to Mariana in the PRD's journeys or to a PRD default. That covers the sign rule's lunch and subscription, the debt total, the R-13 table, the 80 percent threshold, the 35 day limit, the paging, file, and amount bounds (A-14), and the session, attempt, grant, and write limits (NFR-4, NFR-5, A-13).
- The chart study's figures, including a monthly income series, all fall under its own statement that the data is Mariana's and fictional (lines 10 and 180).
- Account names built from a type (a main savings account, a USD savings account), transaction counts, the institution label as a field with no value, and the account types at reconcile-current-ui.md L16 name no institution. The type rule allows all of these.
- A planning document cited by name beside a security topic (the PRD, the spines) is the requirement source the Security ruling asks for, not an app location: DESIGN.md L804, memlog L80 and L117. Skill guide paths on rows about layout rather than a security behavior are not pairings: EXPERIENCE.md L603, L606, L630.
- UX detail that elaborates a PRD security requirement (field types, notices, the one-line error for wrong credentials) was read as the PRD's required behavior. None of it draws on the shipped app. UJ-2's failure path (EXPERIENCE.md L936) is restated as required behavior, as reconcile-prd.md L34 intends.
- The Replaces cell at EXPERIENCE.md L661 describes a page, not a security behavior, though its row states FR-4's rule. L1132 mentions fix-first defects with no detail. Both are worth flagging if the owner reads the rule more widely.
- The memlog's arrow at L78 is U+2197 in text presentation, with no variation selector, named as a glyph under discussion. It is not an emoji. "Session" at reconcile-portfolio.md L10 and L11 means the work session.

## Outside this lens

- The chart study's Mariana does not match the PRD's. Its debt total is a small fraction of her UJ-4 debt across two cards, a car loan, and a mortgage. Align them before the key-screen mocks reuse the study.
