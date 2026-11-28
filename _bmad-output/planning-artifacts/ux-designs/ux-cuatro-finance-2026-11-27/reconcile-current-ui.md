# Reconcile: today's UI against the spines

Date: 2026-11-27. Input: an inventory of today's UI, taken only to know what exists and what the redesign replaces. By the owner's rule it is the source of no decision, so this file maps each present feature to its place in the spines and decides nothing new.

## What today's UI has, and where it goes

| Today | In the redesign | Settled by |
|---|---|---|
| Card grids for accounts and a four-card preview on the dashboard | `account-row` inside the Activos and Deudas groups; Resumen shows the debt summary and each account's current through date in place of a preview | Call 3a, FR-45, the IA |
| Amounts coloured green, red, and muted | the sign rule (sign, code, figure, both signs printed) and words for debt and balance | Calls 1a and 1b, FR-59 |
| A coloured badge per account type | the type printed as a word | Calls 1c and 1e |
| A sync status per account (a recency dot, a relative time, a method name) | the current through date (FR-45) and the freshness words; capture never relies on bank sync (decision 2) | FR-45, call 4f |
| Transactions grouped under date labels, a placeholder mark on each row | the feed table with its `Fecha` column and no marks | Calls 3c and 6 |
| A transaction form with the date hidden and the currency fixed to COP | `Nuevo movimiento`, with a required date that defaults to today's Bogotá date, in the account's own currency | FR-11, FR-20 |
| Deleting an account after typing its name | delete offered only for an account without transactions, through `confirm-dialog` | FR-12, call 4a |
| Account types for checking, AFC, and investment, and EUR as a currency | outside the MVP: the PRD's section 9.2 defers them, so the redesign drops them by the PRD's decision, not by a UX one | PRD 9.2 |
| Sidebar entries with no screen behind them | the nav offers only the screens the current release ships | FR-60, call 2b |
| Mono-first typography | the contract's three faces, each by its role in DESIGN.md's typography (the mono face for labels and metadata) | FR-58 |
| Strings in two languages | Spanish throughout, with Colombian terms and no dash punctuation | FR-62, V1 to V4 |
| An icon library | no icons; every control worded | Call 6 |
| Storybook stories for the atoms and molecules | a tooling question for the architecture step | none |

Security surfaces are left out of this map on purpose: the spines specify them from the PRD's required behavior alone (FR-1, FR-63, FR-64), never by comparison with today's screens.

## Findings

- Nothing today's UI offers is required by the PRD and missing from the spines.
- One removal belongs to the epics step rather than to UX: the account types and currency that PRD 9.2 defers.
- No qualitative idea from today's UI needs carrying; the inventory holds features, not principles.
