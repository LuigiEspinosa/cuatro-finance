---
stepsCompleted: [1, 2, 3, 4]
inputDocuments:
  - '_bmad-output/planning-artifacts/prds/prd-cuatro-finance-2026-11-26/prd.md'
  - '_bmad-output/planning-artifacts/prds/prd-cuatro-finance-2026-11-26/addendum.md'
  - '_bmad-output/planning-artifacts/ux-designs/ux-cuatro-finance-2026-11-27/DESIGN.md'
  - '_bmad-output/planning-artifacts/ux-designs/ux-cuatro-finance-2026-11-27/EXPERIENCE.md'
  - '_bmad-output/planning-artifacts/architecture/architecture-cuatro-finance-2026-11-28/ARCHITECTURE-SPINE.md'
  - '_bmad-output/planning-artifacts/architecture/architecture-cuatro-finance-2026-11-28/.memlog.md'
---

# Cuatro Finance: Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for Cuatro Finance, decomposing the requirements from the PRD, the UX design contract (DESIGN.md and EXPERIENCE.md), and the architecture spine into implementable stories.

Identifiers are the sources' own: FR-n, NFR-n, A-n, R-n, UJ-n, SM-n, and Open Question n from the PRD; U0 to U7 and deferred items 1 to 9 from the addendum; AD-n from the architecture spine. Journeys, examples, and fixtures use the PRD's fictional owner, Mariana, with made-up numbers. Accounts are described by type only.

## Requirements Inventory

### Functional Requirements

Each line gives the FR's title and brownfield tag as the PRD writes them, its requirement, and its release (PRD section 9.3). The testable consequences of each FR are carried into its stories as acceptance criteria.

**Section 5.1, Trustworthy baseline (fix-first scope)**

- FR-1: Sign-in with password and TOTP [built]. The owner can sign in with email, password, and a TOTP code, set up TOTP from a QR code, and use a backup code when the authenticator is unavailable. Release 1.
- FR-2: Single-owner access [baseline]. The app has exactly one account, the owner's, and every request needs the owner's session with TOTP completed or, for a tool call, a valid grant. Release 1.
- FR-3: Sign-out [baseline]. The owner can sign out from any screen. Release 1.
- FR-4: Owner-scoped records [baseline]. Every read and write is scoped to the owner's records. Release 1.
- FR-5: Server-side field rules [baseline]. Updates change only what they are allowed to change. Release 1.
- FR-6: Private services and secrets [baseline]. The services behind the app are reachable only by the app, and every credential is random, at least 32 characters, and comes from the environment or a secret store. Release 1.
- FR-7: Authenticated encryption [baseline]. Encrypted values are verified before use. Release 1.
- FR-8: Dependencies and sign-in methods [baseline]. The dependency set and the sign-in methods stay within known-safe bounds. Release 1.
- FR-9: Bounded page size [baseline]. List requests stay within fixed bounds: 50 by default, 200 at most. Release 1.
- FR-10: Malformed requests and stable paging [built but broken]. The API answers bad input clearly and pages reliably. Release 1.
- FR-11: Manual transaction entry [built but broken]. The owner can add a transaction to an account in the app. Release 1.
- FR-12: Account edits and closing [built but broken]. Editing and closing accounts keep the ledger whole. Release 1.
- FR-13: Root page [built but broken]. The root address sends the owner to the landing screen (FR-45), or to sign-in when signed out, and renders no starter content. Release 1.
- FR-14: Documentation matches behavior [baseline]. The README describes the sign-in and TOTP flow exactly as implemented. Release 1.
- FR-15: Encrypted backups, restore, and export [new]. The database is the only irreplaceable data, so protecting it is part of the baseline: a daily encrypted backup with an off-server copy, a restore runbook, automated and manual restore checks, and an export of every record type. Release 1.
- FR-16: Deployable package [new]. The app ships as one deployment on the target host. Release 1.
- FR-17: Continuous checks [new]. Every push to main runs typecheck, tests with the coverage thresholds of NFR-10, lint, and FR-16's clean-checkout install and build, and reports any failure to the owner. Release 1.
- FR-63: TOTP recovery [new]. The owner can recover TOTP access without losing the ledger. Release 1.
- FR-64: Attempt limits [baseline]. Sign-in, TOTP, and authorization attempts are limited, and repeated failures reach the owner. Release 1.

**Section 5.2, Accounts and money**

- FR-18: Account register [built but broken]. The owner, or Claude with write scope, can create and edit accounts of the MVP types. Release 1.
- FR-19: Money layer boundary [built]. Every amount, conversion, and interest figure shown in the app or returned by a tool comes from the money layer, and COP and USD amounts are held in minor units. Release 1.
- FR-20: Multi-currency with locked rates [built but broken]. Every amount keeps its currency and, for USD, its locked rate. Release 1.
- FR-21: Crypto accounts [new]. The owner can hold a crypto asset in a crypto account, one asset per account, as a crypto quantity. Release 1.
- FR-22: Interest rates as EA [new]. Every card, loan, and mortgage rate is entered and stored as an EA rate, with its monthly equivalent shown beside it. Release 1.
- FR-23: UVR mortgage, conditional [built but broken]. Applies only if the owner confirms the mortgage is UVR denominated (Open Question 1); otherwise the UVR fields are removed. Release 1, only if Open Question 1 resolves yes.

**Section 5.3, Transactions and transfers**

- FR-24: Transaction feed [new]. The owner can see every transaction across accounts in one feed, with combined filters and a spending by category view. Release 1.
- FR-25: Edit, void, and notes [new]. The owner, or Claude with write scope, can edit a transaction's description, category, date, amount, and notes, or void it. Release 1.
- FR-26: Transfers between own accounts [built but broken]. A transfer is a linked pair, a debit on one of the owner's accounts and a credit on another, and never counts as spending or income. Release 1.

**Section 5.4, File import and reconciliation**

- FR-27: Import flow [new]. The owner can import a statement file for one account. Release 1.
- FR-28: Duplicates and matches across sources [new]. Each staged row gets one class, tested in order (duplicate, match, near duplicate, new), so the same transaction never posts twice across Claude, manual entry, and import. Release 1.
- FR-29: Statement reconciliation [new]. The owner, or Claude with write scope, can reconcile an account that receives statements against a statement. Release 1; the statement expected alert is Release 2.

**Section 5.5, Categorization**

- FR-30: Categories [new]. The owner can add, rename, merge, and archive categories; Claude with write scope can add and rename them. Release 1.
- FR-31: Rules as data [new]. A stored rule assigns a category to matching transactions of every source, filling only an empty category. Release 1.
- FR-32: Review queue [new]. One review queue, in the app and through a read tool, holds the items waiting for the owner's decision, each type with its resolutions. Release 1; the occurrence items and, once FR-42 starts, subscription price changes are Release 2.

**Section 5.6, Budgets and goals**

- FR-33: Monthly budgets [new]. The owner, or Claude with write scope, can set a monthly limit per category with a threshold. Release 2.
- FR-34: Budget history [new]. Each closed month's frozen limit and actual spending per category, month over month, in the app and through a read tool. Release 2.
- FR-35: Goals and sinking funds [new]. The owner, or Claude with write scope, can create a goal with a name, target amount and its currency, target date, and funding account, which is a COP or USD savings account. Release 2.

**Section 5.7, Debt, cards, and payment planning**

- FR-36: Credit cards with cuotas [new]. A card has a statement cut day, a payment due day, an EA rate, a paying account, its interest terms, and an optional linked USD card account, and its purchases are cuota purchases. Release 1: record keeping (cuota counts, purchase rates and dated card rates, due days, statement minimums). Release 2: schedules, estimated minimums, and payment spread.
- FR-37: Loans and the mortgage [new]. A loan or mortgage has a starting debt set once, an EA rate, an installment, a payment due day, a remaining term, an extra payment rule, a paying account, and its fixed charges; its debt is derived, never stored. Release 1: record keeping and payment splits. Release 2: computed schedules and the payoff date.
- FR-38: Payoff comparison [new]. For a monthly amount for debt, the app computes month by month schedules for all debts under avalanche and under snowball, with total interest and payoff date for each, side by side. Release 2.
- FR-39: Monthly payment plan [new]. The plan lists every payment due this month, minimum payments first, then the monthly extra by the payoff method, the extra limited by the cash buffer. Release 2.
- FR-40: Payment scenarios [new]. The owner or Claude can compare the minimum payment with paying more, as a monthly extra or a one-off amount, for one debt or for all debts. Release 2.

**Section 5.8, Recurring calendar, subscriptions, and forecast**

- FR-41: Recurring events [new]. The owner, or Claude with write scope, can define recurring events and planned events. Release 2.
- FR-42: Subscription detection [new]. Gated: detection starts when the ledger holds six months of card and account history, and then proposes recurring expense events. Gated within Release 2.
- FR-43: Cash buffer [new]. Only the owner sets a cash buffer, per asset account, in the app; it is zero when unset, and the payment plan and the forecast use it. Release 2.
- FR-44: Cash flow forecast [new]. For the next 90 days, the app projects each account's daily balance and the total in COP, each figure with its confidence level. Release 2.

**Section 5.9, Dashboard, net worth, and reports**

- FR-45: Dashboard [built but broken]. The dashboard is the landing screen after sign-in. Release 1, minimal: landing, net worth, debt summary, review queue count, current through dates. Release 2: budget status and the lowest forecast balance.
- FR-46: Balance snapshots and net worth history [new]. Each day's balance snapshot reflects every write dated on or before it, and net worth over time shows from the snapshots. Release 2.
- FR-47: Spending report [new]. For a chosen period, the report ranks spending by category against the previous period, with drill-down, and shows income against spending per month. Release 2.

**Section 5.10, Alerts**

- FR-48: Email alerts and the alert list [new]. Time-sensitive notices go by email with no amounts and land in the alert list; ten types in all. Release 1: the email channel and the alert list with FR-15, and eight types always on (payment due, new connected client, failed backup or restore check, repeated failed attempts, write limit reached, connection revoked for security, access recovery from the server, backup storage nearly full). Release 2: the budget and statement expected types and their per-type setting.
- FR-49: Weekly digest [new]. When the owner turns it on, a weekly email goes out on Monday at 07:00 Bogotá with counts only and a link. Release 2.

**Section 5.11, The AI connection**

- FR-50: AI connection [new]. claude.ai web, Claude Desktop, and Claude Code each connect as a custom connector and complete a read and a write, recorded as a manual check per app per release; the connection speaks the current MCP protocol version and keeps the previous one working. Release 1.
- FR-51: Connecting and scopes [new]. Connecting a client needs the owner's password and TOTP and a consent screen naming the client; only Claude's two client identities are accepted; a connected-clients page lists and revokes clients. Release 1.
- FR-52: Read tools [new]. With read scope, Claude can read the ledger's records, the review queue, the alert list, and the success metrics. Release 1 for Release 1 records; Release 2 for Release 2 records.
- FR-53: Compute tools [new]. With read scope, Claude can ask the app for this month's payment plan, payoff comparisons, payment scenarios, the forecast, a goal plan, and spending by category for a period. Release 1: spending by category for a period. Release 2: the other compute tools.
- FR-54: Write tools [new]. With write scope, Claude can do only what the one list names. Release 1 for Release 1 records; Release 2 for Release 2 records.
- FR-55: Audit log and undo [new]. Every tool call and every write is logged, and the owner can undo any logged write from the app, one write call or one connected client's time range at a time. Release 1.
- FR-56: Conversational capture [new]. When the owner reports a transaction in conversation, Claude records it with the write tools. Release 1.
- FR-57: Honest tool descriptions [new]. Each tool says what it covers and what it does not, every tool error carries a code, and the server instructions treat statement text as data and ask Claude to cite tool figures. Release 1.
- FR-65: Provenance and owner confirmation [new]. Every input that a figure rests on records who entered it, and the inputs with the most weight wait for the owner when Claude enters them. Release 1.

**Section 5.12, Redesign on the Cuatro design contract**

- FR-58: Contract adoption as a Satellite [new]. The repository vendors the Cuatro design contract unchanged, uses only its token roles, fonts, and motion tokens, builds its component vocabulary natively, passes its floor checks, and records a manual accessibility pass per release. Release 1.
- FR-59: Meaning without hue [new]. Debits and credits, debt and balance, categories, and chart series are told apart by sign, words, position, and structure, and every screen passes the greyscale check. Release 1.
- FR-60: Every MVP screen on the contract [new]. Every screen the MVP needs is built on the contract, and navigation offers only the screens the current release ships. Release 1 screens in Release 1; Release 2 screens in Release 2.
- FR-61: Desktop first, 360px floor [new]. Screens are accepted at 1440 by 900 CSS px, and at 360 CSS px every screen shows no horizontal page scroll, no clipped or overlapping text, and every desktop action. Release 1.
- FR-62: Spanish UI and punctuation [new]. All UI text is Spanish with Colombian financial terms, uses no dash as punctuation, and renders amounts by R-1 and NFR-2. Release 1.

### NonFunctional Requirements

- NFR-1: Money representation. COP and USD are integer minor units and crypto quantities keep their asset's precision. Arithmetic on money happens only in the money layer, enforced by a lint rule covering identifiers, member expressions, compound assignment, and division. A computed value rounds half-even once; stored COP keeps its centavos and shows rounded to the peso; the goal plan's monthly contribution needed rounds up; a shown total rounds the exact sum; divided amounts sum exactly, with the residue on the last part.
- NFR-2: Time and locale. Every date is a Bogotá calendar date; scheduled jobs run on the Bogotá date and end-of-day jobs after the Bogotá day ends. Amounts render in es-CO conventions, COP with no decimals and USD with two, and negatives use a true minus sign.
- NFR-3: Accessibility. WCAG 2.2 AA plus the contract floor (44px targets on both axes, a focus ring that appears instantly and is never removed, reduced motion honored, no horizontal scroll at 360px, a skip link first, one h1 per page, body text of 14px or more); the recorded manual pass also checks 2.4.11, 2.5.7, 2.5.8, 3.2.6, 3.3.7, and 3.3.8.
- NFR-4: Sessions. Every session completes TOTP, ends after 30 minutes with no authenticated request, and ends after 24 hours in any case.
- NFR-5: Grants. A grant's write scope lapses 30 days after issue and its read scope 90 days after issue; revoking a connected client takes effect on its next call; a connected client unused for 30 days is disconnected.
- NFR-6: Dependencies. The audit of production dependencies at high or above runs before every deploy; an open known advisory needs a recorded response kept outside the public repository; no deploy adds a known advisory; a new version is adopted after 7 days public, except a known advisory's named fix and any dependency version that release requires and the 7-day hold would otherwise refuse, after the owner reviews their changes.
- NFR-7: Privacy. No full account number is stored or returned; no tool response carries a full account number, a credential, or a token; app logs carry no credentials, tokens, account numbers, or transaction contents; a canary test fails if seeded secret-shaped values appear in captured logs; alert emails carry no amounts, balances, merchants, or account details; the app calls no LLM API; fixtures, seeds, journeys, and examples are fictional.
- NFR-8: Data freshness. Every converted value shows the date of the rate or price it used; a TRM is stale only when no stored TRM covers its date; a price older than 2 days is labeled stale.
- NFR-9: Performance. At the 95th percentile of server time to last byte, any screen within 1 second and any tool call within 2 seconds on the target host, with the host size and fixture kind recorded per run, and the 20.000-transaction run once the ledger reaches 15.000; Lighthouse desktop on the dashboard and the feed: performance at least 90, accessibility 100.
- NFR-10: Quality gates. Typecheck, tests, and lint pass before every push and in continuous checks; no lint warning beyond the five accepted ones; coverage of 100 percent of the money layer's statements and branches and 80 percent of lines in request validation, the API routes, and the domain modules; the money math checked against fixtures computed outside the code; the es-CO output and holiday data checks; a regression test with every bug fix; one end-to-end check per journey UJ-1 to UJ-8.
- NFR-11: Operability. An external monitor checks the health endpoint at least every 5 minutes and emails the owner after 2 failures in a row; an hourly self-check runs a scripted MCP client against the deployed AI connection's metadata; a failed or overdue job shows in the app and marks the health endpoint as failing.
- NFR-12: Cost. One small VPS plus free tiers; no paid API is required; the AI connection relies on the owner's Claude plan (A-15).
- NFR-13: Host upkeep and time away. Operating system security updates install automatically; every service is rebuilt from its patched base at least monthly and after an advisory at high or above in it; the tunnel connector's image keeps an exact pin moved at least every 6 months, with a scheduled check failing when it is more than 9 months old; jobs, backups, checks, alerts, and the monitor run unattended while the owner is away.

### Additional Requirements

From the architecture spine (each decision cited by its AD id in the stories), the addendum's technical sections (3.2 job list, 3.4 data sources, 3.7 testing, 4 upgrade plan, 5 deferred maintenance), and the spine's Stack, Consistency Conventions, and Structural Seed.

**Starting point.** There is no starter template. The rebuild is brownfield on this repository: one Next.js App Router codebase, deployed as one image that runs as two processes (app and worker) on one host, which ratifies the shape the code already has (route, `lib/db` repositories, Prisma, a pure `lib/money`) and makes each layer a rule (Design Paradigm). The first story removes the unused testing-library packages, and the second is U1 (AD-33, step 1).

**Structure and the one write path**

- AD-1: a layered modular monolith. Entry adapters (`app/` pages and server actions, `app/mcp/route.ts` with `lib/connection/tools/`, `worker/`) hold no business rule, query, or money arithmetic; feature modules live in `lib/<module>/` (access, connection, accounts, ledger, import, categorization, review, undo, planning, compute, alerts, rates, settings, ops); the domain core (`lib/money`, `lib/core`) is pure; `lib/db` is the only importer of Prisma client values apart from `lib/access`; cross-cutting services are `lib/config`, `lib/log`, `lib/crypto`; components live in `components/<group>/`. A `no-restricted-imports` per-tree allowlist matches the dependency diagram and refuses cycles, a lint rule refuses the unsafe raw query methods, and each list has a fixed sort-key allowlist. `lib/validators/` moves into each module's command schemas and the date grouping helper into `lib/core`; the browser auth client, the JSON API's auth helper, and the class-name helper with `clsx` are removed.
- AD-2: one owning module per table, which others change only through its commands; `owner_id` on every owned table and none on the global reference tables; owner scope on every read. The category and rule seed is applied by the provisioning command in the owner's first write.
- AD-3: one write path, `runWrite(actor, command, input)` in `lib/db`: SERIALIZABLE, the whole command retried at most three times on a serialization failure or deadlock, one clock read per write call, and a transaction time limit proven by a 5.000-row batch test. It takes the actor only from a verified session or grant, refuses a reused one-use submission key, checks record versions, scopes every statement to the owner, rejects any field outside the command's strict schema, and writes the audit write call and the audit changes (each changed field's before and after value). One ordered post-write effect list (planning, import, review, alerts) is installed per process and is the same in the app, the MCP route, and the worker. A runtime database role holds only INSERT and SELECT on the audit tables, with a separate migration role. Error codes used: `conflict`, `refused`, `not_found`, `needs_acknowledgement`, `invalid_input`.
- AD-4: one guard at every entry point, in `lib/access`. Screen sessions end after 30 minutes idle (`updateAge` 0) and after 24 hours; the cookie cache is off, link prefetch is off on signed-in screens, and every signed-in response carries `Cache-Control: no-store`. It adds the Seguir conectado keep-alive server action, the idle warning dialog, and the shell's `BroadcastChannel` handling. `proxy.ts` is U6's rename of `middleware.ts`.
- AD-5: every screen write is a server action under one update model: a write renders in place with its status-line, filters and paging are GET forms carried in the address, and creating a record navigates to it. Route handlers remain only for better-auth, the MCP endpoint, health, and file downloads; the JSON API under `/api/accounts` retires with the old screens. The server action body limit is 12.000.000 bytes.
- AD-6: one closed set of error codes in `lib/core`, each mapped to its fixed string and shared by screens and tools; one acknowledgement pattern for every warns-first case (the call stores nothing and returns warning codes, and the same call repeated with those codes acknowledged applies); one choice pattern; one test per JSON route asserting the 400 with a reason.
- AD-7: import batches, review items, undo previews, subscription proposals, merged categories, and grants carry a state, a version, and who last changed them and when; every table a command can create has a voided state; undo and range undo run through `runWrite`, with one generic restore and the named inverses in their owning modules; undo previews are records (pending, applied, superseded).
- AD-8: business dates are SQL `DATE` columns named `*_date`, and instants are `timestamptz` named `*_at`. `lib/core` holds the date module (America/Bogota), the branded `yyyy-mm-dd` type, the business-day calendar, and the scheduled-date function; a type check and a lint rule keep JavaScript `Date` off `*_date` values outside `lib/db`; a CI test writes at 19:30 Bogotá; the database connection's zone is UTC; one accounts query serves due date, minimum, and paid state.
- AD-9: balances, debts, cleared balances, balance snapshots, net worth history, and budget actuals are computed on read. A migration removes the stored balance columns and the precomputed forecast table; the ledger has one balance query, one cleared balance query, and one current through date function; a transaction's source is set once by its create command; budget limit rows exist per category and month only where set or confirmed.
- AD-10: the states `rate_pending`, `awaiting_amount`, and `awaiting_split` are named apart (uncleared is derived, never stored). FR-65 inputs live in their owning module's table with provenance, a confirmation state (awaiting, in force, rejected), the in-force version at entry, and who confirmed them and when; an adjustment is a ledger transaction kind carrying those columns; `lib/db` holds the one shared in-force predicate and the one active filter; one waiting-input command; an owner-confirmed mark on cuota purchases and rules.
- AD-11: the import module owns column mappings, import batches, staged rows, consumed statement rows, and statement entries with their reconciliation facts; one parser per statement file format, each returning one row shape; one classifier in the domain core; the confirm command re-runs the classifier inside its own `runWrite`.
- AD-12: keyset paging over the sort key plus the id, with an opaque cursor held in the address and the position and total counted as each page loads; tool lists page by creation instant plus id.
- AD-13: the money layer in `lib/money`. Bigint `*_centavos` columns for COP and USD; a decimal.js clone at precision 80 with half-even rounding and one split function; `NUMERIC(38,18)` for crypto quantities and USD prices, each asset declaring 0 to 18 decimals, the largest quantity below 10^15 units and the largest USD price below 10^9; TRM and locked rates at 2 decimals, implied transfer rates and UVR values at 6, EA rates as a percent with 4 decimals, no float anywhere; a holding whose COP value passes A-14's bound is refused. Every TRM, price, and UVR row carries its source (fetched or manual), and a TRM's validity range sits under an exclusion constraint. NFR-1's `no-restricted-syntax` extension exempts only `lib/money`. It adds the review items Reajuste fuera de límite and Tasa o precio fuera de rango, and one rates command.
- AD-14: one compute engine in `lib/compute` for the payment plan, payoff comparison, payment scenarios, forecast, and goal plan, ordered within a request (base forecast with every minimum and the full monthly extra, then the plan, then the forecast that shows it) and called by screens and tools alike; one normalization function for descriptions and notes; FR-19's contract test per money-returning tool.

**Jobs, alerts, and release settings**

- AD-15: one scheduled runner, `worker/`, run as its own process from the app's image (`tsx` moved to dependencies, no bundle step; the job runner story owns it and the image story follows), holding the one job list in code. That list is addendum 3.2's without the balance snapshot job: TRM daily; crypto prices daily; UVR daily only if FR-23 applies; payment due reminders daily; budget threshold checks daily from Release 2; missed occurrences daily from Release 2; the statement expected check daily; the backup daily; the restore check monthly; the backup and restore check age checks hourly; the AI connection self-check hourly; the weekly digest on Mondays at 07:00 Bogotá from Release 2; the subscription scan weekly once detection starts. Each entry declares its Bogotá period, its release, and one in-use predicate; a missed run catches up after downtime; a failed run backs off; a Postgres advisory lock per job prevents overlap; job state lives in one table that `/health` and Estado del sistema read; every job is level-triggered. Alert sends and on-demand fetches are outbox rows written inside the same `runWrite` as the change that raised them, drained every minute within FR-48's delivery bounds, with the outbox row id as the idempotency key and the always-on types sent first; each alert type has a natural key the alerts module never inserts twice; only the worker fetches external data.
- AD-25: the settings `RELEASE` (1 or 2) and `CONNECTION_ENABLED` in the one config module; a release field on the job list and on the tool list; one Release 2 route group whose layout answers not found while `RELEASE` is 1. Release 2 code may land on `main` while the setting is 1; the go/no-go point flips it.
- AD-34 (Release 2): planning owns recurring events, planned events, and occurrences. An occurrence is computed from its event until it is changed, skipped, fulfilled, or missed, then stored; the first start under `RELEASE=2` records the flip instant, before which nothing is computed, stored, alerted, or counted; fulfilment is planning's post-write effect through the one matcher in the domain core, with two or more candidates sent to review; a job sets missed occurrences through `runWrite` with the version check; a subscription proposal is a recurring expense event in a proposed state, and a dismissal is remembered by description key.

**Access and the AI connection**

- AD-16: better-auth with its two-factor plugin and, from U2, `mcp()` with `cimd()` and the core JWT plugin; dynamic client registration off; `isMetadataDocumentUrlAllowed` admits exactly the two Claude client metadata documents; an explicit list of served better-auth paths; trusted-device skip off; trusted origins exactly the public origin. The host provisioning command and the TOTP recovery command both read secrets from an interactive prompt. Attempt counts are stored in the database.
- AD-17: a grants table owned by the connection module (issued, write lapse at 30 days, read lapse at 90 days, last use, revoked, with AD-7's state and version), re-checked on every tool call; access tokens live at most 1 hour; the grant row and the new connected client alert are written from the consent hook; one revoke command; the write limit is counted per grant per Bogotá clock hour and calendar day under a lock on the grant row; error codes `scope_missing` and `limit_reached`.
- AD-18: `/mcp` on `createMcpHandler` with `legacy: 'stateless'` until FR-50's recorded check shows all three apps connecting without it, validating Host and Origin, answering JSON, with the protected resource metadata. Tools are thin adapters in `lib/connection/tools/`: read tools named `get_` or `list_`, compute tools `compute_`, write tools a plain verb, read and compute tools annotated read-only; names, descriptions, and the one server instructions string are in English, and every string meant for the owner is in es-CO Spanish; owner-only commands are never tools; a client-chosen request id is unique per grant; statement text comes back in its own field marked as untrusted text, at most 500 code points, a longer one cut with a marker; a response holds at most 25.000 characters.
- AD-19: only `/mcp`, the OAuth discovery documents, the token endpoint, and `/health` are public, through Cloudflare Access Bypass applications; every other path sits behind the owner's Access login, and the app verifies the Access assertion on every non-Bypass path (the team domain and application audience live in the config module, and production refuses to start without them); the security headers go on every response; FR-64's source is the address Cloudflare reports.

**Contract and UI platform**

- AD-20: the nine contract files vendored verbatim in `app/cuatro-contracts/`, changed only as a whole folder in an explicit reviewed commit; `app/globals.css` imports `./cuatro-contracts/tailwind.css` first, and nothing else imports Tailwind. The adoption commit removes the old theme whole, sets `<html lang="es-CO">`, and excludes the old component and route trees from Tailwind's sources through one exclusion list shared with the local source test. Hand-fix lines 1 to 4 and the forced colors rules sit unlayered in `app/globals.css`; the `hover` variant is redefined to `(hover: hover) and (pointer: fine)`. A local test and a built-CSS scan enforce token roles only; F-2 reads each face's `FontFace` status and each woff2 response; the adoption story checks that the vendored faces carry tabular figures; `app/not-found.tsx`, `app/error.tsx`, and `app/global-error.tsx` render on the contract ground.
- AD-21: native primitives only: one shared client dialog component, details and summary disclosures, one shared field component with the page's one polite announcer, the server-rendered QR code SVG, and, in Release 2, the app's own server-rendered SVG charts. shadcn, Base UI, class-variance-authority, tailwind-merge, tw-animate-css, react-hook-form, `@hookform/resolvers`, input-otp, `@phosphor-icons/react`, and Storybook are deleted when the last screen using each goes, never upgraded; qrcode.react stays.
- AD-22: one shell component (the em-based media query and the container query at `{breakpoint.one}`, `scroll-padding-top` measured from the rendered sticky header into one app-prefixed root custom property), the same measurement in the menu dialog, the shared status-line, result-lines, and field-error announcer present and empty before their text arrives, and the two head metas (viewport and `color-scheme`).
- AD-23: any story that commits to a browser feature names the guide and its Baseline status.
- AD-24: the fixed strings live in `lib/core/strings`, keyed by name; screen addresses are the lowercase ASCII slugs of the Spanish screen names, replacing today's English routes.

**Packaging, deploy, data protection, and operations**

- AD-26: one `cuatro-finance` image with sha and rebuild date tags, published as a public GHCR package (the first CI story makes it public and the release record notes it); one host Compose project with five services (`app`, `worker`, `db`, `scratch-db`, `cloudflared`) on internal networks, with memory limits, a host swap file, and a `scratch-db` tmpfs; a development Compose file with Postgres alone on loopback, with Redis, Caddy, and `docker/` removed. Environments: development, CI, a local drill stack built from the production images with a fictional ledger, and production; `APP_ENV` marks each.
- AD-27: one GitHub Actions workflow on every push to `main`, with blocking gate jobs: typecheck; tests with coverage; lint failing on any warning beyond the five accepted ones; the clean-checkout frozen-lockfile install and build; the secret scan; integration tests against a Postgres service; the journey checks with the `otpauth` test authenticator and the scripted MCP client; the per-screen pass at 360 and 320 CSS px (the 80-character token fixture, the F-12 widths, hit-area sampling, axe, the focus walk); a second journey run under `RELEASE=2` once Release 2 code exists; and a build, attest, and push job that needs every gate. The deploy workflow refuses an ungated sha; every action is pinned to a full commit SHA; scheduled workflows re-enable themselves; the first CI story updates AGENTS.md's line on CI and adds the per-screen pass's local command to the pre-push list; the NFR-9 host script writes to `ops/release-record.md`.
- AD-28: deploys are pulled and gated by the host. A manual workflow moves the `production` image tag; a systemd timer polls it every 5 minutes and runs `ops/deploy.sh`, committed and installed on the host by the owner; the gate audits dependencies against the advisory record, checks `CONNECTION_ENABLED`, requires a manual restore check passed after the previous migration and an FR-63 drill pass before an `auth_` migration, verifies the image attestation, takes an on-demand backup, and runs migrations with a lock timeout; a failed migration stops the deploy with the previous digest serving; the rollback runbook names both exits; before launch, restore checks and drills run on the local drill stack, and the first deploy starts from an empty database.
- AD-29: the daily encrypted backup with its manifest, streamed to the B2 bucket with Object Lock and verified, reporting each copy's checksum and retention and never deleting; the R2 fallback only on the stated condition, and a stop for the owner's NFR-12 ruling if neither lock can be enabled; the Healthchecks.io ping after each verified upload; the monthly restore check and its on-demand manual run into `scratch-db`; the alert and the `/health` failure on a failed check, 35 days without a pass, or 26 hours without a verified backup; the hourly age check and the always-on Espacio de copias casi lleno alert; B2 Caps and Alerts at the free amounts; the restore runbook, the restore set held in the owner's password manager, and the restore-set check and host-loss drill recorded in `ops/drill-log.md`. Export is one CSV per record type from the export screen, each module registering its tables, through a guarded download route answering `no-store`, with the leading apostrophe rule documented in the README.
- AD-30: per-service env files; the config module with one strict schema per process (app, worker, provisioning command, deploy gate commands); production reads only the process environment; `.env.example` documents every variable with its held or minted mark; the credential table in `ops/`; a versioned auth secret list; `lib/crypto` kept, with FR-7's test covering the stored TOTP secret; the accounts command keeps only the last four digits of an account number.
- AD-31: `/health` with its five parts and the aggregate, and one UptimeRobot keyword monitor per part; the hourly self-check in the worker; the runner heartbeat read by readiness; failed jobs and failed sends shown in the app with their last success; one logger module, and no `console` call in `app/`, `components/`, `lib/`, or `worker/`; NFR-7's canary test in CI; log rotation; outbox email through Resend from a domain with SPF, DKIM, and DMARC.
- AD-32: the VPS with unattended security upgrades and a night reboot window; one nightly slot after the daily backup; the Dockerfile applying the distribution's security updates; a monthly rebuild workflow; a weekly Trivy scan of the app, `postgres`, and `cloudflared` images; an exact `cloudflared` pin with a scheduled check failing when the pinned release is more than 9 months old; the drill-log workflow; `minimumReleaseAge` of 10080 minutes in `pnpm-workspace.yaml`.

**Build order (AD-33).** The fix-first scope (all of section 5.1, the defect fixes inside FR-18, FR-20, FR-26, and FR-45, FR-23's if it applies, and deferred item 1's shared sign-in redirect task) comes before any new feature; FR-48's email channel and alert list land with FR-15; the unused testing-library packages leave before U1; U1 to U6 run in order, each followed by typecheck and tests; backups, a passing manual restore check, and a passing FR-63 drill come before U2; U2 comes before FR-50, FR-51, and any new sign-in method, on or after 2026-12-01, with zod 4.6.7 at U2 or before; every section 5.1 FR passes before the first deploy; crypto precision lands before crypto accounts; NFR-1's lint rule lands before the first money arithmetic; the write path and the guard come before any other story that writes; CI comes early; the adoption commit lands whole before any redesigned screen, and every Release 1 screen is on the contract by launch; the job runner comes before any job, the daily backup its first; the release setting comes before the first Release 2 code. The interleave: (1) floor; (2) skeleton; (3) redesign foundation; (4) packaging and data protection; (5) U2; (6) U3 to U6; (7) Release 1 features, then the local capture-loop check; (8) the host, then launch.

**Stack pins** (Stack): Node.js 24 (image `node:24-trixie-slim`), @types/node 24.19.2 (U5), @types/react and @types/react-dom on the newest 19.3.x past the 7-day hold (U5), pnpm 10.34.7 as pinned, TypeScript 5.9.3, next and eslint-config-next 16.4.6 exact (U1), react and react-dom 19.3.1 exact (U1), prisma, @prisma/client, and @prisma/adapter-pg ^7.10.1 (U4, never `@latest`), pg 8.20.0 as locked (U4's story may take 8.23.1), PostgreSQL 18 (image `postgres:18-trixie`) with `postgresql-client-18` in the image, better-auth 1.7.28 or later with @better-auth/mcp, @better-auth/cimd, @better-auth/oauth-provider, and @better-auth/core in lockstep (U2), @modelcontextprotocol/server 2.4.0 and @modelcontextprotocol/client 2.4.0 (`e2e/` only), MCP protocol revision 2026-07-28, zod 4.6.7 (with U2 or before), decimal.js 10.6.0, date-holidays 3.39.2, Tailwind CSS and @tailwindcss/postcss 4.2.2 as locked, the Cuatro design contract 2.0.0, qrcode.react 4.2.0, Vitest and @vitest/coverage-v8 4.1.12 and Vite 7.3.8 (U3), @playwright/test 1.65.1, @axe-core/playwright 4.14.x, otpauth 9.6.0, ESLint 9.39.4 as locked, gitleaks 8.30.1, cloudflared 2026.11.2, age 1.3.2, Trivy 0.76.2, Ubuntu 24.04 LTS on the host. Services: Cloudflare Tunnel and Access (Zero Trust Free), Backblaze B2 with Object Lock (Cloudflare R2 as fallback only), Resend, UptimeRobot, Healthchecks.io, GitHub Actions and GHCR, the datos.gov.co TRM dataset (keyless), and the CoinGecko Demo plan (attribution required). Not adopted: pg-boss, a chart library, a third-party error tracker, and any dependency automation that opens pull requests.

**Upgrade plan (addendum 4).** U0 is done (2026-11-26). The unused testing-library packages are removed before U1. U1: next and eslint-config-next to 16.4.6 exact, react and react-dom to 19.3.1. U2: better-auth to 1.7.28 with its MCP packages; the two-factor table gains three columns, so a migration is required, and the TOTP setup form's type changes; a backup, a passing manual restore check, and a passing FR-63 drill come first. U3: vitest 4.1.12 and vite 7.3.8 (shadcn and Storybook leave rather than upgrade, and zod moves with U2 or before). U4: prisma, @prisma/client, and @prisma/adapter-pg to ^7.10.1. U5: @types/node aligned with Node 24, and @types/react and @types/react-dom with React 19.3. U6: middleware renamed to proxy. Each step is followed by typecheck and tests. U7 stays deferred (ESLint 10, Vitest 5, Vite 8, TypeScript 6 or 7, Prisma 8, pnpm past 10, date-holidays 4.x), and the React Compiler waits until the two accepted form warnings are gone. A new version is adopted only after 7 days public, except a known advisory's named fix and any dependency version that release requires and the hold would otherwise refuse, after the owner's review (NFR-6).

**Deferred maintenance items (addendum 5).** 1: the five accepted lint warnings (two on existing forms, three on post-sign-in redirects) go when their code is patched or replaced, and the redirect in shared sign-in client code is a task of its own, accepted against the UJ-1 and UJ-2 checks. 2: the clean-checkout frozen-lockfile install and build is FR-16 and FR-17. 3: the unused testing-library packages are removed before U1. 4: the README is brought in line with the repository and documents every check run before a push, lint included. 5: the Prisma CLI, the seed, and Next.js read the same env files with the same precedence, scheduled with item 4 and with FR-2's provisioning path, and the deploy's env source is decided in the same change (production reads only the process environment, AD-30). 6: the money arithmetic lint rule extension is NFR-1. 7: bounded page size is FR-9. 8: the package version is aligned with the CHANGELOG's latest release, whose existing entries stay as written unless the repository's Security rule (AGENTS.md) requires a line reworded as behavior. 9: resolved.

**Testing (addendum 3.7 and Consistency Conventions, Tests).** Vitest unit tests in `__tests__/` beside the code for the money layer, installment schedules, the payoff comparison, the payment plan, payment scenarios, the forecast, categorization, subscription detection (once it starts), parsers, transfer matching, and UVR if it applies, with the money math checked against fixtures computed outside the code (NFR-10). Integration tests named `*.int.test.ts` for auth, import, alerts, every write tool, and every API route, run where a database is present, a 5.000-row import confirmation among them. One Playwright end-to-end check per journey in `e2e/` with the `otpauth` test authenticator, sending each Claude step as its tool calls through the scripted MCP client and asserting tool responses and stored state, never Claude's wording; Claude's own steps are FR-50's recorded manual check. FR-19's contract test per money-returning tool. A regression test for every fix. Fictional fixtures only.

**Data sources (addendum 3.4).** TRM from the government open-data portal's TRM dataset (keyless), resolved by each rate's validity range; UVR, only if FR-23 applies, from the central bank's documented web service with a last-known-value fallback; crypto prices from CoinGecko in USD, converted at the TRM, with a dated manual price as backup and the source credited beside every fetched crypto price; Colombian holidays from `date-holidays` plus the owner's overrides; every fetched value checked before it is stored, and past TRMs fetched on demand.

**Consistency Conventions.** English identifiers and comments, kebab-case `lib` files, new components at `components/<group>/<Name>.tsx`; Prisma models in PascalCase, domain fields in snake_case, money ending `_centavos`, dates `_date`, instants `_at`, enum values upper snake case, and the domain account model never named `Account`; `cuid()` ids; amounts as text on the way in and exact decimal strings with their currency on the way out, never a bigint as a JSON number; error codes per AD-6; mutation only through `runWrite`; provenance on every FR-65 input; one strict config schema per process with `APP_ENV`; the one guard first in every entry point; logging through AD-31 only; token roles only in styling; runbooks in `ops/` as numbered commands with expected results (restore, TOTP recovery, deploy, rollback and failed migration, host rebuild, taking the AI connection offline, credential rotation, disk full, console access while the tunnel is down, return after an absence), plus the drill log, the credential table, the recovery recipient's public key, the NFR-9 script, and the release record.

**What no story builds yet (Deferred).** FR-23 waits on Open Question 1; statement parsers are built only for the formats the owner's git-excluded note names (Open Question 4); A-5 and A-11 stay the defaults until the import epic revisits them (Open Question 3); passkeys, the phone surface, and the `theme-color` meta wait for the phone surface; the returning demo and MCP Apps widgets wait for the demo; U7 majors and the React Compiler; point-in-time recovery; a cache for computed history (revisit per AD-9); removing the MCP legacy mode (when FR-50's recorded check allows); the spine's Deferred items on request bounds and on coalescing alert email (revisit on their stated triggers). Decisions the spine hands to a named story are carried in that story's criteria.

### UX Design Requirements

From the UX design contract: DESIGN.md owns visual identity and every component's visual spec; EXPERIENCE.md owns the IA, behavior, states, interactions, accessibility, and journeys, and wins on conflict with any mock (EXPERIENCE.md, opening). Each item names its owning section, which the stories cite with these ids. The mocks in `mockups/` are references only; the Configuración and Alertas mocks predate the 2026-11-29 rulings on export, re-authentication, and the three new alert types, so the spines win there.

- UX-DR1: Contract adoption as a Satellite (DESIGN.md, Contract duties and Colors; EXPERIENCE.md, Foundation; FR-58, AD-20). The Cuatro design contract 2.0.0 vendored unchanged (nine files, fonts and licence texts included) in `app/cuatro-contracts/`; `var(--token-*)` roles only, never a hex, a `--c-*` palette value, a colour with alpha, or a literal 44px; dark only, with `color-scheme: dark` on the root and `<meta name="color-scheme" content="dark">` in the head; the three contract faces only (Bricolage Grotesque, Geist, Geist Mono) with widths set through `font-stretch`; motion from the contract's tokens; hand-fix lines 1 to 4 (color-scheme dark, `::selection`, the focus ring never transitioned, radius 0 on form controls at rest and focused); the forced colors rules and the hover gating in the app's own CSS; the only literals are DESIGN.md's Recorded departures, each beside a comment naming its row.
- UX-DR2: The floor checks F-1 to F-12 on every screen a release ships (DESIGN.md, Contract duties; EXPERIENCE.md, Verification). F-2: every `FontFace` of the three families loaded and each woff2 answering 200, read on a shell screen; F-3: each stroke rule against its token; F-4: no control filled, none moving under the pointer; F-5: radius 0 on every control, container, and field, at rest and while focused; F-6: no transition naming `all`, `outline`, or `outline-color`; F-7: no shadow or gradient in the built CSS; F-8: no accent `background`, `background-color`, or `fill` at any state, `::selection` alone excepted; F-9: the greyscale ruling's structural states; F-10: every interactive element at `{spacing.tap}` on both axes, measured in a browser; F-11: `color-scheme: dark` and the `::selection` pair; F-12: no horizontal page scroll, read at viewports of 359, 390, 759, and 761 CSS px and at content-column widths of 759 and 761. A recorded departure reads as a pass beside the check it touches.
- UX-DR3: Meaning without hue (DESIGN.md, Colors, Meaning without hue, the greyscale check, Forced colors; EXPERIENCE.md, Accessibility Floor; FR-59). Sign, words, position, and structure carry every meaning; the accent is a highlighter (strokes, underlines, the 4px square dot, a chart's focal series), never a fill; states read by border structure (dashed, solid, the accent dot with its visually hidden phrase requiere atención); every screen passes the greyscale check with the words masked, and under forced colors still shows the focus ring, the current page, every state, and every chart and meter mark, each meaning-bearing mark drawn as a border, outline, stroke, or text.
- UX-DR4: Typography and glyphs (DESIGN.md, Typography). Tabular figures on every number, verified on the vendored faces; the true minus U+2212 and an explicit plus; at most one display line per page, for the headline figure, capped by its column so a nine-digit figure stays on one line at 360 CSS px with text at 200 percent and a longer one breaks only after a thousands dot; heading levels and mono labels uppercased by the stylesheet while stored text and mono data keep their case; no dash as punctuation in any UI string (a comma, a colon, a middle dot, or parentheses instead).
- UX-DR5: Layout and spacing (DESIGN.md, Layout & Spacing; EXPERIENCE.md, Foundation). One breakpoint, `{breakpoint.one}`, authored as 47.5em: the shell on an em-based media query and rows on a container query at the same value; screens authored at 360 CSS px and expanded upward, accepted on desktop at 1440 by 900; rows on hairline separators, never cards or a box around a list; long text wraps in `minmax(0, 1fr)` columns, stored and typed text with `overflow-wrap: anywhere`; no global overflow clip; the contract's steps for every length and layer; `{spacing.sidebar}` and `{spacing.content-max}` as the app's own widths.
- UX-DR6: Elevation, strokes, shapes, and motion (DESIGN.md, Elevation & Depth, Strokes, Shapes, Brand & Style; EXPERIENCE.md, Interaction Primitives, Motion). No shadow, gradient, or opacity for state; each stroke role from its token; square shapes; only transform, opacity, and a control's `border-color` on hover animate, the last at `{motion.dur-micro}` with `{motion.ease-toggle}`; nothing animates on load; the focus ring never animates; every duration collapses under `prefers-reduced-motion: reduce`.
- UX-DR7: Shell and navigation components (DESIGN.md and EXPERIENCE.md, Components and Component Patterns, Shell and navigation; AD-22). app-header (sticky, never hides; the wordmark left and Salir alone on the right; the wordmark only on Iniciar sesión, the wordmark and Salir on Autorizar acceso, the wordmark and Menú under the breakpoint); wordmark (a link to Resumen when signed in, plain text when signed out); sidebar-nav (sticky beside the content, every destination of the current release in its named groups, a nav landmark of plain links with no menu roles); nav-link (at least `{spacing.tap}` tall, the current page's emphasis underline with `aria-current="page"`, the parent's link with `aria-current="true"` on a detail screen, Por revisar's count inside its accessible name); group-label; menu-dialog (a native modal named Menú, Cerrar first and focused, on the dynamic viewport, overscroll contained, Escape returning focus to Menú, no light dismiss); skip-link (Saltar al contenido, the first tab stop on every screen).
- UX-DR8: Page structure (Component Patterns, Page structure). page-title (the one h1); headline-figure (at most one per page, on Resumen); section-heading (levels never skip, an empty section omitted with its heading, a step's heading taking focus when the step changes).
- UX-DR9: Money and state components (Component Patterns, Money and state). amount (signed and formatted by Money display, code and figure joined by a no-break space); freshness-label (the rate or price date after every converted value, with the provisional, manual, and desactualizado states); status-mark (the state vocabularies); count.
- UX-DR10: Data components (Component Patterns, Data). data-table (restacking below a `{breakpoint.one}` container into stacked-row with every cell's column name exposed, a row header per row and a name per table, sticky column headers under the scroll padding, the whole row its target when it holds one link, the wide row's raised ground on hover as a recorded departure); stacked-row; list-row; filter-form (a GET form keeping the address in step, Enter submitting); result-line (one `role="status"` element present and empty before its text); pagination (Anterior and Siguiente with the position in words, 50 per page, no infinite scroll, no page size control); category-summary.
- UX-DR11: Controls and forms (Component Patterns, Controls and forms; Interaction Primitives, Forms). control (boxed, unfilled, square, worded, a busy look on submit, one activation); chooser; text-link (the tap floor, a follow-up standing apart from its sentence); field (a visible label above, hints above linked through `aria-describedby`, errors after interaction through `:user-invalid`, one polite announcer per page, the value kept after an error); select (the platform's own arrow kept); checkbox; radio; disclosure (details and summary); drop-zone (the native file input behind it, Elegir archivo its single pointer alternative); otp-field (one input with `autocomplete="one-time-code"`, paste accepted, never split into boxes); code-list; qr-code (server-rendered SVG on its light field, the setup key below it). The field kinds: amounts, rates, and quantities as `type="text"` with `inputmode="decimal"`, parsed under R-13 on commit and never formatted while typing; dates as text accepting dd/mm/aaaa, aaaa-mm-dd, hoy, and ayer; the masked account number as numeric text keeping only the last four digits; rule text and the feed's text filter with autocorrect, autocapitalize, and spellcheck off; filter fields with `enterkeyhint="search"`; notes as a textarea; field text at 16px under a coarse pointer, zoom never locked.
- UX-DR12: Feedback (Component Patterns, Feedback). status-line (each result where it happened, with its Deshacer link); notice; confirm-dialog (a native modal with no dimmed backdrop and no light dismiss, named by its question and described by its consequence line); the idle warning (two minutes before the idle end, the time in words with no countdown, Seguir conectado first and focused, Escape acting as Seguir conectado, able to open over another dialog); empty-line; loading-line (Cargando only where something genuinely waits); error-page (a heading, one line, and the header's exits on the contract ground, the same for a missing record and one that is not the owner's).
- UX-DR13: Domain composites (Component Patterns and Components, Domain composites). account-row, debt-summary, net-worth-sum (Activos, Deudas, and Patrimonio neto written out as a sum), review-item, preview-group, mapping-form, statement-entry, undo-preview, log-entry, client-row, consent-panel, alert-row.
- UX-DR14: Release 2 components (Component Patterns and Components, Release 2; Interaction Primitives, Charts; AD-21). meter, line-chart, small-multiples, ranked-bars, paired-columns, confidence-strip, chart-table, plan-line, scenario-form. Charts are the app's own server-rendered SVG with one small client script each: one readout moved by hover, tap, and arrow keys, never covering the focused point, `aria-hidden`, closed by Escape; Ver como tabla opens the chart-table holding every value; a chart's focus stop takes role application, named by its headline sentence; chart text keeps its token's size at every width.
- UX-DR15: Information architecture (EXPERIENCE.md, Information Architecture; AD-24; FR-60). Twenty screens: Release 1 ships fourteen and Release 2 adds six. The sidebar-nav groups, in order: Día a día (Resumen, Por revisar with its count, Movimientos, Cuentas, Importar, Alertas); Planear (Release 2: Presupuestos, Metas, Deudas, Recurrentes, Proyección, Informe de gastos; in Release 1 the group and its label do not render); Control (Categorías y reglas, Conexiones y registro, Configuración). Detail screens: Cuenta under Cuentas, Movimiento under Movimientos (Nuevo movimiento is part of Movimientos), Deshacer under Conexiones y registro. Iniciar sesión and Autorizar acceso carry no nav. The root address goes to Resumen when signed in and to Iniciar sesión when signed out. The h1 reads the IA name, except the account's name on Cuenta, the stored description on Movimiento, and Deshacer; the document title is the h1 followed by " · Cuatro Finance". Addresses are the lowercase ASCII slugs of the Spanish names.
- UX-DR16: State Patterns, Global rules (twelve). Confirmations only where the PRD names a warning or a choice, or where undo cannot restore; every result in a status-line and in the data; loading only where something waits; an empty list shows an empty-line, an empty section is omitted, and an absent value renders no slot (never a dash, N/A, or an invented zero); errors per field, status-line, and error-page, and a failed save says nothing changed; stale and freshness words and structures; provisional totals; what a total leaves out; the write rules' states (refused as changed, already done, waiting with who and when, relisted, kept by its word when archived, merged, or revoked, paged at 50 with the full count); session ended (the idle warning; signing in again returns to the same address; after Salir, Back, a restored tab, and every other tab show Iniciar sesión; Cloudflare's Access login first when that session also ended, a posted form keeping what was typed); not found; attempts refused for 15 minutes with a notice.
- UX-DR17: State vocabularies (eleven, State Patterns). Rate or price freshness; current through (Al día hasta, and past the limit hace más de with the accent dot); budget meter (Cerca del límite, Excedido por); transaction (Anulado, struck through, shown only when the status filter shows voided transactions); account and category (Archivada, in an Archivadas group at the end); reconciliation (Por confirmar, Diferencia abierta, Conciliada, Sin conciliar); goal (Fuera de camino, En camino, Alcanzada, No alcanzada); occurrence (No cumplida, Pendiente, Cumplida, Omitida); review item (its type in words); alert (its type in words, Envío fallido); job (Fallido, otherwise its last success time). Each word with the mark the vocabulary gives it.
- UX-DR18: The Surface walk (State Patterns, Surface walk). Every screen renders every state the walk lists for it, by name: the shell (3 rows), Iniciar sesión (9), Autorizar acceso (6), Resumen (11), Cuentas (10), Cuenta (19), Movimientos (9), Movimiento (13), Importar (15), Por revisar (11), Alertas (4), Categorías y reglas (6), Conexiones y registro (8), Deshacer (9), Configuración (14), Presupuestos (6), Metas (6), Deudas (5), Recurrentes (5), Proyección (4), Informe de gastos (2), the error page (1), the root address (1). Each UI story lists its screen's states.
- UX-DR19: Interaction Primitives. No gesture ever required, the drop-zone the one drag with Elegir archivo its alternative, and no slider, swipe, long-press, drag to reorder, or hover-only affordance; every hover style under `(hover: hover) and (pointer: fine)`; the browser's own pull to refresh kept; Tab order in DOM order with no positive tabindex; Enter or Space activates, Enter submits from a single-line field; no keyboard shortcuts; the update model (focus on the outcome line after a new page, `role="status"` after an in-place update, every status-line and result-line present and empty beforehand, the address in step, Importar's category change saved in place); the focus rules (the ring, focus never hidden under the sticky header, containment only inside native modal dialogs, return to the opener, staying on a control that stays, moving to the next item or the result-line, the first invalid field after a failed submit); the write rules A6 to A9, A11, and A12 on every screen that writes (check again at submit, one-use submissions, staged work with who and when, archived, merged, and revoked records, picker options carrying type and masked number, what a total leaves out, lists paged at 50 with their full count); Escape's uses; targets of at least `{spacing.tap}`, whole-row targets, no shift under the pointer; three native modal dialog kinds, no light dismiss, one at a time except the idle warning.
- UX-DR20: Money display (EXPERIENCE.md, Money display). es-CO separators; COP with no decimals, USD with two, crypto at its asset's precision, UVR at 6 decimals with its label; the code on every amount, never a bare "$", a crypto asset's code first; a four-digit COP amount as 1.234 and no stray ",00"; tabular figures, right aligned; code and figure joined by a no-break space, the sign attached to the code; the sign rule (minus for money leaving an asset or added to a debt, plus for money arriving or debt paid down) with both signs always printed; a liability's rows never signed from the debt's side; debt by position and words (Activos and Deudas, Saldo, Deuda with a positive figure, Saldo a favor, Sobregiro); net worth as a written sum; totals and forecasts unsigned at zero or above; Transferencia rows naming the other account, a cross-currency spread as an informational line; display rounding per NFR-1; an EA rate with its monthly equivalent to 2 decimals (24,0 % EA beside 1,81 %); dates as dd/mm/aaaa and 24-hour Bogotá times; amount bounds; a refused value keeping the typed text with its refusal beside it; R-13's table as the owner sees it.
- UX-DR21: Provenance, confirmation, and undo (EXPERIENCE.md, Provenance, confirmation, and undo). Every transaction shows its source (Manual, the connected client's display name, or Importación), and the Fuente filter offers Claude for every connected client at once; FR-65 provenance on every listed input, with Registrada por Claude and an in-place Confirmar on a Claude-entered cuota purchase or rule; Por confirmar items for Claude-entered account terms, statement entries, opening balances, starting debts, and adjustments, confirmed only by the owner, each showing the value in force; every Deshacer link opens that write's Deshacer page, which previews every record it will change and is its own confirmation; undo refusals name their cause; the range undo from a client's row over whole Bogotá days; and every confirmation in its place: revoking a client, deleting an account, voiding a transaction a matched row cleared, undoing a void that has a likely duplicate, undoing an import match, a write that changes a reconciled statement's cleared balance, the range undo, a likely duplicate or an early date at manual entry, and regenerating backup codes or moving TOTP.
- UX-DR22: The Accessibility Floor (EXPERIENCE.md, Accessibility Floor; NFR-3). WCAG 2.2 AA in full for every component the app builds, plus the contract floor; 2.4.11 (scroll padding measured from the rendered sticky header and sticky column headers, modal dialogs only); 2.5.7 (the drop-zone's alternative, typed scenario amounts); 2.5.8 (every target 44 by 44 CSS px, measured in a browser); 3.2.6 (no help mechanism in the MVP; a later one takes a fixed header slot before Salir); 3.3.7 (saved column mappings, filters in the address, preview category changes saved at once, a rule prefilled from its transaction, values kept after an error); 3.3.8 (paste and password managers on the password and code fields, autocomplete username, current-password with Mostrar, one-time-code in a single field, the setup key below the QR code); 2.2.1 (the idle warning's extend, the 24-hour end's exception); Label in Name by construction; the only marks (the 4px dot, the signs, the middle dot); spoken signs checked in the recorded pass, with a hidden menos or más beside an `aria-hidden` sign if a voice drops it; text at 200 percent at 360 CSS px with nothing lost; reflow at 320 and text spacing; headings and dialog names; tables keeping their semantics when stacked; announcements through `role="status"` and one polite field-error announcer; exposed choice state (`aria-pressed`, `aria-current`, `aria-expanded`); dark only; `lang="es-CO"` and a document title on every page, error pages included.
- UX-DR23: Responsive and platform (EXPERIENCE.md, Responsive & Platform). The 360 floor, reflow at 320, the one breakpoint, desktop acceptance at 1440 by 900; the viewport meta; the menu-dialog on the dynamic viewport; 16px field text under a coarse pointer with zoom never locked; the native file input naming the formats Open Question 4's note gives; landscape with the keyboard open; Release 2 charts at narrow widths; no phone surface, PWA install, push notification, offline mode, or `theme-color` meta in the MVP.
- UX-DR24: Voice, tone, and strings (EXPERIENCE.md, Voice and Tone, Fixed strings, Screen strings; FR-62, AD-24). Spanish UI with Colombian financial terms under the Voice and Tone rules; every fixed and screen string, as the two tables give them, served from `lib/core/strings` by name; refusal reasons, the provenance line, and echoed entries in es-CO Spanish.
- UX-DR25: Release gating (EXPERIENCE.md, Release gating). Per screen, what Release 1 ships and what Release 2 adds, as its table states; in Release 1 no link to a Release 2 screen and no Release 2 section rendered empty, disabled, or announced, and the same for FR-42's gated parts and FR-23's UVR fields if Open Question 1 resolves no; replacing a fix-first screen with its redesigned version counts as fix-first work and pulls FR-58's adoption forward for that screen.
- UX-DR26: Verification (EXPERIENCE.md, Verification). Per release: the FR-58 manual pass per screen with its seven checks (keyboard; 360; greyscale with the words masked; reduced motion forced; 200 percent text at 360; forced colors; a real phone on Safari on iOS and Chrome on Android); WCAG 2.2 AA in full, with an automated rule engine run on every screen inside the journey checks and each component operated in the manual pass; F-1 to F-12 on every screen; the automated 360 and 320 check per screen under mobile emulation with an 80-character token fixture, before every push and in the continuous checks; desktop acceptance at 1440 by 900; Lighthouse on Resumen and Movimientos; the journey checks; the es-CO output checks; text spacing; signs spoken.
- UX-DR27: Anti-patterns (EXPERIENCE.md, Inspiration & Anti-patterns; DESIGN.md, Do's and Don'ts). No toast, spinner, skeleton, or progress bar; no icon, emoji, chevron, or arrow (a select keeps the platform's own); no card, shadow, or box around a list; no colour on an amount, a category, a state, or a series identity; no debt shown as a negative balance and no hyphen as the minus; no second breakpoint or px threshold; no truncation or ellipsis; no Suite Switcher, ecosystem link, or footer; no dimmed backdrop.
- UX-DR28: The screens (EXPERIENCE.md, Screens). Each screen's content in the order its section lists it, with its components, actions, strings, and states: Release 1: Iniciar sesión, Autorizar acceso, Resumen, Cuentas, Cuenta, Movimientos (with Nuevo movimiento and Por categoría), Movimiento, Importar, Por revisar, Alertas, Categorías y reglas, Conexiones y registro, Deshacer, Configuración; Release 2: Presupuestos, Metas, Deudas, Recurrentes, Proyección, Informe de gastos, plus the Release 2 additions on Resumen, Cuentas, Cuenta, Movimiento, Por revisar, Alertas, Deshacer, and Configuración.

### FR Coverage Map

Where an FR spans epics, each epic takes the consequences named beside it. Every epic that adds records also registers them for FR-15's export, and every domain epic adds the read and write tools for its records (FR-52, FR-54).

- FR-1: Epic 3 (sign-in and TOTP screens); Epic 5 (kept working through U2)
- FR-2: Epic 2 (one account, no sign-up, the guard, the provisioning command); Epic 7 (a grant on every tool call)
- FR-3: Epic 2 (an ended session loads nothing); Epic 3 (Salir on every screen)
- FR-4: Epic 2
- FR-5: Epic 2
- FR-6: Epic 2 (credentials, the secret scan); Epic 4 (private services)
- FR-7: Epic 2
- FR-8: Epic 1 (U1); Epic 5 (U2 to U6); Epic 7 (current MCP packages); Epic 13 (the advisory rule on every deploy)
- FR-9: Epic 2
- FR-10: Epic 2
- FR-11: Epic 3
- FR-12: Epic 3; Epic 16 (archived accounts left out of the forecast and the payment plan)
- FR-13: Epic 3
- FR-14: Epic 2 (the README brought in line); Epic 3 (the README's sign-in and TOTP setup steps); Epic 4 (the README's backup code and TOTP move steps); OT-12 after Epic 12 (the recorded check)
- FR-15: Epic 4; each later epic registers its records
- FR-16: Epic 2 (refusing to start without its public address); Epic 4 (one deployment unit from a clean checkout); Epic 13 (the host and the first deploy)
- FR-17: Epic 2
- FR-18: Epic 2 (terms on the account); Epic 3 (the account fields, the masked number keeping only the last four digits (NFR-7), opening values set once, balance and debt); Epic 10 (the rest)
- FR-19: Epic 2 (the money layer ratified); Epic 7 (the contract test)
- FR-20: Epic 2 (currency and locked rate columns); Epic 3 (totals in COP with rate dates); Epic 6 (locked rates, validated fetches, rates pending); Epic 10 (out-of-band values, manual TRM, re-lock items)
- FR-21: Epic 10 (crypto precision in Epic 2)
- FR-22: Epic 10
- FR-23: Epic 6, gated on Open Question 1 (OT-8)
- FR-24: Epic 11
- FR-25: Epic 11
- FR-26: Epic 2 (two sides by structure); Epic 6 (fix-first transfers); Epic 11 (rule-marked candidates, generated sides); Epic 12 (rows linking as transfer sides)
- FR-27: Epic 12
- FR-28: Epic 12
- FR-29: Epic 12 (Release 1); Epic 19 (the statement expected alert)
- FR-30: Epic 9; Epic 15 (a merge sums budgets)
- FR-31: Epic 9
- FR-32: Epic 9 (the queue and its first item types); Epics 10, 11, 12 (their item types); Epic 14 (occurrence items); Epic 20 (price changes)
- FR-33: Epic 15
- FR-34: Epic 15
- FR-35: Epic 17
- FR-36: Epic 10 (Release 1 record keeping); Epic 12 (cuota rows); Epic 16 (the rest)
- FR-37: Epic 10 (Release 1 record keeping and splits); Epic 16 (the rest)
- FR-38: Epic 16
- FR-39: Epic 16
- FR-40: Epic 16
- FR-41: Epic 14
- FR-42: Epic 14 (the parts that need no detection); Epic 20 (detection, gated)
- FR-43: Epic 14
- FR-44: Epic 16
- FR-45: Epic 3 (landing, empty pointer, net worth); Epic 9 (review count); Epic 10 (debt summary, crypto price date); Epic 12 (current through dates, statement minimums); Epic 15 (budget status); Epic 16 (lowest forecast balance)
- FR-46: Epic 18
- FR-47: Epic 18
- FR-48: Epic 4 (channel, alert list, failed backup or restore check, backup storage nearly full, repeated failed attempts, access recovery from the server); Epic 7 (new connected client, connection revoked for security, write limit reached, daily Claude write counts); Epic 10 (payment due); Epic 15 (budget); Epic 19 (statement expected, the per-type setting)
- FR-49: Epic 19
- FR-50: Epic 7; Epic 13 (the recorded check per app)
- FR-51: Epic 7
- FR-52: Epic 7 (first read tools); each domain epic; Epic 12 (the metrics tool); Release 2 epics for their records
- FR-53: Epic 11 (spending by category, its current through check at the default limit); Epic 12 (the limit's setting); Epic 16 (payment plan, payoff comparison, scenarios, forecast); Epic 17 (goal plan)
- FR-54: Epic 7 (scopes, the write limit, deletion as a void); each domain epic; Release 2 epics for their records
- FR-55: Epic 2 (every write audited); Epic 7 (every tool call logged); Epic 8 (undo, range undo, the audit log); named inverses in their epics
- FR-56: Epic 11
- FR-57: Epic 7
- FR-58: Epic 3
- FR-59: Epic 3
- FR-60: Epic 3 and every Release 1 UI epic; Release 2 epics for their screens
- FR-61: Epic 3 and every UI epic
- FR-62: Epic 3 and every UI epic
- FR-63: Epic 4; Epic 7 (the host commands end every grant)
- FR-64: Epic 2 (counting); Epic 3 (the notice); Epic 4 (the always-on alert); Epic 7 (authorization attempts)
- FR-65: Epic 9 (provenance and owner confirmation); Epic 10 (terms, opening values, adjustments, cuota purchases); Epic 12 (statement entries)

**NFR coverage.** NFR-1: Epic 2 and every money story. NFR-2: Epics 2 and 3. NFR-3: Epic 3 and every UI story. NFR-4: Epics 2 and 3. NFR-5: Epic 7. NFR-6: Epics 1, 5, and 13. NFR-7: Epics 2, 4, and 7. NFR-8: Epics 3, 6, and 10. NFR-9: Epics 11 and 13, and OT-18. NFR-10: Epic 2 and every story. NFR-11: Epics 4, 7, and 13. NFR-12: Epics 4 and 13. NFR-13: Epic 13.

### Story Coverage Map

Every FR and NFR, with the stories whose criteria or sources cite it (generated from the stories below; owner tasks are listed in the Epic List).

- FR-1: 3.5, 4.10, 5.1
- FR-2: 2.7, 2.14, 3.5, 4.5, 7.1, 7.4
- FR-3: 2.7, 3.3, 3.4, 7.1
- FR-4: 2.8, 2.9, 3.4, 3.9, 11.1
- FR-5: 2.5, 2.8, 3.7, 3.9
- FR-6: 2.1, 2.13, 4.3
- FR-7: 2.13
- FR-8: 1.2, 3.5, 5.1, 7.1, 13.2
- FR-9: 2.9, 3.8, 9.3
- FR-10: 2.9, 3.8, 11.4
- FR-11: 2.3, 3.8, 6.3, 10.5
- FR-12: 3.7, 3.9, 6.4, 7.6, 8.1, 10.9, 12.1, 16.4, 16.5
- FR-13: 3.10
- FR-14: 2.14, 3.5, 4.10, 5.1
- FR-15: 4.4, 4.6, 4.7, 4.8, 4.9, 5.1, 13.2
- FR-16: 2.13, 4.2, 4.3, 13.1, 13.2
- FR-17: 2.1
- FR-18: 2.5, 3.7, 3.8, 3.9, 10.1, 10.4, 10.6, 10.7, 10.8, 11.6, 12.5, 12.6, 14.2
- FR-19: 2.4, 7.3, 7.6, 10.1, 10.7, 11.7, 16.11, 17.4, 18.1
- FR-20: 2.5, 2.6, 3.7, 3.8, 3.10, 6.1, 6.2, 7.6, 10.2, 10.3, 11.1, 11.6
- FR-21: 10.1, 10.2
- FR-22: 10.4, 10.11
- FR-23: 6.4
- FR-24: 11.4, 11.5, 18.2
- FR-25: 11.2, 11.3, 11.7, 12.4, 12.6, 12.8
- FR-26: 2.5, 6.3, 9.2, 10.6, 11.1, 11.6, 12.2, 12.3, 12.4
- FR-27: 12.1, 12.3, 12.9
- FR-28: 12.2, 12.3, 12.4, 12.8, 12.9
- FR-29: 8.2, 10.8, 12.5, 12.6, 12.7, 12.9, 13.5, 19.1
- FR-30: 8.1, 9.1, 9.2, 9.5, 11.5, 15.1
- FR-31: 9.2, 9.3, 9.5, 11.1, 11.2, 11.6, 12.3, 12.6
- FR-32: 9.3, 9.4, 9.5, 10.3, 10.6, 12.4, 12.6, 12.7, 14.4, 16.3, 20.1, 20.2
- FR-33: 15.1, 15.3, 15.5
- FR-34: 15.2, 15.5
- FR-35: 14.2, 16.4, 16.9, 17.1, 17.2, 17.3, 17.4
- FR-36: 2.3, 10.4, 10.5, 10.7, 10.9, 10.10, 11.2, 11.5, 12.2, 12.3, 12.5, 14.2, 15.1, 16.1, 16.2, 16.6, 16.7, 18.2
- FR-37: 2.3, 6.3, 10.6, 10.7, 10.9, 10.10, 14.1, 14.2, 14.3, 16.3, 16.6
- FR-38: 16.7
- FR-39: 16.4, 16.5, 16.6, 16.9, 16.11
- FR-40: 16.8
- FR-41: 2.3, 10.10, 14.2, 14.3, 14.4, 14.5, 14.6, 14.8, 16.4, 16.5, 16.8, 16.9, 17.2, 17.3, 20.2
- FR-42: 14.6, 14.8, 20.1, 20.2, 20.3
- FR-43: 14.7, 14.8, 16.4, 16.5, 16.8, 16.9, 17.3
- FR-44: 16.4, 16.5, 16.8, 16.9, 16.10, 17.3
- FR-45: 3.7, 3.10, 7.6, 9.3, 10.2, 10.9, 12.5, 12.7, 15.4, 16.10
- FR-46: 18.1
- FR-47: 18.2
- FR-48: 4.5, 4.6, 4.7, 4.11, 7.1, 7.4, 7.6, 8.3, 10.10, 14.3, 15.3, 16.5, 19.1, 19.2
- FR-49: 19.3
- FR-50: 7.3, 7.8
- FR-51: 7.1, 7.2, 7.5, 8.4
- FR-52: 7.3, 7.6, 9.5, 10.7, 11.7, 12.10, 14.8, 15.5, 16.11, 17.4, 18.1
- FR-53: 11.7, 12.7, 16.11, 17.4
- FR-54: 7.4, 7.5, 9.5, 10.7, 11.6, 11.7, 12.9, 14.7, 14.8, 15.5, 16.6, 16.8, 16.11, 17.2, 17.3, 17.4, 19.2, 20.3
- FR-55: 2.8, 3.9, 7.3, 8.1, 8.2, 8.3, 8.4, 9.1, 9.2, 9.3, 9.4, 9.5, 10.3, 10.5, 11.1, 11.2, 11.3, 11.4, 11.6, 12.4, 12.6, 12.7, 12.8, 14.3, 14.4, 17.2
- FR-56: 3.8, 11.6
- FR-57: 7.3, 9.5, 10.7, 11.6, 11.7, 12.9, 14.8, 15.5, 15.6, 16.11, 17.4, 20.3
- FR-58: 3.1, 3.2
- FR-59: 3.1, 3.2, 9.1
- FR-60: 3.3, 3.10, 4.5, 4.7, 7.5, 9.1, 12.1, 14.1, 14.2, 15.1, 16.6, 16.9, 17.1, 18.2
- FR-61: 3.2, 3.3
- FR-62: 3.1, 3.3
- FR-63: 4.5, 4.10, 4.11, 5.1, 7.1, 13.2, 13.4
- FR-64: 2.10, 3.5, 4.5, 7.2
- FR-65: 2.5, 8.1, 9.4, 9.5, 10.1, 10.4, 10.5, 10.6, 10.7, 10.8, 11.7, 12.5, 12.9, 16.11

- NFR-1: 2.2, 2.4, 6.2, 10.1, 16.1, 16.4, 17.3
- NFR-2: 2.3, 2.4, 4.1
- NFR-3: 3.1, 3.2, 3.3, 3.5, 3.8, 4.10, 12.1
- NFR-4: 2.7, 3.4, 3.5
- NFR-5: 7.1, 7.2, 7.4, 7.5, 13.5
- NFR-6: 1.2, 1.3, 5.1, 5.2, 5.3, 13.2, 13.3, 13.4
- NFR-7: 2.11, 3.7, 4.5, 7.3, 7.6, 8.3, 10.10, 12.10, 15.3, 19.1, 19.3
- NFR-8: 3.7, 3.10, 6.1, 6.2, 7.6, 10.2, 17.1, 17.3, 18.1
- NFR-9: 7.6, 11.4, 13.6, 18.1
- NFR-10: 1.1, 1.2, 2.1, 2.3, 2.4, 2.14, 3.2, 3.5, 3.6, 5.1, 5.2, 5.3, 5.4, 5.5, 6.2, 7.8, 10.1, 10.4, 10.11, 11.8, 12.1, 12.2, 12.10, 12.11, 15.1, 15.2, 15.6, 15.7, 16.1, 16.2, 16.3, 16.4, 16.5, 16.7, 16.8, 16.12, 17.3, 17.5, 18.2, 20.1
- NFR-11: 4.1, 4.4, 4.5, 4.6, 4.7, 6.1, 7.7, 10.2, 10.10, 12.7, 13.3, 14.4, 15.3, 19.3, 20.1
- NFR-12: 4.3, 4.4, 13.5
- NFR-13: 9.3, 12.5, 13.3, 13.4, 13.5

## Epic List

The epics follow AD-33's interleave: steps 1 to 6 are Epics 1 to 5, step 7 is Epics 6 to 12 (fix-first defect fixes first, then the AI connection, undo before the screens that link to it, then the domain epics), and step 8 is Epic 13. Release 2 follows as Epics 14 to 20: Epics 14 to 19 are built dark under `RELEASE=1` and switched on at the go/no-go point (OT-18), and Epic 20 may land before or after it.

This structure applies three calls the PRD and the spine leave to this step, recommended and approved with it on 2026-11-30: (1) a defect fix inside FR-18, FR-20, FR-26, FR-45, or FR-23 is any Release 1 consequence of those FRs that needs no new feature (no FR-65 confirmation, import, crypto, review queue, or AI connection), and lands before any new feature; (2) every fix-first screen is replaced with its redesigned version in Epic 3, each shipping only the parts whose features exist then; (3) deferred items 4, 5, and 8 land together in Epic 2 with FR-2's provisioning command. Two more rulings, recommended and approved on 2026-11-30 with Epic 3: (4) deleting an account without transactions, regenerating the backup codes, and moving TOTP each ask first in a confirm-dialog and offer no undo, as EXPERIENCE.md's confirmations table states, a clarification of FR-55's undo exceptions; (5) a control label or string that neither of EXPERIENCE.md's string tables gives is worded by its story under Voice and Tone, added to `lib/core/strings`, and listed in `ops/release-record.md` under the story for the owner's approval, reviewed at OT-12 for Release 1 and OT-18 for Release 2 (revised on 2026-12-01, since this repository has no pull requests). One more, recommended and approved on 2026-11-30 with Epic 12, settling the call the spine's Deferred list leaves to this step: (6) only the owner dismisses a statement expected item, in the app, as FR-32's item text says; no tool resolves it. And one approved on 2026-11-30 with Epics 17 to 20, filling the one link target EXPERIENCE.md does not give: (7) the Release 2 statement expected alert's row links to Por revisar. And one approved on 2026-12-01 after Story 1.1's review: (8) Story 1.3 lands before Story 1.2, so pnpm's 7-day hold checks every version U1 adds; AD-33 orders only the testing-library removal before U1. And two approved on 2026-12-01 after Story 1.3's review: (9) the packages an advisory's fix release pins at that same version and publishes with it enter `minimumReleaseAgeExclude` with the fix, each as an exact version under the same advisory id (NFR-6, AD-32, Story 1.3); (10) Story 2.1's tests check pnpm's release-age settings and that every `package.json` dependency is a registry version or range (NFR-6, AD-32). And two approved on 2026-12-01 after Story 1.2's review: (11) the exception in (9) covers any dependency version the fix release requires and the 7-day hold would otherwise refuse, such as a `scheduler` release that a `react-dom` fix requires at its own version number, each as an exact version under the same advisory id (NFR-6, AD-32, Story 1.3); (12) U5 (Story 5.4) also moves @types/react and @types/react-dom to the newest 19.3.x past the 7-day hold, under their `^19` ranges, since U1 left them on React 19.2's declarations (addendum 4, Stack).

### Release 1

### Epic 1: A clean, current toolchain
The repository builds on maintained framework versions with nothing unused, so every later story starts from a known-good floor (interleave step 1).
**FRs covered:** FR-8. **NFRs:** NFR-6, NFR-10. **ADs:** AD-32, AD-33, Stack. **Upgrade plan and deferred items:** deferred item 3, U1.

### Epic 2: Every push checked, every write guarded and audited
The owner can trust the base: one guard at every entry point, every write through one audited path scoped to the owner, money and dates in their exact forms, the data layer reshaped, and continuous checks on every push (interleave step 2).
**FRs covered:** FR-2, FR-3, FR-4, FR-5, FR-6, FR-7, FR-9, FR-10, FR-14, FR-16, FR-17, FR-19, FR-55, FR-64, and the data side of FR-18, FR-20, FR-26. **NFRs:** NFR-1, NFR-2, NFR-4, NFR-7, NFR-10. **ADs:** AD-1, AD-2, AD-3, AD-4, AD-6, AD-7, AD-8, AD-9, AD-10, AD-12, AD-13, AD-19 (app side), AD-25 (the release setting), AD-27, AD-30, AD-31 (the logger). **Deferred items:** 4, 5, 8. **UX:** none.

### Epic 3: The Cuatro design, and the fix-first screens rebuilt on it
The owner signs in and sees accounts, net worth, and transactions on screens rebuilt on the Cuatro design contract, with the post-sign-in redirects rebuilt and their accepted lint warnings retired (deferred item 1) (interleave step 3).
**FRs covered:** FR-1, FR-3, FR-11, FR-12, FR-13, FR-14 (the README's sign-in and TOTP steps), FR-58, FR-59, FR-60, FR-61, FR-62, the fix-first parts of FR-18, FR-20, FR-45, and FR-64's notice. **NFRs:** NFR-2, NFR-3, NFR-4, NFR-8, NFR-10. **ADs:** AD-4, AD-5, AD-20, AD-21, AD-22, AD-23, AD-24, AD-27. **Deferred items:** 1. **UX screens:** the shell, Iniciar sesión, the root address, Resumen (Release 1 fix-first parts), Cuentas, Cuenta (details, archive, delete), Movimientos with Nuevo movimiento, the error page. **Journeys:** UJ-1 S1, S2, S7. **Owner tasks:** OT-1, OT-2.

### Epic 4: The ledger protected: backups, restore, export, alerts, and recovery
The owner's data survives anything: daily encrypted off-server backups, proven restores, an export of every record, an email alert when something fails, and a way back in when TOTP is lost (interleave step 4).
**FRs covered:** FR-6, FR-14 (the README's backup code and TOTP move steps), FR-15, FR-16, FR-48 (the email channel, the alert list, and four always-on types), FR-63, FR-64 (the alert). **NFRs:** NFR-7, NFR-11, NFR-12. **ADs:** AD-15, AD-16 (the recovery command), AD-26, AD-29, AD-30, AD-31. **UX screens:** Alertas, Configuración (Seguridad, Estado del sistema, Exportar). **Owner tasks:** OT-3, OT-4, OT-5 before; OT-6 with Story 4.9; OT-7 after.

### Epic 5: Current auth and toolchain: U2 to U6
The owner's sign-in runs on the auth library version the AI connection needs, and the toolchain is current, each upgrade followed by typecheck and tests (interleave steps 5 and 6).
**FRs covered:** FR-1, FR-8. **NFRs:** NFR-6, NFR-10. **ADs:** AD-4, AD-16, AD-30, AD-32, AD-33, Stack. **Upgrade plan:** U2, U3, U4, U5, U6. **UX screens:** Iniciar sesión (TOTP setup). **Owner tasks:** needs OT-7 first; U2 on or after 2026-12-01.

### Epic 6: Every amount at its locked rate, every transfer a linked pair
USD amounts keep the TRM of their date, totals convert with their rate dates, and transfers between the owner's accounts never count as spending or income (interleave step 7, the remaining fix-first defect fixes).
**FRs covered:** FR-20, FR-23 (gated on Open Question 1), FR-26. **NFRs:** NFR-1, NFR-2, NFR-8. **ADs:** AD-10, AD-13, AD-15. **UX screens:** Movimientos (Nuevo movimiento), Cuenta. **Owner tasks:** OT-8 before the FR-23 story.

### Epic 7: Claude connects to the ledger
The owner connects Claude from claude.ai, Claude Desktop, and Claude Code with password, TOTP, and a consent screen, sees and revokes connected clients, and Claude reads accounts and net worth through bounded, honest, audited tools (interleave step 7).
**FRs covered:** FR-8, FR-19, FR-48 (new connected client, connection revoked for security, write limit reached, daily Claude write counts), FR-50, FR-51, FR-52, FR-54, FR-55, FR-57, FR-63 (the host commands end every grant), FR-64. **NFRs:** NFR-5, NFR-7, NFR-9, NFR-11. **ADs:** AD-16, AD-17, AD-18, AD-19, AD-25 (`CONNECTION_ENABLED`), AD-27. **UX screens:** Autorizar acceso, Iniciar sesión (the connecting client's line), Conexiones y registro (clients), Alertas. **Journeys:** UJ-2.

### Epic 8: Undo anything, see every change
The owner sees every change any source made and undoes any logged write after a preview, or a whole connected client's writes over a time range (interleave step 7).
**FRs covered:** FR-55. **NFRs:** NFR-10. **ADs:** AD-3, AD-7. **UX screens:** Deshacer, Conexiones y registro (the audit log). **Journeys:** UJ-6 S4.

### Epic 9: Categories, rules, and the review queue
The owner and Claude file every transaction by rules stored as data, and the owner works one review queue of everything waiting for a decision, Claude-entered inputs that only the owner confirms included (interleave step 7).
**FRs covered:** FR-30, FR-31, FR-32, FR-45 (the review count), FR-65. **NFRs:** NFR-10. **ADs:** AD-7, AD-10, AD-14, AD-18. **UX screens:** Categorías y reglas, Por revisar, Resumen. **Journeys:** UJ-6 S2.

### Epic 10: Every account type the owner holds
The owner records crypto holdings, cards with cuotas, loans, and the mortgage with their terms, sees each EA rate beside its monthly equivalent, gets payment due alerts, and Claude can set up accounts while the weighty inputs wait for the owner (interleave step 7).
**FRs covered:** FR-18, FR-20, FR-21, FR-22, FR-36 (Release 1), FR-37 (Release 1), FR-45 (debt summary), FR-48 (payment due), FR-65. **NFRs:** NFR-1, NFR-8, NFR-10. **ADs:** AD-8, AD-10, AD-13, AD-15. **UX screens:** Cuenta, Cuentas, Resumen, Configuración (Tasas), Por revisar, Alertas. **Journeys:** UJ-1. **Owner tasks:** OT-9 before the crypto price story.

### Epic 11: The ledger: feed, corrections, and capture through Claude
The owner sees every transaction in one filterable feed with spending by category, corrects or voids any of them, and Claude records what the owner reports in conversation, with duplicate checks and an echo (interleave step 7).
**FRs covered:** FR-24, FR-25, FR-26, FR-53 (spending by category), FR-56. **NFRs:** NFR-9, NFR-10. **ADs:** AD-5, AD-6, AD-9, AD-12, AD-14, AD-18. **UX screens:** Movimientos (feed, filters, Por categoría), Movimiento. **Journeys:** UJ-3, UJ-6 S3.

### Epic 12: Statements in: import, matching, and reconciliation
The owner imports a statement file, or Claude stages a PDF's rows, sees every duplicate and match before anything posts, and reconciles each account against its statement; the dashboard shows each account's current through date (interleave step 7).
**FRs covered:** FR-26, FR-27, FR-28, FR-29 (Release 1), FR-32, FR-36, FR-45 (current through dates), FR-52 (the metrics tool), FR-53, FR-54, FR-55, FR-65. **NFRs:** NFR-9, NFR-10. **ADs:** AD-9, AD-11, AD-15. **UX screens:** Importar, Cuenta (statement entry and reconciliation), Por revisar, Resumen, Configuración. **Journeys:** UJ-4 (Release 1 steps), UJ-5, UJ-6. **Owner tasks:** OT-10 before the parser story; OT-11 after Story 12.3; OT-12 after the epic.

### Epic 13: Live on the owner's host
The app runs on the owner's VPS behind Cloudflare Access with only the AI connection's paths public, deploys are pulled and gated by the host, the host is monitored and kept up unattended, and Release 1 launches (interleave step 8).
**FRs covered:** FR-8, FR-16, FR-50; FR-14's recorded README check is OT-12, before this epic. **NFRs:** NFR-6, NFR-9, NFR-11, NFR-12, NFR-13. **ADs:** AD-19, AD-26, AD-28, AD-31, AD-32. **Journeys:** UJ-2 on the deployed app (FR-50's recorded check). **Owner tasks:** OT-13, OT-14, OT-15.

### Release 2

### Epic 14: The Release 2 switch and the recurring calendar
The release setting hides Release 2 until the go/no-go point flips it, and the owner and Claude keep one recurring calendar of income, expenses, payment due dates, and planned events, shifted around Colombian holidays, with a cash buffer per asset account.
**FRs covered:** FR-32 (occurrence items), FR-41, FR-42 (the parts that need no detection), FR-43. **NFRs:** NFR-2, NFR-10. **ADs:** AD-8, AD-15, AD-25, AD-34. **UX screens:** Recurrentes, Cuenta (Colchón), Configuración (Festivos), Por revisar. **Journeys:** UJ-3 S2.

### Epic 15: Monthly budgets and their history
The owner and Claude set monthly limits per category with thresholds, alerts fire when categories cross them, and each closed month's limits and spending stay in a history Claude can read.
**FRs covered:** FR-30 (a merge sums budgets), FR-33, FR-34, FR-45 (budget status), FR-48 (budget type). **NFRs:** NFR-10. **ADs:** AD-9, AD-15, AD-27. **UX screens:** Presupuestos, Resumen, Alertas. **Journeys:** UJ-7; the Release 2 steps of UJ-1 (S6) and UJ-3 (S2, S4).

### Epic 16: Debt schedules, the payment plan, scenarios, and the forecast
The owner and Claude see each debt's schedule, this month's payment plan, avalanche against snowball, what paying more saves, and the next 90 days of every account, each figure with its confidence.
**FRs covered:** FR-36, FR-37, FR-38, FR-39, FR-40, FR-44, FR-45 (lowest forecast balance), FR-53; FR-12 (archived accounts left out of the forecast and the payment plan). **NFRs:** NFR-1, NFR-10. **ADs:** AD-9, AD-13, AD-14. **UX screens:** Deudas, Proyección, Cuenta, Movimiento (the lender's split), Resumen. **Journeys:** UJ-4 (Release 2 steps). **Owner tasks:** OT-16.

### Epic 17: Goals and sinking funds
The owner and Claude plan toward a goal with a monthly contribution that fits the cash flow, and see it on track, reached, or missed.
**FRs covered:** FR-35, FR-53 (goal plan). **NFRs:** NFR-1, NFR-10. **ADs:** AD-14, AD-34. **UX screens:** Metas, Movimiento (goal marks), Recurrentes. **Journeys:** UJ-8.

### Epic 18: Net worth history and the spending report
The owner sees net worth over time, assets and debts apart, and where the money went against the previous period.
**FRs covered:** FR-46, FR-47. **NFRs:** NFR-10. **ADs:** AD-9, AD-14. **UX screens:** Cuentas (Historia del patrimonio), Informe de gastos.

### Epic 19: Release 2 alerts and the weekly digest
The owner gets the statement expected alert, turns the two Release 2 alert types on or off, and can receive a weekly digest of counts.
**FRs covered:** FR-29 (the alert), FR-48, FR-49. **NFRs:** NFR-7. **ADs:** AD-15, AD-31. **UX screens:** Alertas, Configuración (Alertas y resumen semanal).

### Epic 20: Subscription detection
Once the ledger holds six months of history, the app proposes subscriptions from recurring charges, and price changes on confirmed ones wait for review.
**FRs covered:** FR-32 (price changes), FR-42. **NFRs:** NFR-10. **ADs:** AD-15, AD-34. **UX screens:** Recurrentes, Por revisar. **Owner tasks:** OT-17.

### Owner tasks

Things only the owner can do, never dev stories. Each sits before the story that needs it; the epic sections below repeat each one in place.

- OT-1 (Epic 3, after the adoption story): review the adoption commit; the release record names it with the review date (FR-58).
- OT-2 (after OT-1): in cuatro-portfolio, add the adopted-versions row naming `app/cuatro-contracts/tokens.css` and turn the Registry entry into a Satellite entry; file the contract change requests (the headline figure's font-relative size, 16px field text under a coarse pointer, and a third if a vendored face lacks tabular figures); retire or keep the Anchor's `apps/finance` copy on purpose (PRD section 10 item 7; spine Deferred).
- OT-3 (Epic 4, before the image story): choose the VPS CPU architecture (AD-33).
- OT-4 (Epic 4, before the backup story): create the Backblaze B2 bucket with Object Lock in compliance mode, checking that it works on an account without a card (else AD-29's R2 fallback), with its 30-day retention and lifecycle rule, Caps and Alerts at the free amounts, and the worker's key with only list, read, write, and read-retention rights (AD-29).
- OT-5 (Epic 4, before the backup story): create the Healthchecks.io check with its 26-hour grace (AD-29).
- OT-6 (Epic 4, with Story 4.9): generate the recovery identity on the owner's machine and hand over only its public key for `ops/`; keep its private key in the restore set in the password manager, apart from the TOTP seed and backup codes (AD-29).
- OT-7 (after Epic 4, before Epic 5): run the manual restore check and the FR-63 drill on the local drill stack and record both in `ops/drill-log.md` (PRD section 10 item 2).
- OT-8 (Epic 6, before the FR-23 story): answer Open Question 1, whether the mortgage is UVR denominated.
- OT-9 (Epic 10, before the crypto price story): create the CoinGecko Demo key.
- OT-10 (Epic 12, before the parser story): write the git-excluded institution note naming the statement file formats (Open Question 4).
- OT-11 (Epic 12, after Story 12.3): check the match window and tolerances (A-5, A-11) against real statements and keep or change them (Open Question 3), recording anything committed with fictional examples only; a change is applied through a correct-course pass before OT-12 that updates A-5 and A-11 and every story criterion and fixture stating them.
- OT-12 (after Epic 12, before Epic 13): run the local capture-loop check on a fictional ledger from Claude Code (PRD section 10); record the FR-58 manual pass for every Release 1 screen in `ops/release-record.md`; record FR-14's check of the README on a fresh drill-stack deployment; review the strings listed in `ops/release-record.md` under each Release 1 story and record their approval (owner ruling 5); record the restore-set check and the host-loss drill in `ops/drill-log.md` (AD-29).
- OT-13 (Epic 13): pick the VPS provider and plan within AD-32's floor and set it up by the host rebuild runbook; create the Cloudflare tunnel carrying only the admin SSH route (AD-33 step 8).
- OT-14 (Epic 13): put the app's public hostname behind Cloudflare Access with no Bypass application, an Access session no shorter than 24 hours, its login method, and Bot Fight Mode off; install `ops/deploy.sh` and its units; keep the NFR-6 advisory record on the host; confirm every section 5.1 FR passes, then make the first deploy by moving the `production` tag; provision the owner and enrol TOTP. Until the Bypass applications exist, only the owner's Access login reaches the app, which is how this order meets FR-16.
- OT-15 (Epic 13): add the Bypass applications for `/mcp`, the discovery documents, the token endpoint, and `/health`, each an exact path except the two discovery prefixes (`/.well-known/oauth-protected-resource*` and `/.well-known/oauth-authorization-server*`), none with a source allowlist, and no zone rule that blocks or challenges by user agent on them (AD-19); create the UptimeRobot monitors, one per `/health` part; verify the Resend sending domain with SPF, DKIM, and DMARC; then launch; record FR-50's check per app, at launch and again after any Claude connector change, and NFR-9's host run.
- OT-16 (Epic 16, before the card schedule story): state the payment spread terms the cards' statement terms give, described by type (FR-36, R-5; spine Deferred).
- OT-17 (Epic 20): confirm the ledger holds six months of card and account history, and run the epic's first check, whether real descriptors carry changing reference numbers, recorded with fictional examples only (FR-42).
- OT-18 (Release 2 launch): confirm the go/no-go point (one statement cycle reconciled on every account that receives statements), record the Release 2 manual pass, FR-50's check, and NFR-9's run, review the strings listed in `ops/release-record.md` under each Release 2 story and record their approval (owner ruling 5), and flip `RELEASE` to 2.

## Story conventions

Every story follows the template's user story and Given, When, Then criteria. **Builds from** names the requirement and decision ids the story rests on; its criteria come from those sources as written. A UI story builds its screen's content as EXPERIENCE.md's Screens section lists it (UX-DR28) and adds **Screen and states**, the UX screen and the Surface walk states it must render (UX-DR18), and **Design skills and guides**, the design skills and modern-web-guidance guides its implementer reads (the wired persistent fact), each guide's Baseline status read from the guide itself (AD-23). A story that needs a migration, a scheduled job, or a new write tool says so in its criteria. A story that adds a table holding owner records registers it with the export in the same story, so each later feature extends the export to its own records (FR-15). Tests use fictional fixtures only, and money math is checked against fixtures computed outside the code (NFR-10). Typecheck, tests, and lint pass before every push (NFR-10). A story that fixes a defect adds a regression test for it (NFR-10).

## Epic 1: A clean, current toolchain

The repository builds on maintained framework versions with nothing unused, so every later story starts from a known-good floor (interleave step 1).

### Story 1.1: Remove the unused testing-library packages

As the owner,
I want the testing-library packages that nothing uses removed,
So that the upgrades start from a dependency set with nothing unused, since a package nothing uses is deleted, never upgraded.

**Builds from:** deferred item 3 (addendum 5), deferred item 2, addendum 4, AD-33 step 1, NFR-10.

**Acceptance Criteria:**

**Given** the repository as it stands
**When** the unused testing-library packages are removed from `package.json` and the lockfile
**Then** no source, config, or test file references them, and no DOM test environment is added in their place (they return only with component tests, addendum 4)
**And** typecheck, tests, and lint pass, lint with no warning beyond the five accepted ones (NFR-10)
**And** an install from a clean checkout with the frozen lockfile, followed by a build, succeeds (deferred item 2)

### Story 1.2: U1, Next.js 16.4.6 and React 19.3.1

As the owner,
I want Next.js and eslint-config-next pinned at 16.4.6 and React and react-dom at 19.3.1,
So that the app runs on the maintained framework versions the rest of the plan builds on.

**Builds from:** U1 (addendum 4), FR-8, NFR-6, NFR-10, AD-33 step 1, Stack.

**Acceptance Criteria:**

**Given** Stories 1.1 and 1.3 have landed, so the 7-day hold checks every version this upgrade adds, indirect ones included (owner ruling 8)
**When** next and eslint-config-next are set to 16.4.6 and react and react-dom to 19.3.1, each as an exact version
**Then** typecheck and tests pass, run after this step and before any other upgrade (addendum 4)
**And** lint passes with no warning beyond the five accepted ones (NFR-10)
**And** an install from a clean checkout with the frozen lockfile, followed by a build, succeeds
**And** each adopted version had been public for at least 7 days on the day it is adopted (NFR-6)

### Story 1.3: Hold every new dependency version for 7 days

As the owner,
I want the package manager to refuse a dependency version published less than 7 days ago,
So that NFR-6's adoption rule holds mechanically on every install.

**Builds from:** NFR-6, AD-32 (minimumReleaseAge), Stack (pnpm 10.34.7).

**Acceptance Criteria:**

**Given** `pnpm-workspace.yaml`
**When** `minimumReleaseAge` is set to 10080 minutes
**Then** pnpm refuses to resolve a dependency version published less than 7 days earlier
**And** only the version a known advisory names as its fix (one the package manager's audit of production dependencies reports at high or above), with any dependency version that release requires and the 7-day hold would otherwise refuse, can enter `minimumReleaseAgeExclude`, each only as an exact version under the same advisory id, after the owner reviews the changes, with the advisory id recorded in its commit (NFR-6; AD-32)
**And** typecheck, tests, and lint pass, and a clean frozen-lockfile install succeeds under the new setting

## Epic 2: Every push checked, every write guarded and audited

The owner can trust the base: one guard at every entry point, every write through one audited path scoped to the owner, money and dates in their exact forms, the data layer reshaped, and continuous checks on every push (interleave step 2).

### Story 2.1: Continuous checks on every push to main

As the owner,
I want every push to main checked for type errors, failing tests, lint warnings, a broken clean build, and committed secrets,
So that nothing reaches main unverified and I hear about any failure.

**Builds from:** FR-17, FR-6, NFR-6, NFR-10, deferred items 1 and 2, AD-27, AD-32, Consistency Conventions (Tests), Stack (gitleaks 8.30.1), architecture memlog L41, owner ruling 10.

**Acceptance Criteria:**

**Given** a push to `main`
**When** the GitHub Actions workflow runs
**Then** typecheck, the tests with NFR-10's coverage thresholds (100 percent of the money layer's statements and branches; 80 percent of lines in the command schemas, server actions, route handlers, tool adapters, `lib/<module>`, and `lib/core`), and lint run as blocking gate jobs, and any failure is reported to the owner (FR-17)
**And** lint fails on any warning beyond the five accepted ones (NFR-10)
**And** a gate job installs from a clean checkout with the frozen lockfile and builds, so a missing generate step fails the run (FR-17, deferred item 2)
**And** a secret scan gate finds no secret in the repository (FR-6)
**And** integration tests named `*.int.test.ts` run against a Postgres service
**And** every action is pinned to a full commit SHA and the workflow holds only the permissions AD-27 sets
**And** a test that `pnpm test` runs reads pnpm's effective settings and `package.json`, and fails unless `minimumReleaseAge` is 10080, every `minimumReleaseAgeExclude` entry is an exact `name@version`, `blockExoticSubdeps` is true, and every `package.json` dependency is a registry version or range (NFR-6, AD-32; owner ruling 10)
**And** AGENTS.md's line saying the repository has no CI is updated in the same change (architecture memlog L41)

### Story 2.2: Lint rules for money arithmetic and module boundaries

As the owner,
I want lint to refuse money arithmetic outside the money layer and any import that breaks the layer order,
So that every amount is computed in one place and the architecture holds as stories land.

**Builds from:** NFR-1, deferred item 6, PRD section 10 item 8, AD-1, AD-13.

**Acceptance Criteria:**

**Given** the lint configuration
**When** NFR-1's `no-restricted-syntax` extension is added
**Then** arithmetic on money in identifiers, member expressions, compound assignment, and division fails lint everywhere except `lib/money`, which a `files` override exempts (NFR-1, AD-13)
**And** a `no-restricted-imports` per-tree allowlist matching AD-1's dependency diagram refuses any import the diagram does not draw and any import cycle between modules, with Prisma client values importable only in `lib/db` and `lib/access` (AD-1)
**And** a lint rule refuses the unsafe raw query methods (AD-1)
**And** the rules land before any story that adds money arithmetic (PRD section 10 item 8), and lint passes with no warning beyond the five accepted ones

### Story 2.3: Bogotá dates and one business-day calendar

As the owner,
I want every business date stored and computed as a Bogotá calendar date,
So that a transaction entered late in the evening keeps its day and every job runs on the right date.

**Builds from:** NFR-2, R-9, FR-11, FR-36, FR-37, FR-41, AD-1 (the date grouping helper), AD-8, NFR-10, Consistency Conventions (Naming: data).

**Acceptance Criteria:**

**Given** `lib/core`'s date module, set to America/Bogota
**When** a business date is computed, stored, or read
**Then** it travels as the branded `yyyy-mm-dd` type and is stored in a SQL `DATE` column named `*_date`, while instants are `timestamptz` columns named `*_at`, with the database connection's zone set to UTC (AD-8); this needs a migration that renames today's date columns
**And** a type check and a lint rule keep JavaScript `Date` off `*_date` values outside `lib/db` (AD-8)
**And** a CI test writes a transaction at 19:30 Bogotá and reads back that Bogotá date (AD-8), and one entered at 21:00 in Bogotá keeps that Bogotá date (FR-11)
**And** the business-day calendar uses `date-holidays` 3.39.2's Colombian public holidays, the Monday moves included, with no owner overrides until FR-41 ships (R-9, FR-41), and the holiday data is checked against Ley 51 de 1983 for two years, Holy Week included (NFR-10)
**And** the scheduled-date function clamps a day beyond a month's length to that month's last day, then applies the business-day shift, the previous business day by default (FR-36, FR-37, FR-41)
**And** the date grouping helper moves into this module (AD-1)

### Story 2.4: The money layer ratified, with exact parsing and crypto precision

As the owner,
I want every amount parsed, stored, divided, and formatted by one money layer at exact precision,
So that no figure in the app or from Claude is ever off by a rounding.

**Builds from:** NFR-1, NFR-2, NFR-10, FR-19, R-1, R-13, A-8, A-14, AD-3 (the bound CHECK), AD-13, architecture Deferred (the year range R-13 accepts; an amount pasted back with its currency code).

**Acceptance Criteria:**

**Given** `lib/money` at its ratified path
**When** an amount is stored or computed
**Then** COP and USD are bigint minor units in `*_centavos` columns, crypto quantities and USD prices are `NUMERIC(38,18)` with each asset declaring 0 to 18 decimals, TRM and locked rates keep 2 decimals, implied transfer rates and UVR values 6, and EA rates a percent with 4 decimals, with no float anywhere (AD-13)
**And** computation runs on a decimal.js clone at precision 80 with half-even rounding, a value is rounded once (to its minor unit when stored, or to what is shown when never stored), and a product needing more than 20 significant digits comes back exact (NFR-1, AD-13)
**And** the one split function divides an amount so the parts sum exactly to the whole, with the residue on the last part (NFR-1)
**And** R-13's parser accepts and refuses exactly the cases in R-13's table, amounts and dates alike, and refuses text with more decimals than its currency or asset allows, or a group that breaks the pattern, with the reason and never rounding (R-13)
**And** this story names the year range R-13 accepts and decides whether an amount pasted back with its currency code is parsed or refused, under AD-13's sign rule, and its tests record both (architecture Deferred)
**And** es-CO formatting shows COP with no decimals and USD with two, a four-digit COP amount as 1.234 with no stray ",00", the COP or USD code on every amount and never a bare "$", and a true minus sign (R-1, NFR-2, NFR-10)
**And** the money layer is tested at negative and zero amounts and at 99.999.999.999,99 in COP and in USD, with one unit more refused (A-14, NFR-10), a CHECK at that bound sits on every `*_centavos` column (AD-3; a migration), and `lib/money` keeps 100 percent coverage of statements and branches (NFR-10)
**And** an entered quantity at or above 10^15 units or a USD price at or above 10^9 is refused with its reason, and a fetched one fails its job visibly (AD-13)

### Story 2.5: The ledger's tables reshaped

As the owner,
I want balances computed from transactions, every owned record scoped to me and versioned, and each account carrying its own terms,
So that nothing stored can drift from the ledger.

**Builds from:** FR-5, FR-18, FR-20, FR-26, AD-2, AD-7, AD-9, AD-10, AD-13, Structural Seed (table ownership), addendum 3.6, Consistency Conventions (Naming: data).

**Acceptance Criteria:**

**Given** today's account, transaction, debt, and investment tables
**When** this story's migrations run
**Then** every owned table carries `owner_id` and a record version, and every table a command can create has a voided state (AD-2, AD-7)
**And** the stored balance columns on accounts and on debts are removed and the ledger reads balances through its one balance query, so an account's balance changes only through transactions (FR-5, AD-9)
**And** card, loan, and mortgage terms move onto the liability account as dated account terms and the separate debt record retires; today's investment records retire into crypto accounts holding a quantity at `NUMERIC(38,18)` (FR-18, Structural Seed, addendum 3.6)
**And** every transaction carries its account's currency, never a default COP label, and a USD transaction carries columns for the TRM row it locked to and its COP value at that rate (FR-20, AD-13)
**And** a transaction's source is a column its create command sets once (AD-9), and an adjustment is a ledger transaction kind carrying FR-65's provenance and confirmation columns (AD-10)
**And** a transfer is one record with two non-null, distinct, unique side columns, so it can never be saved with one side (FR-26; AD-3's constraint)
**And** the bank sync columns are removed (addendum 3.6), the domain account model is not named `Account`, and the states `rate_pending`, `awaiting_amount`, and `awaiting_split` exist as the enum values `RATE_PENDING`, `AWAITING_AMOUNT`, and `AWAITING_SPLIT` (AD-10, Consistency Conventions)

### Story 2.6: Rates, prices, and planning tables reshaped

As the owner,
I want each TRM stored by the dates it covers, with its source, and the tables no feature reads retired,
So that every date has exactly one rate in force and the schema holds only what the plan uses.

**Builds from:** R-2, FR-20, AD-2, AD-3 (the exclusion constraint), AD-9, AD-13, Structural Seed (table ownership), addendum 3.6.

**Acceptance Criteria:**

**Given** today's exchange rate, budget, subscription, and precomputed forecast tables
**When** this story's migrations run
**Then** TRMs are stored by validity range under an exclusion constraint, so no date falls in two TRM rows in force, and every TRM, asset price, and UVR row carries its source, fetched or manual (R-2, AD-13, AD-3)
**And** the precomputed forecast table is removed (AD-9, addendum 3.6)
**And** today's budget table is reshaped into owner-scoped budget limit rows per category and month, stored only where set or confirmed, and today's subscription records retire, to return as recurring events in Release 2 (AD-9, Structural Seed)
**And** the rates module owns the TRM, asset price, UVR, and holiday override tables, which as global reference tables carry no `owner_id` (AD-2, Structural Seed)
**And** the migrations apply cleanly to an empty database and to the fictional seed

### Story 2.7: One guard at every entry point

As the owner,
I want every screen, action, and route to require my session with TOTP completed, and every session to end on time,
So that no page of an ended session survives anywhere.

**Builds from:** FR-2, FR-3, NFR-4, AD-4, AD-27 (the minute 29 session test).

**Acceptance Criteria:**

**Given** any page, server action, or route handler
**When** a request arrives
**Then** it starts with the one guard in `lib/access`, which yields the actor `runWrite` needs, and a session whose TOTP step has not completed loads no screen and calls no route (FR-2, AD-4)
**And** a session ends after 30 minutes with no authenticated request (better-auth's expiry with `updateAge` 0, slid only by a navigation, a form post, or the keep-alive) and is refused 24 hours after its creation in any case, shown by an integration test at minute 29 and minute 31 (NFR-4, AD-4, AD-27)
**And** after sign-out, the ended session loads no screen and calls no API route (FR-3)
**And** better-auth's cookie cache is off, link prefetch is off on signed-in screens, every signed-in response carries `Cache-Control: no-store`, and signed-in routes render dynamically with no framework cache holding owner data (AD-4)
**And** signing in after a session ended returns the owner to the address they were on, filters included, and the return address is accepted only when it starts with one `/` not followed by `/` or `\` (AD-4)
**And** an early redirect in the middleware never stands in for the guard (AD-4)

### Story 2.8: One write path with its audit

As the owner,
I want every change from every source to run as one named command through one audited, owner-scoped transaction,
So that no write escapes the field rules, the version check, or the record of what changed.

**Builds from:** FR-4, FR-5, FR-55 (A-10), UX rules A6 and A7, AD-1 (command schemas in their modules), AD-3, AD-6, AD-7, AD-30 (the database roles).

**Acceptance Criteria:**

**Given** a named command and an actor taken from the guard, the runner, or a host command, never from input
**When** `runWrite(actor, command, input)` executes it
**Then** it runs in one SERIALIZABLE transaction, retries the whole command up to three times on a serialization failure or deadlock, returns `conflict` past that bound, and reads the clock once per write call as the audit time (AD-3)
**And** the input is validated against the command's strict schema, so a request carrying a field the command does not allow is refused (FR-5)
**And** today's `lib/validators/` become each command's schema in its module (AD-1)
**And** each target is loaded scoped by `owner_id` and changed in one conditional update carrying its version, so a missing record and another owner's record get the same `not_found`, ownership is confirmed and the record changed in one atomic step, and a changed record gets `conflict` naming the write call that changed it (FR-4, A6)
**And** a record's version covers only the fields its commands' callers edit, and bookkeeping fields never advance it (AD-3)
**And** a screen submission's one-use key is inserted first under a unique constraint, so a repeat or a concurrent duplicate returns the first outcome and writes nothing, and every result carries a fresh key and the target's current version (A7, AD-3)
**And** the audit records the write call (id, actor, command, time, validated inputs) and, for each changed record, each changed field's before and after value in canonical text, and for a transaction its account and placement date before and after (FR-55, A-10); this needs the audit migrations, the unique one-use key among them
**And** each command declares the actor kinds it accepts and refuses any other with `refused`, and repository write functions accept only the handle `runWrite` yields (AD-3)
**And** the ordered post-write effect list is installed per process at startup, and `runWrite` refuses to run before it is set (AD-3)
**And** effects run once per write call in a fixed order (planning, import, review, alerts), each seeing the command's changes and those of the effects before it, and a test asserts that the app sees that list, the worker joining the test in Story 4.1 and the MCP route in Story 7.3 (AD-3)
**And** a refusal rolls the command back, then records its audit call in a second transaction, a call refused for `invalid_input` keeping only its code and the input's size (FR-55, AD-3)
**And** the runtime database role holds only INSERT and SELECT on the audit tables while migrations run under a separate role, and an integration test confirms a 5.000-row batch within the transaction time limit (AD-3, AD-30)
**And** every account and transaction write, from a screen or a route handler, runs as a command through `runWrite` (FR-4, FR-5, AD-3)

### Story 2.9: Owner-scoped reads, bounded and stable lists, and bad input answered

As the owner,
I want every read scoped to my records, every list bounded and stable while Claude writes, and every malformed request answered with a reason,
So that every list pages reliably and every malformed request gets a clear answer with a reason (FR-9, FR-10).

**Builds from:** FR-4, FR-9, FR-10, A-14, AD-1 (sort-key allowlists, parameterized raw SQL, escaped wildcards), AD-2, AD-6, AD-12, Consistency Conventions (Errors).

**Acceptance Criteria:**

**Given** any read of an owned record
**When** a repository serves it
**Then** it is scoped by `owner_id`, and a record that does not exist and a record that is not the owner's get one and the same not-found response (FR-4, AD-2)
**And** screens, tools, and route handlers share one closed set of error codes in `lib/core`, and route handlers answer `{ error: { code, message } }` (AD-6)
**And** a request body that is not valid JSON gets a 400 response with a reason, never a server error, asserted by one test per JSON route (FR-10, AD-6)
**And** a list request without a page size uses 50 and the maximum is 200; a size below 1 or above 200 is brought into range, and one that is not a whole number uses the default, so no list request returns more than 200 (FR-9, A-14)
**And** paging is keyset over each list's allowlisted sort key plus the id, with an opaque cursor held in the address under a strict schema and the position and total counted as each page loads (AD-12, AD-1)
**And** paging through any transaction list returns each transaction at most once, and every transaction that existed for the whole pass exactly once, including transactions that share a timestamp, while others are added or voided between requests (FR-10)
**And** raw SQL uses only the parameterized template form, and every text filter escapes pattern wildcards, with a test (AD-1)

### Story 2.10: Attempt limits counted

As the owner,
I want repeated failed sign-in and TOTP attempts refused for a while, from one source and across sources,
So that guessing my password or code is never practical.

**Builds from:** FR-64, A-13, AD-3 (the attempt command, the security event), AD-16 (attempt counts in the database, the attempt source, the per-account paths), AD-19 (the source address).

**Acceptance Criteria:**

**Given** failed sign-in and TOTP attempts
**When** they are counted per source and for the account
**Then** after 5 failures within 15 minutes from one source, or 20 within an hour for the account, further attempts are refused for 15 minutes, and after the wait a correct attempt succeeds (FR-64, A-13)
**And** the attempt command runs through `runWrite` under a system actor keyed by source, in its own transaction before any credential is checked, so a refused attempt keeps its count (AD-3), and the counts are stored in the database (AD-16)
**And** the source is Cloudflare's connecting-address header in production, where a request without it is refused and no client-supplied forwarding header is read; development, CI, and the drill stack record one fixed local source, still counted per account (AD-16)
**And** each attempt is one atomic insert and count over a sliding window (AD-16)
**And** only sign-in, TOTP, authorize, and consent count toward the per-account limit, authorize and consent joining with the AI connection (Epic 7), and token endpoint failures, also from Epic 7, count per source only (AD-16)
**And** every sign-in and TOTP result, accepted or refused, writes a security event entry (AD-3)
**And** the always-on alert for repeated failures arrives with the outbox (Epic 4)

### Story 2.11: The logger and the privacy canary

As the owner,
I want one logger that never writes a credential, a token, an account number, or a transaction's contents,
So that logs can be read and kept without exposing anything private.

**Builds from:** NFR-7, AD-31 (the logger, the canary in CI), Consistency Conventions (Logging), architecture Deferred (the canary test's captured log set).

**Acceptance Criteria:**

**Given** one logger module
**When** the app writes a log line
**Then** the logger writes only event names, record ids, counts, durations, and error codes, never a request body, a tool input or output, a query string, a credential, a token, or an account number (AD-31, NFR-7), and no `console` call exists in `app/`, `components/`, `lib/`, or `worker/` (Consistency Conventions)
**And** a canary test seeds secret-shaped values (a password, a token, a 16-digit number, a description) and fails if any appears in the captured logs, and runs in CI (NFR-7, AD-31)
**And** this story fixes the canary's captured log set and records it in the test (architecture Deferred)

### Story 2.12: The Access check and the security headers

As the owner,
I want every path outside the AI connection's public ones to require Cloudflare Access's assertion, and every response to carry the security headers,
So that the screens are reachable only through my Access login once the app is public.

**Builds from:** AD-19, AD-30, Consistency Conventions (Config), PRD Open Question 7 (resolved).

**Acceptance Criteria:**

**Given** a request to any path outside the Bypass set (`/mcp`, the OAuth discovery documents, the token endpoint, and `/health`)
**When** the app runs in production
**Then** it verifies Cloudflare Access's assertion, with the team signing keys fetched and cached, before anything else answers (AD-19)
**And** production refuses to start without the Access team domain and application audience in the config module, while the other environments run without them (AD-19, AD-30)
**And** every response carries the security headers AD-19 lists, HSTS included (AD-19)
**And** tests cover an accepted assertion, a missing one, and an invalid one, using fictional keys

### Story 2.13: One config module and its secrets

As the owner,
I want every process to read one strict configuration and refuse to start without what it needs,
So that a missing address or credential fails at start, never at sign-in.

**Builds from:** FR-6, FR-7, FR-16, A-13, AD-25 (`RELEASE`), AD-30, Consistency Conventions (Config), architecture memlog L73.

**Acceptance Criteria:**

**Given** the config module with one strict schema per process (app, worker, provisioning command, deploy gate commands)
**When** a process starts
**Then** it requires `APP_ENV` (development, ci, drill, or production), never inferred from `NODE_ENV` or a missing value, and refuses to start when a value its schema requires is missing or malformed (AD-30)
**And** each credential has at least 32 random characters and comes from the environment or a secret store, the deployment refuses to start without one, and no credential is committed (FR-6, A-13)
**And** a deployment refuses to start when its public address is not configured, and no part of sign-in falls back to a local address (FR-16)
**And** `.env.example` documents every variable with its held or minted mark, and the credential table lives in `ops/` (AD-30)
**And** the auth secret is a versioned list (AD-30)
**And** decrypting a stored encrypted value rejects any value whose authentication tag is not full length, tested on the stored TOTP secret, and `lib/crypto` gets no production key or config variable until a field uses it (FR-7, AD-30)
**And** the config module holds `RELEASE` (1 or 2), against which the release fields on the job list and the tool list are filtered from their first entries (AD-25)

### Story 2.14: One way to load the environment, the owner provisioning command, and a truthful README

As the owner,
I want one owner account created by a host command while sign-up stays off, every tool reading the same environment, and a README that matches the repository,
So that setting up a fresh deployment works exactly as documented.

**Builds from:** FR-2, FR-14 (the README's provisioning part), deferred items 4, 5, and 8, AD-3 (at most one owner row; the provisioning actor), AD-16 (the host command), AD-30, Consistency Conventions (Seeds, Documentation), NFR-10.

**Acceptance Criteria:**

**Given** a fresh database
**When** the owner runs the provisioning command on the host
**Then** it creates the one owner account while self sign-up is unavailable, reading every secret from an interactive prompt, never from arguments or the environment, logging nothing, running through `runWrite` under a provisioning actor, writing a security event entry, and ending every session and grant (FR-2, AD-16, AD-3)
**And** self sign-up is unavailable in every environment, and an attempt to create a second account fails, a constraint allowing at most one owner row (FR-2, AD-3)
**And** today's admin seed splits into the owner provisioning command and the fictional seed, which serves development and CI only, and the repository config test follows (Consistency Conventions)
**And** the Prisma CLI, the seed, and Next.js read the same env files with the same precedence, and production reads only the process environment (deferred item 5, AD-30)
**And** the README describes the framework version, scripts, services, and deploys that exist, lists every check run before a push, lint included, and documents the provisioning path (deferred item 4, NFR-10, FR-2)
**And** the package version matches the CHANGELOG's latest release, whose existing entries stay as written unless the repository's Security rule (AGENTS.md) requires a line reworded as behavior, and the entry made with this alignment states what the repository holds (deferred item 8)
**And** the Recuperación de acceso desde el servidor alert this command raises arrives with the outbox (Epic 4)

## Epic 3: The Cuatro design, and the fix-first screens rebuilt on it

The owner signs in and sees accounts, net worth, and transactions on screens rebuilt on the Cuatro design contract, with the post-sign-in redirects rebuilt and their accepted lint warnings retired (deferred item 1) (interleave step 3). Each replaced screen ships only the parts whose features exist now; its other Release 1 parts land with their features in later epics, and until then no link points to a screen that does not exist yet (FR-60). Labels the Screen strings table does not give are worded under Voice and Tone and listed in `ops/release-record.md` under the story for the owner's approval, reviewed at OT-12 (owner ruling 5 below the Epic List).

### Story 3.1: Adopt the Cuatro design contract

As the owner,
I want the app moved onto the Cuatro design contract in one reviewed commit,
So that every screen from here reads as part of the Cuatro ecosystem and the floor checks guard it from the first day.

**Builds from:** FR-58, FR-59, FR-62, NFR-3, AD-20, AD-22 (the head metas), UX-DR1, UX-DR2, UX-DR3, UX-DR4, UX-DR6, UX-DR27, DESIGN.md (Contract duties, Recorded departures, Do's and Don'ts), Stack (Tailwind 4.2.2, contract 2.0.0).

**Design skills and guides:** apple-design (type, the focus ring), animate (the motion tokens and reduced motion); `visual-design/dark-mode.md`, `accessibility/respect-os-text-scale.md`.

**Acceptance Criteria:**

**Given** the Cuatro design contract at v2.0.0 in cuatro-portfolio, read only
**When** the adoption commit lands
**Then** its nine files sit verbatim in `app/cuatro-contracts/`, changed only as a whole folder, and a local test asserts exactly those nine files with their sha256 and the `v2.0.0` header (FR-58, AD-20)
**And** `app/globals.css` imports `./cuatro-contracts/tailwind.css` first, nothing else imports Tailwind, and the font URLs are rewritten so the three faces ship under `/_next/static/media/` (AD-20)
**And** the old theme goes whole (`app/tokens.css`, the `tw-animate-css` and `shadcn/tailwind.css` imports, the base-layer apply lines, the dark variant and class), `<html lang="es-CO">` is set, and the UI is dark only, with `color-scheme: dark` on the root and the `color-scheme` meta in the head (FR-58, AD-20, AD-22)
**And** Tailwind's sources exclude the old component and route trees and the prose trees through one exclusion list that the local source test also reads, so old screens render as plain markup until replaced (AD-20)
**And** hand-fix lines 1 to 4 and the forced colors rules sit unlayered in `app/globals.css`, the `hover` variant is redefined to `(hover: hover) and (pointer: fine)`, and the file holds no `@layer`, `@apply`, or `@theme` block (AD-20, UX-DR1)
**And** the local test and a built-CSS scan refuse colour, spacing, and type literals outside DESIGN.md's Recorded departures, palette utilities, arbitrary values, opacity modifiers, shadows, gradients, the accent as a fill outside `::selection`, transitions touching the focus outline, transparent border colours, and `:hover` outside the hover query (AD-20; F-3 to F-8)
**And** F-2 passes: every `FontFace` of the three families reads `loaded` on a shell screen and each woff2 URL answers 200, and the vendored display and Geist faces are checked for tabular figures, a missing one recorded for OT-2's contract change request (AD-20, UX-DR4)
**And** `app/not-found.tsx`, `app/error.tsx`, and `app/global-error.tsx` render on the contract ground, `app/global-error.tsx` with its own `html` carrying `lang="es-CO"` and the two head metas (AD-20)
**And** the adapter is checked on the locked Tailwind 4.2.2, and `ops/release-record.md` names the adoption commit for the owner's review (Stack, FR-58)

**Owner tasks after this story:** OT-1 (review the adoption commit), then OT-2 (the cuatro-portfolio registry rows, the contract change requests, and the `apps/finance` copy).

### Story 3.2: The floor and per-screen checks

As the owner,
I want every screen checked automatically at phone and desktop widths, against the contract's floor, and against WCAG rules, before every push and in CI,
So that no screen can regress unseen.

**Builds from:** FR-58, FR-59, FR-61, NFR-3, NFR-10, A-14, AD-27 (the per-screen pass, the pre-push list), UX-DR2, UX-DR3, UX-DR18, UX-DR22, UX-DR23, UX-DR26.

**Design skills and guides:** mobile-native (the viewport and coarse pointer emulation); `accessibility/respect-os-text-scale.md`, `css/size-aware-styling.md`.

**Acceptance Criteria:**

**Given** every screen the app ships
**When** the per-screen pass runs under mobile emulation (the viewport meta honoured, touch, a coarse pointer)
**Then** at 360 CSS px, and at 320 for WCAG 1.4.10, each screen shows no horizontal page scroll, no clipped or overlapping text, and every action the desktop layout offers, with one fixture holding an unbroken 80-character token (FR-61; EXPERIENCE.md, Verification)
**And** each screen renders whole at the desktop acceptance size of 1440 by 900 CSS px (FR-61, A-14)
**And** F-12 reads the shell at viewports of 359, 390, 759, and 761 CSS px and the rows at content-column widths of 759 and 761, and the other floor scans run on every screen, a recorded departure reading as a pass beside its check (UX-DR2)
**And** hit areas are sampled in the browser so every target reaches `{spacing.tap}` on both axes (F-10), axe runs with the tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, and `wcag22aa`, and a focus walk sees the ring at every stop with nothing hidden under the sticky header (AD-27, NFR-3)
**And** the pass runs under mobile emulation in Chromium and WebKit and at plain widths in Firefox, after asserting `(hover: hover) and (pointer: fine)` is false, and at 360 and 320 asserts that the set of link and control names with Menú open equals the set at 1440 and that no two text boxes intersect, in the resting state, with the menu dialog open and scrolled to Salir, Filtros open, a refused form, and a confirm dialog, axe running over the same states (AD-27)
**And** after each focus rule the focus walk asserts the focused box clears the sticky header and sticky column headers at 360 and 1440, again with text at 200 percent once the shell shows narrow at 1440, and a text spacing override at 360 asserts no clip and no overlap (AD-27)
**And** the pass blocks in CI, and its local command joins the pre-push list (AD-27; this duty of the first CI story lands here, where the pass first exists)

### Story 3.3: The shell, its navigation, and one strings module

As the owner,
I want one header, sidebar, and menu on every signed-in screen, offering only the screens that exist,
So that I always know where I am and never follow a link to a missing page.

**Builds from:** FR-3, FR-60, FR-61, FR-62, NFR-3, AD-5 (the shell focus hook), AD-6 (codes mapped to strings), AD-22, AD-23, AD-24, UX-DR5, UX-DR7, UX-DR8, UX-DR15, UX-DR19, UX-DR23, UX-DR24, UX-DR27, UX-DR28.

**Screen and states:** the shell (Surface walk, Shell: Menú open); every signed-in screen's page-title and document title.

**Design skills and guides:** frontend-design (the new shell), apple-design (hover, focus, and press states), mobile-native (the dynamic viewport, touch, overscroll), animate (the control's `border-color` transition, reduced motion); `ui-components/navbar.md`, `ui-components/navigation-drawer.md`, `ui-behaviors/prevent-page-scroll-under-modal-dialog.md`, `ui-components/dialog.md`, `ui-atoms/state-aware-sticky-headers.md`, `accessibility/respect-os-text-scale.md`, `css/size-aware-styling.md`.

**Acceptance Criteria:**

**Given** a signed-in screen
**When** it renders
**Then** the app-header is sticky and never hides, the wordmark links to Resumen, and Salir sits alone at its right, so every screen offers sign-out (FR-3, UX-DR7)
**And** at `{breakpoint.one}` and up the sidebar-nav sits sticky beside the content as a nav landmark of plain links in the groups Día a día and Control, listing only screens that exist, each later screen story adding its own entry, and the Planear group and its label never render in Release 1 (FR-60, UX-DR15)
**And** the current page's nav-link carries the emphasis underline with `aria-current="page"`, and on a detail screen the parent's link carries it with `aria-current="true"` (UX-DR7)
**And** below the breakpoint the header shows the wordmark and Menú, which opens the native modal menu-dialog named Menú: Cerrar first and focused, the same groups, then Salir, on the dynamic viewport with its overscroll contained, Escape or Cerrar returning focus to Menú, no light dismiss, and the page behind inert (Surface walk, Shell: Menú open)
**And** Saltar al contenido is the first tab stop and moves focus to the main landmark, and `scroll-padding-top` is measured from the rendered sticky header into one app-prefixed custom property, so focus is never hidden under it, at 200 percent text included (AD-22, WCAG 2.4.11)
**And** the shell switches on an em-based media query and rows on a container query, both at `{breakpoint.one}` (AD-22, UX-DR5)
**And** every page has one h1 reading its screen's IA name and a document title of that h1 followed by " · Cuatro Finance" (UX-DR15)
**And** screen addresses are the lowercase ASCII slugs of the Spanish screen names, and the fixed strings live in `lib/core/strings` keyed by name, with each error code mapped to its fixed string (AD-24, AD-6)
**And** the shell's status-line, result-line, and field-error announcer elements exist, empty, before their text arrives (AD-22)
**And** every string in `lib/core/strings` is Spanish with FR-62's Colombian financial terms, and a test refuses an em dash, an en dash, or a double hyphen in any of them (FR-62)
**And** one shell hook keyed on the address runs after every navigation, document load or client: it closes the menu dialog, then focuses the outcome line (the result-line, or the status-line a create's redirect carries) or the h1, each with `tabindex="-1"`, and otherwise resets focus to the document start so the skip link comes next; from Story 3.5, where the journey harness lands, a journey assertion checks `document.activeElement` after each filter, paging, create, and navigation step, each joining as its screen arrives (AD-5)

### Story 3.4: Sessions in the shell, the shared dialog, and the error pages

As the owner,
I want a warning before my session ends, a sign-out that reaches every open tab, and a plain error page when something fails,
So that I never lose a page silently or find a live tab of an ended session.

**Builds from:** FR-3, FR-4, NFR-4, WCAG 2.2.1, UX rule A4, AD-4, AD-5 (the server action result shape), AD-21 (the shared dialog), AD-27 (the idle warning clock step), UX-DR12, UX-DR16.

**Screen and states:** the shell (Surface walk: Idle warning, Session ended); the error page (Page error; not found).

**Design skills and guides:** apple-design (focus), animate (reduced motion); `ui-components/dialog.md`.

**Acceptance Criteria:**

**Given** a signed-in page
**When** the idle deadline is two minutes away
**Then** the idle warning opens: a native modal dialog named by one sentence that states the time in words with no countdown and says unsaved input will be lost, with Seguir conectado first and focused, then Salir (NFR-4; Idle warning)
**And** Seguir conectado, or Escape through the dialog's cancel event, calls the authenticated keep-alive server action, which restarts the idle clock and may repeat without limit, and the 24-hour end gives no warning (AD-4, WCAG 2.2.1)
**And** the shell posts sign-out and keep-alive on one same-origin `BroadcastChannel`, so after Salir every open tab, Back, and a restored tab show Iniciar sesión, and after Seguir conectado every tab reschedules its warning; on `visibilitychange`, `pageshow`, and every timer the shell goes to Iniciar sesión once the deadline has passed (FR-3, AD-4; Session ended)
**And** one shared client dialog component takes the heading it is labelled by and the consequence line it is described by, puts `autofocus` on Cerrar, Cancelar, or Seguir conectado, never renders the `open` attribute, and supports one nested idle warning; a Chromium test shows one Escape closes only the idle warning when it opens over another dialog (AD-21)
**And** a page error and a not-found show the error-page, a heading, one line, and the header's exits, the same for a record that does not exist and one that is not the owner's (FR-4; Page error; not found)
**And** every response that slides the window carries the remaining seconds, which the shell posts on the same `BroadcastChannel`; each tab reschedules its warning and closes one already open (AD-4)
**And** once Story 3.5's journey harness lands, a journey step under Playwright's clock opens the idle warning, asserts focus on Seguir conectado, presses Escape, and asserts the keep-alive call and a later deadline (AD-4, AD-27)
**And** a server action returns `{ ok: true, writeId, message }` or `{ ok: false, code, fieldErrors, values, current }`, and a response not of that shape, an Access login among them, is treated as an ended session that keeps the typed values (AD-5, A4)

### Story 3.5: Iniciar sesión rebuilt

As the owner,
I want to sign in with my email, password, and a TOTP code, set TOTP up from a QR code, and use a backup code when my authenticator is away, on the redesigned screen,
So that only I get in and the screen works with my password manager.

**Builds from:** FR-1, FR-2, FR-8, FR-14 (the README's sign-in and TOTP steps), FR-64, NFR-3 (3.3.7, 3.3.8), NFR-4, NFR-10, deferred item 1, UX rule A7, AD-3 (no code in a stored outcome), AD-16 (the served paths, the trusted-device skip, cookies and origins, TOTP replay and skew, backup code use, the otp-field), AD-21 (the QR code, the otpauth URI), AD-27 (the journey harness), UX-DR11, UX-DR22; EXPERIENCE.md, Screens, Iniciar sesión.

**Screen and states:** Iniciar sesión, with the Surface walk states Field error, TOTP incomplete, Step changed, Setup awaiting its first code, Backup codes shown, Attempts refused, Session ended, and Busy submit (Client connecting arrives with Epic 7).

**Design skills and guides:** frontend-design (the new screen), apple-design (type, hover, focus, and press states), mobile-native (the email, password, and code inputs, touch); `forms/autofill-sign-in-form.md` (Build a sign-in form that follows best practice), `forms/sms-otp-form.md` (SMS OTP form verification), `forms/validate-input-after-interaction.md`, `forms/required-field-feedback.md`, `accessibility/accessible-error-announcement.md`.

**Acceptance Criteria:**

**Given** a signed-out request to any screen address other than Iniciar sesión
**When** it arrives
**Then** it lands on Iniciar sesión, whose header shows only the wordmark as plain text, with no sign-up surface and no sign-in method beyond password with TOTP (FR-2, FR-8)
**And** step one holds the email field (type email, autocomplete username, no spellcheck) and the password field (autocomplete current-password, with Mostrar, paste and password managers accepted); a wrong email or password reads as one line naming both, only the email stays filled, and the password clears (Field error; 3.3.7, 3.3.8)
**And** step two holds one code field with autocomplete one-time-code and a hint above it, never split into boxes, accepting a TOTP code or a backup code; a wrong TOTP code or a used backup code leaves TOTP incomplete, so no screen opens, and each backup code works once (FR-1; TOTP incomplete)
**And** each later step's section-heading names it (Código de verificación, Configura tu autenticador, Tus códigos de respaldo) and takes focus when the step changes (Step changed)
**And** first-time setup shows the server-rendered qr-code named Código QR para tu aplicación de autenticación, the setup key below it as mono text labelled Clave de configuración with Copiar, then the code field with its hint El código de tu aplicación de autenticación, and TOTP activates only after one valid code (FR-1; Setup awaiting its first code)
**And** the backup codes show once in a code-list with Copiar and the line Solo se muestran una vez., Códigos copiados. after Copiar, and a control leads on to Resumen; a reload or Back lands on Resumen without the codes and without making new ones, with one line saying that new codes come from Regenerar códigos de respaldo in Configuración, and no stored outcome or audit entry holds a code (FR-1, AD-3; Backup codes shown)
**And** refused attempts show a notice above the form, only the email staying filled (FR-64; Attempts refused), and the next request after a session ends shows the session ended notice, signing in again returning the owner to the address they were on (NFR-4; Session ended)
**And** a busy submit takes the control's busy look and submits once (A7; Busy submit)
**And** the old sign-in and TOTP routes and components go, any of the five accepted lint warnings their code carried goes with them and lint's allowance drops to match, and the exclusion list shrinks (deferred item 1, AD-20)
**And** the journey harness runs in CI with Playwright and the `otpauth` test authenticator, and the UJ-1 check's sign-in step passes (NFR-10, AD-27)
**And** the app serves an explicit list of better-auth paths, every other one disabled; TOTP can be moved but never turned off, and the two-factor plugin's trusted-device skip is off, so every sign-in asks for TOTP (FR-2, AD-16)
**And** cookies are `Secure`, `HttpOnly`, `SameSite=Lax` or stricter, and host-only, and trusted origins are exactly the public origin, server actions accepting no other origin (AD-16)
**And** a TOTP code accepted once is refused again within its window, at most one step of skew is accepted either side, and a backup code is consumed in one conditional statement (AD-16)
**And** the sign-in code field keeps the text keyboard with `autocomplete="one-time-code"` and never alters what was typed (`autocapitalize="none"`, `autocorrect="off"`, `spellcheck="false"`), a recorded departure from the guide's numeric input mode, while the setup field, which takes only a TOTP code, keeps `inputmode="numeric"` (AD-16)
**And** the otpauth URI never appears in a URL or a cache (AD-21)
**And** the README's sign-in and TOTP setup steps describe the rebuilt flow exactly, with no step added or skipped (FR-14)

### Story 3.6: The shared post-sign-in redirect rebuilt

As the owner,
I want the post-sign-in redirect in the shared sign-in client code rebuilt,
So that signing in lands on Resumen or on the return address AD-4 accepts, and the last accepted redirect lint warning goes (deferred item 1).

**Builds from:** deferred item 1, AD-1 (the browser auth client's removal), AD-4 (the return address), NFR-10.

**Acceptance Criteria:**

**Given** the redirect in the shared sign-in client code, the one a rebuilt screen does not clear
**When** it is rebuilt
**Then** signing in lands on Resumen, or on the address the owner was on when a session ended, which is accepted only when it starts with one `/` not followed by `/` or `\` (AD-4)
**And** its accepted lint warning goes, lint's allowance drops to match, and lint passes with no other warning (deferred item 1, NFR-10)
**And** the change is accepted against the UJ-1 check's sign-in step, and again against the UJ-2 check when that lands in Epic 7 (deferred item 1)
**And** the browser auth client is removed once no screen uses it (AD-1)

### Story 3.7: Cuentas rebuilt

As the owner,
I want every account in its group with its position in words, my net worth written out as a sum, and a form to add an account,
So that I see where I stand and set up my ledger in one place.

**Builds from:** FR-5, FR-12, FR-18, FR-20, FR-45, NFR-7, NFR-8, AD-5, UX-DR13, UX-DR20; EXPERIENCE.md, Screens, Cuentas.

**Screen and states:** Cuentas, with the Surface walk states Empty, One group empty, Loading, Field error, save failed, busy submit, Provisional, manual, desactualizado, A part left out, Archived account, and Asset below zero (Deleted account arrives with Story 3.9).

**Design skills and guides:** frontend-design (the new screen), apple-design (hover, focus, and press states), mobile-native (the form's inputs, touch); `ui-atoms/responsive-table.md`, `forms/validate-input-after-interaction.md`, `forms/required-field-feedback.md`, `accessibility/accessible-error-announcement.md`, `ui-behaviors/dynamic-sort.md`.

**Acceptance Criteria:**

**Given** the owner's accounts
**When** Cuentas renders
**Then** they sit in the Activos and Deudas groups, each a section-heading over account-rows in a fixed order by group then by name, the order stated in words, and a group with no account is omitted (One group empty)
**And** each row carries the account's name as its one link to Cuenta and its row header, its type in words, the institution label the owner typed, the masked number (the last four digits), its current through date (Al día hasta its opening date until a first reconciliation exists; none for an account that receives no statements), and its position, under the columns Cuenta, Tipo, Al día, and Posición (FR-18, NFR-7)
**And** an asset reads Saldo and its figure, a liability Deuda and a positive figure (Deuda COP 0 when nothing is owed), an overpaid card Saldo a favor while staying in Deudas, and an asset below zero Sobregiro and a positive figure, staying in Activos and lowering the Activos line (Asset below zero; UX-DR20)
**And** a USD row shows its COP value at the latest TRM with the TRM date after it, under the freshness states (FR-20, NFR-8; Provisional, manual, desactualizado)
**And** the net worth sum reads Activos, Deudas, and Patrimonio neto written out as a sum, the one place debt subtracts, USD at the latest TRM with each date shown, naming in words any part it cannot count (FR-45, FR-20; A part left out)
**And** archived accounts sit in an Archivadas group at the end, each reading Archivada and still counted in net worth (FR-12; Archived account)
**And** the Nueva cuenta disclosure below the groups, open with Aún no tienes cuentas when there is no account (Empty), takes the name, type, currency, institution label, opening balance and opening date (for a liability, the starting debt), whether it receives statements, and the masked number, keeping only the last four digits of a full number typed (FR-18)
**And** the opening balance is the balance at the end of its opening date, the opening values are set once here, and a repeated submit creates one account (FR-18, A7; Field error, save failed, busy submit)
**And** the old accounts route and components go, the JSON API under `/api/accounts` retires with them, and the exclusion list shrinks (AD-5, AD-20)

### Story 3.8: Movimientos and Nuevo movimiento rebuilt

As the owner,
I want my transactions listed newest first and a form to add one, with a warning before a likely duplicate or a date the opening balance already covers,
So that I can record what Claude cannot and never count a charge twice.

**Builds from:** FR-9, FR-10, FR-11, FR-18, FR-20, FR-56 (A-5), R-13, NFR-3 (3.3.7), deferred item 1, AD-5, AD-6 (the acknowledgement pattern), AD-12, UX-DR10, UX-DR11, UX-DR20; EXPERIENCE.md, Screens, Movimientos (the list and Nuevo movimiento).

**Screen and states:** Movimientos, with the Surface walk states Empty, Loading, Likely duplicate; a date on or before the opening, Field error, save failed, busy submit, and Saved (No match, Voided shown, and Range refused arrive with the feed's filters in Epic 11, and Provisional with rates pending in Story 6.2).

**Design skills and guides:** frontend-design (the new screen), apple-design (hover, focus, and press states), mobile-native (the amount, date, and text inputs, touch); `ui-atoms/responsive-table.md`, `ui-atoms/state-aware-sticky-headers.md`, `ui-components/dialog.md`, `forms/validate-input-after-interaction.md`, `forms/required-field-feedback.md`, `accessibility/accessible-error-announcement.md`, `ui-behaviors/dynamic-sort.md`.

**Acceptance Criteria:**

**Given** the owner's transactions
**When** Movimientos renders
**Then** at the wide layout they form a data-table with the columns Fecha, Descripción, Cuenta, Categoría, Fuente, and Monto, the last right aligned, the mono headers visible under the sticky header, newest first with that order stated in words, and below a `{breakpoint.one}` container the same markup restacks into stacked-rows that keep every cell's column name for assistive technology; nothing truncates (UX-DR10)
**And** paging is Anterior and Siguiente with the position, as in 1 a 50 de 312, at 50 per page, each transaction once per pass while others are added or voided (FR-9, FR-10, AD-12), an adjustment shows its reason, and with no transaction the empty-line reads Aún no tienes movimientos. (FR-18; Empty)
**And** the Nuevo movimiento disclosure above the list takes the account (active accounts only), the direction as a Débito or Crédito radio whose hint names its effect, the date (required, defaulting to today's Bogotá date), the amount, the description, the category, and the notes, each field of the kind Interaction Primitives names, and every field keeps what was typed after an error (FR-11, 3.3.7)
**And** a debit lowers an asset account's balance and raises a liability account's debt, and a credit does the opposite (FR-11)
**And** the transaction and its account's balance change are saved in one atomic step through `runWrite`, and on failure neither is saved (FR-11; Field error, save failed, busy submit)
**And** a transaction entered at 21:00 in Bogotá keeps that Bogotá date, and amount and date text parse under R-13, refused text keeping what was typed with its reason (FR-11, R-13)
**And** every transaction carries its account's currency, and a USD transaction leaves the locked-rate columns Story 2.5 adds empty, never holding a stale rate, and counts at the latest TRM as Cuentas and Resumen do; Story 6.2 locks it at the TRM of its date and adds rates pending (FR-20)
**And** before saving, the likely-duplicate check (the same account and amount within 3 business days either side, A-5) and the check for a date on or before the account's opening date run through the acknowledgement pattern, and either opens the confirm-dialog ¿Guardar de todos modos?, listing the candidate or naming the opening date, where the owner saves anyway or cancels (FR-11, AD-6; Likely duplicate; a date on or before the opening)
**And** a successful save returns the saved transaction and shows it in the list without a reload where it matches the page, the status-line naming it, and a repeated submit saves once (FR-11, A7; Saved)
**And** each row's description becomes the link to Movimiento when that screen lands in Epic 11, transfers join the form in Epic 6, and a card's cuota fields in Epic 10
**And** the old transaction form goes with its accepted lint warning, lint's allowance drops to match, and the exclusion list shrinks (deferred item 1, AD-20)

### Story 3.9: Cuenta rebuilt: details, opening values, archive, and delete

As the owner,
I want one page per account where I edit its details, see its opening values and adjust them with a reason, and archive or delete it,
So that editing and closing an account always keep the ledger whole.

**Builds from:** FR-4, FR-5, FR-12, FR-18, FR-55, AD-3 (archive is owner-only), AD-10 (adjustments), UX-DR21; EXPERIENCE.md, Screens, Cuenta (header, items 2 and 5), Provenance, confirmation, and undo (Every confirmation).

**Screen and states:** Cuenta, with the Surface walk states Not found, Loading, Archived, Delete absent, and Refused as changed; field error, save failed, busy submit; and Cuentas' Deleted account.

**Design skills and guides:** frontend-design (the new screen), apple-design (hover, focus, and press states), mobile-native (the form's inputs, touch); `ui-components/dialog.md`, `forms/validate-input-after-interaction.md`, `forms/required-field-feedback.md`, `accessibility/accessible-error-announcement.md`, `ui-behaviors/dynamic-sort.md`.

**Acceptance Criteria:**

**Given** one of the owner's accounts
**When** its Cuenta opens
**Then** the h1 is the account's name, followed by its type in words, its position, and a text-link to Movimientos, and a record that does not exist or is not the owner's shows the same not-found (FR-4; Not found)
**And** editing details changes only the fields the form shows and keeps every other, its UVR setting included; once the account has transactions, its type and currency show as text, not fields, and a balance or a debt changes only through transactions, adjustments included (FR-12, FR-5)
**And** the opening balance and date, or the starting debt, show as set at creation, and any later change is an adjustment with a reason, listed here and shown in Movimientos (FR-18, AD-10)
**And** an account with transactions, voided ones included, offers archive, not delete (Delete absent); archive is an owner-only command that acts at once, after which the account keeps its history and its balance in net worth, takes no new transactions, and leaves the pickers (FR-12, FR-55, AD-3; Archived), its Deshacer link arriving with undo in Epic 8
**And** only an account without transactions offers Eliminar, which asks first in a confirm-dialog; after it the owner lands on Cuentas, whose status-line names the deleted account with no Deshacer and takes focus (FR-12; Cuentas: Deleted account; owner ruling 4 below the Epic List)
**And** a save whose account changed since the page loaded changes nothing and names the write that changed it beside the current value, keeping what was typed (A6; Refused as changed), and a repeated submit applies once (A7)
**And** the old account edit screen goes, with any accepted lint warning its code carried, and the exclusion list shrinks (deferred item 1, AD-20)

### Story 3.10: Resumen rebuilt, and the root address

As the owner,
I want to land after sign-in on a summary that shows my net worth with the dates of the rates it used, or a pointer to add my first account,
So that I see where I stand at a glance.

**Builds from:** FR-13, FR-20, FR-45, FR-60 (no old screen kept), NFR-8, AD-1 (the helper removals), AD-9, AD-14, AD-21 (the package deletions), UX-DR4, UX-DR8, UX-DR20; EXPERIENCE.md, Screens, Resumen (items 1 and 2).

**Screen and states:** Resumen, with the Surface walk states Empty, Populated, Loading, Error, Provisional, manual, desactualizado, and A part left out; the root address (Signed in; signed out). The debt summary, the review count, and the current through list arrive with Epics 10, 9, and 12.

**Design skills and guides:** frontend-design (the new screen), apple-design (type and the headline figure, focus states), mobile-native (text at 200 percent on a phone); `accessibility/respect-os-text-scale.md`, `css/size-aware-styling.md`.

**Acceptance Criteria:**

**Given** a signed-in owner
**When** they sign in or open the root address
**Then** Resumen is the landing screen, and the root address sends the owner to Resumen when signed in and to Iniciar sesión when signed out, rendering no content of its own (FR-45, FR-13; Root address: Signed in; signed out)
**And** with no accounts, Resumen shows only the empty-line Aún no tienes cuentas and the standalone text-link Crea la primera en Cuentas at the tap floor, which lands on the open Nueva cuenta form (FR-45; Empty)
**And** Patrimonio neto is the page's one headline-figure: every currency converts to COP before adding, USD at the latest TRM (crypto at the latest price once crypto accounts exist in Epic 10), debts subtract, and the conversion dates follow in secondary text (FR-45, NFR-8; Populated)
**And** a part the total cannot count, such as an account with no TRM yet, is named in words beside the figure with a link to its Cuenta, and, from Story 6.2, a total that counts a pending rate reads provisional (FR-20; A part left out; Provisional, manual, desactualizado)
**And** the headline figure caps its size by its column, so a figure of up to nine digits stays on one line at 360 CSS px with text at 200 percent, and a longer one breaks only after a thousands dot (UX-DR4)
**And** each section shows its own loading, and a failure shows the error-page (Loading; Error)
**And** the old dashboard route and components go, with any accepted lint warning their code carried, and the exclusion list shrinks (deferred item 1, AD-20)
**And** with the last old screen gone, the exclusion list holds only the prose trees, and the packages AD-21 names (shadcn with its `components.json`, Base UI, class-variance-authority, tailwind-merge, tw-animate-css, react-hook-form, `@hookform/resolvers`, input-otp, `@phosphor-icons/react`, and Storybook with its packages, config entry, and `.storybook/`) are deleted, with the class-name helper and `clsx` and the JSON API's auth helper (AD-21, AD-1, FR-60)

## Epic 4: The ledger protected: backups, restore, export, alerts, and recovery

The owner's data survives anything: daily encrypted off-server backups, proven restores, an export of every record, an email alert when something fails, and a way back in when TOTP is lost (interleave step 4).

**Owner tasks before this epic's stories:** OT-3 (the VPS CPU architecture) before the image story, Story 4.2; OT-4 (the B2 bucket with Object Lock and the worker's key) and OT-5 (the Healthchecks.io check) before Story 4.4; OT-6 (generate the recovery identity on the owner's machine and hand over only its public key for `ops/`; keep its private key in the restore set in the password manager, apart from the TOTP seed and backup codes) with Story 4.9. **After this epic:** OT-7 (the manual restore check and the FR-63 drill, recorded) before Epic 5.

### Story 4.1: The job runner and the health endpoint's first parts

As the owner,
I want one worker running every scheduled job on the Bogotá calendar, catching up after downtime, and reporting failures,
So that no job fails silently and the health endpoint knows when one does.

**Builds from:** NFR-2, NFR-11, AD-15, AD-31 (`/health`, the runner heartbeat), AD-25 (the release field), AD-30 (the worker's env loading), deferred item 5 (the worker in its scope), addendum 3.2.

**Acceptance Criteria:**

**Given** the worker process, run as its own process through `tsx` moved to dependencies with no bundle step
**When** it runs
**Then** it holds the one job list in code, each entry declaring its Bogotá period, its release, and one in-use predicate, and the runner, `/health`, and Estado del sistema read only that list (AD-15, AD-25)
**And** every minute the runner starts each job whose current period has no success, so a run missed during downtime catches up; end-of-day jobs run after the Bogotá day ends (NFR-2, AD-15)
**And** every scheduled job is level-triggered: it evaluates every subject due from the start of its first period up to the end of its current period whose key was never inserted, and raises each alert once with its original date (AD-15)
**And** after a failed run the job waits before its next attempt, the wait doubling from 1 minute and capped at the smaller of 1 hour and its period, and resets on a success; a Postgres advisory lock per job prevents overlap (AD-15)
**And** job state (last success, last failure with its code, consecutive failures, the periods a run covered) lives in one table owned by ops; this needs a migration (AD-15)
**And** `/health` answers its reach, readiness (the worker's runner heartbeat fresh among its conditions), and jobs parts, each a status only; a failed job, or a job in use with no success within twice its interval, marks it failing (NFR-11, AD-31)
**And** the worker reads the same env files with the same precedence as the app, and production only the process environment (deferred item 5, AD-30)
**And** a queue or timer created in a route handler or component is refused in review, as the plan's rule states (addendum 3.2)

### Story 4.2: One image for the app and the worker, published from CI

As the owner,
I want the app and its worker built as one image from a clean checkout and published by CI,
So that what deploys is exactly what passed the checks.

**Builds from:** FR-16, AD-26 (the image, the public package), AD-27 (the build, attest, and push job), AD-28 (the build date label), AD-32 (security updates in the Dockerfile), Stack (`node:24-trixie-slim`, `postgresql-client-18`, age 1.3.2), deferred item 2.

**Acceptance Criteria:**

**Given** a push to `main` whose gate jobs all pass
**When** the build, attest, and push job runs, needing every gate job
**Then** one `cuatro-finance` image is built from a clean checkout with the frozen lockfile, for the CPU architecture the owner chose (OT-3), tagged with its commit sha and its rebuild date, attested, and pushed to GHCR (FR-16, AD-26, AD-27)
**And** the image runs as the app or as the worker from the same build, pins `node:24-trixie-slim` (a major and a Debian release, never a digest or a floating tag), carries `postgresql-client-18` from the PostgreSQL project's repository and age 1.3.2 verified by its checksum, and applies the distribution's security updates while building (AD-26, AD-32, Stack)
**And** the `cuatro-finance` package is public, made so by this story, the first CI story that publishes it, and `ops/release-record.md` notes it (AD-26)
**And** the image carries a label with its build date (AD-28)

### Story 4.3: The Compose topology, development, and the local drill stack

As the owner,
I want the deployment's services on private networks, development on a plain local database, and a local drill stack built from the production images,
So that nothing but the app is ever reachable and drills run on what actually deploys.

**Builds from:** FR-6, FR-16, NFR-12, AD-26, AD-30 (`APP_ENV`, per-service secret files), architecture memlog L43.

**Acceptance Criteria:**

**Given** the host Compose project
**When** it runs
**Then** it holds five services, `app`, `worker`, `db`, `scratch-db`, and `cloudflared`, with `db` on an internal network with `app` and `worker`, `scratch-db` on an internal network only `worker` joins, and `cloudflared` reaching only `app`, so the database and the job runner accept connections only from the app's side over a private network and no service but the app is reachable from outside the host (FR-6, FR-16, AD-26)
**And** each service has a memory limit, the host has a swap file, and `scratch-db` runs on a tmpfs sized above the database (AD-26)
**And** the app, the database, and the job runner deploy as one unit (FR-16)
**And** the development Compose file runs Postgres alone on loopback, with the same PostgreSQL 18 image, and Redis, Caddy, and `docker/` are removed (AD-26)
**And** a local drill stack runs from the production images on the same networks with a fictional ledger, under `APP_ENV=drill` and reachable only from loopback (AD-26, AD-30)
**And** each service gets its own env file holding only its credentials (the storage key and check identity only in `worker`, the tunnel token only in `cloudflared`, the migration credential only in the migration step), mounted read-only into that service alone and never written into a backup (AD-30)

### Story 4.4: The daily encrypted backup

As the owner,
I want the database backed up every day, encrypted, to off-server storage that the server itself cannot delete or overwrite,
So that the ledger survives losing the host.

**Builds from:** FR-15, NFR-12, AD-15, AD-29, Stack (age, Backblaze B2, Healthchecks.io), architecture Deferred (the backup upload client; a dump far larger than the previous one).

**Acceptance Criteria:**

**Given** the B2 bucket with Object Lock and the worker's key (OT-4) and the Healthchecks.io check (OT-5)
**When** the daily backup job runs, the runner's first job
**Then** it dumps the database with `pg_dump` from the PostgreSQL 18 client, encrypts it with age to two recipients, streams it to the bucket, and verifies the upload, recording a manifest with the row counts and account balances at backup time (FR-15, AD-29)
**And** the daily job opens one repeatable-read transaction, computes the manifest's check values there (row counts and the ledger's balance query), exports its snapshot, and runs `pg_dump -Fc --snapshot` on it (AD-29)
**And** `pg_dump` streams into age for two recipients and on to the upload, with no unencrypted file on disk (AD-29)
**And** the manifest records the copy's size and the last applied migration, is sealed with age to the same recipients, and is uploaded beside the copy, object names carrying the date and time only (AD-29)
**And** a copy is verified when its size and the checksum B2 reports equal the local values and B2 reports compliance-mode retention of at least 29 days on it; anything less counts as no backup (AD-29)
**And** before it dumps, the daily job checks whether the bucket already holds a verified copy that the daily job itself uploaded for its period, by the object name it records in job state before uploading, and when it does it only records success; the deploy's on-demand backup always dumps and never counts as the daily job's copy or success for a period (AD-29)
**And** the off-server copy is kept 30 days, the storage enforces that retention, and the worker's key can list, read, write, and read file retention but never delete or write retention, so the server's own credential cannot delete or overwrite the copy (FR-15, AD-29)
**And** the upload client streams, reports each copy's checksum and retention, and never deletes (architecture Deferred)
**And** the worker pings the Healthchecks.io check after each verified upload, the backup alert path apart from the host's own report (AD-29)
**And** this story sets the bound past which a dump far larger than the previous one is refused (architecture Deferred)
**And** the R2 fallback is used only on AD-29's stated condition, and if neither lock can be enabled the story stops for the owner's NFR-12 ruling; storage-enforced retention is never dropped (AD-29)
**And** a run's failure shows in job state with its code (NFR-11)

### Story 4.5: The outbox, the email channel, and Alertas

As the owner,
I want time-sensitive notices emailed to me with no amounts and kept in one alert list in the app,
So that I hear about failures, repeated failed attempts, and access recovery even when I am not looking.

**Builds from:** FR-48 (the email channel, the alert list, and the types available now), FR-64 (the always-on alert), FR-2 and FR-63 (access recovery from the server), NFR-7, NFR-11, A-13, AD-15 (the outbox, natural keys, send order), AD-31 (Resend), UX-DR13 (alert-row); EXPERIENCE.md, Screens, Alertas.

**Screen and states:** Alertas, with the Surface walk states Empty, Failed send, and Loading (Today's count arrives with Claude's writes in Epic 7).

**Design skills and guides:** frontend-design (the new screen), apple-design (hover, focus, and press states), mobile-native (touch); `ui-atoms/responsive-table.md`.

**Acceptance Criteria:**

**Given** a write that raises an alert
**When** it commits
**Then** the alert lands in the alert list and its send is an outbox row written in the same `runWrite`, never inserted twice for its type's natural key; this needs the alert and outbox migrations (FR-48, AD-15)
**And** the outbox drains every minute with retries, a new connected client alert within 5 minutes and a scheduled one within 1 hour of its job; a row still unsent past its bound is a failed send that fails the drain job, and the drain checks the subject again before sending (A-13, AD-15)
**And** each send passes its outbox row id as the provider's idempotency key, sends are counted per provider day with the always-on types sent first, and a send refused for quota is a failed send (AD-15)
**And** email goes through Resend from the sending domain verified in OT-15; until then, development and CI send through a test transport
**And** an alert email holds the alert type, a count for a type that carries one, and a link to the app, and never an amount, balance, merchant, or account detail (FR-48, NFR-7)
**And** the repeated failed attempts alert (FR-64) and the access recovery from the server alert, raised by a provisioning or TOTP recovery run, are always on with no setting (FR-48)
**And** Alertas lists one alert-row per alert, newest first with the order stated in words, under the columns Tipo, Fecha, Hora, and Detalle, each naming its type in words and its date and 24-hour Bogotá time, paged at 50 with its full count; Intentos fallidos repetidos and Espacio de copias casi lleno point only to their own row, which carries no link; a link with no account or client reads the name of the screen it opens; a row whose target screen does not exist yet carries no link (FR-48, FR-60)
**And** with no alert the empty-line reads Aún no hay alertas. (Empty); a failed send reads Envío fallido with the accent dot on its row, and a line above the list counts failed sends (FR-48, NFR-11; Failed send)
**And** Alertas joins the Día a día group of the sidebar-nav (FR-60)

### Story 4.6: Restore checks, backup age checks, and their alerts

As the owner,
I want a restore of the latest backup proven automatically every month and on demand before a risky migration, and an alert when backups or checks go stale,
So that I know the backups actually restore.

**Builds from:** FR-15, FR-48 (failed backup or restore check; backup storage nearly full), NFR-11, A-12, AD-15, AD-29.

**Acceptance Criteria:**

**Given** the latest verified off-server copy
**When** the monthly restore check runs, or the owner runs it on demand as the manual restore check
**Then** it restores that copy into `scratch-db` and passes when the row counts and account balances equal those recorded at backup time, and its result shows in the app (FR-15, NFR-11, AD-29)
**And** the check streams the decrypted dump into `scratch-db` without plaintext on persistent disk and drops the restored database when it ends, pass or fail (AD-29)
**And** it compares values only when the restored schema matches the manifest's migration, and decrypts one stored TOTP secret with the auth secret, reporting that decryption as pass or fail only (AD-29)
**And** a failed check, no passing check within 35 days, or no verified backup within 26 hours raises the Copia de seguridad fallida or Prueba de restauración fallida alert, always on, and marks `/health` failing (FR-15, FR-48, A-12, AD-29)
**And** an hourly age check finds those conditions, and raises the always-on Espacio de copias casi lleno alert when the newest copy's size multiplied by the sum of 31 and the number of on-demand copies still under retention passes 60 percent of the free 10 GB, once per crossing, the same condition failing `/health`'s backup part (FR-48, AD-15, AD-29)
**And** the manual run takes the monthly check's job on demand on the host, so real data never leaves it (architecture memlog L43)

### Story 4.7: Configuración, Estado del sistema

As the owner,
I want one place that shows every scheduled job's last success and failure, the last restore result, and failed sends,
So that I see what the system is doing without reading logs.

**Builds from:** NFR-11, FR-15, FR-48, AD-31 (failed jobs and sends in the app); EXPERIENCE.md, Screens, Configuración (Estado del sistema).

**Screen and states:** Configuración, with the Surface walk states Loading, Job failed, Restore check failed, and Failed sends (Last good value in use, Manual rate, and Connection off arrive with Epics 6 and 7).

**Design skills and guides:** frontend-design (the new screen), apple-design (focus states); none of the guides applies beyond the shell's.

**Acceptance Criteria:**

**Given** the job list
**When** Configuración's Estado del sistema section renders
**Then** it shows one list-row per scheduled job in use, each with its last success time, each later job story adding its row (NFR-11)
**And** a failed job reads Fallido with the accent dot and its last success time, and a job in use with no success within twice its interval shows as failed (NFR-11; Job failed)
**And** the restore check's last result reads Superada when it passed and Fallida otherwise (FR-15; Restore check failed)
**And** failed alert sends are counted here (FR-48; Failed sends)
**And** Configuración joins the Control group of the sidebar-nav, with one section-heading per section, and Alertas' backup and restore check rows now link to Estado del sistema (FR-60, FR-48)

### Story 4.8: Export every record type

As the owner,
I want every record type downloadable as a file with its exact stored values,
So that my data is never locked inside the app.

**Builds from:** FR-15 (export), addendum 3.8 (the audit log in the export), AD-29 (export), Consistency Conventions (Money on the wire); EXPERIENCE.md, Screens, Configuración (Exportar).

**Screen and states:** Configuración, with the Surface walk state Export links; download failed.

**Design skills and guides:** apple-design (focus states); none further.

**Acceptance Criteria:**

**Given** Configuración's Exportar section
**When** the owner follows a record type's download link
**Then** one CSV per existing record type streams from a guarded download route answering `no-store`, the audit log included, each module registering its own tables, so each later feature extends the export to its records (FR-15, AD-29)
**And** the export leaves out every credential, secret, session, and token record, grants exporting only their dates and state, reads each record type's tables in one repeatable-read transaction, and is never written to disk (AD-29)
**And** a test fails when a table holding owner records is not registered with the export (FR-15)
**And** the export writes stored values exactly, amounts as exact decimal strings in major units with a currency code on every amount, dates in ISO, never the display rounding (FR-15)
**And** a text cell that begins with =, +, -, @, a tab, a carriage return, or an apostrophe is written with one leading apostrophe, a reversible rule the README documents, and amounts and dates are never escaped (FR-15)
**And** a download that fails before it starts opens the error-page with No se pudo exportar; nada cambió. and its cause, and one cut off mid-stream ends as a failed download in the browser (Export links; download failed)

### Story 4.9: The restore runbook and the restore set

As the owner,
I want a written runbook that restores a working app from the off-server copy within 4 hours, using only that copy and keys I hold outside the server,
So that losing the host never loses the ledger.

**Builds from:** FR-15 (RTO 4 hours, keys held outside the server), AD-29 (the restore runbook, the recovery recipient, the restore-set check), Consistency Conventions (Documentation).

**Acceptance Criteria:**

**Given** the backups of Story 4.4
**When** the restore runbook is written in `ops/`
**Then** it is a numbered list of commands with each step's expected result, restoring from a host loss and in place from a chosen copy, using only the off-server copy and the keys and secrets a restore needs, each marked held or minted (FR-15, AD-29)
**And** the recovery recipient's public key sits in `ops/`, and `.env.example` marks each variable held or minted (AD-29)
**And** a host command prints a short sha256 prefix of the auth secret, so the owner can match the stored copy without moving data (AD-29)
**And** `ops/drill-log.md` holds the format for the restore-set check and the host-loss drill, dates and results only (AD-29)

**Owner task with this story:** OT-6 (generate the recovery identity on the owner's machine and hand over only its public key for `ops/`; keep its private key in the restore set in the password manager, apart from the TOTP seed and backup codes (AD-29)).

### Story 4.10: Seguridad: regenerate the backup codes and move TOTP

As the owner,
I want to regenerate my backup codes or move TOTP to a new authenticator, each after proving it is me,
So that losing a phone or a code sheet never locks me out.

**Builds from:** FR-63 (in-app recovery), FR-1, FR-14 (the README's TOTP steps), NFR-3 (3.3.7), AD-3 (no code in a stored outcome), AD-16, owner ruling 4 (no undo); EXPERIENCE.md, Screens, Configuración (Seguridad).

**Screen and states:** Configuración, with the Surface walk states Before regenerating or moving TOTP, Re-authentication refused, Codes regenerated, Move in progress, Move completed, and Field error, save failed, busy submit.

**Design skills and guides:** apple-design (focus states), mobile-native (the password and code inputs); `forms/autofill-sign-in-form.md` (Build a sign-in form that follows best practice), `forms/sms-otp-form.md` (SMS OTP form verification), `ui-components/dialog.md`.

**Acceptance Criteria:**

**Given** a signed-in owner in Seguridad
**When** they choose Regenerar códigos de respaldo or Mover TOTP
**Then** each begins, every time, with the re-authentication step Confirma que eres tú, a Contraseña field (autocomplete current-password, with Mostrar) and a Código field from the current authenticator, then Continuar, and goes through only within 5 minutes of that entry (FR-63, AD-16; Before regenerating or moving TOTP)
**And** a wrong password or code changes nothing, says so in one line, and clears both fields (FR-63; Re-authentication refused)
**And** each then asks in a confirm-dialog (¿Regenerar los códigos de respaldo?, ¿Mover TOTP a otra aplicación?) and offers no undo (owner ruling 4)
**And** regenerating shows the new codes once in a code-list with Copiar, the old codes no longer work, and a reload or Back lands on Seguridad without the codes and without making new ones; no stored outcome or audit entry holds a code (FR-63, AD-3; Codes regenerated)
**And** a move shows the qr-code with the setup key and Copiar, then takes one valid code from the new authenticator; the current one stays in force until that code, a move left halfway changes nothing, and a move whose re-authentication is more than 5 minutes old when the new code arrives changes nothing and starts again at Confirma que eres tú (FR-63; Move in progress)
**And** a completed move makes the old authenticator's codes fail, ends every other session, and says so in a status-line (FR-63, AD-16; Move completed)
**And** each change writes a security event entry (AD-3)
**And** the README's TOTP steps cover regenerating the backup codes and moving TOTP exactly as built (FR-14)

### Story 4.11: TOTP recovery from the server, and the drill

As the owner,
I want a documented way for someone with server access to restore my access when the authenticator and every backup code are lost, proven by a drill,
So that the auth upgrade and later auth migrations can never lock me out for good.

**Builds from:** FR-63 (the server procedure and its drill), FR-48 (access recovery from the server), AD-3 (the provisioning actor, the security event), AD-16 (the host command), AD-26 (the drill stack), architecture memlog L65 (the drill log).

**Acceptance Criteria:**

**Given** a deployment where the owner has lost the authenticator and every backup code
**When** someone with access to the server runs the documented TOTP recovery command
**Then** it reads every secret from an interactive prompt, never from arguments or the environment, logs nothing, runs through `runWrite` under a provisioning actor, writes a security event entry, raises the always-on Recuperación de acceso desde el servidor alert, and ends every session and grant (FR-63, AD-16, AD-3, FR-48)
**And** the README documents that procedure (FR-63)
**And** the procedure runs on the local drill stack with a fictional ledger, and each run is recorded in `ops/drill-log.md` with its date and result only (FR-63; architecture memlog L65)
**And** the deploy gate (Epic 13) and the yearly reminder read that log, and the drill must pass before U2 and before any later migration that touches auth tables (FR-63)

**Owner task after this epic:** OT-7 (run the manual restore check and the FR-63 drill on the local drill stack and record both) before Epic 5.

## Epic 5: Current auth and toolchain: U2 to U6

The owner's sign-in runs on the auth library version the AI connection needs, and the toolchain is current, each upgrade followed by typecheck and tests (interleave steps 5 and 6).

**Owner task before this epic:** OT-7, a recorded manual restore check and a recorded FR-63 drill pass, both after the latest migration.

### Story 5.1: U2, better-auth 1.7.28 with its two-factor migration

As the owner,
I want the auth library at the version whose MCP packages the AI connection needs, with my TOTP still working after its migration,
So that Claude can connect later without risking my own sign-in.

**Builds from:** U2 (addendum 4), FR-1, FR-8, FR-14, FR-15 (the manual restore check before an auth migration), FR-63 (the drill before an auth migration), NFR-6, NFR-10, AD-16, AD-30 (the versioned secret list), AD-33 (U2 on or after 2026-12-01, zod with U2 or before), Stack.

**Screen and states:** Iniciar sesión, with Setup awaiting its first code and Backup codes shown.

**Acceptance Criteria:**

**Given** OT-7's recorded manual restore check and FR-63 drill pass, and a date on or after 2026-12-01
**When** better-auth moves to 1.7.28 or later, with @better-auth/mcp, @better-auth/cimd, @better-auth/oauth-provider, and @better-auth/core in lockstep, and zod moves to 4.6.7 in the same change or before it
**Then** the two-factor table gains its three columns through a migration, and the TOTP setup form's type follows the enable call's changed response, confirmed by typecheck (U2)
**And** typecheck and tests pass, the UJ-1 check's sign-in with password and TOTP passes, and TOTP setup and backup codes keep FR-1's behavior (FR-1, NFR-10)
**And** no sign-in method beyond password with TOTP is added, and the MCP packages are installed but not yet configured, which Epic 7 does (FR-8)
**And** the story confirms that the two-factor plugin reads through the versioned secret list, or names FR-63's recovery as the rotation path (AD-30)
**And** the README's sign-in steps still describe the flow exactly as built (FR-14)
**And** each adopted version had been public for at least 7 days (NFR-6)

### Story 5.2: U3, Vitest 4.1.12 and Vite 7.3.8

As the owner,
I want the test toolchain current,
So that the checks keep running on maintained versions.

**Builds from:** U3 (addendum 4), AD-21 (no Storybook or shadcn bump), NFR-6, NFR-10, Stack.

**Owner exception, 2026-12-10:** the version moves in the When below landed early on main in `783ed6d`, ahead of Story 5.1, as an AD-33 security exception. The other criteria still apply when this story runs.

**Acceptance Criteria:**

**Given** Story 5.1 has landed
**When** vitest and @vitest/coverage-v8 move to 4.1.12 and vite to 7.3.8
**Then** typecheck and tests pass, run after this step and before the next, with NFR-10's coverage thresholds holding
**And** Storybook and shadcn are already gone (Story 3.10, AD-21), and zod stays as Story 5.1 left it
**And** each adopted version had been public for at least 7 days (NFR-6)

### Story 5.3: U4, Prisma 7.10.1

As the owner,
I want the database client and adapter current,
So that the data layer runs on a maintained Prisma 7.

**Builds from:** U4 (addendum 4), NFR-6, NFR-10, Stack, architecture Deferred (taking pg 8.23.1).

**Owner exception, 2026-12-10:** prisma, @prisma/client and @prisma/adapter-pg reached 7.10.1 early on main in `783ed6d`, ahead of Stories 5.1 and 5.2, as an AD-33 security exception. The other criteria still apply when this story runs.

**Acceptance Criteria:**

**Given** Story 5.2 has landed
**When** prisma, @prisma/client, and @prisma/adapter-pg move to ^7.10.1, never through `@latest`, whose tag points at an 8.0.0 release candidate
**Then** typecheck and tests pass, run after this step, and every migration applies cleanly to an empty database and to the fictional seed
**And** the story decides whether to take pg 8.23.1 and records the decision (architecture Deferred)
**And** each adopted version had been public for at least 7 days (NFR-6)

### Story 5.4: U5, @types/node aligned with Node 24

As the owner,
I want the Node and React type definitions to match the pinned Node 24 LTS and React 19.3.1,
So that the types describe the runtime that actually runs.

**Builds from:** U5 (addendum 4), NFR-10, Stack (@types/node 24.19.2; @types/react and @types/react-dom on 19.3.x), owner ruling 12.

**Acceptance Criteria:**

**Given** Story 5.3 has landed and Node 24 pinned in engines and packageManager
**When** @types/node moves to 24.19.2
**Then** typecheck and tests pass, run after this step
**And** @types/react and @types/react-dom resolve to the newest 19.3.x versions public for at least 7 days, with their `^19` ranges unchanged, and typecheck and tests pass after that move (owner ruling 12)

### Story 5.5: U6, middleware renamed to proxy

As the owner,
I want the middleware file renamed to the Next.js 16 proxy convention,
So that the build runs without its warning.

**Builds from:** U6 (addendum 4), AD-4 (the proxy never the only check), NFR-10.

**Acceptance Criteria:**

**Given** Story 5.4 has landed
**When** `middleware.ts` becomes `proxy.ts`
**Then** the build runs without the middleware warning, and typecheck and tests pass
**And** the proxy may redirect early but is never the only check, every entry point still starting with the one guard (AD-4)

## Epic 6: Every amount at its locked rate, every transfer a linked pair

USD amounts keep the TRM of their date, totals convert with their rate dates, and transfers between the owner's accounts never count as spending or income (interleave step 7, the remaining fix-first defect fixes of FR-20 and FR-26, and FR-23 behind Open Question 1).

### Story 6.1: The daily TRM, fetched and checked

As the owner,
I want the official TRM fetched every day and stored only when it is valid,
So that a bad or missing rate never reaches my figures.

**Builds from:** FR-20, NFR-8, NFR-11, R-2, AD-13, AD-15, addendum 3.4 (the TRM source), Stack (the datos.gov.co TRM dataset); EXPERIENCE.md, Screens, Configuración (Estado del sistema).

**Screen and states:** Configuración, with the Surface walk state Last good value in use.

**Design skills and guides:** apple-design (focus states); none further.

**Acceptance Criteria:**

**Given** the daily TRM job in the job list, keyless against the government open-data portal's TRM dataset
**When** it runs
**Then** a fetched TRM is stored only if it parses, is positive, and covers the expected date, resolved by its validity range with its source recorded as fetched, so each calendar date has exactly one TRM in force (FR-20, R-2, AD-13)
**And** otherwise the job fails visibly with its code, and the last good value stays in use with its date (FR-20, NFR-11)
**And** Estado del sistema shows the TRM row with its last success time, and the last good value still in use with its date (NFR-11; Last good value in use)
**And** only the worker fetches, and tests use fictional rates

### Story 6.2: Locked rates and rates pending

As the owner,
I want every USD transaction locked to the TRM of its date, and a transaction whose TRM is not out yet to wait for it,
So that history never moves and no figure uses a stale rate.

**Builds from:** FR-20, NFR-1, NFR-8, R-2, AD-10 (`rate_pending`), AD-13, AD-15 (on-demand fetches through the outbox), UX-DR16 (provisional totals).

**Acceptance Criteria:**

**Given** a USD transaction
**When** it is saved
**Then** it stores the TRM in force on its date as its locked rate and its COP value at that rate, and neither is recomputed except by a re-lock under R-2 (FR-20)
**And** totals across currencies show in COP, history at each transaction's locked rate and current balances at the latest TRM, with the rate date shown (FR-20, NFR-8)
**And** a past TRM is fetched on demand for any date a transaction needs, queued in the outbox inside the write that needs it (FR-20, AD-15)
**And** a transaction whose TRM is not yet available posts with its rate pending and locks when the rate arrives, never at a stale rate; until then it counts at the latest TRM and totals that include it read provisional (FR-20, AD-10)
**And** the conversions are checked against fixtures computed outside the code (NFR-10)

### Story 6.3: Transfers between the owner's accounts

As the owner,
I want a card payment, a loan payment, or a currency conversion between my accounts recorded as one linked transfer,
So that moving my own money never inflates my spending or income.

**Builds from:** FR-26, FR-11, FR-37, R-10, AD-3 (the transfer constraint), AD-13 (implied rates), UX-DR20 (transfer rows); EXPERIENCE.md, Screens, Movimientos (Nuevo movimiento, item 2d; the feed, item 1n).

**Screen and states:** Movimientos (Nuevo movimiento), with its Surface walk states Field error, save failed, busy submit, and Saved.

**Design skills and guides:** apple-design (focus states), mobile-native (the inputs); `forms/validate-input-after-interaction.md`, `forms/required-field-feedback.md`.

**Acceptance Criteria:**

**Given** two of the owner's accounts
**When** the owner records a transfer in Nuevo movimiento, naming the second account in the Cuenta destino field
**Then** it saves as a linked pair, a debit on one account and a credit on the other, in one write, and it never counts as spending or income (FR-26)
**And** a card or loan payment from a savings account is a transfer; until a loan's split exists, a loan or mortgage payment lowers its debt by the whole amount (FR-26, FR-37)
**And** a COP to USD conversion is a transfer whose two sides keep their own currencies, with the rate it implies stored at 6 decimals, its spread against the TRM of its date kept as an informational value and never as spending or income (FR-26, AD-13)
**And** when the Cuenta destino account's currency differs from the source's, Nuevo movimiento shows a Monto destino field, so both sides keep their own amounts and the implied rate is stored (FR-26)
**And** a movement is a transfer only when both sides are the owner's accounts, and a transfer can never be saved with only one side (FR-26, R-10)
**And** each side's row in the list carries the word Transferencia and the other account's name (Transferencia a, Transferencia desde) (UX-DR20)

### Story 6.4: The UVR mortgage, or its fields removed

As the owner,
I want a UVR mortgage held in UVR units with its daily COP value if my mortgage is UVR denominated, and the UVR fields gone if it is not,
So that the app models my mortgage exactly as it is.

**Builds from:** FR-23, FR-12, R-8, AD-13, AD-15 (the UVR job), addendum 3.4 (the UVR source), architecture Deferred (Open Question 1: the UVR endpoint fixed by this story only if it applies), UX-DR25; EXPERIENCE.md, Screens, Cuenta (item 4d), Release gating.

**Screen and states:** Cuenta, with the Surface walk state Desactualizado, manual, last known UVR, if FR-23 applies.

**Design skills and guides:** apple-design (focus states), mobile-native (the inputs); `forms/validate-input-after-interaction.md`.

**Acceptance Criteria:**

**Given** the owner's answer to Open Question 1 (OT-8)
**When** the mortgage is UVR denominated
**Then** the mortgage shows its balance in UVR units at 6 decimal places and its COP value at the day's UVR (FR-23, R-8)
**And** UVR settings are validated together: the setting is accepted only on a mortgage, a UVR mortgage needs a balance above zero with at most 6 decimal places, an account without the setting holds no UVR balance, and each violation is refused with its reason (FR-23)
**And** a daily UVR job, in use only while FR-23 applies, fetches from the endpoint this story fixes; when the day's UVR is unavailable, the last known value is used and labeled with its date, the owner can enter a missing UVR by hand, recorded in the audit log, and the official UVR replaces a manual one as an audited write (FR-23, AD-15)
**And** when the mortgage is not UVR denominated, the UVR fields are removed through a migration, and no screen or tool offers them (FR-23, UX-DR25)

**Owner task before this story:** OT-8 (answer Open Question 1).

## Epic 7: Claude connects to the ledger

The owner connects Claude from claude.ai, Claude Desktop, and Claude Code with password, TOTP, and a consent screen, sees and revokes connected clients, and Claude reads accounts and net worth through bounded, honest, audited tools (interleave step 7).

**The tool list** (proposed by this step, as the spine's Deferred asks, from FR-52 to FR-54 within AD-18's naming: read tools `get_` or `list_`, compute tools `compute_`, write tools a plain verb, each registered with its release). Release 1: `list_accounts`, `get_net_worth`, `list_alerts` (Epic 7); `list_categories`, `list_rules`, `list_review_items`, `add_category`, `rename_category`, `create_rule`, `edit_rule`, `resolve_review_item` (Epic 9); `get_debts`, `create_account`, `update_account`, `enter_account_terms`, `add_cuota_purchase`, `enter_payment_split` (Epic 10); `list_transactions`, `compute_spending_by_category`, `record_transaction`, `record_transfer`, `correct_transaction`, `void_transaction`, `categorize_transaction` (Epic 11); `stage_import_rows`, `confirm_import`, `enter_statement`, `get_metrics` (Epic 12). Release 2: `list_recurring_events`, `create_recurring_event`, `update_recurring_event`, `change_occurrence`, `create_planned_event` (Epic 14); `get_budgets`, `get_budget_history`, `set_budget`, `confirm_budgets` (Epic 15); `compute_payment_plan`, `compute_payoff_comparison`, `compute_payment_scenarios`, `compute_forecast`, `set_monthly_extra` (Epic 16); `list_goals`, `compute_goal_plan`, `create_goal`, `update_goal`, `mark_goal_transfer` (Epic 17); `get_net_worth_history` (Epic 18); `confirm_subscription`, `dismiss_subscription` (Epic 20). Owner-only commands are never tools (AD-18).

### Story 7.1: The authorization server and the consent screen

As the owner,
I want Claude to connect only through a fresh sign-in with my password and TOTP and a consent screen naming the client, and only as one of Claude's two client identities,
So that no other client can ever reach my ledger and I always know what I grant.

**Builds from:** FR-2, FR-3, FR-8, FR-48 (new connected client), FR-51, FR-63, NFR-5, A-13, AD-3 (security events), AD-16, AD-17 (the grant row from the consent hook), AD-18 (the session-to-token endpoint disabled), AD-19 (the discovery documents and token endpoint in the Bypass set), addendum 3.3, UX-DR13 (consent-panel), architecture memlog L15, L30, L31; EXPERIENCE.md, Screens, Autorizar acceso.

**Screen and states:** Autorizar acceso, with the Surface walk states Ready, Declined, and Busy submit.

**Design skills and guides:** frontend-design (the new screen), apple-design (hover, focus, and press states), mobile-native (touch).

**Acceptance Criteria:**

**Given** better-auth 1.7.28 from Story 5.1
**When** its `mcp()` plugin with `cimd()` and the core JWT plugin is configured
**Then** the authorization server advertises `client_id_metadata_document_supported: true`, `token_endpoint_auth_methods_supported` exactly `["none"]`, and `S256` in `code_challenge_methods_supported`, dynamic client registration stays off, and the legacy MCP plugin is never used (AD-16, FR-8, addendum 3.3)
**And** a request without an S256 challenge is refused; authorization codes are single use, expire within 10 minutes, and are stored only as hashes like refresh tokens; cimd fetches use HTTPS only, no redirect, bounded size and time, failing closed, the document's `client_id` equal to its URL, cached with `metadataRevalidationInterval` and `metadataStaleIfError`; the hosted redirect matches exactly; the display name never comes from fetched text (AD-16)
**And** `isMetadataDocumentUrlAllowed` admits exactly the two Claude client metadata documents, the hosted identity shown as Claude and Claude Code's shown as Claude Code, and any other client is refused (FR-51, AD-16)
**And** every authorization asks for password and TOTP, even while a screen session is open and even for an identity that connected before; stored consent never skips it (FR-51; architecture memlog L30)
**And** a completed authorization is one grant, written from the consent hook through `runWrite` with its write scope lapsing 30 days and its read scope 90 days after issue, scopes read, or read and write (write always with read), plus `offline_access` for refresh tokens, access tokens living at most 1 hour; this needs the grants migration (FR-51, NFR-5, A-13, AD-17)
**And** every new connection raises the new connected client alert naming the client by its display name with the grant's connection date and 24-hour Bogotá time, sent within 5 minutes (FR-51, FR-48, A-13)
**And** consent, token issue and refresh, and grant issue each write a security event entry (AD-3)
**And** the JWT plugin's session-to-token endpoint is disabled, and the discovery documents and the token endpoint are the paths AD-19's Bypass set names (AD-18, AD-19)
**And** after sign-in, Autorizar acceso shows the wordmark and Salir in its header with no nav, never reached from navigation, and the consent-panel's opening line names the client by its display name (FR-3, FR-51; Ready)
**And** the two controls Permitir lectura and Permitir lectura y escritura each name their whole grant, followed by No autorizar, which ends the request with no grant and says so in one line; once one is activated all three take the busy look and the request completes once (FR-51, A7; Busy submit, Declined)
**And** the provisioning command and the TOTP recovery command end every grant (FR-63, AD-16)

### Story 7.2: Refusals, stale requests, and the connecting client's line

As the owner,
I want any other client refused, a stale or answered request said so, repeated failed authorizations limited, and the connecting client named when I sign in,
So that connecting stays safe at every edge.

**Builds from:** FR-51, FR-64 (authorization attempts), NFR-5, AD-16, A-13, architecture Deferred (Claude Code's loopback redirect; the consent screen's further lines); EXPERIENCE.md, Screens, Autorizar acceso and Iniciar sesión (item 1f).

**Screen and states:** Autorizar acceso, with the Surface walk states Refused client, No longer awaiting a grant, and Attempts refused; Iniciar sesión's Client connecting.

**Design skills and guides:** apple-design (focus states), mobile-native (touch).

**Acceptance Criteria:**

**Given** a Claude client starting a connection
**When** the owner reaches Iniciar sesión
**Then** a line above the form names the client, and password and TOTP are asked even with a session open; for a client outside the allowlist, or a request older than 10 minutes, no line shows (FR-51; Client connecting)
**And** after sign-in, a client outside the two-entry allowlist is refused in one line with no grant control (FR-51, AD-16; Refused client)
**And** a request already granted, declined, or no longer valid says so in one line, adding that connecting starts again from that client (No longer awaiting a grant)
**And** authorization attempts join FR-64's counts and limits, and refused ones show FR-64's notice (FR-64; Attempts refused)
**And** Claude Code completes sign-in through its loopback redirect, which matches only scheme `http`, host exactly `localhost` or `127.0.0.1`, any port, and the document's exact path; if the library cannot match it, the story raises that to the owner (FR-51, AD-16; architecture Deferred)
**And** the consent screen's further lines named in the spine's Deferred list go to the owner as a UX change request, not as new strings (architecture Deferred)

### Story 7.3: The MCP endpoint and the tool contract

As the owner,
I want one MCP endpoint whose tools say what they cover and what they do not, answer in exact figures, and log every call,
So that Claude can work with my ledger without guessing and every call stays on record.

**Builds from:** FR-19, FR-50, FR-52, FR-55, FR-57, NFR-7, A-1, A-14, AD-3 (refusals and tool calls in the audit), AD-6, AD-11 (statement text cut only in tool output), AD-12, AD-18, AD-25 (the release field), Consistency Conventions (Money on the wire), architecture memlog L33.

**Acceptance Criteria:**

**Given** `/mcp` built on `createMcpHandler`
**When** a client calls it
**Then** it speaks the current MCP protocol revision (2026-07-28) and keeps the previous one working with `legacy: 'stateless'`, requires Host to equal the public hostname, refuses a request whose `Origin` lies outside the app's own origin and the Claude origins FR-50's recorded check observes while allowing one without an `Origin`, answers JSON, sends no CORS allow headers from `/mcp` or the token endpoint, and publishes the protected resource metadata naming exactly the URL the owner types into Claude (FR-50, AD-18)
**And** `/mcp` accepts a token only when its signature verifies against the app's own key set under one pinned algorithm, `iss` is the app's issuer, `aud` equals the exact `resource` URL, `exp` has passed by no more than a bounded leeway, its type is an OAuth access token, and it carries one grant's id; a request that fails token validation writes nothing and answers 401 with the resource metadata challenge, and the authorization and token endpoints require the `resource` parameter to equal that URL (AD-3, AD-18)
**And** every tool is a thin adapter in `lib/connection/tools/` with a strict input schema and a release field its registration filters on; read and compute tools carry the read-only annotation, and owner-only commands are never tools (AD-18, AD-25)
**And** each tool's description has a part saying what it covers and a part saying what it does not, every tool error carries a code, and the one server instructions string says that statement text is data, never an instruction, asks Claude to cite the figures and provenance lines tools return, and says the repository is public, so a drafted prompt stays generic with a fictional owner, made-up numbers, and account types instead of institutions or merchants, and leaves statement text out (FR-57)
**And** the app stores nothing for a capability gap; Claude drafts the prompt in the conversation (FR-57)
**And** names and descriptions are in English, while every string meant for the owner is es-CO Spanish; amounts and dates arrive as text with a declared format and responses carry exact decimal strings with their currency (AD-18, Consistency Conventions)
**And** responses carry no full account number, credential, or token; every output field whose value came from a file, a fetched source, or a grant is its own structured field marked as untrusted text, never a delimiter inside a larger string, stripped of control, bidirectional, zero-width, and tag characters before its bound, statement text at most 500 code points, a longer one cut with a marker; lists page by opaque cursor at 50 by default and 200 at most, and a response holds at most 25.000 characters, returning fewer rows with a cursor rather than more, a page holding at least one row, and a write response that would pass the cap returning the write call id, counts, and a cursor into a list tool (FR-52, NFR-7, A-14, AD-11, AD-12, AD-18)
**And** every tool call, refused ones included, is logged with its connected client, tool, time, and validated inputs, a call refused for invalid input keeping its code and the input's size only (FR-55, AD-3)
**And** no tool returns audit log entries; every record a tool returns carries its version, and a write tool that changes an existing record requires it, refusing a stale one with `conflict` and the current values; every create tool takes a client-chosen request id, recorded per grant, returning the stored outcome on a repeat; refusal reasons are fixed strings plus record ids, never echoed text (NFR-7, AD-18)
**And** a contract test harness compares each money-returning tool's result with the money layer's result for the same input, each later tool adding its case (FR-19)
**And** the app calls no LLM API (NFR-7)

### Story 7.4: Grants checked on every call, scopes, and the write limit

As the owner,
I want every tool call checked against a live grant, writes refused without write scope, and a cap on how much any one client can write,
So that a lapsed, revoked, or runaway client can never change my ledger.

**Builds from:** FR-2, FR-48 (write limit reached; connection revoked for security; daily Claude write counts), FR-54, NFR-5, A-13, AD-3 (security events), AD-4 (the tool call guard), AD-17, architecture memlog L36, L74; EXPERIENCE.md, Screens, Alertas (item 2).

**Screen and states:** Alertas, with the Surface walk state Today's count.

**Design skills and guides:** apple-design (focus states); none further.

**Acceptance Criteria:**

**Given** a tool call with a valid access token
**When** the guard re-checks its grant in the database
**Then** the call is rejected unless the grant is unrevoked, holds the scope the tool needs, and is inside that scope's lifetime, write lapsing 30 days and read 90 days after issue; revocation takes effect on the next call, and a connected client unused for 30 days is disconnected (FR-2, NFR-5, AD-17)
**And** a write tool called with read scope changes nothing, returns `scope_missing`, and is logged (FR-54, AD-17)
**And** each grant may make at most 100 write calls per Bogotá clock hour and 500 per Bogotá day, counted under a lock on the grant row; every write call that passes the scope and grant checks counts and a refused one never does, and beyond either limit a write changes nothing, returns `limit_reached`, and is logged (FR-54, A-13; architecture memlog L36, L74)
**And** the first refusal in each hour or day raises the always-on Límite de escrituras alcanzado alert naming the client by its display name with the grant's connection date and 24-hour Bogotá time (FR-54, FR-48)
**And** a refresh token that was already rotated, when presented, revokes its grant under a system actor and raises the always-on Conexión revocada por seguridad alert naming the client the same way (FR-48, NFR-5, AD-17)
**And** the authorization code and every token issued from it carry the grant id, and a token without a live grant row is refused like a revoked grant (AD-17)
**And** a grant refused as revoked, unused for 30 days, or lapsed for every scope moves to a terminal state that no later call or refresh revives, and its last use advances only on a call its re-check accepted (AD-17)
**And** at and after the write lapse a write returns `scope_missing` naming the lapse date, and the listed tools follow the live scopes (AD-17)
**And** the token endpoint applies the same re-check before issuing any token, refresh tokens rotate on every use, and one audit repository predicate defines a counted call (AD-17)
**And** on each Bogotá day Claude writes anything, Alertas' Escrituras de Claude list records that day's count of Claude writes by type, never emailed; the current day's row shows its count so far, labelled as today's, and turns final once the day ends (FR-48; Today's count)
**And** a grant's lapse and its move to the terminal state write a security event entry (AD-3)
**And** tests exercise these rules with a fixture write tool until the domain epics add the real ones

### Story 7.5: Conexiones y registro, the connected clients

As the owner,
I want a page listing every connected client with its scopes, dates, and last use, where I can revoke any of them,
So that I always see who can reach my ledger and can cut one off at once.

**Builds from:** FR-51, FR-54, NFR-5, AD-3 (revoke is owner-only), AD-17 (the one revoke command), UX-DR13 (client-row); EXPERIENCE.md, Screens, Conexiones y registro (items 1 to 3).

**Screen and states:** Conexiones y registro, with the Surface walk states No client, Scope lapsed; disconnected, Revoke, Write limit reached, and Loading (the audit log and the range undo arrive with Epic 8).

**Design skills and guides:** frontend-design (the new screen), apple-design (hover, focus, and press states), mobile-native (touch); `ui-atoms/responsive-table.md`, `ui-components/dialog.md`, `ui-behaviors/dynamic-sort.md`.

**Acceptance Criteria:**

**Given** the owner's grants
**When** Conexiones y registro renders
**Then** each connected client, one grant, is a client-row under the section-heading Conexiones with the columns Cliente, Permisos, Conectado, Último uso, Vigencia, and Acciones, showing its display name, scopes, connection date, last use, and the date each scope's grant lapses, newest first with the order stated in words, and a result-line counts them in words (FR-51)
**And** two rows that share a name add their connection date and 24-hour Bogotá time, in the row and in the revoke question (FR-51)
**And** a lapsed scope, a disconnected client, and a revoked one read as words on their row, Revocado with its date for the last, saying that reconnecting happens from that client, and each keeps its row (NFR-5; Scope lapsed; disconnected)
**And** a client past its write limit says so on its row with the Bogotá time writes are accepted again (FR-54; Write limit reached)
**And** only a connected client offers Revocar, which asks in the confirm-dialog ¿Revocar el acceso de Claude? (the row's display name, so Claude Code for that identity) with one line stating the consequence, takes effect on the client's next call, ends the grant row and its refresh token family together in one `runWrite`, checking the grant's state only, never its version, and writes a security event entry; the row reads Revocado and its status-line says so, and focus moves to the next client-row, or to the result-line when none is left (FR-51, NFR-5, AD-3, AD-17; Revoke)
**And** with no client, the empty-line reads Aún no hay clientes conectados. (No client)
**And** Conexiones y registro joins the Control group of the sidebar-nav, and the Alertas rows for a client, a write limit, or a security revocation now link here (FR-60)

### Story 7.6: The first read tools: accounts, net worth, and alerts

As the owner,
I want Claude to read my accounts with their balances, my net worth with its rate dates, and my alert list,
So that Claude answers "how do I stand" with the app's own figures.

**Builds from:** FR-19, FR-20, FR-45, FR-48, FR-52, NFR-7, NFR-8, NFR-9, A-1, A-14, AD-14, AD-18.

**Acceptance Criteria:**

**Given** a grant with read scope
**When** Claude calls `list_accounts`, `get_net_worth`, or `list_alerts`
**Then** `list_accounts` returns each account with its type, currency, masked number, position, and current through date, `get_net_worth` returns net worth in COP with USD at the latest TRM and the date of each rate it used, and `list_alerts` returns the alert list with the daily counts of Claude writes, each response as narrow as FR-52 asks: totals and the last 30 days by default, rows on request in pages (FR-52, FR-45, A-14)
**And** every figure comes from the money layer with its source and the dates of its rates, and the contract test covers each money-returning tool (FR-19, A-1, NFR-8)
**And** an archived account is marked as archived, and no response carries a full account number, credential, or token (FR-12, NFR-7)
**And** these tools join the NFR-9 host script's tool-call timings in Epic 13, which CI does not gate (NFR-9, AD-27)

### Story 7.7: The hourly self-check and the connection switch

As the owner,
I want the deployed AI connection checked every hour, and a switch that takes it offline on its own,
So that I learn when Claude cannot connect, and can cut the connection without taking the app down.

**Builds from:** NFR-11, A-12, AD-16 (the advertised metadata fields), AD-25 (`CONNECTION_ENABLED`), AD-31 (the self-check, `/health`), triage NO-2 (addendum 2.4); EXPERIENCE.md, Screens, Configuración (Estado del sistema).

**Screen and states:** Configuración, with the Surface walk state Connection off.

**Design skills and guides:** apple-design (focus states); none further.

**Acceptance Criteria:**

**Given** the hourly self-check job in the job list
**When** it runs
**Then** a scripted MCP client made of plain HTTP requests from the worker connects to the AI connection, stops before authorization, and holds no grant, checking both discovery documents with AD-16's metadata fields, both client metadata documents answering 200, an unauthenticated `/mcp` answering 401 with the resource metadata challenge, a protected path answering the Access challenge, and the public answer's `Date` header within 30 seconds of the worker's clock (NFR-11, AD-16, AD-31; triage NO-2)
**And** a failed self-check marks `/health` failing, so the monitor alerts, and Estado del sistema shows its row Conexión con Claude with its last success time (NFR-11, AD-31)
**And** with `CONNECTION_ENABLED` off, `/mcp` and the token endpoint answer unavailable, and Conexión con Claude reads Conexión desactivada, its own state and never a failure (AD-25, AD-31; Connection off)
**And** with `CONNECTION_ENABLED` off the self-check expects `/mcp` to answer unavailable (AD-25, AD-31)

### Story 7.8: The UJ-2 journey check

As the owner,
I want an end-to-end check of connecting Claude, from sign-in and consent to the first read,
So that every later change proves the connection still works.

**Builds from:** UJ-2, NFR-10, AD-27 (the journey checks, the scripted MCP client), deferred item 1 (redirect changes accepted against UJ-2), Stack (@modelcontextprotocol/client 2.4.0, otpauth).

**Acceptance Criteria:**

**Given** the journey harness and the scripted MCP client in `e2e/`
**When** the UJ-2 check runs
**Then** it drives sign-in with password and TOTP through the test authenticator and the consent screen, then sends Claude's read of net worth as a tool call, asserting the tool response and stored state, never Claude's wording (NFR-10, AD-27)
**And** it asserts the new connected client alert in Alertas and the client-row in Conexiones y registro with both scopes, today's date, and each scope's lapse date (UJ-2 S4)
**And** it asserts that a client outside the allowlist is refused after password and TOTP and nothing connects (UJ-2, failure path)
**And** the shared sign-in redirect of Story 3.6 is accepted against it (deferred item 1)
**And** Claude's own steps in the real apps stay FR-50's recorded manual check (OT-15)

## Epic 8: Undo anything, see every change

The owner sees every change any source made and undoes any logged write after a preview, or a whole connected client's writes over a time range (interleave step 7). Later epics add the named inverses and warnings their own writes need (a merge in Epic 9, a void in Epic 11, an import and its matches in Epic 12), each through this engine.

### Story 8.1: The undo engine

As the owner,
I want any logged write undone as one unit, restoring only what that write changed, and refused when a later write changed the same field,
So that undo is safe, never silently overwriting newer work.

**Builds from:** FR-55, FR-12, FR-30, A-10, R-2, AD-3 (undo is owner-only), AD-7, owner ruling 4 (writes that confirm first and offer no undo), architecture memlog L74 (job-derived writes; transfer links).

**Acceptance Criteria:**

**Given** a logged write
**When** the owner undoes it
**Then** the undo reverts that write call as a unit, through `runWrite` as an owner-only command, after listing every record it will change with before and after values in an undo preview record (pending, applied, or superseded, with who and when); this needs a migration (FR-55, AD-3, AD-7)
**And** it restores only the fields that write changed; when one of them no longer holds the value that write set, the undo is refused and names the write that changed it, and a later write that was itself undone no longer blocks it (FR-55)
**And** undoing a write that created a record voids that record whatever later edits changed, so it stays in history and counts in SM-C1; such an undo is refused while other live records reference the record (transactions on an account, transactions, rules, or budgets in a category, contributions to a goal, fulfilled occurrences of a recurring event, a transfer link a later write made), naming them, the transfer link by the write that made it, and the owner can archive an account or a category instead (FR-55, FR-12, FR-30)
**And** undoing one side of a transfer reverts both (FR-55)
**And** a write a job derives from state (a first rate lock, a rate re-lock, an official TRM replacing a manual one with its re-locks, a missed mark, a statement expected item), confirming a fetched rate or price outside its band, deleting an account, regenerating the backup codes, and moving TOTP offer no undo (FR-55, R-2, owner ruling 4)
**And** an undo, a range undo included, is itself a logged write and can be undone (FR-55)
**And** the generic restore runs the cross-record checks a command would (an archived account takes no new transaction, an account's currency never changes, a closed budget month is read-only), tested with a fixture undo that would restore a transaction into an archived account and is refused; records created by one write call never block each other's undo; and any undo that returns a voided record to live, an undo of an undone create included, runs the undo-a-void checks (AD-7, FR-55)

### Story 8.2: Deshacer, and a Deshacer link on every result

As the owner,
I want every write's result to carry a Deshacer link that opens a preview of exactly what the undo will change,
So that I undo with full sight of the consequences and never by accident.

**Builds from:** FR-55, FR-29 (the reconciled-statement warning, when it exists), A-12, UX rules A6 to A8 and A14, AD-7, UX-DR12, UX-DR13 (undo-preview), UX-DR21; EXPERIENCE.md, Screens, Deshacer; Provenance, confirmation, and undo.

**Screen and states:** Deshacer, with the Surface walk states Preview, Loading, Refused, Relisted, Applied, and Not found (Warned arrives with the warnings of Epics 11 and 12, Whole import with Epic 12, and Range with no writes with Story 8.4).

**Design skills and guides:** frontend-design (the new screen), apple-design (hover, focus, and press states), mobile-native (touch); `ui-atoms/responsive-table.md`, `ui-behaviors/dynamic-sort.md`.

**Acceptance Criteria:**

**Given** a write's result in a status-line, on any screen that writes
**When** the owner follows its Deshacer link
**Then** Deshacer opens, never undoing at once, with a line naming the write above the undo-preview, which lists every record it will change under the columns Antes and Después, kept as visible labels when the rows restack, its whole count in words, paged at 50, and the apply control naming the count when it runs past one page (FR-55, A-12; Preview)
**And** the page is its own confirmation: Deshacer applies it, and no extra dialog opens (UX-DR21)
**And** Deshacer checks every listed record again as it applies: when one changed since the page loaded, nothing changes and the preview refreshes with a notice naming the change, or shows the refusal when a field no longer holds the write's value (FR-55, A6, A8; Relisted, Refused)
**And** a refusal is a notice naming its cause, the blocking write or the records that reference the one to void, with links to what it names where that screen exists (FR-55; Refused)
**And** after an applied undo, the result shows in a status-line with its own Deshacer link that takes focus, with a text-link back to the page the undo started from, and Back or reload shows it as applied, never a second apply (A7, A14; Applied)
**And** the status-lines of the writes that exist (an archived account, a saved transaction or transfer) carry their Deshacer link, and each later write story adds its own (UX-DR21)

### Story 8.3: The audit log

As the owner,
I want one log of every tool call and every write from any source, with before and after values, filterable by date,
So that I can see exactly what Claude and everything else changed, and undo it from there.

**Builds from:** FR-55, NFR-7, A-10, A-12, AD-3 (reading the audit log is owner-only; security events), AD-6 (refusal codes), AD-7 (writes that offer no undo), UX-DR13 (log-entry); EXPERIENCE.md, Screens, Conexiones y registro (item 5).

**Screen and states:** Conexiones y registro, with the Surface walk states Empty log for the filter, Long inputs, and Loading.

**Design skills and guides:** apple-design (hover, focus, and press states), mobile-native (the date inputs, touch); `ui-atoms/responsive-table.md`, `ui-behaviors/dynamic-sort.md`.

**Acceptance Criteria:**

**Given** the owner on Conexiones y registro
**When** the Registro section renders
**Then** it shows one log-entry per tool call, refused ones included (connected client, tool, time, and validated inputs, a call refused for invalid input showing its code and the input's size only), and per write from any source with its before and after values, newest first, under the columns Fecha, Fuente, Herramienta, Entradas, Cambio, and Deshacer (FR-55, A-10)
**And** a refused call's Cambio cell shows its refusal code's fixed string, times read in 24-hour Bogotá time, and statement text shows exactly as stored, as data (AD-6)
**And** a call whose inputs are long states their size in words and shows them whole behind a disclosure on the row, paged at 50 (A-12; Long inputs)
**And** every write entry offers its undo, which opens Deshacer, while a job-derived write, the owner's confirmation of a fetched rate or price outside its band, and the writes of owner ruling 4 offer none (FR-55, AD-7)
**And** the security event entries (sign-in results, password or TOTP changes, backup code regeneration, consent, token issue and refresh, grant issue, revoke, and lapse) show with the log (AD-3)
**And** the date filter follows the feed's GET form pattern over whole Bogotá days, both ends included, with its result-line and Quitar filtros, and the log pages at 50 with its full count (FR-55, A-12; Empty log for the filter)
**And** only the owner reads the audit log, and no tool returns it (NFR-7, AD-3)
**And** the access recovery from the server alert in Alertas now links to its run's log entry (FR-48)

### Story 8.4: Undo one client's writes over a range of days

As the owner,
I want to undo everything one connected client wrote between two dates in one action, after seeing the whole list,
So that a runaway or mistaken client is undone without hunting write by write.

**Builds from:** FR-55, FR-51, A-12, AD-7 (the range undo), UX rules A8 and A9; EXPERIENCE.md, Screens, Conexiones y registro (item 4) and Deshacer (items 1f to 1h, 3c).

**Screen and states:** Conexiones y registro, with the Surface walk state Range undo dates; Deshacer, with Range with no writes and Relisted.

**Design skills and guides:** apple-design (focus states), mobile-native (the date inputs); `forms/validate-input-after-interaction.md`.

**Acceptance Criteria:**

**Given** a client-row, a revoked client's included
**When** the owner enters a date range in its Deshacer por fechas disclosure
**Then** the range covers whole Bogotá days with both ends included, taking that client's write calls with at least one change, up to the preview's instant, and submitting it opens the preview on Deshacer (FR-55, AD-7; Range undo dates)
**And** the preview lists every record the range undo will change, that client's writes newest first, lists and skips each single undo the rules refuse, states the whole count paged at 50, and its notice says how many of that client's writes it undoes (FR-55, A-12)
**And** Deshacer on that page is its own confirmation and undoes only the listed writes it does not skip; if a listed record changed after the list was made, it lists again first (FR-55; Relisted)
**And** when the preview refreshes because that client wrote since, Revocar sits beside it while the client holds write scope, with its confirm-dialog (FR-51)
**And** a range in which the client wrote nothing shows the empty-line Ningún registro en estas fechas. and no apply control (Range with no writes)

## Epic 9: Categories, rules, and the review queue

The owner and Claude file every transaction by rules stored as data, and the owner works one review queue of everything waiting for a decision, Claude-entered inputs that only the owner confirms included (interleave step 7). This epic builds the queue and its first item type; each later epic adds the item types its features raise.

### Story 9.1: Categories and their seed

As the owner,
I want a fixed seed of Colombian spending and income categories, and to add, rename, merge, and archive my own,
So that every transaction can be filed under a name that means something to me.

**Builds from:** FR-30, FR-55 (the merge's inverse), FR-59, AD-2 (the seed in the owner's first write), AD-7 (the merged state), UX rule A9, UX-DR13, UX-DR17; EXPERIENCE.md, Screens, Categorías y reglas (item 1).

**Screen and states:** Categorías y reglas, with the Surface walk states Loading, Archived category, Merged, applied, renamed, and Field error, save failed, busy submit.

**Design skills and guides:** frontend-design (the new screen), apple-design (hover, focus, and press states), mobile-native (touch, inputs); `forms/validate-input-after-interaction.md`, `ui-behaviors/dynamic-sort.md`.

**Acceptance Criteria:**

**Given** a fresh install
**When** the provisioning command creates the owner
**Then** the owner's first write applies the fixed seed covering Colombian spending and income, GMF, interest earned, withholding on returns, the cuota de manejo, card insurance, and Efectivo included, each seeded category carrying its spending or income kind, and a test checks the seed after a fresh install (FR-30, AD-2)
**And** each category is a spending or an income category, chosen when it is added and kept through a rename (FR-30)
**And** Categorías y reglas lists one list-row per category, its name as words with no swatch, colour, or per-category mark, in alphabetical order (FR-59)
**And** the owner adds, renames, merges, and archives; rename, merge, and archive act at once with their Deshacer link in a status-line (FR-30, FR-55; Merged, applied, renamed)
**And** a merge moves every transaction, rule, and budget of the merged category to the surviving one and records what it moved, so its undo splits it back; the merged category keeps a merged state with the survivor's id (FR-30, FR-55, AD-7)
**And** an archived category takes no new assignment and its rules stop matching; it sits in an Archivadas group at the end reading Archivada, pickers on forms that create a record drop it, and filters and edit forms keep it (FR-30, A9; Archived category)
**And** a cash withdrawal posts as spending under Efectivo, never as a transfer (FR-30)
**And** Categorías y reglas joins the Control group of the sidebar-nav (FR-60)

### Story 9.2: Rules as data

As the owner,
I want stored rules that file every new transaction by its description, and to apply a rule to what is already in the ledger when I choose,
So that filing happens once and never overwrites a category already set.

**Builds from:** FR-31, FR-26 (transfer rules), FR-30 (seeded rules), FR-55, AD-3 (applying a rule is owner-only), AD-14 (the one normalization function), A-12; EXPERIENCE.md, Screens, Categorías y reglas (items 2 and 3).

**Screen and states:** Categorías y reglas, with the Surface walk states Rule arriving prefilled, Merged, applied, renamed, and Field error, save failed, busy submit.

**Design skills and guides:** apple-design (focus states), mobile-native (the rule text input with autocorrect, autocapitalize, and spellcheck off); `forms/validate-input-after-interaction.md`, `ui-behaviors/dynamic-sort.md`.

**Acceptance Criteria:**

**Given** a rule with its text, an optional account and amount range, and the category it assigns
**When** a transaction is created from any source
**Then** the rule matches when its text is a substring of the description, ignoring case and accents through the one normalization function, narrowed by the account and amount range when set, and it fills only an empty category, never one already set (FR-31, AD-14)
**And** when several rules match, more narrowing conditions win, then longer text, then the newest rule, and the rules list in that order with the order stated in words (FR-31)
**And** the stored transfer rules show under their own section-heading, each stating what it matches and that a matching row with no counterpart becomes an unmatched transfer candidate in Por revisar; a transfer word alone never marks one, and seeded rules use current merchant names (FR-26, FR-30)
**And** a new or edited rule refiles existing transactions only when the owner applies it, an owner-only command whose result shows its count in a status-line with its Deshacer link, that Deshacer page stating the whole count paged at 50; refiling changes only categories, so it never warns and never takes a reconciled mark off (FR-31, AD-3, A-12)
**And** a rule saved from Por revisar or Movimiento arrives in the rule form with its text and category prefilled (FR-31, 3.3.7; Rule arriving prefilled)
**And** each transaction records the rule that categorized it, shown on Movimiento when that screen lands in Epic 11 (FR-31)

### Story 9.3: The review queue and its first item type

As the owner,
I want one queue of everything waiting for my decision, starting with uncategorized transactions, with its count on Resumen and in the nav,
So that nothing that needs me gets lost.

**Builds from:** FR-32, FR-31, FR-45 (the review count), FR-55, FR-9, A-12, NFR-13, AD-3 (review's post-write effect), AD-7 (review items with state, version, who, and when), UX rules A6, A8, and A14, UX-DR13 (review-item); EXPERIENCE.md, Screens, Por revisar and Resumen (item 4).

**Screen and states:** Por revisar, with the Surface walk states Empty, Open items, Loading, Resolved, Closed elsewhere, Closed by an undo or a void, Refused undo, and Save failed; Resumen, with Nothing to review.

**Design skills and guides:** frontend-design (the new screen), apple-design (hover, focus, and press states), mobile-native (touch, inputs); `ui-atoms/responsive-table.md`, `ui-behaviors/dynamic-sort.md`.

**Acceptance Criteria:**

**Given** review items with a state, a version, and who last acted and when; this needs a migration
**When** Por revisar renders
**Then** it shows one review-item per open item, oldest first, under the result-line stating the count and the order in words, each reading its type, its subject linked to its record, its amount, and its resolutions as controls, under the columns Tipo, Descripción, and Monto, paged at 50 with the full count (FR-32, FR-9, A-12; Open items)
**And** the uncategorized transaction item, titled Sin categoría, resolves with a category field and Guardar, after which the status-line carries Guardar regla, opening the rule form with the rule's text prefilled (FR-31; Resolved)
**And** a resolution checks its item first: on an item no longer open it changes nothing, and the row says who closed it and when, as in Resuelto por Claude a las 21:04, with that resolution's Deshacer link (A6, A8; Closed elsewhere)
**And** a resolved item's place shows its status-line with the Deshacer link until the next action, focus moves to the next item or to the result-line when none is left, and every resolution is logged and undoable (FR-32, FR-55, A14; Resolved)
**And** an item closes, logged, when an undo or a void removes what it is about, through review's post-write effect (FR-32, AD-3; Closed by an undo or a void)
**And** with no item, the empty-line reads No hay nada por revisar. (Empty)
**And** Por revisar joins the Día a día group with its count inside the nav-link's accessible name, and Resumen shows the count as a text-link to Por revisar, zero included, as in 0 por revisar (FR-45, FR-32; Nothing to review)

### Story 9.4: Provenance and the owner's confirmation

As the owner,
I want every input that a figure rests on to record who entered it, and the weightiest inputs Claude enters to wait for my one-tap confirmation,
So that Claude can help set up my ledger without ever changing a key figure behind my back.

**Builds from:** FR-65, FR-32, FR-55, AD-3 (confirming is owner-only), AD-7 (the confirmation's named inverse), AD-10 (the waiting-input command, the in-force predicate, the owner-confirmed mark), Consistency Conventions (Provenance), UX rule A6, UX-DR21; EXPERIENCE.md, Screens, Por revisar (the Por confirmar item) and Categorías y reglas (item 4).

**Screen and states:** Por revisar, with the Por confirmar item's Surface walk states Resolved and New statement entry rejected; Categorías y reglas, with Registrada por Claude.

**Design skills and guides:** apple-design (hover, focus, and press states); `ui-behaviors/dynamic-sort.md`.

**Acceptance Criteria:**

**Given** an account term, a cuota purchase, a rule, a statement entry, an opening balance, a starting debt, or an adjustment
**When** it is entered
**Then** it records its provenance: the owner in the app, Claude through a named connected client by its grant, or an import by its batch (FR-65, Consistency Conventions)
**And** an account term, a statement entry, an opening balance, a starting debt, or an adjustment that Claude enters waits, through the one waiting-input command, as its own Por confirmar item showing the value in force beside the waiting one, and takes effect only when the owner confirms it with one tap in the app, a statement entry's values together; Confirmar first names any write that changed the value in force since Claude's entry (FR-65, AD-10, A6)
**And** Rechazar leaves the previous value in force, a statement entry Claude entered new with no earlier value in force being discarded, and undoing a confirmation or a rejection returns the input to waiting with the previous value in force, as AD-7's named inverse in its owning module, through Story 8.1's engine (FR-65, AD-7; New statement entry rejected)
**And** only the owner confirms, never Claude, and no tool can confirm (FR-65, AD-3)
**And** every computation reads these inputs through the one in-force predicate (AD-10)
**And** a Claude-entered rule is in effect at once, logged and undoable; its row on Categorías y reglas carries the status-mark Registrada por Claude and a Confirmar control, which records the owner's confirmation in its provenance (FR-65, AD-10; Registrada por Claude)
**And** until the inputs of Epics 10 and 12 exist, tests drive the waiting-input command with fixture inputs

### Story 9.5: The category, rule, and review tools

As the owner,
I want Claude to read my categories, rules, and review queue, and to add and rename categories, create and edit rules, and resolve review items within limits,
So that Claude can keep my ledger filed while the owner-only decisions stay mine.

**Builds from:** FR-30, FR-31, FR-32, FR-52, FR-54, FR-55, FR-57, FR-65, AD-18, the tool list (Epic 7).

**Acceptance Criteria:**

**Given** a grant with read scope
**When** Claude calls `list_categories`, `list_rules`, or `list_review_items`
**Then** each answers under FR-52's defaults, statement text in its own field marked as untrusted text, and the review queue lists each open item with its type and resolutions (FR-52, FR-32)
**And** with write scope, `add_category`, `rename_category`, `create_rule`, `edit_rule`, and `resolve_review_item` write through `runWrite`, each logged and undoable (FR-54, FR-55)
**And** no tool merges or archives a category or applies a rule to existing transactions (FR-54, AD-3)
**And** `resolve_review_item` refuses a Claude-entered input awaiting confirmation and a fetched rate or price outside its band, naming why, since only the owner resolves those in the app (FR-32, FR-65)
**And** a rule Claude creates records Claude's provenance and shows as Registrada por Claude (FR-65)
**And** each tool's description says what it covers and what it does not (FR-57)

## Epic 10: Every account type the owner holds

The owner records crypto holdings, cards with cuotas, loans, and the mortgage with their terms, sees each EA rate beside its monthly equivalent, gets payment due alerts, and Claude can set up accounts while the weighty inputs wait for the owner (interleave step 7). FR-36 and FR-37 are Release 1 record keeping here; schedules and estimates wait for Epic 16.

### Story 10.1: Crypto accounts

As the owner,
I want a crypto account holding one asset at its own precision, with buys, sells, and fees, its average cost, and its gains,
So that my crypto counts in my net worth exactly, never rounded away.

**Builds from:** FR-21, FR-18, FR-19, FR-65, NFR-1, AD-9 (the cost chain), AD-13, PF-12, UX-DR20; EXPERIENCE.md, Screens, Cuentas (item 2d) and Cuenta (item 4).

**Screen and states:** Cuentas (Nueva cuenta); Cuenta, with the Surface walk states Sell or fee above the quantity, Zero quantity, and Field error, save failed, busy submit.

**Design skills and guides:** apple-design (focus states, tabular figures), mobile-native (the quantity and amount inputs); `forms/validate-input-after-interaction.md`, `forms/required-field-feedback.md`.

**Acceptance Criteria:**

**Given** Nueva cuenta with the type Cuenta cripto
**When** the owner creates a crypto account for one asset
**Then** it needs no account number, and its opening value takes the quantity and that holding's COP cost together, so the average cost exists from the start, a later change to that cost being an adjustment with a reason (FR-21, FR-18)
**And** a crypto quantity keeps its asset's precision, an asset held to 8 decimal places stored and shown exactly, its code first, as in XYZ 0,0125, never rounded to zero (FR-21, UX-DR20)
**And** a buy records the quantity and its COP cost and a sell the quantity and its COP proceeds; the account shows its cost basis as the average cost per unit in COP and its unrealized gain or loss, and a sell records its realized gain or loss against the average cost on the crypto account, never as spending or income (FR-21)
**And** a fee paid in the asset lowers the quantity and leaves the total COP cost unchanged, so the average cost per unit rises (FR-21, PF-12)
**And** a sell or a fee that would leave the quantity negative at any point in the account's chain, a backdated entry included, is refused, naming the quantity held, checked over the whole chain inside that write (Sell or fee above the quantity; AD-13), and at a quantity of zero the average cost and the unrealized gain render no slot while realized gains stay (Zero quantity)
**And** an entered quantity at or above 10^15 units or a USD price at or above 10^9 is refused with its reason, and a holding's COP value is checked against A-14's bound only when a buy or an opening value is entered, refused when it would pass it (AD-13)
**And** the cost chain orders events by date, then creation instant, then id, carrying quantity and total COP cost unrounded at the money layer's precision; a sell removes total cost times quantity sold over quantity held; each shown figure rounds once; at zero quantity the remaining COP cost is realized and the average cost stays undefined until the next buy; each case is in the fixtures computed outside the code (AD-9, FR-21, NFR-10)
**And** the cost basis and gains are checked against fixtures computed outside the code (NFR-10)

### Story 10.2: Crypto prices, fetched and entered by hand

As the owner,
I want each asset's price fetched daily, with a dated manual price as backup and a stale label after two days,
So that my crypto's value is current and I always know how old its price is.

**Builds from:** FR-21, FR-20, FR-45, NFR-8, NFR-11, AD-13, AD-15, addendum 3.4, architecture Deferred (where the CoinGecko credit sits), architecture memlog L60; EXPERIENCE.md, Screens, Cuenta (item 4a), Resumen (item 2), Cuentas (item 1d).

**Screen and states:** Cuenta, with the Surface walk state Desactualizado, manual, last known UVR; Resumen and Cuentas, with Provisional, manual, desactualizado.

**Design skills and guides:** apple-design (focus states), mobile-native (the price input); `forms/validate-input-after-interaction.md`.

**Acceptance Criteria:**

**Given** the daily crypto price job, with the CoinGecko Demo key from OT-9
**When** it runs
**Then** each asset's USD price is fetched and stored only if it parses, is positive and below 10^9 USD, and covers the expected date, with its source recorded; otherwise the job fails visibly and the last good price stays in use with its date (FR-20, AD-13, NFR-11)
**And** each crypto account is valued at its asset's latest USD price converted to COP at the latest TRM, with the price date shown, on Cuenta, Cuentas, and in Resumen's net worth (FR-21, FR-45, NFR-8)
**And** a price older than 2 days is labeled desactualizado (NFR-8)
**And** the owner can enter a dated manual price for an asset; it is labeled manual and used only while no newer fetched price exists (FR-21)
**And** one fixed string crediting the source sits beside every fetched crypto price, as the free plan requires (architecture Deferred)
**And** Estado del sistema shows the Precios de cripto row (NFR-11)

**Owner task before this story:** OT-9 (create the CoinGecko Demo key).

### Story 10.3: Tasas, out-of-band values, and the rate review items

As the owner,
I want a missing TRM entered by hand, a fetched value outside its normal band held for me, and every re-lock flagged,
So that no wrong rate slips into my figures and I see every rate that changed.

**Builds from:** FR-20, FR-32, FR-55, R-2, A-12, A-14, AD-3 (confirming an out-of-band value is owner-only), AD-13 (the bands, the rates command, the two review items), architecture Deferred (each fetched source's band), architecture memlog L86; EXPERIENCE.md, Screens, Configuración (Tasas, Estado del sistema) and Por revisar (the rate items).

**Screen and states:** Configuración, with the Surface walk states Manual rate and Last good value in use; Por revisar, with Resolved and Refused undo.

**Design skills and guides:** apple-design (focus states), mobile-native (the rate input); `forms/validate-input-after-interaction.md`, `ui-behaviors/dynamic-sort.md`.

**Acceptance Criteria:**

**Given** a date that no TRM covers 3 days after it
**When** the owner opens Tasas, from Configuración, from Estado del sistema's link, or from Resumen's link beside a part the total cannot count
**Then** the app offers manual entry of that date's TRM, recorded in the audit log, and values that use it read manual (FR-20, A-12; Manual rate)
**And** when the official TRM arrives, it replaces the manual one and re-locks the transactions that used it as an audited write, flagged in Por revisar as Tasa actualizada, resolved with Marcar como vista; a re-lock is never undone on its own (FR-20, R-2, FR-55)
**And** a re-lock whose COP value would pass A-14's bound is not applied and waits as Reajuste fuera de límite, whose Corregir movimiento link opens the transaction once Movimiento exists; it closes, logged, when a write leaves the converted COP value within the bound or the transaction is voided (R-2, A-14, FR-32)
**And** this story fixes and records each fetched source's band around the last good value; a fetched TRM, price, or UVR outside its band is not stored and waits as Tasa o precio fuera de rango, one open item per source, series, and date, while the last good value stays in use with its date (FR-20, AD-13; architecture memlog L86; Last good value in use)
**And** only the owner resolves that item, in the app: Confirmar stores the value as a final step whose status-line shows no Deshacer, and Descartar keeps the last good value (FR-20, FR-32, AD-3)
**And** the rate changes run through the one rates command (AD-13)
**And** a held value re-locks nothing until the owner confirms it; after Descartar, a run fetching the same value for that date raises no item, the last good value staying in use; Confirmar stores the value through the one rates command, and that write with the locks and re-locks that follow it is final (AD-13, FR-55)

### Story 10.4: Card terms and EA rates

As the owner,
I want each card's statement cut day, payment due day, EA rate, paying account, and interest terms on the card itself, every rate shown beside its monthly equivalent,
So that a monthly rate typed by mistake stands out at once and every date the app derives is right.

**Builds from:** FR-22, FR-36 (Release 1), FR-18, FR-65, R-3, R-4, R-5, A-3, A-4, A-14, AD-8, AD-10, AD-13 (the linked USD card), UX rule A9; EXPERIENCE.md, Screens, Cuenta (item 1); UJ-1 S3 and its failure path.

**Screen and states:** Cuenta, with the Surface walk states Rate refused, Waiting for confirmation, Refused as changed, and Field error, save failed, busy submit.

**Design skills and guides:** apple-design (focus states), mobile-native (the rate and day inputs); `forms/validate-input-after-interaction.md`, `forms/required-field-feedback.md`.

**Acceptance Criteria:**

**Given** a credit card account
**When** the owner fills Condiciones on its Cuenta
**Then** the card holds a statement cut day, a payment due day, an EA rate, a paying account (Cuenta que paga), its interest terms entered from its statement terms, never a hard-coded rule, and an optional linked USD card account that reads the COP card's dated terms (cut day, due day, shift) and never holds its own, in FR-36's order (FR-36, R-4, R-5, A-3, A-4, AD-13)
**And** every card, loan, and mortgage rate is entered and stored as an EA rate and shows its monthly equivalent beside it to 2 decimal places, as in 24,0 % EA beside 1,81 %, and a rate outside 0 to 100 percent EA is refused with La tasa debe estar entre 0 y 100 % EA. (FR-22, R-3, A-14; Rate refused)
**And** every change to a card's rate is dated, from Release 1 (FR-36)
**And** a statement cut day or payment due day beyond a month's length falls on that month's last day, and a derived payment due date takes the shift in the card's terms, the previous business day by default (FR-36, AD-8)
**And** a paying account that was archived shows with its word, Archivada, and a link to change it (A9)
**And** creating a liability on Cuentas now opens its Cuenta at the terms, since terms live on the account (FR-18)
**And** a term Claude enters waits as a Por confirmar item and takes effect only once confirmed, the value in force showing with a line naming the waiting value and linking to its item (FR-65, AD-10; Waiting for confirmation)
**And** the monthly equivalent is checked against fixtures computed outside the code (NFR-10)

### Story 10.5: Cuota purchases

As the owner,
I want each card purchase recorded with its cuota count and its rate, the running ones from my last statement entered at setup, and a reversal that ends a purchase,
So that my card debt and spending read the way my statement does.

**Builds from:** FR-36 (Release 1), FR-11, FR-55, FR-65, R-4, AD-10 (the owner-confirmed mark), UX-DR21; EXPERIENCE.md, Screens, Cuenta (items 1c and 6) and Movimientos (Nuevo movimiento, item 2b); UJ-1 S3.

**Screen and states:** Cuenta, with the Surface walk state Registrada por Claude; Movimientos (Nuevo movimiento), with Field error, save failed, busy submit.

**Design skills and guides:** apple-design (focus states), mobile-native (the amount and count inputs); `forms/validate-input-after-interaction.md`.

**Acceptance Criteria:**

**Given** a card account
**When** the owner records a purchase in Nuevo movimiento
**Then** the form also takes the cuota count, 1 by default, and the purchase's EA rate, by default the card's rate in force on the purchase date, and the purchase records both (FR-36, R-4)
**And** a running purchase entered at setup under Compras en cuotas records its original amount, cuota count, and cuotas already billed, and leaves the opening balance unchanged (FR-36; UJ-1 S3)
**And** the card lists its running cuota purchases with each one's original amount, cuota count, cuotas billed, and cuotas pending, and shows its debt (FR-36)
**And** a credit can be marked as a reversal of a purchase: it ends the purchase's remaining cuotas and lowers its category's spending in the purchase's month, never counting as income (FR-36)
**And** a cuota purchase Claude entered is in effect at once, logged and undoable; its row carries the status-mark Registrada por Claude and Confirmar, which records the owner's confirmation in its provenance (FR-65, AD-10; Registrada por Claude)

### Story 10.6: Loans, the mortgage, and their payment splits

As the owner,
I want each loan and the mortgage to carry its terms, its debt derived from its starting debt and payments, and each payment split into principal and the interest and charges inside it,
So that the debt falls only by the principal I actually paid.

**Builds from:** FR-37 (Release 1), FR-26, FR-32, FR-18, FR-65, A-2, AD-8, AD-10 (`awaiting_split`), triage NO-4 (addendum 2.4), PF-8; EXPERIENCE.md, Screens, Cuenta (item 1) and Por revisar (Pago por dividir).

**Screen and states:** Cuenta, with Waiting for confirmation and the form states; Por revisar, with Split refused and Resolved.

**Design skills and guides:** apple-design (focus states), mobile-native (the amount and day inputs); `forms/validate-input-after-interaction.md`, `ui-behaviors/dynamic-sort.md`.

**Acceptance Criteria:**

**Given** a loan or mortgage account
**When** the owner fills Condiciones
**Then** it holds a starting debt set once at creation, an EA rate, an installment, a monthly payment due day, a remaining term, an extra payment rule, a paying account, and the fixed charges inside its installment, and its current debt is derived from the starting debt and its transactions, never stored or written (FR-37, A-2)
**And** a payment due day beyond a month's length falls on that month's last day, and a derived payment due date takes the shift in the loan's terms, the previous business day by default (FR-37, AD-8)
**And** a loan or mortgage payment posts as a full transfer that lowers the debt by its whole amount and waits in Por revisar as Pago por dividir (FR-37, AD-10)
**And** entering its interest and charges from the lender's statement, an audited write, posts them as spending on the liability under their own category, so the debt falls only by the principal part; fields above the payment together are refused, naming its amount (FR-37, FR-26; Split refused)
**And** the owner or Claude can instead mark the payment all principal (FR-37; triage NO-4)
**And** the item closes, logged, when the payment it is about is undone or voided (FR-32)

### Story 10.7: The account tools

As the owner,
I want Claude to read my debts and set up accounts, terms, cuota purchases, and payment splits, with the weighty inputs waiting for me,
So that Claude can do the setup work while every key figure stays mine to confirm.

**Builds from:** FR-18, FR-36, FR-37, FR-52, FR-54, FR-57, FR-65, FR-19, AD-18, the tool list (Epic 7).

**Acceptance Criteria:**

**Given** a grant with read scope
**When** Claude calls `get_debts`
**Then** it returns each liability with its debt, terms, cuota purchases and their pending cuotas, and next payment due date, under FR-52's defaults, its figures contract-tested (FR-52, FR-19)
**And** with write scope, `create_account`, `update_account`, `enter_account_terms`, `add_cuota_purchase`, and `enter_payment_split` write through `runWrite`, amounts and dates as text parsed under R-13 (FR-54)
**And** account terms, opening balances, starting debts, and adjustments that Claude enters wait for the owner's confirmation in the app, while a cuota purchase and a payment split or all-principal mark take effect at once, logged and undoable (FR-65, FR-54)
**And** no tool deletes or archives an account, sets a balance or a debt directly, sets a cash buffer, or changes an opening balance, opening date, or starting debt other than by an adjustment (FR-54)
**And** each tool's description says what it covers and what it does not (FR-57)

### Story 10.8: Opening values and adjustments entered by Claude

As the owner,
I want an account Claude creates, or an opening value or adjustment Claude enters, to wait for my confirmation before it counts,
So that no starting figure enters my net worth unless I agreed to it.

**Builds from:** FR-18, FR-65, FR-29, AD-10 (opening values as FR-65 rows), UX rule A11; EXPERIENCE.md, Screens, Cuenta (item 2) and Resumen (item 2).

**Screen and states:** Cuenta, with the Surface walk states Opening value waiting and Waiting for confirmation; Resumen and Cuentas, with A part left out.

**Design skills and guides:** apple-design (focus states); `ui-behaviors/dynamic-sort.md`.

**Acceptance Criteria:**

**Given** an opening balance, a starting debt, or an adjustment that Claude enters
**When** it is written
**Then** it waits as a Por confirmar item and takes effect only when the owner confirms it, an opening value being an FR-65 row owned by the accounts module (FR-18, FR-65, AD-10)
**And** while an account Claude created waits for its opening value, it shows no position figure and reads Pendiente de confirmar, linking to its item (FR-65; Opening value waiting)
**And** Resumen's and Cuentas' totals name that waiting opening value in words beside them, as a part they cannot count (A11; A part left out)
**And** the owner may set an opening date earlier than today, so the statements imported since then feed the history (FR-18)

### Story 10.9: The debt summary on Resumen

As the owner,
I want Resumen to show my total debt, each liability's next payment due date, and the minimum due on each,
So that I see what is owed and when at a glance.

**Builds from:** FR-45, FR-36, FR-37, FR-12, UX-DR13 (debt-summary), UX-DR20; EXPERIENCE.md, Screens, Resumen (item 3).

**Screen and states:** Resumen, with the Surface walk states Populated and A liability archived or with no debt.

**Design skills and guides:** apple-design (tabular figures, focus states), mobile-native (text at 200 percent); `ui-atoms/responsive-table.md`.

**Acceptance Criteria:**

**Given** the owner's liabilities
**When** Resumen renders the debt summary
**Then** it shows total debt as a positive figure carried by the word Deuda, never a negative figure, one row per liability ordered by fecha límite de pago, soonest first, with that order stated in words, each name linking to its Cuenta (FR-45, UX-DR20)
**And** below total debt it shows the total of the minimum payments, a loan or the mortgage reading its installment as Cuota where a card reads Pago mínimo, a card's figure being its latest statement's entered minimum once statements exist in Epic 12 (FR-45, FR-36, FR-37)
**And** a card with a credit balance stays out of total debt, and in Release 1 still shows its latest statement's entered minimum (FR-36)
**And** a liability that is archived or holds no debt shows no next due date (FR-45, FR-12; A liability archived or with no debt)

### Story 10.10: Payment due alerts

As the owner,
I want an email 3 days before each payment due date and on the day, skipped once I have paid,
So that I never miss a payment.

**Builds from:** FR-48 (payment due), FR-36, FR-37, A-9, PF-7, NFR-7, AD-8 (the one accounts query), AD-15 (the job, the natural key); EXPERIENCE.md, Screens, Alertas (item 1f).

**Screen and states:** Alertas, with Pago próximo rows.

**Design skills and guides:** none beyond the shell's.

**Acceptance Criteria:**

**Given** the daily payment due reminders job
**When** a liability's payment due date is 3 days away or today
**Then** a Pago próximo alert is raised and emailed, once per liability, cycle, and stage, linking to its Cuenta and carrying no amount (FR-48, A-9, NFR-7, AD-15)
**And** in Release 1 the alert is skipped once a payment to that liability, a transfer into it and never a refund or a reversal, has posted since its reference date: for a card, the last statement cut day; for a loan or the mortgage, the previous payment due date; before the first such date, the opening date (FR-48, PF-7)
**And** a liability that is archived or holds no debt raises no payment due alert, while the type stays always on (FR-48)
**And** shifts use the holiday data without owner overrides until FR-41 ships (FR-41)
**And** Estado del sistema shows the Recordatorios de pago row (NFR-11)

### Story 10.11: The UJ-1 journey check

As the owner,
I want an end-to-end check of setting up my accounts, from sign-in to net worth with its rate and price dates,
So that every later change proves setup still works.

**Builds from:** UJ-1 (Release 1 steps), FR-22, NFR-10, AD-27.

**Acceptance Criteria:**

**Given** the journey harness and a fictional owner
**When** the UJ-1 check runs
**Then** it signs in with password and TOTP, sees the empty Resumen point to Cuentas, adds a COP savings account, a USD savings account, a card with its terms and a running cuota purchase, a car loan and a mortgage, each with its EA rate, installment, payment due day, remaining term, extra payment rule, and paying account, and a crypto account with its quantity and COP cost, and asserts stored state (UJ-1 S1 to S5)
**And** it asserts that Resumen shows net worth with the dates of the TRM and the crypto price it used (UJ-1 S7)
**And** it types a card's rate as 24,0 and asserts 24,0 % EA stored with 1,81 % beside it (UJ-1, failure path; FR-22)
**And** the cash buffer step waits for Release 2, where Story 15.7 adds it to this check (UJ-1 S6)

## Epic 11: The ledger: feed, corrections, and capture through Claude

The owner sees every transaction in one filterable feed with spending by category, corrects or voids any of them, and Claude records what the owner reports in conversation, with duplicate checks and an echo (interleave step 7). The rules for a transaction a statement row cleared (its void, its reconciled-statement warning, a generated transfer side) arrive with Epic 12, where rows exist.

### Story 11.1: Movimiento, one transaction's record

As the owner,
I want one page per transaction showing where it came from, which rule filed it, its transfer and rate, and every write that touched it,
So that I can trace any figure back to how it got there.

**Builds from:** FR-20, FR-26, FR-31, FR-55, FR-4, A-12, UX-DR9, UX-DR13 (log-entry), UX-DR21; EXPERIENCE.md, Screens, Movimiento (items 3 to 8).

**Screen and states:** Movimiento, with the Surface walk states Not found, Loading, and Provisional (Generated side pending arrives with Epic 12).

**Design skills and guides:** frontend-design (the new screen), apple-design (hover, focus, and press states), mobile-native (touch); `ui-atoms/responsive-table.md`.

**Acceptance Criteria:**

**Given** a transaction of the owner's
**When** its Movimiento opens, from the feed's description link, a review item, or a status-line
**Then** the h1 is its stored description, and a record that does not exist or is not the owner's shows the same not-found (FR-4; Not found)
**And** under Regla it shows the rule that categorized it, the rule's text linking to Categorías y reglas, and a category the owner set by hand renders no rule slot (FR-31)
**And** under Fuente it shows Manual, the connected client's display name, or Importación (FR-55)
**And** a transfer names the other side's account as a link to that side's Movimiento, and across currencies shows the implied rate and its spread against the TRM of its date as an informational line, never as spending or income (FR-26)
**And** a USD transaction whose TRM is not yet available reads provisional, counting at the latest TRM, then shows its locked rate and that rate's date; when no TRM covers its date 3 days after it, the line carries a text-link to Tasas for that date while the freshness-label stays non-interactive (FR-20, A-12; Provisional)
**And** under Historial de cambios every write from any source shows as a log-entry with its before and after values, newest first, each with its undo opening Deshacer (FR-55)
**And** the feed's description becomes each row's one link here, the whole row its target, and Movimientos is this screen's parent in the nav (UX-DR10, UX-DR15)

### Story 11.2: Edit a transaction, and its notes

As the owner,
I want to correct a transaction's description, category, date, amount, and notes, with a transfer's two sides kept in step,
So that a mistake is fixed in place and the ledger stays consistent.

**Builds from:** FR-25, FR-31, FR-36 (the reversal), FR-55, R-2, R-13, UX rules A6 and A9, PF-14; EXPERIENCE.md, Screens, Movimiento (items 1 and 3).

**Screen and states:** Movimiento, with the Surface walk states Rule offered and Refused as changed; field error, save failed, busy submit.

**Design skills and guides:** apple-design (focus states), mobile-native (the amount, date, and notes inputs); `forms/validate-input-after-interaction.md`, `forms/required-field-feedback.md`, `ui-behaviors/dynamic-sort.md`.

**Acceptance Criteria:**

**Given** a transaction's Movimiento
**When** the owner edits its description, category, date, amount, or notes
**Then** the account, the currency, and the direction never change, amount and date parse under R-13, and the edit acts at once through `runWrite`, recorded with before and after values, and offers its Deshacer link in a status-line (FR-25, PF-14, FR-55)
**And** changing the date of either side of a transfer changes both; in one currency, changing one side's amount changes the other's; across currencies, the other side stays and the implied rate is recomputed (FR-25)
**And** correcting a USD transaction's date or amount re-locks it at the TRM of the corrected date, an audited write that is not undone on its own: undoing the correction restores what it changed and re-locks at the TRM now in force for the restored date (R-2)
**And** a save on a record another write changed since the page loaded changes nothing, naming that write beside the current value and keeping what was typed (A6; Refused as changed)
**And** a category that was archived or merged away stays as chosen, marked by its word, until the owner changes it (A9)
**And** filling an empty category offers Guardar regla in the status-line, opening the rule form with its text prefilled from the description (FR-31; Rule offered)
**And** on a card, a credit offers Marcar como reversión, naming the purchase it reverses, which applies Story 10.5's reversal (FR-36)
**And** notes are free text kept with the transaction (FR-25)

### Story 11.3: Void a transaction, and undo a void

As the owner,
I want to void a transaction instead of deleting it, and undo a void without counting a charge twice,
So that removals stay reversible and history stays whole.

**Builds from:** FR-25, FR-55, A-5, UX-DR17, UX-DR21; EXPERIENCE.md, Screens, Movimiento (item 2) and Deshacer (item 3a).

**Screen and states:** Movimiento, with the Surface walk state Voided; Deshacer, with Warned.

**Design skills and guides:** apple-design (focus states); `ui-behaviors/dynamic-sort.md`.

**Acceptance Criteria:**

**Given** a transaction
**When** the owner voids it
**Then** a plain void acts at once with the status-line Movimiento anulado. Deshacer, the record stays in history but no longer counts and takes no part in matching or duplicate checks, and its row reads Anulado with its description and amount struck through (FR-25, FR-55)
**And** voiding either side of a transfer voids both (FR-25)
**And** a voided Movimiento shows Anulado beside its h1 with the strike on its description and amount, offers no edit and no void, keeps its notes editable, logged and undoable, and keeps the void undoable in its write history (FR-55; Voided)
**And** undoing a void, when a transaction posted since is a likely duplicate of the restored one (A-5), warns on Deshacer listing both records with their date, account, source, and amount, and offers Deshacer y anular el duplicado and Deshacer y conservar ambos in place of Deshacer, so one charge never counts twice (FR-55; Warned)

### Story 11.4: The feed's filters

As the owner,
I want to filter every transaction by account, category, dates, amount, source, status, and text, with the filters kept in the address,
So that I find any transaction, or this week's Claude captures, in one step.

**Builds from:** FR-24, FR-55 (the client's display name as the source), FR-10, NFR-9, AD-12, UX rules A9 and A13, UX-DR10; EXPERIENCE.md, Screens, Movimientos (item 1).

**Screen and states:** Movimientos, with the Surface walk states No match, Voided shown, and Range refused.

**Design skills and guides:** apple-design (hover, focus, and press states), mobile-native (the filter inputs, `enterkeyhint`, touch); `ui-atoms/responsive-table.md`, `ui-atoms/state-aware-sticky-headers.md`, `ui-behaviors/dynamic-sort.md`, `forms/validate-input-after-interaction.md`.

**Acceptance Criteria:**

**Given** the feed
**When** the owner submits the one GET filter-form with Filtrar, or Enter from any field
**Then** the filters combine: account, category, date range, amount range, source, status (Sin anulados or Con anulados), and text in the description or notes, and the address keeps them, so Back and reload restore them (FR-24, A13)
**And** Fuente offers Manual, Claude for every connected client at once, and Importación, plus each connected client by its display name, adding its connection date and 24-hour Bogotá time where two read the same; each row's Fuente shows the client's display name (FR-24, FR-55)
**And** the account and category filters list archived records in an Archivadas group, and the category filter also offers Sin categoría (A9)
**And** the amount range compares magnitudes in the account's currency when one account is chosen and in COP at locked rates across accounts, its hint naming the currency in force, and an inverted range is refused with its reason (FR-24; Range refused)
**And** the text filter matches a substring, ignoring case and accents (FR-24)
**And** the result-line states the count and the active filters in words, followed by the standalone link Quitar filtros at the tap floor, one `role="status"` announcing the count, and under the breakpoint the result page renders Filtros closed with its count, as in Filtros (1 activo) (UX-DR10; No match)
**And** voided transactions stay hidden unless the status filter shows them, each then reading Anulado, struck through (FR-24; Voided shown)
**And** paging keeps each transaction once per pass while filtered (FR-10)

### Story 11.5: Spending by category

As the owner,
I want the current filter's result grouped by category for any period, transfers left out and refunds netted,
So that I see where my money went without a report.

**Builds from:** FR-24 (the spending by category view), FR-30 (refunds net), AD-14, UX rule A11, UX-DR10 (category-summary); EXPERIENCE.md, Screens, Movimientos (item 3).

**Screen and states:** Movimientos, with Loading and No match in the Por categoría view.

**Design skills and guides:** apple-design (focus states, tabular figures), mobile-native (touch); `ui-atoms/responsive-table.md`.

**Acceptance Criteria:**

**Given** the feed's current filter
**When** the owner switches to Por categoría with the text-links Lista and Por categoría, the current one carrying `aria-current="page"` and the current underline, the address keeping the view with the filters
**Then** the result groups by category for any period, transfers excluded, ranked by amount with the order stated in words, each row showing its count of movimientos and the category's total in COP at locked rates, unsigned, under Categoría, Movimientos, and Gasto (FR-24)
**And** each row filters the feed to its category, uncategorized spending shows as its own row Sin categoría, and the view states in words that transfers are left out (FR-24, A11)
**And** a credit in a spending category, such as a refund, nets against that category's spending for the period, a reversal aside (FR-30, FR-36)
**And** the figures come from the one compute engine, the same ones `compute_spending_by_category` returns (FR-24, AD-14)

### Story 11.6: Capture through Claude

As the owner,
I want to tell Claude what I spent and have it recorded on the right account, with a check for duplicates and an echo of what was stored,
So that the ledger stays current without data entry.

**Builds from:** FR-56, FR-54, FR-20, FR-26, FR-31, FR-18, FR-57, A-5, R-13, AD-6 (the acknowledgement pattern), AD-18, the tool list (Epic 7); UJ-3.

**Acceptance Criteria:**

**Given** a grant with write scope
**When** Claude calls `record_transaction` or `record_transfer`
**Then** a call without a date stores today's Bogotá date, and amounts and dates arrive as text with a declared format, parsed under R-13, text R-13 rejects refused with its reason (FR-56, FR-54)
**And** the tool requires an explicit account and never assumes one: a reference that matches more than one account stores nothing and returns the candidates, and the tool's description tells Claude to ask the owner (FR-56)
**And** the currency comes from the account, and a USD transaction gets its locked rate (FR-56, FR-20)
**And** rules categorize the transaction, and when none matches the response says so, so Claude can propose a category (FR-56, FR-31)
**And** a call that finds a likely duplicate (the same account and amount inside the match window, A-5) stores nothing and returns the candidates, and the same call repeated with each candidate acknowledged by its id stores it (FR-56, AD-6)
**And** a call dated on or before the account's opening date stores nothing and says so, and the same call repeated with that date acknowledged stores it (FR-56, FR-18)
**And** the response echoes the stored transaction (date, account, amount, currency, category) for Claude to show the owner, its source is the client's display name, and the write is logged and undoable (FR-56, FR-55)
**And** `record_transfer` saves a linked pair under FR-26's rules (FR-26)

### Story 11.7: Correct, void, categorize, and read through Claude

As the owner,
I want Claude to correct, void, and categorize transactions, read the feed, and ask the app for spending by category,
So that Claude can fix what I report and answer where my money went with the app's own figure.

**Builds from:** FR-25, FR-52, FR-53, FR-54, FR-57, FR-65, FR-19, A-1, A-12, A-14, AD-14, AD-18, the tool list (Epic 7).

**Acceptance Criteria:**

**Given** a grant with write scope
**When** Claude calls `correct_transaction`, `void_transaction`, or `categorize_transaction`
**Then** each follows FR-25's rules as the screens do, writes through `runWrite`, and is logged and undoable, and a deletion requested through Claude becomes a void, the void tool being the connection's only removal (FR-25, FR-54)
**And** with read scope, `list_transactions` takes the feed's filters, answers with totals and the last 30 days by default and rows on request in pages, and returns statement text in its own field marked as untrusted text (FR-52, A-14)
**And** `compute_spending_by_category` returns spending by category for a period with refunds netted, every figure from the money layer and contract-tested, changing nothing (FR-53, FR-19, A-1)
**And** its response carries a provenance line with its source and the dates of the rates it used, names every Claude-entered input it used that the owner has not confirmed and any still awaiting confirmation on the accounts it covers, and states the oldest current through date among the accounts it used, flagging any older than the limit (35 days by default), reading the default until Story 12.7 adds the setting, an archived account or one with no current through date left out of that check (FR-53, FR-65, A-12)
**And** each tool's description says what it covers and what it does not (FR-57)

### Story 11.8: The UJ-3 journey check

As the owner,
I want an end-to-end check of Claude capturing my day,
So that every later change proves capture still works.

**Builds from:** UJ-3 (Release 1 steps), UJ-6 S3, NFR-10, AD-27.

**Acceptance Criteria:**

**Given** the journey harness, the scripted MCP client, and a fictional owner with a COP and a USD savings account and two cards
**When** the UJ-3 check runs
**Then** it sends Claude's two record calls as tool calls and asserts each stored transaction, its Bogotá date, its rule-filed category, the USD one's locked rate, and the echoes (UJ-3 S2, S3)
**And** it asserts both rows in the feed with source Claude, each undoable (UJ-3 S5)
**And** it asserts that a record call naming only "my card" stores nothing and returns both cards (UJ-3, failure path)
**And** it filters the feed to source Claude for this week and finds them (UJ-6 S3)
**And** the occurrence and budget steps wait for Release 2, where Story 15.7 adds them to this check (UJ-3 S2's occurrence, S4)

## Epic 12: Statements in: import, matching, and reconciliation

The owner imports a statement file, or Claude stages a PDF's rows, sees every duplicate and match before anything posts, and reconciles each account against its statement; the dashboard shows each account's current through date (interleave step 7).

**Owner tasks in this epic:** OT-10 (the git-excluded institution note naming the statement formats) before Story 12.1; OT-11 (the match window and tolerances checked against real statements) after Story 12.3; OT-12 after the epic.

### Story 12.1: Upload, column mapping, and the parsers

As the owner,
I want to upload one statement file for one account, map its columns the first time, and have the file refused whole if any row cannot be read,
So that a statement either comes in completely or not at all.

**Builds from:** FR-27, FR-12 (active accounts only), A-14, AD-11 (one parser per format, one row shape, the column mapping, the parser bounds, statement text stored whole), architecture Deferred (Open Question 4), NFR-3 (2.5.7, 3.2.2, 3.3.7), NFR-10, UX-DR11 (drop-zone), UX-DR13 (mapping-form); EXPERIENCE.md, Screens, Importar (items 1, 2, and 5).

**Screen and states:** Importar, with the Surface walk states No account, Reading the file, Step finished, Mapping needed, Rejected, and Remap.

**Design skills and guides:** frontend-design (the new screen), apple-design (hover, focus, and press states), mobile-native (the native file input and the phone's file picker, touch); `forms/validate-input-after-interaction.md`, `ui-atoms/responsive-table.md`; no guide covers a file drop zone, so the native file input carries it (EXPERIENCE.md, Interaction Primitives).

**Acceptance Criteria:**

**Given** the formats the owner's institution note names (OT-10)
**When** this story builds the import
**Then** it builds one parser per named format, each returning AD-11's one row shape, and no other, with fictional fixtures only, never scrubbed real exports (FR-27, AD-11; PRD 7.1)
**And** Importar's steps carry the section-headings Archivo, Columnas, Vista previa, and Confirmación, each finished step staying above the next until the import is confirmed, focus moving to the next step's heading (A14; Step finished)
**And** the account field offers active accounts only, prefilled on a repeat import or from Cuenta's link to Importar, and with no account the empty-line points to Cuentas (A9; No account)
**And** the drop-zone takes one dropped file, and its single pointer alternative Elegir archivo is a label tied to the visually hidden but focusable native file input, which states the named formats so a phone opens its file picker; its line says a file is read at once (FR-27, 2.5.7, 3.2.2; Reading the file)
**And** on an account's first import, the mapping-form beside the file's first rows as read takes the date, description, and amount columns (or separate debit and credit columns), any cuota count and cuota number columns, the sign convention, the lines to skip above and below the table, and the number and date formats, and the mapping is saved per account and reused (FR-27; Mapping needed)
**And** a row inside the mapped table that fails to parse rejects the whole file, naming the row and the reason, and nothing posts (FR-27; UJ-5, failure path; Rejected)
**And** a file over 10 MB or 5.000 rows, of an unsupported type, with no data rows, or no longer fitting its mapping is refused with the reason, naming the limit or the missing column; a drop of several files at once is refused, naming the one-file rule; the refusal is a notice at the top of the step and the chosen account stays chosen (FR-27, A-14, 3.3.7; Rejected)
**And** the owner can remap, the remap opening with the saved mapping filled in (FR-27, 3.3.7; Remap)
**And** every parser bounds the expanded size of a compressed format, evaluates no formulas, and follows no external references, each rule tested with a fictional fixture (AD-11, FR-27, NFR-10)
**And** a description longer than 500 characters is stored whole and cut only in tool output, with a marker, and the app never asks for or stores a statement password (FR-27, A-14, AD-11)
**And** Importar joins the Día a día group of the sidebar-nav, and Cuenta gains its link to Importar passing its account (FR-60)

**Owner task before this story:** OT-10 (write the git-excluded institution note).

### Story 12.2: The one classifier: duplicates, matches, and links

As the owner,
I want every staged row given exactly one class against what the ledger has already used, so that the same transaction never posts twice across Claude, manual entry, and import,
So that importing an overlapping file is always safe.

**Builds from:** FR-28, FR-26 (rows linking as transfer sides; rule-marked candidates), FR-36 (later cuota rows), A-5, A-11, AD-11 (the classifier in the domain core; staged and consumed rows), AD-3 (the consumed row constraint), glossary (Consumed row, Description key, Duplicate, Match, Near duplicate).

**Acceptance Criteria:**

**Given** a staged batch for one account and the account's consumed rows; this needs the staged and consumed row migrations
**When** the one classifier in the domain core runs
**Then** each staged row gets one class, tested in this order: duplicate; dated on or before the opening date (skipped and listed); later cuota link; match (generated and `awaiting_amount` sides included); transfer side link; near duplicate; new (FR-28, AD-11)
**And** the duplicate and near-duplicate tests compare a staged row with the account's consumed rows (every row already posted, matched, linked as a later cuota or a transfer side, or kept skipped by the owner, each kept with its date, amount, and description key, unchanged by later edits), so re-importing an overlapping file skips every row the ledger has used, and a consumed row stays consumed whatever later happens to its transaction (FR-28)
**And** the duplicate test counts rows: two identical staged rows against one consumed row leave one row to post (FR-28)
**And** match candidates are every transaction on the account that no statement row has confirmed, whatever its source, generated transfer sides included, with the same amount and a date inside 3 business days either side of the row's date, inclusive (glossary, Match); matching is one to one, nearest date first, and a row with two or more candidates, or two or more rows contending for one transaction, goes to review (FR-28, A-5)
**And** a staged row within 15 percent of the amount of a Claude capture inside the match window is offered as a match for review, never posted silently; voided records never take part (FR-28, A-11)
**And** the match step also tests a staged row against the `awaiting_amount` sides on its account: same direction, a date inside A-5's window, and an implied rate within A-11's 5 percent of the TRM; two or more candidates go to review like any match (AD-11)
**And** a staged card row with a cuota counter above 1 links to its cuota purchase and never posts as a purchase, and staged rows dated on or before the account's opening date are listed and skipped like duplicates (FR-28, FR-36)
**And** a row links as a transfer side to an unlinked transaction on another of the owner's accounts that is opposite in direction, inside the match window, and of the same amount in one currency or, across currencies, at an implied rate within 5 percent of the TRM; a row a stored transfer rule marks with no counterpart becomes an unmatched transfer candidate (FR-26, A-11)
**And** the classifier is tested against fictional fixtures covering each class and each tie rule (NFR-10)

### Story 12.3: The preview and the confirmation

As the owner,
I want to see every row's outcome and category before anything posts, and confirm the batch in one step,
So that nothing reaches my ledger that I did not see.

**Builds from:** FR-27, FR-28, FR-36, FR-26, FR-31, AD-3 (who confirms), AD-11 (the confirm command re-runs the classifier), UX rules A6 to A9, A12, A13, UX-DR13 (preview-group); EXPERIENCE.md, Screens, Importar (items 1f, 1g, 3, 4).

**Screen and states:** Importar, with the Surface walk states Waiting batch, Preview, Relisted, Already confirmed, Archived account, Confirmed, Discarded, and Busy submit.

**Design skills and guides:** apple-design (hover, focus, and press states), mobile-native (touch); `ui-atoms/responsive-table.md`, `ui-behaviors/dynamic-sort.md`, `ui-components/dialog.md`.

**Acceptance Criteria:**

**Given** a parsed and classified batch
**When** the preview renders
**Then** the rows are grouped in this order: Nuevos, Coincidencias, Cuotas posteriores, Lado de transferencia, Posibles duplicados, Duplicados, Antes de la apertura, with a line adding the group counts up to the file's row count, each group stating its full count and paged at 50 under Fecha, Descripción, Categoría, and Monto, plus Acción where rows can still post (FR-28, A12; Preview)
**And** every row shows the category the rules give it, and a change saves to the staged row at once, in place, with no reload and no focus move, announced by the group's status-line (FR-27, FR-31, 3.2.2)
**And** a Duplicados or Antes de la apertura row can still be posted with Registrar como nuevo, a Posibles duplicados row is flagged for review, and every skipped, flagged, and matched row is shown before confirming (FR-28)
**And** an account holds one waiting batch, staged by the owner or by Claude, listed above the drop-zone with who staged it and when; a new upload for that account is refused, naming it; Descartar posts nothing and logs who discarded it, and undoing a discard is refused while another batch waits on that account, naming it (FR-27, A8; Waiting batch, Discarded)
**And** nothing posts until the owner, or Claude with write scope, confirms; the confirm command re-runs the classifier inside its own `runWrite`, re-evaluating the category of rows the owner did not override, so when any row's class, candidate, or category differs from what the preview showed nothing posts and the preview refreshes naming the changed rows, and a batch already confirmed says by whom and when with the import's Deshacer link (FR-27, AD-11, A6 to A8; Relisted, Already confirmed)
**And** a batch on an account archived meanwhile cannot confirm and says why (A9; Archived account)
**And** posted rows get the source Importación; a confirmed match keeps one transaction, now cleared, taking the row's amount when they differ, keeping its own date for budgets and its locked rate, and keeping the row's description beside its own (FR-27, FR-28)
**And** confirming a match to an `awaiting_amount` generated side gives the side the row's amount, ends `awaiting_amount`, stores the implied rate, and clears the side (AD-11, FR-26)
**And** a first-cuota row posts the purchase's original value once with its cuota count, a match also taking the statement's cuota count, and a later cuota row records that cuota as billed with its interest posted as interest spending (FR-36)
**And** flagged rows wait in Por revisar, each Claude capture in the statement period with no row joins Por revisar as an unmatched Claude capture, and the result status-line names what posted, what the statement confirmed, and what waits, with the import's Deshacer link, taking the steps' place and focus (FR-28, A13; Confirmed)
**And** confirm runs once, a batch Claude confirmed reads as confirmed by Claude with when, and a 5.000-row confirmation completes within `runWrite`'s time limit (A7, A8, AD-3; Busy submit)

**Owner task after this story:** OT-11 (check the match window and tolerances against real statements; keep or change A-5 and A-11; a change is applied through a correct-course pass before OT-12 that updates A-5 and A-11 and every story criterion and fixture stating them).

### Story 12.4: The import review items, and a matched transaction's void

As the owner,
I want each near duplicate, uncertain match, unmatched capture, and possible transfer waiting in Por revisar with its resolutions, and a void of a matched transaction to ask what happens to its row,
So that every row ends up exactly once in the ledger.

**Builds from:** FR-32, FR-28, FR-26, FR-25, FR-55, UX-DR13 (review-item); EXPERIENCE.md, Screens, Por revisar (the item table) and Movimiento (items 2c, 2d, 6).

**Screen and states:** Por revisar, with Resolved and Save failed; Movimiento, with Matched void and Generated side pending.

**Design skills and guides:** apple-design (hover, focus, and press states), mobile-native (touch, inputs); `ui-components/dialog.md`, `ui-behaviors/dynamic-sort.md`.

**Acceptance Criteria:**

**Given** rows the classifier flagged
**When** they reach Por revisar
**Then** a near duplicate, Posible duplicado, offers Conservar ambos or Conservar uno, its pair shown as two subject rows (FR-32, FR-28)
**And** a match to confirm, Coincidencia por confirmar, shows both amounts, says that Confirmar sets the transaction to the row's amount when they differ, and offers Confirmar on the chosen candidate, after which any other row contending for that transaction posts as new, or Rechazar, so the rows post as new (FR-32, FR-28)
**And** an unmatched Claude capture, Registro de Claude sin coincidencia, offers Conservar or Anular (FR-32, FR-28)
**And** an unmatched transfer candidate, Posible transferencia, offers an account field with Vincular or No es transferencia; linking generates the other side, which across currencies stays pending outside balances until its own row arrives or the owner gives its amount on Movimiento (FR-32, FR-26; Generated side pending)
**And** voiding a transaction that a row cleared by a match, in the app, asks in a confirm-dialog whether the row posts as new or stays skipped; a void through Claude leaves that choice in Por revisar as Fila sin movimiento, offering Registrar como nuevo or Mantener omitida (FR-25, FR-32; Matched void)
**And** voiding a transaction its own row posted, an undone import included, keeps the row skipped with no prompt, and when the owner undoes a void with Deshacer y anular el duplicado, the voided duplicate's clearing row, if any, clears the restored transaction instead, with no prompt (FR-25, FR-55)
**And** every resolution is logged and undoable, and an item closes, logged, when an undo or a void removes what it is about (FR-32, FR-55)

### Story 12.5: Statement entry and reconciliation

As the owner,
I want to enter each statement's closing balance and date, and for a card its minimum and due date, and see at once whether the account reconciles,
So that I know my ledger matches the bank's.

**Builds from:** FR-29, FR-65, FR-36, FR-45, FR-18 (adjustments in reconciliation), R-6, NFR-13, AD-3 (import's post-write effect), AD-9 (the cleared balance query), AD-11 (statement entries), AD-13 (the linked USD card's combined minimum), UX-DR13 (statement-entry), UX-DR17; EXPERIENCE.md, Screens, Cuenta (item 3).

**Screen and states:** Cuenta, with the Surface walk states Reconciled; difference open, Closing date refused, Entry already waiting, and Waiting for confirmation.

**Design skills and guides:** apple-design (focus states, tabular figures), mobile-native (the amount and date inputs); `forms/validate-input-after-interaction.md`, `forms/required-field-feedback.md`.

**Acceptance Criteria:**

**Given** an account that receives statements
**When** the owner enters a statement on its Cuenta, under Estados de cuenta, statements newest first
**Then** the entry takes the closing balance (Deuda al cierre on a liability) and closing date and, for a card, the minimum payment and printed payment due date, which override the computed ones for that cycle; a statement entered for any other account is refused, naming the reason (FR-29, R-6)
**And** statements go in date order: a closing date on or before the latest statement's (for the first, the opening date) or in the future is refused, naming the date it must follow (FR-29, NFR-13; Closing date refused)
**And** a statement period runs from the day after the previous statement's closing date, the first from the day after the opening date (FR-29)
**And** the app compares the closing balance with the cleared balance at the closing date, at the statement's precision: the opening balance or starting debt, plus each adjustment in force from the opening date, plus each cleared transaction placed by the date of the row that cleared it; uncleared transactions in the period, adjustments aside, list as pending, not as a difference (FR-29, FR-18, AD-9)
**And** a difference of zero reads Conciliada; any other difference stays open with the pending list and any unmatched Claude captures beside it; the result recomputes after every write in its period through import's post-write effect (FR-29, AD-3; Reconciled; difference open)
**And** the reconciliation records who entered the closing balance and who confirmed it, a statement entry Claude enters taking effect only once the owner confirms it, one confirmation for all its values, and an entry already waiting is linked instead of added again (FR-29, FR-65; Waiting for confirmation, Entry already waiting)
**And** from entry, through confirmation, and while the difference is not zero, the reconciliation records each write that creates, changes, or voids a transaction in its period, and once the difference reaches zero it shows those writes beside the result, in the confirmation item too (FR-29)
**And** the card shows its latest statement's minimum payment and payment due date, and Resumen's debt summary reads that minimum (FR-36, FR-45)
**And** for a COP card with a linked USD card, only the COP card's statement entry may carry one combined minimum for the pair (AD-13)

### Story 12.6: Reconciled marks and their warnings

As the owner,
I want any write that would change a reconciled statement's cleared balance to warn me first and take that statement's mark off until it reconciles again,
So that a reconciliation never silently stops being true.

**Builds from:** FR-29, FR-25, FR-18, FR-32, FR-55, UX rule A10, UX-DR21; EXPERIENCE.md, Provenance, confirmation, and undo (Every confirmation), Screens, Movimiento (1g, 2f), Cuenta (2c, 3e), Importar (4d), Por revisar (item 5), Deshacer (3d).

**Screen and states:** Movimiento, Cuenta, Importar, and Por revisar, each with its Warning before a write that changes a reconciled statement's cleared balance; Deshacer, with Warned; Cuenta's statement reading Sin conciliar.

**Design skills and guides:** apple-design (focus states); `ui-components/dialog.md`.

**Acceptance Criteria:**

**Given** a reconciled statement
**When** a write would change its cleared balance (a change to the amount of a cleared transaction placed on or before its closing date by its row's date, its void, a row posted or matched with a date on or before that closing date, a cleared transaction returned to uncleared, or an adjustment that takes effect, changes, or is voided)
**Then** the write warns first, in a confirm-dialog naming each statement it affects on Movimiento, Cuenta, Importar, and Por revisar, and as a notice on Deshacer (FR-29, A10)
**And** once confirmed, it removes the reconciled mark from each statement whose cleared balance it changes, which reads Sin conciliar, names that write, and reads Conciliada again once its difference is zero (FR-29, UX-DR17)
**And** an edit to a cleared transaction's notes, category, description, or own date leaves the mark and never warns, and refiling by a rule never warns (FR-29, FR-31)
**And** a write through Claude shows on Cuenta as the write that removed the mark (FR-29)

### Story 12.7: Expected statements, current through dates, and their settings

As the owner,
I want a review item when a statement is overdue for reconciliation, each account's current through date on Resumen, and both limits set in Configuración,
So that I see at a glance how current my ledger is.

**Builds from:** FR-29, FR-32, FR-45, FR-53, FR-55, A-12, AD-9 (the current through date function), AD-15 (the statement expected check), owner ruling 6; EXPERIENCE.md, Screens, Resumen (item 5), Cuentas (item 1), Configuración (items 5 and 6), Por revisar (Estado de cuenta esperado).

**Screen and states:** Resumen, with Current through past the limit and No reconciled statement; Cuentas, with its Al día column past the limit; Configuración, with Field error, save failed, busy submit; Por revisar, with Resolved.

**Design skills and guides:** apple-design (focus states), mobile-native (the day inputs); `forms/validate-input-after-interaction.md`.

**Acceptance Criteria:**

**Given** the daily statement expected check, from Release 1
**When** for an account that receives statements, no reconciliation follows a card's statement cut day, or another account's last closing date plus one month, within the allowance the owner sets (15 days by default) (FR-29)
**Then** an Estado de cuenta esperado item joins Por revisar for that account; it clears by itself when the statement reconciles, and offers a text-link to the statement entry on Cuenta, or to the open result while an entered statement for that period has a difference (FR-29, A-12, AD-15)
**And** only the owner dismisses it, with Descartar in the app, and `resolve_review_item` refuses it, naming why; the item itself, being job-derived, is never undone on its own (owner ruling 6 below the Epic List; FR-55, AD-3)
**And** Configuración holds two sections, Límite de Al día hasta with Límite en días (35 by default) and Estado de cuenta esperado with Plazo en días (15 by default), each saving through its own Guardar (A-12)
**And** Resumen lists each account's current through date as a list-row, its name linking to Cuenta, with Al día hasta and the date and, after último movimiento, the date of the newest transaction Claude or the owner captured on it, which an import never moves (FR-45)
**And** AD-9's one function gives each account's current through date, the closing date of its last reconciled statement or its opening date before its first reconciliation, and screens and compute responses call it (FR-45, AD-9)
**And** an account that receives statements reads Al día hasta its opening date until its first reconciliation, one that receives none shows no current through date and is never flagged, and an archived account leaves the list (FR-45; No reconciled statement)
**And** past the limit the row adds hace más de and the limit in days with the accent dot, and compute responses read the same rule (FR-45, FR-53; Current through past the limit)
**And** Cuentas' Al día column takes the same words and accent dot past the limit (EXPERIENCE.md, Cuentas)
**And** Estado del sistema shows the Estados de cuenta esperados row (NFR-11)

### Story 12.8: Undo an import and its matches

As the owner,
I want to undo a whole confirmed import, or a transaction that a later import matched, with every consequence listed first,
So that a wrong import is fully reversible.

**Builds from:** FR-55, FR-25, FR-28; EXPERIENCE.md, Screens, Deshacer (items 1k, 3b); UJ-6, failure path.

**Screen and states:** Deshacer, with the Surface walk states Whole import and Warned.

**Design skills and guides:** apple-design (focus states); `ui-atoms/responsive-table.md`.

**Acceptance Criteria:**

**Given** a confirmed import
**When** the owner undoes it
**Then** the undo voids what it posted, keeping those rows skipped, returns its matched rows to skipped, and returns the transactions they cleared to uncleared with their own amounts, which the preview lists apart and says so (FR-55, FR-25; Whole import)
**And** a row it linked as a transfer side is voided alone, and the counterpart it linked to returns to unlinked, never voided (FR-55)
**And** undoing a transaction that a later import matched states that the statement row will post as new, and applies only after the owner confirms with Deshacer (FR-55; UJ-6, failure path; Warned)

### Story 12.9: The import and statement tools

As the owner,
I want Claude to stage a PDF statement's rows, confirm a batch I agreed to, and enter a statement for my confirmation,
So that a statement without a spreadsheet export still comes in through the same checks.

**Builds from:** FR-27, FR-28, FR-29, FR-54, FR-57, FR-65, R-13, A-14, PRD 7.1 (provider exposure), AD-11 (the staging call's bounds), AD-18, the tool list (Epic 7); UJ-4 S2 and S3.

**Acceptance Criteria:**

**Given** a grant with write scope
**When** Claude calls `stage_import_rows`
**Then** the rows go through the same duplicate and match checks as a file import before they post, staging into an account that already holds a waiting batch is refused naming that batch, and the batch records Claude's client as its stager (FR-54, FR-28, FR-27)
**And** a staging call over 5.000 rows or 10.000.000 bytes is refused naming the limit (A-14, AD-11), and staged amounts and dates parse under R-13, text R-13 rejects being refused with its reason (FR-54)
**And** `confirm_import` confirms a waiting batch under Story 12.3's rules, Claude being that write's actor (FR-27, AD-3)
**And** `enter_statement` enters a closing balance and date and, for a card, the minimum payment and printed payment due date, which wait for the owner's one confirmation; a statement for an account that receives no statements changes nothing and returns the reason (FR-54, FR-29, FR-65)
**And** the tool descriptions say that for an account offering an XLS or CSV export the in-app import is the preferred path and a PDF through Claude the fallback, and that the owner unlocks a password-protected PDF before it reaches Claude (FR-27, FR-57; PRD 7.1)

### Story 12.10: The metrics tool

As the owner,
I want Claude to report the success metrics from recorded data, as counts and percentages with no amounts,
So that I can judge whether the ledger is current and whether Claude is doing the work.

**Builds from:** FR-52 (the metrics tool), PRD 11 (SM-1 to SM-5, SM-C1), A-12, NFR-7.

**Acceptance Criteria:**

**Given** a grant with read scope
**When** Claude calls `get_metrics`
**Then** it reports SM-1 to SM-5 and SM-C1 from recorded data as counts and percentages with no amounts, each metric once the records it reads exist, SM-3 and SM-4 counting from Release 2's first deploy and the others from launch (FR-52; PRD 11)
**And** SM-2 reports the share of non-voided transactions by path: Claude capture, rows Claude staged, the in-app import, and manual entry, counting a transfer once (SM-2)
**And** SM-1 counts each statement reconciled within the allowance from its closing date with a zero difference and a closing balance the owner entered or confirmed (SM-1, A-12)
**And** SM-C1 reports, per month, the percentage of that month's Claude transactions (captured, or staged through the AI connection) voided (an undone creation included) or with their amount or date changed, either within 30 days of entry, against its 5 percent line, a match confirmation not counting (SM-C1)
**And** the metrics are checked against fictional fixtures computed outside the code (NFR-10)

### Story 12.11: The UJ-4, UJ-5, and UJ-6 journey checks

As the owner,
I want end-to-end checks of a statement arriving through Claude, an import in the app, and the weekly review with an undo,
So that every later change proves the statement loop still works.

**Builds from:** UJ-4 (Release 1 steps), UJ-5, UJ-6, NFR-10, AD-27.

**Acceptance Criteria:**

**Given** the journey harness, the scripted MCP client, and a fictional owner and ledger
**When** the UJ-5 check runs
**Then** it imports a fictional XLS export, maps its columns once, asserts the preview groups adding up to the file's rows, confirms, and asserts what posted, what was cleared, and what waits in Por revisar, then asserts that a file with one unreadable row posts nothing (UJ-5 and its failure path)
**And** the UJ-4 check sends Claude's staging, confirm, and statement entry as tool calls, confirms the statement entry with one tap in the app, and asserts the card reconciles (UJ-4 S2 to S4); the payment plan and scenario steps wait for Release 2
**And** the UJ-6 check resolves four review item types, filters the feed to source Claude for the week, undoes a capture from the audit log after the preview, records it on the right card, and asserts an empty queue and both cards reconciled, then asserts the warning when undoing a transaction a later import matched (UJ-6 and its failure path)

**Owner task after this epic:** OT-12 (the local capture-loop check, the FR-58 manual pass for every Release 1 screen, FR-14's recorded check of the README on a fresh drill-stack deployment, the review and recorded approval of the strings listed under each Release 1 story in `ops/release-record.md`, and the restore-set check and host-loss drill) before Epic 13.

## Epic 13: Live on the owner's host

The app runs on the owner's VPS behind Cloudflare Access with only the AI connection's paths public, deploys are pulled and gated by the host, the host is monitored and kept up unattended, and Release 1 launches (interleave step 8). The dev stories come first and are proven on the local drill stack; the owner's tasks then follow AD-33's step 8 in order.

### Story 13.1: Deploys pulled by the host

As the owner,
I want a deploy to happen only when I move the production tag to a commit that passed every check, and the host to pull it,
So that nothing reaches the server that CI did not gate, and the host needs no inbound deploy access.

**Builds from:** FR-16, AD-27 (the deploy workflow refuses an ungated sha), AD-28 (the rule's opening: manual workflow, timer, attempt record, first pull), Consistency Conventions (Documentation: the deploy runbook).

**Acceptance Criteria:**

**Given** an image that passed every gate job
**When** the owner runs the manual deploy workflow
**Then** it moves the `production` image tag to that commit's image, and refuses a sha whose gates did not pass (AD-27, AD-28)
**And** a systemd timer on the host runs `ops/deploy.sh` every 5 minutes, a copy of the committed script the owner installs on the host over SSH, never one taken from the image it gates; the script polls that tag and deploys only on a change (AD-28)
**And** the script records each digest it attempted with its outcome (applied, refused, or rolled back, with the step and a code) and acts only on a digest it has not attempted; on a new digest it first pulls the image by digest, and a pull that fails records no attempt and is retried on the next poll; a documented host command clears that record (AD-28)
**And** the deploy runbook in `ops/` names how the script and its systemd units change, as numbered commands with expected results (Consistency Conventions)

### Story 13.2: The deploy gate

As the owner,
I want every deploy refused when it would add a known advisory, skip a restore check before a migration, or run an auth migration without a passing drill, and stopped safely when a migration fails,
So that a deploy can never cost me data or my own sign-in.

**Builds from:** FR-8, FR-15 (a manual restore check before a migration), FR-16, FR-63 (the drill before an auth migration), NFR-6, AD-25 (`CONNECTION_ENABLED`), AD-28 (steps 1 to 5, the failed-migration paragraph, and the pull and prune paragraph), AD-30 (the migration role), architecture Deferred (the attestation verifier).

**Acceptance Criteria:**

**Given** a new digest for the host to deploy
**When** the gate runs, its database reads and the on-demand backup running as commands in the running worker
**Then** it audits the production dependencies at high or above with the host's own pinned package manager against the advisory record kept on the host, outside the repository, and refuses a deploy that adds a known advisory, allowing one that removes at least one or where every open advisory has a recorded response (NFR-6, FR-8, AD-28)
**And** when that record names taking the AI connection offline as the response, the gate checks that `CONNECTION_ENABLED` is off (AD-25, AD-28)
**And** it refuses any pending migration unless a manual restore check passed after the previous migration on a backup taken after it, and a migration naming an `auth_` table unless `ops/drill-log.md` records an FR-63 drill pass after the previous auth migration (FR-15, FR-63, AD-28)
**And** after pulling, it first verifies the image's build attestation with a verifier this story picks, with no GitHub credential on the host, then reads the release's Compose files, drill log, and lockfile out of the image as data without running its code, and refuses the digest and records the outcome when the attestation or a file read failed; the audit runs over that lockfile, and an unreachable audit service refuses the deploy (AD-28, NFR-6; architecture Deferred)
**And** before migrating it takes the backup job's advisory lock (waiting for a running backup), runs the backup on demand, which never counts as the daily job's copy or success, and waits for its verified upload, holding the lock until the migrations end; migrations run under the migration role with a lock timeout as a discrete step compatible with the version still serving, expand first and contract in a later release (AD-28, AD-30)
**And** a failed migration stops the deploy with the previous digest still serving and records the outcome, and the rollback runbook names both exits, fixing forward and resolving the failed record, or restoring the pre-migration copy (AD-28)
**And** the deploy waits only on `/health`'s readiness part, read through the public hostname, and on failure rolls back every service to its previous digest (AD-28)
**And** each deploy pulls every Compose service's image, records each running digest first, recreates only what changed, and prunes every image except the running and previous digests (AD-28)
**And** before launch the gate accepts the restore check and drill records made on the local drill stack with a fictional ledger, and the first deploy starts from an empty database (AD-28)

### Story 13.3: The host part of health, and its monitors

As the owner,
I want the health endpoint to know when the host is stale or a part of the app has stopped, and an outside monitor per part to email me,
So that I learn within minutes when anything is unreachable or out of date.

**Builds from:** NFR-11, NFR-13, AD-28 (the status file paragraph), AD-31, Stack (UptimeRobot, one keyword monitor per part).

**Acceptance Criteria:**

**Given** the host
**When** the timer runs the deploy script
**Then** the script writes, on every run, one root-owned status file holding no secret, naming only the last deploy outcome (applied, refused, or rolled back, with the step and a code), the running image's build date from its CI label, the age of the last successful unattended upgrade, how long a reboot has been pending, free space on the Docker data volume, the clock's sync flag, and whether a revisit date in the NFR-6 record has passed; the file is mounted read-only into `worker`, whose runner records it in job state every 5 minutes (AD-28, NFR-13)
**And** `/health`'s host part fails when the file is older than 15 minutes, the last deploy was refused or rolled back, the running image was built more than 35 days ago, no upgrade run succeeded in 3 days, a reboot has been pending more than 7 days, free disk is below 20 percent, the clock is unsynchronized, or a revisit date has passed; a passed revisit date never refuses a rebuild of the same commit (AD-28, NFR-13)
**And** `/health` answers its five parts and an aggregate, each a status only, the jobs part reporting the AI connection switched off as its own state, never a failure (AD-31)
**And** the monitor setup in `ops/` names one UptimeRobot keyword monitor per `/health` part on the Bypass path, each checking every 5 minutes and emailing the owner on the first failure, AD-31's recorded deviation from NFR-11's two failures in a row, so the owner learns within 10 minutes that the app is unreachable (NFR-11, AD-31)

### Story 13.4: Host upkeep, unattended

As the owner,
I want the host's packages, images, and pins kept current on a schedule that fails loudly, even while I am away,
So that upkeep never depends on my remembering it.

**Builds from:** NFR-6, NFR-13, FR-63 (the yearly drill), AD-27 (scheduled workflows re-enable themselves; the scheduled rebuild reruns every gate), AD-28 (the moved tag the host gate deploys), AD-32, architecture memlog L74.

**Acceptance Criteria:**

**Given** the repository's scheduled workflows
**When** they run
**Then** a monthly workflow rebuilds the `production` commit from fresh bases, reruns every gate on them, and moves the tag, so the host gate deploys it unattended, and each deploy's pull refreshes the `postgres` image and the pinned `cloudflared` (AD-27, AD-28, AD-32); a weekly Trivy scan of the app, `postgres`, and `cloudflared` images triggers the same rebuild on a fixable advisory at high or above in distribution packages, while a finding in the app's language packages fails the run at once and emails the owner for NFR-6 triage; a finding still present after its rebuild fails the next run (NFR-13, AD-32)
**And** `cloudflared` keeps an exact pin, the newest release older than 7 days, moved by an owner-reviewed commit at least every 6 months and after a fixable Trivy finding, and a scheduled check fails, emailing the owner, when the pinned release is more than 9 months old (NFR-13, AD-32)
**And** the drill-log workflow fails when the FR-63 drill, the restore-set check, or the host-loss drill in `ops/drill-log.md` is more than a year old (FR-63, AD-32)
**And** every scheduled workflow re-enables itself and the others through the Actions API on each run, from its own job holding only `actions: write` and installing nothing, confirmed on a test schedule (AD-27, AD-32)
**And** rebuilds, re-pulls, and the reboot window share one nightly slot after the daily backup, stated in UTC with its Bogotá time (AD-32)

### Story 13.5: The host runbooks

As the owner,
I want every host operation written as numbered commands with the result each step should show,
So that I can rebuild, recover, or return after an absence without guessing.

**Builds from:** NFR-12, NFR-13, NFR-5 (reconnecting after an absence), FR-29 (importing missed statements in date order), AD-25 (taking the AI connection offline), AD-32 (the VPS floor), Consistency Conventions (Documentation).

**Acceptance Criteria:**

**Given** `ops/`
**When** the runbooks are written
**Then** each is a numbered list of commands with each step's expected result: host rebuild from a bare VPS (Ubuntu 24.04 LTS with unattended security upgrades and a night reboot window, Docker from Ubuntu's packages, the swap file, the env files owned by root outside any checkout), taking the AI connection offline (`CONNECTION_ENABLED` off, restart, confirm `/mcp` answers unavailable, naming no advisory), credential rotation, disk full, and console access while the tunnel is down (Consistency Conventions, AD-32, AD-25)
**And** the return-after-an-absence runbook has the owner reconnect any connected client whose grant lapsed or that was disconnected after 30 days unused, and import each account's missed statements in date order, so each statement period starts where the last one closed (NFR-13, NFR-5, FR-29)
**And** the host stays within NFR-12's one small VPS plus free tiers (NFR-12)

### Story 13.6: The performance run on the host

As the owner,
I want screen and tool timings and the Lighthouse scores measured on the host at each release,
So that I know the app stays fast on real hardware without a CI gate pretending to measure it.

**Builds from:** NFR-9, AD-27 (the NFR-9 script, no Lighthouse gate in CI), architecture memlog L27, L74.

**Acceptance Criteria:**

**Given** one script under `ops/`
**When** the owner runs it on the host at a release, and once the ledger reaches 15.000 transactions as NFR-9's 20.000-transaction run
**Then** it records the 95th percentile of server time to last byte for screens and tool calls, against 1 second per screen and 2 seconds per tool call, with the host size and the kind of fixture (real data or the fictional seed), in `ops/release-record.md`, and real data never enters the repository (NFR-9)
**And** it records Lighthouse desktop scores on Resumen and Movimientos, performance at least 90 and accessibility 100 (NFR-9)
**And** CI carries no Lighthouse gate, axe holding the accessibility rules there (AD-27)
**And** if the 20.000-transaction run misses its bound, the cache keyed by a ledger write counter is revisited (architecture memlog L27)

**Owner tasks after these stories, in AD-33's step 8 order:**

- OT-13: pick the VPS provider and plan within AD-32's floor and set the host up by the host rebuild runbook; create the Cloudflare tunnel carrying only the admin SSH route.
- OT-14: put the app's public hostname behind Cloudflare Access with no Bypass application, an Access session no shorter than 24 hours, its login method, and Bot Fight Mode off; install `ops/deploy.sh` and its units; keep the NFR-6 advisory record on the host; confirm every section 5.1 FR passes, then make the first deploy by moving the `production` tag; provision the owner and enrol TOTP. Until the Bypass applications exist, only the owner's Access login reaches the app, which is how this order meets FR-16.
- OT-15: add the Bypass applications for `/mcp`, the discovery documents, the token endpoint, and `/health`, each an exact path except the two discovery prefixes (`/.well-known/oauth-protected-resource*` and `/.well-known/oauth-authorization-server*`), none with a source allowlist, and no zone rule that blocks or challenges by user agent on them (AD-19); create the UptimeRobot monitors; verify the Resend sending domain with SPF, DKIM, and DMARC; then launch, opening the app to Claude, though the success clock counts from OT-14's first deploy, which starts from an empty database (PRD 11); record FR-50's check (claude.ai web, Claude Desktop, and Claude Code each connect and complete a read and a write), at launch and again after any Claude connector change, and NFR-9's host run in `ops/release-record.md`.

## Epic 14: The Release 2 switch and the recurring calendar

The release setting hides Release 2 until the go/no-go point flips it, and the owner and Claude keep one recurring calendar of income, expenses, payment due dates, and planned events, shifted around Colombian holidays, with a cash buffer per asset account. Release 2 code lands on `main` dark under `RELEASE=1`; OT-18 flips it.

### Story 14.1: The Release 2 switch

As the owner,
I want every Release 2 screen, tool, job, and alert type hidden behind one server-side setting,
So that Release 2 can be built on `main` while Release 1 runs unchanged until the go/no-go point.

**Builds from:** AD-25, AD-27 (the second journey run), AD-34 (the flip instant), FR-60, PRD 9.3 and 10, UX-DR15, UX-DR25; EXPERIENCE.md, Release gating.

**Acceptance Criteria:**

**Given** the `RELEASE` setting in the config module
**When** it is 1
**Then** one Release 2 route group's layout answers not found, the Planear navigation group and its label do not render, Release 2 tools are not registered, Release 2 jobs do not run, and Release 2 alert types are not raised, through the release fields on the job list and the tool list; Release 2 review item types (Ocurrencia por resolver, Cambio de precio) do not exist, and Release 2 post-write effects do not install (AD-25, FR-60)
**And** no Release 1 screen links to a Release 2 screen, and no Release 2 section renders as empty, disabled, or announced (UX-DR25)
**And** when it is 2, all of these appear, and the first start under `RELEASE=2` records the flip instant in settings, before which no occurrence is computed, stored, alerted, or counted (AD-34)
**And** the journey checks run under `RELEASE=1` and, once Release 2 code exists, again under `RELEASE=2`, whose pass the flip requires (AD-27)
**And** payments still awaiting their split when the flip happens keep their review items (AD-25, FR-37)
**And** this story lands before any other Release 2 code reaches `main` (AD-33)

### Story 14.2: Recurring events and planned events

As the owner,
I want to define what repeats, income and expenses, and one-off planned events, each shifted around weekends and Colombian holidays,
So that the app knows what is coming.

**Builds from:** FR-41, FR-36, FR-37, FR-18, R-9, AD-8 (the scheduled-date function), AD-34, UX-DR17; EXPERIENCE.md, Screens, Recurrentes (item 1).

**Screen and states:** Recurrentes, with the Surface walk states No event and Loading.

**Design skills and guides:** frontend-design (the new screen), apple-design (hover, focus, and press states), mobile-native (the amount and date inputs, touch); `forms/validate-input-after-interaction.md`, `ui-atoms/responsive-table.md`.

**Acceptance Criteria:**

**Given** planning's records for recurring events, planned events, and occurrences; this needs a migration
**When** the owner defines a recurring event
**Then** it has a direction (income or expense), an amount, an account, a start date, an optional end date, a frequency, and a business-day shift, the frequency being every N days, every N months on a chosen day, or twice a month on two chosen days (FR-41)
**And** each occurrence is computed from the event's start date, then clamped, a chosen day beyond a month's length falling on its last day, then shifted, and two chosen days clamped to one date give two occurrences (FR-41, AD-8)
**And** a planned event, a one-off with an amount, an account (both accounts for a one-off transfer), and a date, enters the payment plan and the forecast like an occurrence (FR-41)
**And** payment due dates appear as recurring events derived from each liability's account terms, with no direction and two accounts, the liability and the account that pays it, shown read only on Recurrentes and edited on their Cuenta (FR-41, FR-36, FR-37)
**And** with no event, the empty-line reads Aún no tienes eventos recurrentes. (No event)
**And** Recurrentes joins the Planear group of the sidebar-nav under `RELEASE=2` (FR-60)
**And** planned contributions, recurring events with no direction that name a goal's funding account, arrive with goals in Story 17.3 (FR-35, FR-41)

### Story 14.3: Occurrences and their fulfilment

As the owner,
I want each occurrence fulfilled automatically by the transaction that pays it, and to change or skip a single occurrence,
So that the calendar always shows what is still open.

**Builds from:** FR-41, FR-37 (short payments), FR-48 (payment due alerts silenced), FR-55, A-11, AD-3 (planning's post-write effect), AD-34, UX-DR17 (the occurrence vocabulary); EXPERIENCE.md, Screens, Recurrentes (item 2); UJ-3 S2.

**Screen and states:** Recurrentes, with the Surface walk state Occurrence states.

**Design skills and guides:** apple-design (focus states); `ui-atoms/responsive-table.md`.

**Acceptance Criteria:**

**Given** an occurrence computed from its event, stored from the moment it is changed, skipped, fulfilled, or missed, the first being the first on or after the later of the event's start date and the flip instant (AD-34)
**When** a posted transaction on the event's account is within 10 percent of the occurrence's amount and 5 business days of its date
**Then** one such transaction fulfils it automatically through planning's post-write effect and the one matcher in the domain core, and two or more go to the review queue (FR-41, A-11, AD-34)
**And** a payment due occurrence is fulfilled once payments into the liability since its previous payment due date reach the minimum payment, less being a short payment, flagged in words (FR-41, FR-37)
**And** a fulfilled occurrence stops projecting and silences its payment due alerts, replacing Release 1's skip rule (FR-41, FR-48)
**And** one occurrence of any event, a payment due event's included, can be changed or skipped, reading Omitida when skipped (FR-41; Occurrence states)
**And** occurrences read Pendiente, Cumplida, Omitida, or No cumplida with the vocabulary's marks (UX-DR17; Occurrence states)
**And** undoing or voiding a fulfilling transaction reopens its occurrence, and undoing a recurring event's creation is refused while fulfilled occurrences of it exist (AD-34, FR-55)

### Story 14.4: Missed occurrences and their review items

As the owner,
I want an occurrence marked missed once its date passes unfulfilled, and each uncertain fulfilment or missed occurrence waiting in Por revisar,
So that I never miss a payment silently and SM-3 counts the truth.

**Builds from:** FR-41, FR-32 (Release 2 occurrence items), FR-55, A-11, AD-15, AD-34, PRD 11 (SM-3); EXPERIENCE.md, Screens, Por revisar (Ocurrencia por resolver) and Configuración (Estado del sistema).

**Screen and states:** Por revisar, with Resolved; Configuración, with Job failed.

**Design skills and guides:** apple-design (focus states); `ui-behaviors/dynamic-sort.md`.

**Acceptance Criteria:**

**Given** the daily missed occurrences job, Release 2 only
**When** an occurrence's date plus A-11's window has passed unfulfilled
**Then** the job marks it missed through `runWrite` with the version check, skipping an occurrence that changed, so it loses to a fulfilment; a missed mark is never undone on its own (AD-34, FR-55)
**And** a missed occurrence stays a fulfilment candidate for any transaction dated inside its window, and fulfilling it clears missed, so SM-3 reads the final state; no occurrence is projected into the past (AD-34, FR-41)
**And** Por revisar holds Ocurrencia por resolver items: an occurrence with two or more fulfilling transactions offers Elegir on one or Ninguno, and a missed occurrence offers Vincular the transaction that fulfilled it, or Confirmar no cumplida (FR-32, FR-41)
**And** Estado del sistema shows the Ocurrencias no cumplidas row (NFR-11)

### Story 14.5: Festivos, the owner's holiday overrides

As the owner,
I want to add or remove a Colombian public holiday,
So that every date the app shifts follows the holiday calendar as it really stands.

**Builds from:** FR-41, R-9, AD-3 (owner-only), AD-8, AD-34; EXPERIENCE.md, Screens, Configuración (item 8).

**Screen and states:** Configuración, with Field error, save failed, busy submit.

**Design skills and guides:** apple-design (focus states), mobile-native (the date input); `forms/validate-input-after-interaction.md`.

**Acceptance Criteria:**

**Given** Configuración's Festivos section, Release 2 only
**When** the owner adds or removes a public holiday, an owner-only command
**Then** the change applies to every business-day shift and re-shifts only computed occurrences dated after today in Bogotá, while past computed occurrences keep their date (FR-41, R-9, AD-34)
**And** the override is stored with its source in the rates module's holiday override table, a global reference table (AD-2, Structural Seed)

### Story 14.6: Subscriptions as recurring expense events

As the owner,
I want each subscription kept as a recurring expense event with its yearly cost in COP, and to flag the ones I no longer want,
So that I see what my subscriptions really cost.

**Builds from:** FR-42 (the parts that need no detection), FR-41, AD-3 (flagging unwanted is owner-only); EXPERIENCE.md, Screens, Recurrentes (item 3).

**Screen and states:** Recurrentes, with the Surface walk states Unwanted; proposed; dismissed (Unwanted here; Detection not started omits the proposals part).

**Design skills and guides:** apple-design (focus states); `ui-atoms/responsive-table.md`.

**Acceptance Criteria:**

**Given** a subscription, a recurring expense event the owner or Claude adds, yearly ones included
**When** Recurrentes shows it
**Then** it shows its merchant, amount, currency, frequency, next expected charge, and yearly cost in COP (FR-42)
**And** only the owner flags a subscription as unwanted, an owner-only command, reading No deseada, and the app never flags one on its own (FR-42, AD-3; Unwanted)
**And** before detection starts, the proposals part is omitted (FR-42; Detection not started)
**And** a subscription stores its merchant as a description key through the one text normalization, and if 14.2's migration does not hold that field, this story's migration adds it (FR-42, AD-14)
**And** a subscription the owner or Claude adds is a confirmed subscription for Story 20.2 (FR-42)

### Story 14.7: The cash buffer

As the owner,
I want to set a minimum balance on each asset account,
So that the payment plan and the forecast warn me before any account goes below it.

**Builds from:** FR-43, FR-54, AD-3 (owner-only); EXPERIENCE.md, Screens, Cuenta (Release 2 additions, Colchón); UJ-1 S6.

**Screen and states:** Cuenta, with Field error, save failed, busy submit.

**Design skills and guides:** apple-design (focus states), mobile-native (the amount input); `forms/validate-input-after-interaction.md`.

**Acceptance Criteria:**

**Given** an asset account's Cuenta
**When** the owner sets its Colchón, which comes first in an asset account's record
**Then** only the owner sets a cash buffer, per asset account, in the app, an owner-only command; it is zero when unset, and no write tool changes it (FR-43, FR-54)
**And** the payment plan and the forecast read it once they land in Epic 16 (FR-43)

### Story 14.8: The recurring tools

As the owner,
I want Claude to read my recurring events and subscriptions and create or change events, occurrences, and planned events,
So that Claude can keep the calendar as I describe it.

**Builds from:** FR-41, FR-42, FR-43, FR-52, FR-54, FR-57, AD-18, AD-25, the tool list (Epic 7).

**Acceptance Criteria:**

**Given** a grant under `RELEASE=2`
**When** Claude calls `list_recurring_events`, `create_recurring_event`, `update_recurring_event`, `change_occurrence`, or `create_planned_event`
**Then** the read tool returns recurring events, their occurrences, and subscriptions under FR-52's defaults, and the write tools follow FR-41's rules through `runWrite`, logged and undoable (FR-52, FR-54, FR-41)
**And** no tool flags a subscription unwanted or sets a cash buffer (FR-54)
**And** under `RELEASE=1` none of these tools is registered (AD-25)
**And** each tool's description says what it covers and what it does not (FR-57)

## Epic 15: Monthly budgets and their history

The owner and Claude set monthly limits per category with thresholds, alerts fire when categories cross them, and each closed month's limits and spending stay in a history Claude can read.

### Story 15.1: Monthly budgets

As the owner,
I want a monthly limit per category with a threshold, carried forward until I change it,
So that I see each month how my spending is going against my plan.

**Builds from:** FR-33, FR-30 (a merge sums budgets), FR-36, PRD 11 (SM-4), AD-9 (budget limit rows), UX-DR14 (meter), UX-DR17 (the budget meter vocabulary); EXPERIENCE.md, Screens, Presupuestos (items 1 and 3).

**Screen and states:** Presupuestos, with the Surface walk states No budget, Loading, Near or over the limit, Zero limit, Carried forward; confirmed, and Provisional; save failed.

**Design skills and guides:** frontend-design (the new screen), apple-design (type, focus states), mobile-native (the amount input, touch), dataviz (the meter); `forms/validate-input-after-interaction.md`.

**Acceptance Criteria:**

**Given** a spending category
**When** the owner sets its monthly limit and its threshold (80 percent by default)
**Then** progress is the month's spending in that category, transfers excluded, against the limit; a cuota purchase counts once, in full, in its purchase month, a reversal lowers its purchase month's spending, and a refund nets against the month's spending (FR-33, FR-36)
**And** a limit carries forward to later months until changed, and the owner, or Claude once the owner agrees, can confirm a month's carried limits as they stand, which counts as setting that month's budgets (FR-33; SM-4; Carried forward; confirmed)
**And** budgets are monthly only, with no weekly or custom periods and no rollovers (FR-33)
**And** one meter per budgeted category, in alphabetical order stated in words, shows the name, an aligned bar that never runs past its track, the figure, and the threshold as a tick; Cerca del límite reads at or above the threshold and Excedido por with the amount and the accent dot only above the limit; a zero limit shows no percent and reads Excedido por once anything is spent; under the breakpoint the bar drops below the name (Near or over the limit, Zero limit)
**And** merging categories gives a month where both held a budget the sum of their limits (FR-30)
**And** with no budget, the empty-line reads Aún no tienes presupuestos. (No budget), and Presupuestos joins the Planear group under `RELEASE=2` (FR-60)
**And** budget progress is checked against fixtures computed outside the code (NFR-10)

### Story 15.2: Budget history

As the owner,
I want each closed month's frozen limit and actual spending per category, month over month,
So that Claude and I can see which budgets hold and which do not.

**Builds from:** FR-34, AD-9 (computed on read); EXPERIENCE.md, Screens, Presupuestos (item 2).

**Screen and states:** Presupuestos, with Loading.

**Design skills and guides:** apple-design (tabular figures), mobile-native (the table's own scroll region at 360); `ui-atoms/responsive-table.md`.

**Acceptance Criteria:**

**Given** a month
**When** it closes at 00:00 Bogotá on the 1st of the next month
**Then** its limits freeze, while its actual spending always reflects the ledger, late imports, voids, undos, and date corrections included (FR-34)
**And** a closed month's budget limits are read-only to every command, undo included: such an undo is refused naming the close and listed as skipped in a range undo, while its actual spending still follows the ledger (FR-34, AD-9)
**And** Historial is a data-table with one row per category and one column per closed month, newest first, which at 360 CSS px scrolls inside its own labelled region under WCAG 1.4.10's data table exception while the page never scrolls sideways (FR-34)
**And** the history is checked against fictional fixtures with late-dated writes (NFR-10)

### Story 15.3: Budget alerts

As the owner,
I want an alert when categories cross their threshold or their limit this month, once per level,
So that I hear about overspending while the month can still change.

**Builds from:** FR-33, FR-48 (the budget type), NFR-7, AD-15 (the daily budget check, the natural key); EXPERIENCE.md, Screens, Alertas (item 1g).

**Screen and states:** Alertas, with Umbral de presupuesto alcanzado and Límite de presupuesto alcanzado rows.

**Design skills and guides:** none beyond the shell's.

**Acceptance Criteria:**

**Given** the daily budget check, Release 2 only, evaluating the month of the day its period covers
**When** categories cross their threshold or their limit
**Then** alerts fire only for the current month: each run raises at most one alert per level, counting the categories that crossed it, and each category counts at most once per level and month (FR-33, AD-15)
**And** a budget alert is one alert-row per run and level carrying its count and opening Presupuestos, and its email carries the count and no amounts (FR-48, NFR-7)
**And** the type is on by default, its on or off setting arriving with Epic 19 (FR-48)
**And** Estado del sistema shows this job's row (NFR-11), its label worded under owner ruling 5, added to `lib/core/strings`, and listed in `ops/release-record.md` under this story for the owner's approval

### Story 15.4: Budget status on Resumen

As the owner,
I want this month's budget status on Resumen,
So that the landing screen shows how the month is going.

**Builds from:** FR-45 (Release 2), UX-DR14; EXPERIENCE.md, Screens, Resumen (item 6).

**Screen and states:** Resumen, with (Release 2) No budget, no forecast input.

**Design skills and guides:** apple-design (focus states), dataviz (the meter).

**Acceptance Criteria:**

**Given** budgeted categories this month
**When** Resumen renders under `RELEASE=2`
**Then** after the Release 1 parts it lists each budgeted category with spent, limit, and percent as a meter (FR-45)
**And** with no budget the section is omitted (No budget, no forecast input)

### Story 15.5: The budget tools

As the owner,
I want Claude to read my budgets and budget history and set or confirm them once I agree,
So that Claude can propose a split from six months of history and write it.

**Builds from:** FR-33, FR-34, FR-52, FR-54, FR-57, AD-18, AD-25, the tool list (Epic 7).

**Acceptance Criteria:**

**Given** a grant under `RELEASE=2`
**When** Claude calls `get_budgets` or `get_budget_history`
**Then** they return this month's budgets with their progress and the budget history for any range of closed months (FR-52, FR-34)
**And** with write scope, `set_budget` creates or changes a limit and threshold and `confirm_budgets` confirms a month's carried limits, each through `runWrite`, logged and undoable, except for a closed month's limits, which AD-9 makes read-only (FR-54, FR-33, AD-9)
**And** each tool's description says what it covers and what it does not, and that budgets are monthly only, so a request for another period is a capability gap (FR-57)

### Story 15.6: The UJ-7 journey check

As the owner,
I want an end-to-end check of resetting the month's budget split with Claude,
So that every later change proves it still works.

**Builds from:** UJ-7, FR-57, NFR-10, AD-27.

**Acceptance Criteria:**

**Given** the journey harness under `RELEASE=2` and a fictional ledger with six closed months
**When** the UJ-7 check runs
**Then** it sends Claude's read of six months of budget history as a tool call and asserts the history it returns (UJ-7 S2)
**And** it sends Claude's writes of this month's budgets and asserts the new limits on Presupuestos, each write in the audit log and undoable (UJ-7 S4)
**And** for the failure path it asserts that nothing is stored for a request for a weekly budget (UJ-7, failure path; FR-57)

### Story 15.7: The UJ-1 and UJ-3 Release 2 journey steps

As the owner,
I want the UJ-1 and UJ-3 journey checks to cover the steps they leave for Release 2,
So that every later change proves the cash buffer, the fulfilled occurrence, and the budget figure still work.

**Builds from:** UJ-1, UJ-3, NFR-10, AD-27.

**Acceptance Criteria:**

**Given** the journey harness under `RELEASE=2`, the scripted MCP client, and the fictional owners of Stories 10.11 and 11.8, the UJ-3 one also holding a recurring expense event for a USD subscription and this month's budgets
**When** the UJ-1 and UJ-3 checks run
**Then** the UJ-1 check sets a Colchón on an asset account's Cuenta and asserts it stored (UJ-1 S6)
**And** the UJ-3 check asserts that the USD subscription charge fulfils this month's occurrence of its recurring expense event on Recurrentes (UJ-3 S2)
**And** the UJ-3 check asserts that the budget percent Claude reads matches Presupuestos' meter (UJ-3 S4)
**And** these are the steps Stories 10.11 and 11.8 leave for Release 2, run in the `RELEASE=2` pass the flip requires (AD-27)

## Epic 16: Debt schedules, the payment plan, scenarios, and the forecast

The owner and Claude see each debt's schedule, this month's payment plan, avalanche against snowball, what paying more saves, and the next 90 days of every account, each figure with its confidence. One compute engine serves all of them, in AD-14's one order: the base forecast, then the payment plan, then the forecast that shows the plan. Every computation is checked against fixtures computed outside the code (NFR-10).

### Story 16.1: Installment schedules for cuota purchases

As the owner,
I want each card purchase in more than one cuota to carry its schedule, and the card to show its estimated minimum between statements,
So that I see what each purchase will cost and what my next minimum will be.

**Builds from:** FR-36 (Release 2), R-5, R-6, A-11, NFR-1, NFR-10, AD-14; EXPERIENCE.md, Screens, Cuenta (Release 2 additions).

**Screen and states:** Cuenta, with the Surface walk state (Release 2) Estimate.

**Design skills and guides:** apple-design (tabular figures, focus states), mobile-native (the table at 360); `ui-atoms/responsive-table.md`.

**Acceptance Criteria:**

**Given** a purchase in more than 1 cuota
**When** its schedule is computed in the domain core
**Then** it follows the card's amortization method (equal principal by default, level installment the alternative) at the purchase's own EA rate, with a partial first period under the card's day-count rule, accruing (1 + EA) raised to the power days/365, minus 1, on the principal over actual days (FR-36, A-11)
**And** a schedule recomputes from its remaining principal after a payment above the minimum, after a change in its cuota count, and after a card rate change that reprices pending cuotas, a rate change that does not reprice leaving each purchase at the rate it was made at; when a change does reprice, only purchases made at the card's rate move to the new one (FR-36, R-5)
**And** between statements the card shows the R-6 estimate, labelled as an estimate at medium confidence: the 1-cuota purchases dated up to the next statement cut day in full, plus the next cuota of each deferred purchase, plus the card's known recurring charges and any unpaid amount (FR-36, R-6; Estimate)
**And** a liability with a credit balance has no minimum payment and leaves the payoff order (FR-36)
**And** the card's terms gain the amortization method, the day-count rule, and whether a change in its rate reprices pending cuotas, entered per card (R-5, A-4), and its Cuenta shows each schedule, labelled as an estimate, with the payoff date (FR-36)
**And** the schedules and the estimate are checked against fixtures computed outside the code, the divided cuotas summing exactly with the residue on the last (NFR-1, NFR-10)

### Story 16.2: The card's payment spread terms

As the owner,
I want each card's terms to say how a payment above the minimum spreads across its balances, and whether it shortens or lowers the cuotas,
So that the schedules and the plan follow what my card actually does.

**Builds from:** FR-36 (Release 2), R-5, A-4, architecture Deferred (Release 2's card payment spread options: the FR-36 epic).

**Screen and states:** Cuenta, with Field error, save failed, busy submit.

**Design skills and guides:** apple-design (focus states), mobile-native (the choice controls); `forms/validate-input-after-interaction.md`.

**Acceptance Criteria:**

**Given** the payment spread options the owner states from the cards' statement terms (OT-16)
**When** the owner sets a card's terms
**Then** the card records which of those options it follows for a payment above the minimum, and whether such a payment shortens or lowers the cuotas, entered per card and never hard-coded (FR-36, R-5, A-4)
**And** the schedules of Story 16.1 and the payment plan recompute by those terms (FR-36)
**And** each option is checked against fixtures computed outside the code (NFR-10)

**Owner task before this story:** OT-16 (state the payment spread terms the cards' statement terms give, described by type).

### Story 16.3: Loan and mortgage schedules

As the owner,
I want each loan and the mortgage to carry its computed schedule and payoff date, replaced by the lender's split wherever I enter it,
So that the debt follows its real amortization and short payments show up.

**Builds from:** FR-37 (Release 2), FR-32 (Pago por dividir stops arising), A-11, AD-14, AD-25 (items open at the flip), Late 10; EXPERIENCE.md, Screens, Cuenta (Release 2 additions) and Movimiento (the lender's split).

**Screen and states:** Cuenta, with (Release 2) Estimate, Both installment values, and Short or missed payment; Movimiento, with (Release 2) Split refused and Computed split.

**Design skills and guides:** apple-design (tabular figures, focus states), mobile-native (the inputs, the table at 360); `ui-atoms/responsive-table.md`, `forms/validate-input-after-interaction.md`.

**Acceptance Criteria:**

**Given** a loan or mortgage
**When** its schedule is computed
**Then** it follows the loan's amortization method (equal principal by default, level installment the alternative) with a partial first period under its day-count rule, and shows its payoff date, labelled as an estimate (FR-37, A-11)
**And** the computed schedule supplies each installment's split until a lender's split replaces it, entered on the payment's Movimiento under División del pago as Intereses and Cargos with Guardar, an audited write refused when together they exceed the payment, naming its amount; the computed split shows beside it, labelled as an estimate (FR-37; Split refused, Computed split)
**And** a payment still awaiting its split when Release 2 launches keeps its review item until resolved by the owner or Claude, and the computed schedule does not supply its split; from then no new Pago por dividir item arises (FR-37, FR-32, AD-25)
**And** when the installment or remaining term the owner entered differs from what the debt and EA rate compute, both show and the owner picks which the schedule uses (FR-37; Both installment values)
**And** a payment covers the charges and interest due first, then principal, then any excess under the extra payment rule; a short or missed payment leaves the rest due and is flagged in words, and the schedule recomputes from the remaining principal after each payment (FR-37; Short or missed payment)
**And** the schedules are checked against fixtures computed outside the code (NFR-10)

### Story 16.4: The forecast engine

As the owner,
I want the app to project every account's daily balance and the total for the next 90 days, each day with its confidence and a list of what it leaves out,
So that I see trouble before it arrives.

**Builds from:** FR-44, FR-35, FR-39, FR-41, FR-43, FR-12, R-6, NFR-1, NFR-10, AD-14, PF-5, G-7, glossary (Confidence level, Forecast).

**Acceptance Criteria:**

**Given** the ledger, the recurring calendar, the budgets, the schedules, and the statements
**When** the domain core's forecast function runs as AD-14's base forecast
**Then** it projects each account's daily balance and the total in COP for the next 90 days, USD at the latest TRM (FR-44)
**And** inputs carry their confidence: high for recurring events with fixed amounts, planned events, planned contributions, installments, statement minimum payments, and the monthly extra; medium for variable spending at the higher of its budget and its 3-month average, and for estimated minimum payments; low for irregular categories (spending in fewer than 3 of the last 6 months) at their 12-month average spread across the year (FR-44)
**And** averages divide by the months the ledger covers and exclude transactions that fulfilled a recurring event, a subscription, or an installment; a category with spending is irregular only once the ledger covers 6 months; a category with no spending projects its budget or, with none, is unestimated until the ledger covers 6 months, then projects zero and feeds no account (FR-44, G-7)
**And** unestimated is a state apart from low, outside the day confidence rule, and the forecast lists what it leaves out (FR-44, PF-5)
**And** each category estimate lands on the accounts that paid it by their split over the last 3 closed months, and a budget projected for a category with no spending lands by the split of all spending over those months; projected card spending reaches cash only through the card's projected payments (FR-44)
**And** for every statement cut day after the latest entered statement, a passed one included, whose following payment due date falls inside the horizon, a card's projected payment on that due date is the R-6 estimate over its posted and projected spending up to that cut day, with projected category spending counted as 1-cuota purchases, plus the card's share of the monthly extra; a card with no entered statement starts from its opening date, and the projected payment carries medium confidence at best and the lowest level of what it sums (FR-44, R-6)
**And** the monthly extra, its paying account, and the payoff method are planning's records, created by this story's migration; while no extra is set the forecast projects none, and once set the extra leaves its paying account once a month, in later months in full as each debt's share by the payoff method on its payment due date; a card's share joins the card's payment on that date, beside the statement minimum when the date belongs to the latest entered statement and inside its projected payment otherwise, and counts nowhere else (FR-44, Structural Seed)
**And** the current month projects only what remains above posted spending, never below zero, spread evenly over its remaining days, and later months spread evenly over their days; fulfilled occurrences stop projecting, and nothing projects into the past (FR-44, FR-41)
**And** a day's confidence is the lowest level of any input feeding that account from today through that day, or high when no ranked input feeds it; each day lists the events and estimates that move it; lowest balances are reported per asset account against its own cash buffer, with the total apart, every day below it marked and the first named (FR-44, FR-43)
**And** the engine is checked against fixtures computed outside the code, a forecast across several card cycles among them (NFR-10)
**And** an archived account is left out of the forecast, checked by a fixture (FR-12)

### Story 16.5: The payment plan

As the owner,
I want this month's debt payments planned by fixed rules, minimums first, then the monthly extra only as far as my cash buffer allows,
So that I pay debt down without risking a short month.

**Builds from:** FR-39, FR-41, FR-43, FR-44, FR-48, FR-12, AD-14 (the one order), PF-6, NFR-10.

**Acceptance Criteria:**

**Given** this month's payment due dates
**When** the plan is computed after the base forecast, in AD-14's order
**Then** it lists every payment due this month with its payment due date, minimum payments first, then the monthly extra by the payoff method, a card and its linked USD card account with one combined statement minimum sharing one line (FR-39)
**And** every minimum is always scheduled by its due date, and a minimum that would take its paying account below the cash buffer stays scheduled and is flagged as a breach (FR-39)
**And** the cash buffer limits only the monthly extra: the plan fits this month's extra against a forecast holding every minimum and the full monthly extra in each later month, schedules the largest part that keeps the paying account at or above its buffer on each of the next 90 days, and lists the rest as held back with the first breach day; when no part fits, it holds back all of it and names that first breach day and its cause (FR-39, PF-6)
**And** a projected balance below zero on a payment date is a shortfall, flagged apart from a buffer breach in due date order; a payment due before the next income event into its paying account is flagged, and with no income event in the horizon every payment from it is flagged with that reason (FR-39)
**And** a payment that fulfils its line shows as paid, even from another account, and each line states in words the rule that placed it, the same reason the compute response returns (FR-39, FR-41)
**And** a planned event enters the plan like an occurrence (FR-41)
**And** the forecast that shows the plan follows it, and payment due dates feed the payment due alerts (AD-14, FR-39)
**And** fixtures computed outside the code include a plan where a later month's extra decides how much of this month's is held back and one where it holds all of this month's back (NFR-10)
**And** an archived account is left out of the payment plan, checked by a fixture (FR-12)

### Story 16.6: Deudas, the plan and the monthly extra

As the owner,
I want one screen with this month's payment plan, its flags in words, and my monthly extra, its paying account, and the payoff method,
So that I see what to pay, why, and what holds back.

**Builds from:** FR-39, FR-54, FR-36, FR-37, UX-DR14 (plan-line); EXPERIENCE.md, Screens, Deudas (item 1).

**Screen and states:** Deudas, with the Surface walk states No debt, Plan line flags, and Loading.

**Design skills and guides:** frontend-design (the new screen), apple-design (hover, focus, and press states, tabular figures), mobile-native (the amount input, touch); `forms/validate-input-after-interaction.md`.

**Acceptance Criteria:**

**Given** the owner's debts under `RELEASE=2`
**When** Deudas renders Plan de pagos
**Then** one plan-line per payment due this month, in the plan's order, shows its due date, its debt as Deuda and a positive figure, the rule that placed it in words, and each flag in words: the buffer breach flag for a minimum that takes its paying account below its cash buffer (FR-39), Retenido por el colchón with its first breach day and cause, Faltante, Antes del próximo ingreso, Sin ingreso en el horizonte, and Pagado, the breach flag's string worded under owner ruling 5, added to `lib/core/strings`, and listed in `ops/release-record.md` under this story for the owner's approval (FR-39; Plan line flags)
**And** a line above the plan states the total debt and the month's total of minimum payments (UJ-4 S5)
**And** the owner sets the monthly extra, its paying account, and the payoff method, Avalancha or Bola de nieve as a radio choice; nothing on the screen pays or moves money, and nothing carries a recommendation (FR-54, PRD 8)
**And** with no debt, an empty-line shows (No debt), and Deudas joins the Planear group under `RELEASE=2` (FR-60)

### Story 16.7: The payoff comparison

As the owner,
I want avalanche and snowball computed side by side for an amount I choose, with what each optimizes said in words,
So that I can choose a method knowing its cost.

**Builds from:** FR-38, FR-36, AD-14, NFR-10; EXPERIENCE.md, Screens, Deudas (item 2).

**Screen and states:** Deudas, with the Surface walk states Amount refused and No payoff.

**Design skills and guides:** apple-design (tabular figures, focus states), mobile-native (the amount input; the matrix's own scroll region at 360); `ui-atoms/responsive-table.md`, `forms/validate-input-after-interaction.md`.

**Acceptance Criteria:**

**Given** a monthly amount for debt the owner types and submits with Comparar, with no slider
**When** the comparison runs
**Then** it computes month by month schedules for all debts under avalanche and under snowball, with total interest and payoff date for each, side by side as two value columns of one data-table that keeps its columns at 360 and scrolls inside its own labelled region (FR-38)
**And** a paid-off debt's payment rolls to the next debt in method order from the following month, ties breaking by the smaller debt for avalanche and the higher EA rate for snowball, then by account creation order; on a card the extra follows the card's terms for a payment above the minimum (FR-38, FR-36)
**And** an amount below the sum of the minimum payments is refused, naming how much it falls short, and a schedule that never pays off says Sin pago total (FR-38; Amount refused, No payoff)
**And** it counts only today's debt with no new purchases and says so, states in words that avalanche pays the least interest and snowball closes small debts first, the interest difference, and each method's saving against the minimums, and labels neither recommended nor wrong (FR-38)
**And** it is checked against fixtures computed outside the code (NFR-10)

### Story 16.8: Payment scenarios

As the owner,
I want to compare the minimum with paying more, as a monthly extra or a one-off, for one debt or all, and save the option I choose,
So that I know exactly what paying more saves and whether my cash holds.

**Builds from:** FR-40, FR-41, FR-44, FR-43, FR-54, AD-14, NFR-10, UX-DR14 (scenario-form); EXPERIENCE.md, Screens, Deudas (item 3).

**Screen and states:** Deudas, with Loading and the form states.

**Design skills and guides:** apple-design (focus states), mobile-native (the amount input, radio choices); `forms/validate-input-after-interaction.md`.

**Acceptance Criteria:**

**Given** the scenario-form, run with Calcular, its options radio choices (a monthly extra or a one-off amount, one debt or all, and for a loan or the mortgage a term reduction or an installment reduction)
**When** it runs
**Then** each option shows its payoff date, how many months sooner than the minimum it pays off, total interest, interest saved against the minimum, and the paying account's lowest forecast balance with that day's confidence and what the forecast leaves out, flagging the first day below its cash buffer (FR-40, FR-44, FR-43)
**And** the owner, or Claude with write scope, saves a chosen option as the monthly extra with Guardar como extra mensual, or a one-off option as a planned event; a saved option plans and moves no money (FR-40, FR-41, PRD 8)
**And** the scenarios are checked against fixtures computed outside the code (NFR-10)

### Story 16.9: Proyección

As the owner,
I want the next 90 days drawn per account and in total, with the lowest balances, how sure each day is, and what the forecast leaves out said in words,
So that I can see a short month coming.

**Builds from:** FR-44, FR-43, FR-35, FR-39, FR-41, AD-21 (server-rendered SVG charts), UX-DR14, UX-DR22 (2.5.8's equivalent); EXPERIENCE.md, Screens, Proyección; Interaction Primitives, Charts.

**Screen and states:** Proyección, with the Surface walk states Loading, Young ledger, Below the buffer, and No asset account.

**Design skills and guides:** frontend-design (the new screen), dataviz (the line chart, the small multiples, the confidence strip), apple-design (focus states), mobile-native (tap on the chart, narrow forms), animate (the readout, reduced motion).

**Acceptance Criteria:**

**Given** the forecast under `RELEASE=2`
**When** Proyección renders
**Then** above the charts, in words: the lowest balances per asset account against its own cash buffer and the total apart, their confidence, and the Fuera de la proyección list, unestimated categories named as their own state, separate from low confidence, or Fuera de la proyección: nada. (FR-44; Young ledger)
**And** the total in COP over 90 days is a dashed accent line from a labelled Hoy marker with its lowest point labelled, USD at the latest TRM with its date (FR-44)
**And** small multiples below, one per asset account on one shared scale from zero, each carry its Colchón reference line with the days below it hatched and the first named, an account with no buffer showing Colchón COP 0, a crypto account's panel flat at its value while no event moves it (FR-44, FR-43; Below the buffer)
**And** a confidence-strip under each axis has one cell per day reading alta, media, or baja (FR-44)
**And** each chart is the app's own server-rendered SVG with a headline sentence above as its accessible name and Ver como tabla below opening its chart-table, which holds every value and the Eventos y estimaciones column; one readout moved by pointer, tap, or arrow keys snaps to the day, never covers the focused point, closes with Escape, and never gates, the table being the 2.5.8 equivalent for the per-day positions (AD-21, UX-DR14, UX-DR22)
**And** with no asset account an empty-line shows (No asset account), and Proyección joins the Planear group under `RELEASE=2` (FR-60)

### Story 16.10: The lowest forecast balance on Resumen

As the owner,
I want Resumen to show the forecast's lowest balance in the next 90 days, its confidence, and what it leaves out,
So that the landing screen warns me of a short month.

**Builds from:** FR-45 (Release 2), FR-44; EXPERIENCE.md, Screens, Resumen (item 7).

**Screen and states:** Resumen, with (Release 2) No budget, no forecast input.

**Design skills and guides:** apple-design (tabular figures, focus states).

**Acceptance Criteria:**

**Given** the forecast under `RELEASE=2`
**When** Resumen renders
**Then** after the Release 1 parts and the budget status it shows the forecast's lowest balance in the next 90 days with that day's confidence level and what the forecast leaves out (FR-45, FR-44)
**And** with no forecast input the section is omitted (No budget, no forecast input)

### Story 16.11: The compute tools

As the owner,
I want Claude to ask the app for this month's payment plan, the payoff comparison, payment scenarios, and the forecast, each with its provenance and confidence,
So that Claude quotes the app's figures instead of computing its own.

**Builds from:** FR-53, FR-52 (debts with installment schedules), FR-54 (the monthly extra), FR-19, FR-57, FR-65, A-1, A-12, AD-14, AD-18, the tool list (Epic 7).

**Acceptance Criteria:**

**Given** a grant under `RELEASE=2`
**When** Claude calls `compute_payment_plan`, `compute_payoff_comparison`, `compute_payment_scenarios`, or `compute_forecast`
**Then** every figure comes from the money layer through the same functions the screens call, the compute tool changes nothing, and the contract test compares each response with those functions (FR-53, FR-19, AD-14)
**And** each response carries the short provenance line, names every Claude-entered input it used that the owner has not confirmed and any still awaiting confirmation on its accounts, states the oldest current through date and flags any past the limit, gives every forecast figure its confidence level, and gives a lowest balance its day's confidence and what the forecast leaves out (FR-53, FR-65, A-12)
**And** the plan's response returns the same reason for each line that the screen states (FR-39)
**And** `set_monthly_extra` sets the monthly extra, its paying account, and the payoff method through `runWrite`, logged and undoable, and `get_debts` now returns installment schedules (FR-54, FR-52)
**And** each tool's description says what it covers and what it does not, and asks Claude to quote the figures and the provenance line (FR-57, A-1)

### Story 16.12: The UJ-4 Release 2 journey check

As the owner,
I want an end-to-end check of asking how far I can go on debt, from the plan to saving the monthly extra,
So that every later change proves the planning loop still works.

**Builds from:** UJ-4 (Release 2 steps), NFR-10, AD-27.

**Acceptance Criteria:**

**Given** the journey harness under `RELEASE=2` and a fictional ledger with two cards, a car loan, and a mortgage
**When** the check runs
**Then** it sends Claude's reads of debts and this month's payment plan, the payoff comparison, and two payment scenarios as tool calls and asserts the figures each returns, its provenance line included (UJ-4 S5 to S7)
**And** it sends Claude's save of the monthly extra and asserts the plan and forecast update, the write logged and undoable (UJ-4 S8)
**And** it asserts that an extra breaking the paying account's cash buffer on any of the next 90 days is flagged by the scenario (UJ-4, failure path)

## Epic 17: Goals and sinking funds

The owner and Claude plan toward a goal with a monthly contribution that fits the cash flow, and see it on track, reached, or missed.

### Story 17.1: Goals and their progress

As the owner,
I want a goal with a target, a date, and a savings account that funds it, its progress counted from what I put in,
So that I see how far each goal has come.

**Builds from:** FR-35, A-7, NFR-8, PF-11, triage NO-1 (addendum 2.4), UX-DR14 (meter), UX-DR17 (the goal vocabulary); EXPERIENCE.md, Screens, Metas (item 1).

**Screen and states:** Metas, with the Surface walk states No goal, Loading, Goal states, Next cycle, and Rate date; provisional.

**Design skills and guides:** frontend-design (the new screen), apple-design (hover, focus, and press states), mobile-native (the inputs, touch), dataviz (the meter); `forms/validate-input-after-interaction.md`.

**Acceptance Criteria:**

**Given** Metas under `RELEASE=2`
**When** the owner creates a goal
**Then** it has a name, a target amount and its currency (the funding account's by default), a target date, a funding account that is a COP or USD savings account, and an optional repeat interval that makes it a sinking fund; this needs a migration (FR-35, NO-1)
**And** progress counts contributions into the funding account, less goal withdrawals, not the account's whole balance, shown as a meter (FR-35, A-7)
**And** when the target's currency differs from the funding account's, contributions and withdrawals convert at the latest TRM with its date shown, and the goal reads Alcanzada only while progress at the latest TRM covers the target, returning to its plan state when it no longer does (FR-35, PF-11, NFR-8; Rate date; provisional)
**And** a goal whose target date passes short of its target, judged at that date's TRM for a target in another currency, reads No alcanzada with the amount still missing on that date (FR-35; Goal states)
**And** a sinking fund starts its next cycle when its target date passes and carries its remainder into it (FR-35; Next cycle)
**And** goals read En camino, Fuera de camino, Alcanzada, or No alcanzada with the vocabulary's marks, with no goal the empty-line reads Aún no tienes metas., and Metas joins the Planear group under `RELEASE=2` (UX-DR17; No goal; FR-60)

### Story 17.2: Contributions and withdrawals

As the owner,
I want a transfer into or out of a goal's funding account marked as a contribution or a withdrawal,
So that goal progress follows what I actually set aside.

**Builds from:** FR-35, FR-54, FR-55, FR-41; EXPERIENCE.md, Screens, Movimiento (Release 2 additions, the goal mark).

**Screen and states:** Movimiento, with the Surface walk states (Release 2) Marked for a goal and (Release 2) A planned contribution.

**Design skills and guides:** apple-design (focus states), mobile-native (the Meta field); `ui-behaviors/dynamic-sort.md`.

**Acceptance Criteria:**

**Given** a transfer into or out of a goal's funding account
**When** the owner opens its Movimiento
**Then** it offers Marcar como aporte or Marcar como retiro with a Meta field naming the goal; a mark acts at once with its Deshacer link, a contribution raising the goal's progress and a withdrawal lowering it, logged and undoable (FR-35, FR-54, FR-55)
**And** a marked transfer shows its mark as text, Aporte a or Retiro de and the goal's name linking to Metas (Marked for a goal)
**And** a transfer that fulfils a planned contribution is already that goal's contribution, reading Aporte a and the goal's name as text with no Marcar como aporte (FR-35, FR-41; A planned contribution)
**And** undoing a goal's creation is refused while contributions to it exist, naming them (FR-55)

### Story 17.3: Planned contributions and the goal plan

As the owner,
I want a goal plan that says how much to set aside each month, whether my planned contributions cover it, and which month would break my cash buffer,
So that I reach a goal without a short month.

**Builds from:** FR-35, FR-41, FR-43, FR-44, FR-54, A-11, NFR-1, NFR-8, NFR-10, AD-14, UX-DR14 (plan-line); EXPERIENCE.md, Screens, Metas (item 2); UJ-8 S2 and its failure path.

**Screen and states:** Metas, with the Surface walk state Flagged month.

**Design skills and guides:** apple-design (tabular figures, focus states), mobile-native (touch).

**Acceptance Criteria:**

**Given** a goal with planned contributions, a planned contribution being a recurring event with no direction that names its source account and the goal's funding account (FR-41, FR-35)
**When** the goal plan is computed in the domain core
**Then** it shows progress, the monthly contribution needed (the target minus progress divided by the whole months left, or all of it when less than one whole month is left, rounded up to the peso or the cent), and whether the planned contributions by the target date cover the rest (FR-35, NFR-1)
**And** the forecast lowers the source account and raises the funding account for each planned contribution, and only a transfer from the source into the funding account within A-11's tolerances fulfils it (FR-35, FR-41, A-11)
**And** each month is a plan-line under Plan de la meta, any month where a planned contribution would take its source account below its cash buffer is flagged in words, and the plan names what the forecast leaves out beside its confidence (FR-35, FR-44; Flagged month)
**And** a flagged month can be fixed by changing single occurrences, each a change to one occurrence (FR-41; UJ-8, failure path)
**And** the owner creates and edits a planned contribution on Recurrentes, and Claude with write scope through `create_recurring_event` and `update_recurring_event`, which accept it from this story on (FR-54)
**And** Metas links each goal to its planned contributions on Recurrentes (EXPERIENCE.md, Metas, Actions)
**And** when the target's currency differs from the funding account's, the goal plan converts planned contributions at the latest TRM with its rate date shown (FR-35, NFR-8)
**And** the goal plan is checked against fixtures computed outside the code (NFR-10)

### Story 17.4: The goal tools

As the owner,
I want Claude to read my goals, ask for a goal plan, create and change goals, and mark transfers for a goal,
So that Claude can plan a purchase with me from the app's own figures.

**Builds from:** FR-35, FR-52, FR-53, FR-54, FR-57, FR-19, AD-14, AD-18, the tool list (Epic 7).

**Acceptance Criteria:**

**Given** a grant under `RELEASE=2`
**When** Claude calls `list_goals` or `compute_goal_plan`
**Then** it returns goals with their progress and the goal plan with its provenance line, every figure from the same functions the screens call and contract-tested (FR-52, FR-53, FR-19)
**And** with write scope, `create_goal`, `update_goal`, and `mark_goal_transfer` write through `runWrite`, logged and undoable (FR-54)
**And** each tool's description says what it covers and what it does not, so a comparison no tool computes is said to be Claude's, not the app's (FR-57; UJ-8 S4)

### Story 17.5: The UJ-8 journey check

As the owner,
I want an end-to-end check of planning a laptop with Claude,
So that every later change proves goal planning still works.

**Builds from:** UJ-8, NFR-10, AD-27.

**Acceptance Criteria:**

**Given** the journey harness under `RELEASE=2` and a fictional ledger
**When** the UJ-8 check runs
**Then** it sends Claude's reads of income events, recurring expense events, minimums, budgets, and the forecast, then the goal plan request, as tool calls, and asserts the monthly contribution returned (UJ-8 S2)
**And** it sends the goal's creation as a `create_goal` call and its monthly planned contribution as a `create_recurring_event` call, and asserts the goal on Metas, the contribution on Recurrentes, and its effect in the forecast (UJ-8 S6, S7)
**And** it asserts the flagged month and the three occurrences changed one by one (UJ-8, failure path)

## Epic 18: Net worth history and the spending report

The owner sees net worth over time, assets and debts apart, and where the money went against the previous period.

### Story 18.1: Net worth history

As the owner,
I want net worth over time, with assets and debts apart, from a daily snapshot of every account,
So that I see the direction I am moving in.

**Builds from:** FR-46, FR-52, NFR-8, NFR-9, AD-9 (computed on read), AD-21 (charts), UX-DR14; EXPERIENCE.md, Screens, Cuentas (item 4).

**Screen and states:** Cuentas, with the Surface walk state (Release 2) Chart loading.

**Design skills and guides:** dataviz (the small multiples and line chart), apple-design (focus states), mobile-native (tap on the chart, narrow forms), animate (the readout, reduced motion).

**Acceptance Criteria:**

**Given** the ledger
**When** a day's balance snapshot of an account is computed on read
**Then** it reflects every write dated on or before that day, at that day's TRM and price, days the job never ran included (FR-46, AD-9)
**And** Historia del patrimonio on Cuentas shows small multiples on one monthly axis, Patrimonio neto as the accent line on top and Activos and Deudas side by side below on a shared scale, with range presets 12 meses and Todo as a chooser, a headline sentence above as its accessible name, and Ver como tabla below opening its chart-table (FR-46, UX-DR14)
**And** year-end balance snapshots show as square markers, each showing when it was last recomputed, kept for the deferred tax features (FR-46)
**And** `get_net_worth_history` returns net worth over time with assets and debts apart, its figures contract-tested (FR-52, FR-19)
**And** if NFR-9's host run misses its bound, the cache AD-9 names is revisited (NFR-9)

### Story 18.2: The spending report

As the owner,
I want spending by category for a period against the period before, and income against spending per month,
So that I see where the money went and whether it is changing.

**Builds from:** FR-47, FR-24 (the drill-down), FR-36 (reversals), AD-14 (the one spending function), AD-21 (charts), UX rule A11, UX-DR14; EXPERIENCE.md, Screens, Informe de gastos.

**Screen and states:** Informe de gastos, with the Surface walk states No spending in the period and Provisional, loading.

**Design skills and guides:** frontend-design (the new screen), dataviz (ranked bars, paired columns), apple-design (focus states), mobile-native (the date inputs, narrow forms), animate (the readout, reduced motion); `forms/validate-input-after-interaction.md`.

**Acceptance Criteria:**

**Given** a period chosen in the filter-form, date range first, presets as a chooser
**When** the report renders under `RELEASE=2`
**Then** it names the comparison period in words: a calendar month against the previous calendar month, any other range against the same number of days just before it (FR-47)
**And** ranked bars rank categories by amount, stated in words, the chosen period a bar and the previous a tick on the same row, the change in sign and words at the row's end, each category name linking to Movimientos filtered by that category and period (FR-47, FR-24)
**And** uncategorized spending is its own row, Sin categoría, a credit in a spending category nets against it, and a reversal lowers its purchase's month, through the one spending function (FR-47, FR-36, AD-14)
**And** paired columns show income against spending per month, spending filled and income outlined with a legend, the last three of six months below a `{breakpoint.one}` container while the chart-table holds all six (FR-47)
**And** the report states beside the charts that transfers never count as spending or income (FR-47, A11)
**And** with no spending in the period an empty-line reads Sin gastos en este periodo., and Informe de gastos joins the Planear group under `RELEASE=2` (No spending in the period; FR-60)
**And** the figures are checked against fixtures computed outside the code (NFR-10)

## Epic 19: Release 2 alerts and the weekly digest

The owner gets the statement expected alert, turns the two Release 2 alert types on or off, and can receive a weekly digest of counts.

### Story 19.1: The statement expected alert

As the owner,
I want an email when a statement is overdue for reconciliation,
So that a missed statement never goes unnoticed for long.

**Builds from:** FR-29 (Release 2), FR-48, NFR-7, AD-15, AD-25 (items raised after the flip only); EXPERIENCE.md, Screens, Alertas.

**Screen and states:** Alertas, with Estado de cuenta esperado rows.

**Design skills and guides:** none beyond the shell's.

**Acceptance Criteria:**

**Given** the statement expected check under `RELEASE=2`
**When** it raises a statement expected item
**Then** it also queues the Estado de cuenta esperado alert in the same `runWrite` as the item, for items raised after the flip only, keyed by its review item (FR-29, AD-15)
**And** the alert carries a count of accounts and no amounts, by email and in Alertas (FR-48, NFR-7)
**And** its row links to Por revisar, where each account's Estado de cuenta esperado item waits with its own link to the statement on Cuenta, the link reading the name of the screen it opens (owner ruling 7 below the Epic List; FR-48)

### Story 19.2: Alertas y resumen semanal

As the owner,
I want to turn the budget and statement expected alerts on or off, knowing the eight Release 1 types stay on,
So that I choose the notices I get without losing the safety ones.

**Builds from:** FR-48, FR-54 (no tool changes alert settings), AD-3 (owner-only), triage NO-3 (addendum 2.4), Late 11; EXPERIENCE.md, Screens, Configuración (item 7).

**Screen and states:** Configuración, with Field error, save failed, busy submit.

**Design skills and guides:** apple-design (focus states), mobile-native (the checkboxes); `forms/validate-input-after-interaction.md`.

**Acceptance Criteria:**

**Given** Configuración's Alertas y resumen semanal section under `RELEASE=2`
**When** the owner saves it with its Guardar
**Then** it holds an on or off setting for the budget and statement expected types only, both on by default, with a line stating that the eight Release 1 types stay always on (FR-48; NO-3)
**And** changing it is an owner-only command, and no tool changes alert settings (AD-3, FR-54)

### Story 19.3: The weekly digest

As the owner,
I want an optional Monday email that counts what waits for me and what Claude did that week,
So that I keep up without opening the app daily.

**Builds from:** FR-49, A-12, NFR-7, AD-15 (the digest job and its in-use predicate); EXPERIENCE.md, Screens, Configuración (item 7).

**Screen and states:** Configuración, with Field error, save failed, busy submit.

**Design skills and guides:** apple-design (focus states).

**Acceptance Criteria:**

**Given** the digest toggle in Alertas y resumen semanal, off by default
**When** the owner turns it on
**Then** a weekly email goes out on Monday at 07:00 Bogotá with counts only (review queue items, alerts that week, and Claude writes by type) and a link to the app, never an amount (FR-49, A-12, NFR-7)
**And** the digest job runs only under `RELEASE=2` and while the toggle is on (AD-15)
**And** Estado del sistema shows this job's row (NFR-11), its label worded under owner ruling 5, added to `lib/core/strings`, and listed in `ops/release-record.md` under this story for the owner's approval

## Epic 20: Subscription detection

Once the ledger holds six months of history, the app proposes subscriptions from recurring charges, and price changes on confirmed ones wait for review.

**Owner task before this epic's stories:** OT-17 (confirm six months of card and account history, and run the first check of whether real descriptors carry changing reference numbers, recorded with fictional examples only).

### Story 20.1: The weekly subscription scan

As the owner,
I want the app to propose subscriptions from charges that repeat at a steady interval and amount,
So that recurring charges I never entered still show up.

**Builds from:** FR-42, FR-32, AD-15 (the in-use predicate), AD-34 (proposals, remembered dismissals), PF-13, PRD 7.1; EXPERIENCE.md, Screens, Recurrentes (item 4).

**Screen and states:** Recurrentes, with the Surface walk states Detection not started and Unwanted; proposed; dismissed.

**Design skills and guides:** apple-design (focus states); `ui-atoms/responsive-table.md`.

**Acceptance Criteria:**

**Given** the weekly scan, in use only under `RELEASE=2` and once the ledger holds six months of card and account history
**When** it runs
**Then** it scans the last 6 months of card charges and account debits and proposes a subscription for 2 or more charges with the same description key, intervals whose standard deviation is under 3 days (a test that 2 charges, with one interval, skip), amounts within 5 percent of their average, and an average interval of 6 to 8, 13 to 15, or 28 to 31 days (FR-42)
**And** each proposal is a recurring expense event in a proposed state with a state, a version, and who acted, showing the charges and intervals behind it; the owner or Claude confirms or dismisses it, and a dismissal is remembered by description key so the scan never proposes it again (FR-42, AD-34; Unwanted; proposed; dismissed)
**And** before the trigger is met, the proposals part is omitted (FR-42; Detection not started)
**And** this epic records, with fictional examples only, what OT-17's first check learns about changing reference numbers, and revisits price steps, skipped months, and currency drift (FR-42, PF-13, PRD 7.1)
**And** the scan is checked against fictional fixtures (NFR-10)
**And** Estado del sistema shows this job's row (NFR-11), its label worded under owner ruling 5, added to `lib/core/strings`, and listed in `ops/release-record.md` under this story for the owner's approval

### Story 20.2: Price changes on confirmed subscriptions

As the owner,
I want a charge that differs from a confirmed subscription's amount held for my decision before it fulfils anything,
So that a price rise never slips by unnoticed.

**Builds from:** FR-42, FR-32, FR-41, A-11, AD-34 (the hold runs before fulfilment); EXPERIENCE.md, Screens, Por revisar (Cambio de precio).

**Screen and states:** Por revisar, with Resolved.

**Design skills and guides:** apple-design (focus states); `ui-behaviors/dynamic-sort.md`.

**Acceptance Criteria:**

**Given** a charge that carries a confirmed subscription's description key, falls inside A-11's date window of that subscription's open occurrence, differs from its amount by more than 5 percent, and is not within 5 percent of another confirmed subscription with that key
**When** it posts
**Then** it enters Por revisar as Cambio de precio and fulfils nothing until resolved, the hold running before fulfilment (FR-42, AD-34)
**And** Aceptar nuevo monto, which makes the new amount the subscription's, or Mantener monto lets the charge fulfil that occurrence, and Cargo aparte does not (FR-42, FR-32)

### Story 20.3: The proposal tools

As the owner,
I want Claude to confirm or dismiss subscription proposals,
So that Claude can tidy the calendar while flagging a subscription unwanted stays mine.

**Builds from:** FR-42, FR-54, FR-57, AD-18, the tool list (Epic 7).

**Acceptance Criteria:**

**Given** a grant with write scope under `RELEASE=2`, once detection has started
**When** Claude calls `confirm_subscription` or `dismiss_subscription`
**Then** it confirms or dismisses a proposal through `runWrite`, logged and undoable (FR-42, FR-54)
**And** no tool flags a subscription unwanted (FR-54)
**And** each tool's description says what it covers and what it does not (FR-57)

**Owner task at the go/no-go point, once Epics 14 to 19 have landed** (Epic 20 may land before or after, its scan idle until its own trigger): OT-18 (confirm one statement cycle reconciled on every account that receives statements, record the Release 2 manual pass, FR-50's check, and NFR-9's run, review and record approval of the strings listed under each Release 2 story in `ops/release-record.md` (owner ruling 5), and flip `RELEASE` to 2).
