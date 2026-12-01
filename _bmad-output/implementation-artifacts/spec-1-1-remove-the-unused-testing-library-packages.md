---
title: 'Story 1.1: Remove the unused testing-library packages'
type: 'chore'
created: '2026-12-01'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '51188b47e655e547e8583daaf68ea678a4e5dccf'
context: ['{project-root}/AGENTS.md']
---

<frozen-after-approval reason="human-owned intent: do not modify unless human renegotiates">

## Intent

**Problem:** `package.json` lists `@testing-library/react` and `@testing-library/jest-dom` as dev dependencies, but no source, config, or test file uses them and Vitest runs in a node environment. A package nothing uses is deleted, never upgraded, so the floor of the build order (AD-33 step 1) removes them before U1.

**Approach:** Remove both with `pnpm remove`, so pnpm rewrites `package.json` and `pnpm-lock.yaml` together and the lockfile loses only them and what nothing else needs. Then prove the commit from a clean checkout: a frozen-lockfile install, then a build (deferred item 2).

**Decisions (owner, 2026-12-01):** One local commit with a Conventional Commit subject, not pushed: this overrides AGENTS.md's push for this story, and the owner pushes after the orchestrator's review. The clean-checkout check runs after that commit, in a scratch clone outside the repository that is deleted afterwards; if the build needs environment values, only the clone gets the `.env.example` placeholders, and the run names them. The story ends at `review` in `sprint-status.yaml`.

## Boundaries & Constraints

**Always:** Use pnpm 10.34.7 as pinned; never edit the lockfile by hand. Every other dependency keeps its range and its resolved version. Keep Vitest's `environment: "node"`. Lint stays at the five accepted warnings (NFR-10).

**Never:** Add `jsdom`, `happy-dom`, a DOM test environment, or a test setup file in their place (they return only with component tests, addendum 4). Change `storybook` or the testing-library packages it depends on itself. Write any file beyond `package.json`, `pnpm-lock.yaml`, this spec, `epic-1-context.md`, the story's line in `sprint-status.yaml`, and appends to `deferred-work.md`. Install anything outside the repository and the scratch clone. Push.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Clean checkout | fresh clone of the commit: no `node_modules`, no `generated/prisma`, no env file | `pnpm install --frozen-lockfile`, then `pnpm build`, each exit 0 | a missing environment value gets its `.env.example` placeholder in the clone only, named in the report |
| Storybook's own copies | `storybook@10.3.3` depends on `@testing-library/jest-dom` and `@testing-library/user-event`, whose peer `@testing-library/dom` pnpm auto-installs | all three stay in the lockfile, unchanged | N/A |

</frozen-after-approval>

## Code Map

- `package.json`: L43 `@testing-library/jest-dom` `^6.9.1` and L44 `@testing-library/react` `^16.3.2` (graph `src=package.json loc=L43`, `loc=L44`) are the only references outside planning docs (`git grep`). L7 `build` is `prisma generate && next build`; L64 pins pnpm.
- `pnpm-lock.yaml`: the root importer lists both. A reachability pass over the lockfile predicts that exactly one package and one snapshot leave: `@testing-library/react@16.3.2`. Its own dependencies (`@testing-library/dom@10.4.1`, react, react-dom, the React types) are all reached through other packages. `@testing-library/jest-dom@6.9.1` is a direct dependency of `storybook@10.3.3`. No snapshot carries either removed package as a resolved peer, so the baseline's stale-peer case (`jsdom`) does not arise.
- `vitest.config.ts`: `environment: "node"`, no `setupFiles`; `tsconfig.json` has no `types` entry. Neither changes.
- `prisma.config.ts`: reads `process.env.DATABASE_URL`, so `prisma generate` needs no database.

## Tasks & Acceptance

**Execution:**
- [x] `package.json`, `pnpm-lock.yaml`: run `pnpm remove @testing-library/react @testing-library/jest-dom`; nothing else edits either file.
- [x] `pnpm-lock.yaml`: compare it with the baseline commit's lockfile by package and snapshot key, and report packages removed, added, and changed.
- [x] Gates on the final tree: `pnpm typecheck`, `pnpm test`, `pnpm lint`, and the verification layer's secret scan (`git grep -l --untracked` over the verification-loop patterns, file names only).
- [x] After review, by the orchestrator: `_bmad-output/implementation-artifacts/sprint-status.yaml`, the story's line to `review`; nothing else.
- [x] After review, by the orchestrator: one local commit, `chore(deps): remove the unused testing-library packages`. The clean-checkout check runs on that commit afterwards and is reported with the run (Design Notes).

**Acceptance Criteria:**
- Given the final tree, when it is searched outside planning docs and the lockfile, then nothing names `@testing-library/react` or `@testing-library/jest-dom`, and no DOM test environment or setup file exists.
- Given the baseline and final lockfiles, when compared by key, then the importer loses both entries, only `@testing-library/react@16.3.2` leaves as a package and snapshot, nothing is added, and no remaining entry changes.
- Given the final tree, when the gates run, then typecheck exits 0, tests pass 65 of 65, and lint exits 0 with exactly the five accepted warnings.
- Given the commit, when cloned outside the repository and `pnpm install --frozen-lockfile` then `pnpm build` run there, then both exit 0, and the clone is deleted.

## Implementation Notes

- `pnpm remove @testing-library/react @testing-library/jest-dom` (pnpm v10.34.7) exited 0 with `Packages: -1`: `package.json` lost the two lines and `pnpm-lock.yaml` 31 lines, with nothing added. While resolving, pnpm fetched 10 tarballs into its shared store (`downloaded 10, added 0`); `node_modules` gained nothing.
- Lockfile by key against the baseline: packages 955 to 954 and snapshots 955 to 954, the one removed being `@testing-library/react@16.3.2`; added 0, changed 0, no version changed; the importer lost its two entries; header and settings unchanged. This matches the planning prediction.
- Gates on the working tree, run by the orchestrator: `pnpm typecheck` exit 0; `pnpm test` exit 0, 4 files, 65 of 65; `pnpm lint` exit 0, 0 errors and 5 warnings, the accepted five (two form files, three redirect sites); the secret scan matches no file. The reference search prints nothing.
- Matrix audit: neither row is a unit test, and the boundaries rule out new test files. Row 2 is covered by the key comparison, which ran and passed. Row 1 is the clean-checkout check, which runs on the commit after review.
- `sprint-status.yaml`: only the story's line moved, to `in-progress`. The skill's sync would also move `epic-1` and `last_updated`, which the owner ruled out for this run.
- After review pass 1, which changed only docs, the gates on the patched tree gave the same results: typecheck exit 0, tests 65 of 65, lint exit 0 with the five accepted warnings, and the reference search printed nothing. The story's line then moved to `review`, again alone.

## Spec Change Log

## Review Triage Log

Pass 1 (2026-12-01). Layers: blind-hunter, edge-case-hunter, verification-gap, ponytail-review, ecc-verification-loop (PASS) and security-audit (no confirmed vulnerability, one lead). Design Review skipped: no `.tsx` or `.css` under `app/` or `components/`. No intent_gap or bad_spec, so no loopback. D1 to D3 are the `deferred-work.md` entries this pass appends.

| # | Layer | Finding | Verdict | Evidence | Route |
|---|-------|---------|---------|----------|-------|
| 1 | blind-hunter | The spec never cites deferred item 3 | low | The citation belongs in the frozen Problem; the fix edits this build's spec. | rejected, edits the spec |
| 2 | blind-hunter | Nothing in `deferred-work.md` marks deferred item 3 done | low | Real, but `epics.md` maps item 3 to Story 1.1 and `sprint-status.yaml` carries that story's state; the owner limited this run's writes to `deferred-work.md` to the skill's own appends. | rejected, out of scope by intent |
| 3 | blind-hunter | No closing step: the clean-checkout result stays out of the repository, and the statuses wait | low | The owner's intent: one local commit, the story left at `review`, nothing else in `sprint-status.yaml`, and the result shown to the owner, who pushes after review. | rejected, out of scope by intent |
| 4 | blind-hunter | The clean-checkout check has no failure path | false | A failing command is reported and the run stops with nothing pushed, so the owner decides; a failure is first rerun on the baseline commit to place it. | rejected |
| 5 | blind-hunter | `pnpm remove` wrote 10 tarballs to pnpm's shared store, outside the repository and the clone | low | Real, and inherent to the command the owner chose; the clone check runs on a store inside the clone, so it writes nothing outside it. | patch (check procedure) |
| 6 | blind-hunter | AC 1 does not match its own search, and its second half has no command | low | The fix edits this build's spec; the step-03 search for `jsdom`, `happy-dom` and `setupFiles` found nothing. | rejected, edits the spec |
| 7 | blind-hunter | Code Map line numbers predate the change, and two locators point outside the repository | low | The fix edits this build's spec; the Code Map describes the baseline commit the frontmatter pins. | rejected, edits the spec |
| 8 | blind-hunter | A Code Map sentence about what the build imports is unneeded and close to the owner's security rule | medium | The owner's rule for committed files outranks the skill's no-spec-edit rule. | patch (sentence removed) |
| 9 | blind-hunter | The spec does not restate the owner's rules for appends to `deferred-work.md` | low | The fix edits this build's spec; this run's appends follow those rules anyway. | rejected, edits the spec |
| 10 | blind-hunter | Pre-existing security finding, tracked privately | n/a | Details in the local assessment. | defer, D2 |
| 11 | blind-hunter | The epic context's advisory exception is broader than NFR-6 | medium | NFR-6 limits it to a known advisory, one the audit of production dependencies reports at high or above, and Story 1.3's build loads the epic context in place of the PRD. | patch |
| 12 | blind-hunter | AD-32 and Story 1.3's criterion carry the same broad wording | low | Pre-existing in the planning record, outside this story's writes. | defer, D3 |
| 13 | blind-hunter | The epic context lists the major upgrades without the conditions the spine gives them | low | For this epic it is enough to name them as U7 work, not Epic 1's. | patch |
| 14 | blind-hunter | The interim 7-day check for U1 covers only the four pinned versions, by calendar day | medium | NFR-6 covers every new dependency version, and U1's resolution can add indirect ones before Story 1.3's hold exists. | patch |
| 15 | blind-hunter | The one-commit decision does not list the commit's files | low | The owner chose one local commit holding the change and named its files. | rejected, out of scope by intent |
| 16 | edge-case-hunter | A clean-checkout failure with another cause has no recovery path | false | Same as row 4. | rejected |
| 17 | edge-case-hunter | Nothing records deferred item 3 as resolved | low | Same as row 2. | rejected, out of scope by intent |
| 18 | edge-case-hunter | AC 1's "outside planning docs" leaves out implementation artifacts that name the packages | low | The fix edits this build's spec; the epics' criterion covers source, config, and test files, and the search covers them. | rejected, edits the spec |
| 19 | verification-gap | No normal-path check reads the lockfile, so only the hand-run clean checkout catches one that no longer installs | medium | Filed gap: the three gates never install or read the lockfile, and the owner keeps the check out of pre-push until Epic 2. | defer, D1 |
| 20 | verification-gap | The Verification line for the clean checkout reads as an observed result | low | The fix edits this build's spec; the section lists expected outcomes, and Design Notes says the result is reported with the run. | rejected, edits the spec |
| 21 | ponytail-review | Delete Design Notes | low | The fix edits this build's spec. | rejected, edits the spec |
| 22 | ponytail-review | AC 4 repeats matrix row 1 | low | The fix edits this build's spec. | rejected, edits the spec |
| 23 | ponytail-review | Epic context: the build-order bullet repeats three other lines | low | A direct deletion. | patch |
| 24 | ponytail-review | Epic context: the last Cross-Story bullet repeats two other lines | low | A direct deletion. | patch |
| 25 | ponytail-review | Epic context: the version pins appear twice | low | A direct correction, made in row 13's edit. | patch |
| 26 | ecc-verification-loop | The Verification line for the clean checkout reads as observed | low | Same as row 20. | rejected, edits the spec |
| 27 | ecc-verification-loop | The Code Map's import sentence is the line closest to the owner's security rule | medium | Same as row 8. | patch (sentence removed) |
| 28 | ecc-verification-loop | autocrlf warnings on three working-copy files | false | Git normalizes line endings on commit, and every diff is content-only. | rejected |
| 29 | security-audit | L1: the interim NFR-6 check for U1 is narrower than NFR-6 | medium | Same as row 14. | patch |

## Design Notes

"Removed from the lockfile" means removed as root dependencies. `storybook` needs its own `@testing-library/jest-dom`, `@testing-library/user-event`, and `@testing-library/dom`, so those stay; removing storybook is out of scope. The clean-checkout result is reported with the run, not here, since the check runs on the commit that holds this spec.

## Verification

**Commands:**
- `pnpm typecheck`: exit 0.
- `pnpm test`: exit 0, 65 of 65 pass.
- `pnpm lint`: exit 0, the five accepted warnings and no other.
- `git grep -n -i testing-library -- . ':(exclude)_bmad-output' ':(exclude)pnpm-lock.yaml'`: no output.
- In the scratch clone: `pnpm install --frozen-lockfile` and `pnpm build`: exit 0.
