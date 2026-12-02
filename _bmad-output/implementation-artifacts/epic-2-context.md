# Epic 2 Context: Every push checked, every write guarded and audited

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Build the skeleton every later story stands on (build order step 2): checks on every push, one guard at every entry point, one audited owner-scoped write path, exact money and Bogotá dates, a reshaped data layer, one strict config, and host provisioning of the single owner. No screen ships here.

## Stories

- Story 2.1: Continuous checks on every push to main
- Story 2.2: Lint rules for money arithmetic and module boundaries
- Story 2.3: Bogotá dates and one business-day calendar
- Story 2.4: The money layer ratified, with exact parsing and crypto precision
- Story 2.5: The ledger's tables reshaped
- Story 2.6: Rates, prices, and planning tables reshaped
- Story 2.7: One guard at every entry point
- Story 2.8: One write path with its audit
- Story 2.9: Owner-scoped reads, bounded and stable lists, and bad input answered
- Story 2.10: Attempt limits counted
- Story 2.11: The logger and the privacy canary
- Story 2.12: The Access check and the security headers
- Story 2.13: One config module and its secrets
- Story 2.14: One way to load the environment, the owner provisioning command, and a truthful README

## Requirements & Constraints

- Access (FR-2, FR-3, NFR-4): one owner, sign-up off in every environment, the owner created only by a host provisioning command the README documents (FR-14). Every screen and route needs a session with TOTP completed; it ends after 30 idle minutes or 24 hours, and an ended session loads nothing.
- Owner scope (FR-4, FR-5, FR-55): a missing record and another owner's get the same not-found; ownership is checked and the record changed atomically; disallowed fields are refused; balances change only through transactions; every write keeps each changed field's before and after values (A-10).
- Lists (FR-9, FR-10): page size 50 by default, at most 200, other values brought into range or defaulted; invalid JSON gets a 400 with a reason; keyset paging (AD-12) never repeats a transaction and never skips one present for the whole pass.
- Attempts (FR-64, A-13): 5 failures in 15 minutes from one source, or 20 in an hour for the account, refuse sign-in and TOTP for 15 minutes.
- Secrets (FR-6, FR-7, FR-16): credentials of at least 32 random characters, never committed; a process refuses to start without a required value, the public address included; decryption rejects any authentication tag that is not full length.
- Money and time (NFR-1, NFR-2, FR-19): COP and USD in minor units, arithmetic only in the money layer, one half-even rounding, divided parts summing to the whole; Bogotá calendar dates; es-CO formatting with the currency code on every amount.
- Gates (FR-17, NFR-10): every push to `main` runs typecheck, tests at NFR-10's coverage, lint with no warning beyond the five accepted, the clean-checkout install and build, and a secret scan, reporting failures to the owner. Money math is checked against fixtures computed outside the code; all test data is fictional.
- Deferred items 4, 5, and 8 (a truthful README, one env loading order, the version aligned with the CHANGELOG) land in Story 2.14.

## Technical Decisions

- Layers (AD-1, AD-2): `app/` and `worker/` call feature modules (`lib/<module>/`), which use the pure domain core (`lib/money`, `lib/core`), `lib/db`, and `lib/config`, `lib/log`, `lib/crypto`. A per-tree `no-restricted-imports` allowlist enforces this and refuses cycles; only `lib/db` and `lib/access` import Prisma client values. One module owns and writes each table.
- Write path (AD-3): `runWrite(actor, command, input)` in `lib/db` runs every named command in one SERIALIZABLE transaction (three retries, then `conflict`). The actor comes from the guard, the runner, a host command, or a system actor, never from input. Each target changes in one conditional update on owner scope and version, a stale one returning `conflict` that names the changing write (A6); a screen's one-use key goes in first, so a repeat returns the first result (A7). One ordered post-write effect list is installed per process at startup. The runtime database role only inserts and reads audit rows.
- Guard (AD-4): one guard in `lib/access` opens every page, server action, and route handler and yields the actor; a proxy redirect never replaces it; signed-in responses are `no-store` and never framework-cached.
- Errors (AD-6): one closed code set in `lib/core` shared by actions, route handlers, and tools; route handlers answer `{ error: { code, message } }`.
- Data (AD-7 to AD-10, AD-13): every owned table has `owner_id` (global reference tables excepted) and a version, and each table a command creates rows in has a voided state. Business dates are `DATE` columns named `*_date`, carried as a branded `yyyy-mm-dd` type and converted only in `lib/db`; instants are UTC `timestamptz` named `*_at`. No balance is stored. Money is bigint `*_centavos`, crypto quantities and USD prices `NUMERIC(38,18)`, decimal.js at precision 80, never a float.
- Config (AD-30, AD-25): one strict schema per process and a required `APP_ENV` (development, ci, drill, production), never inferred; production alone binds the Access check and the connecting-address attempt source; `RELEASE` (1 or 2) lives here.
- Edge and logs (AD-19, AD-31, NFR-7): in production, paths outside the AI connection's public set verify the Cloudflare Access assertion first; every response carries AD-19's security headers. One logger writes only event names, ids, counts, durations, and error codes, never credentials, tokens, account numbers, or transaction contents.
- CI (AD-27, AD-32): GitHub Actions, every gate blocking, actions pinned to full commit SHAs, least permissions, gitleaks 8.30.1, `*.int.test.ts` against a Postgres service, and a test that the release-age settings from Story 1.3 stand.

## Cross-Story Dependencies

- NFR-1's money lint precedes any money arithmetic; the guard and write path precede any other story that writes. Story 2.1 updates AGENTS.md's no-CI line.
- Stories 2.10 and 2.14 write through `runWrite` (Story 2.8); Story 2.12's Access settings live in Story 2.13's config module.
- Later: the outbox (Epic 4) delivers the always-on alerts these stories raise; the worker and the MCP route join the effect-list test (Stories 4.1 and 7.3); authorize and consent join the attempt counts in Epic 7.
