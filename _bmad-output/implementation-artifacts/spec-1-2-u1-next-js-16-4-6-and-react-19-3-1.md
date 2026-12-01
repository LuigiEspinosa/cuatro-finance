---
title: 'Story 1.2: U1, Next.js 16.4.6 and React 19.3.1'
type: 'chore'
created: '2026-12-01'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '9ba9f99234d114b7b0e9e4f747011b7cacd2ea0c'
context: ['{project-root}/AGENTS.md']
---

<frozen-after-approval reason="human-owned intent: do not modify unless human renegotiates">

## Intent

**Problem:** U1, the first upgrade step (addendum 4, AD-33 step 1), moves `next` and `eslint-config-next` from 16.4.5 to 16.4.6 and `react` and `react-dom` from 19.2.3 to 19.3.1, the exact pins the Stack names. With Stories 1.1 and 1.3 landed, pnpm's 7-day hold checks every version U1 adds, indirect ones included (owner ruling 8).

**Approach:** Move the four pins with pnpm itself, run typecheck and tests right after, then lint; show the lockfile's change by key and each added version's publish time (NFR-6); prove the commit from a clean checkout.

**Decisions (owner, 2026-12-01):** Exact versions only, and no other `package.json` range changes. Fixing an accepted lint warning is later-epic work. One local commit with a Conventional Commit subject, not pushed (overriding AGENTS.md; the owner pushes after review), after a Security sweep of this spec, its triage log, and any `deferred-work.md` entry. The story ends at `review` in `sprint-status.yaml`, nothing else there changed.

## Boundaries & Constraints

**Always:** pnpm 10.34.7 as pinned; never hand-edit `package.json` or the lockfile. `pnpm-workspace.yaml`, `eslint.config.mjs`, and `next.config.ts` stay as they are (the React Compiler stays off). Every other dependency keeps its range and resolved version.

**Never:** A `minimumReleaseAgeExclude` entry, an `.npmrc`, or any pnpm setting change; any app code change. Writes beyond `package.json`, `pnpm-lock.yaml`, this spec, `epic-1-context.md`, the story's `sprint-status.yaml` line, the skill's `deferred-work.md` appends, and the local assessment (shell append, never staged). Installs outside the repository and the scratch folders. A push.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Upgrade | the two `pnpm add` calls (Tasks) | only the four pins change in `package.json`; the lockfile swaps the 15 packages the Code Map names | any other version change: stop and report |
| Refused version | a version under 7 days old or a non-registry subdependency | pnpm refuses, nothing installed | stop and report; no exclusion entry, no setting change |
| Gate needs another package | a gate passes only if another package moves (`@types/react` and `@types/react-dom` included) | nothing else moves | stop and ask the owner |
| Lint drift | lint after the upgrade | the five baseline warnings, same file, position, and rule | a new or missing warning fails: stop and report |
| Clean checkout | the commit, cloned with `core.longpaths=true` into `<scratchpad>/cc/repo`, its own store | frozen install, then build, each exit 0; clone deleted | build judged by exit code; a failure is rerun on the baseline commit |

</frozen-after-approval>

## Code Map

- `package.json`: L28 `next` and L50 `eslint-config-next` at 16.4.5, L32 `react` and L33 `react-dom` at 19.2.3, all exact (graph `src=package.json loc=L28`, `loc=L50`). `@types/react` and `@types/react-dom` stay `^19`. No root lifecycle script.
- `pnpm-workspace.yaml`: `minimumReleaseAge` 10080, `blockExoticSubdeps` true, no exclusion list.
- `pnpm-lock.yaml` (954 packages, 954 snapshots): the registry manifests predict that `next`, `eslint-config-next`, `@next/env`, `@next/eslint-plugin-next`, and the eight `@next/swc-*` builds move from 16.4.5 to 16.4.6, `react` and `react-dom` from 19.2.3 to 19.3.1, and `scheduler` from 0.27.0 to 0.28.0 (`react-dom` 19.3.1 asks `^0.28.0`; nothing else uses 0.27.0). `@next/env@16.0.0` stays for `vite-plugin-storybook-nextjs`. Snapshots that resolve React or `next` as a peer keep their versions and change only their keys; every such peer range admits the new versions.
- Registry, read 2026-12-01: all 15 new versions are over 7 days old, the oldest `scheduler` 0.28.0 (2026-09-09) and the newest the Next.js packages (2026-11-09).
- Baseline `pnpm lint`: exit 0 with two `react-hooks/incompatible-library` and three `@next/next/no-location-assign-relative-destination` warnings, recorded by file, position, and rule.

## Tasks & Acceptance

**Execution:**
- [x] `package.json`, `pnpm-lock.yaml`: run `pnpm add -E next@16.4.6 react@19.3.1 react-dom@19.3.1`, then `pnpm add -D -E eslint-config-next@16.4.6`; nothing else edits either file.
- [x] Right after, before anything else: `pnpm typecheck` and `pnpm test` (addendum 4).
- [x] `pnpm-lock.yaml`: compare with the baseline commit's lockfile by package and snapshot key, report packages removed, added, and changed, and read every added version's registry publish time.
- [x] Gates on the final tree: `pnpm typecheck`, `pnpm test`, `pnpm lint` against the baseline warnings, and the verification layer's secret scan (`git grep -l --untracked`, file names only).
- [x] After review, by the orchestrator: the story's `sprint-status.yaml` line to `review`.
- [x] After review, by the orchestrator: the Security sweep, then one local commit, `build(deps): upgrade next to 16.4.6 and react to 19.3.1`.
- [ ] After the commit, by the orchestrator: the clean-checkout check, reported with the run.

**Acceptance Criteria:**
- Given the final tree, when `package.json` and `pnpm-workspace.yaml` are diffed against the baseline commit, then only the four pins changed, each to its exact U1 version.
- Given the baseline and final lockfiles compared by key, when the change is listed, then the 15 packages the Code Map names are the only ones added and, with `@emnapi/runtime@1.9.1`, the only ones removed; besides the re-resolution the owner accepted (Implementation Notes), no entry changes in place and other snapshots change only their resolved peers; and every added version was published at least 7 days before adoption (NFR-6).
- Given the upgraded tree, when typecheck and tests run right after the upgrade, then typecheck exits 0 and tests pass 65 of 65.
- Given the final tree, when the gates run, then typecheck and tests pass, lint exits 0 with exactly the five accepted warnings (NFR-10), and the secret scan matches no file.

## Implementation Notes

- `package.json`, `pnpm-lock.yaml`, by the implementation subagent: `pnpm add -E next@16.4.6 react@19.3.1 react-dom@19.3.1`, then `pnpm add -D -E eslint-config-next@16.4.6`. The second call first failed on registry timeouts (`ERR_PNPM_META_FETCH_FAIL`, ETIMEDOUT), not a release-age refusal, wrote nothing, and succeeded on retry. `package.json` changed only the four pins.
- Right after, by the implementation subagent: `pnpm typecheck` exit 0; `pnpm test` exit 0, 65 of 65.
- Lockfile by key against the baseline, rerun by the orchestrator: packages and snapshots 954 to 953. The 15 predicted packages leave and arrive; 32 snapshots change only their resolved `react`, `react-dom`, or `next` peers; the importer changes only the four pins. Beyond the prediction, pnpm's re-resolution of `eslint-config-next`'s tree removed `@emnapi/runtime@1.9.1`, moved `@napi-rs/wasm-runtime@0.2.12` to `@emnapi/runtime` 1.11.3 and `is-bun-module@2.0.0` to `semver` 7.8.6, and dropped `semver@7.8.6`'s optional flag. Both versions were already locked (published 2026-07-25 and 2026-11-02), and only `eslint-config-next` reaches the two moved entries. The run stopped as the Upgrade row requires, and the owner accepted the change (2026-12-01); criterion 2 names it.
- Registry publish times of the 15 added versions: the twelve Next.js packages 2026-11-09 between 20:21 and 20:34 UTC (21.9 days before adoption), `react` and `react-dom` 2026-10-14 (48.1 days), `scheduler` 0.28.0 2026-09-09 (83.1 days).
- Diff read by the orchestrator: every one of the lockfile's 399 changed lines is the version swap, the swapped packages' integrity lines, the `scheduler` and `react-dom` peer-range moves, or the accepted re-resolution; `@types/react-dom` stays at 19.2.3.
- Gates on the working tree, by the orchestrator: `pnpm typecheck` exit 0; `pnpm test` exit 0, 4 files, 65 of 65; `pnpm lint` exit 0, 0 errors and 5 warnings, the same file, position, and rule as the baseline run; the secret scan matches no file. `pnpm ls` shows the four new pins installed, and `react-dom` resolves `scheduler` 0.28.0.
- Matrix audit: no row is a unit test, and the boundaries rule out new test files. Rows 1 and 4 ran (row 1 took its error path, then the owner's decision); rows 2 and 3 did not arise, the timeout above being a fetch failure, not a refusal; row 5 is the clean-checkout check, which runs on the commit after review.
- `sprint-status.yaml`: only the story's line moved, to `in-progress`. The skill's sync would also move `last_updated`, which the owner ruled out for this run.
- `epic-1-context.md` was recompiled at step 1, since AD-32 and Story 1.3's wording changed after its last compile; the compiling subagent read only `epics.md`, the PRD folder, the UX folder, and the architecture spine. Review pass 1 patched it through the implementation subagent (rows 2, 5, 14, 19 to 21, and 24) and appended D1 to D3 to `deferred-work.md`.
- On the patched tree, by the orchestrator: `git diff --numstat` shows only `package.json`, 4 and 4; `pnpm typecheck` exit 0; `pnpm test` exit 0, 65 of 65; `pnpm lint` exit 0 with the five baseline warnings; the secret scan matches no file.
- Pre-commit sweep, by the orchestrator, of every file in the commit (row 3) against the owner's Security and Privacy rules: nothing found, and the added lines carry no dash, emoji, or non-ASCII character. `sprint-status.yaml`: only the story's line moved, to `review`.
- The clean-checkout check runs on the commit that holds this spec, so its result is reported with the run, not here; its task stays open in this file.

## Spec Change Log

## Review Triage Log

Pass 1 (2026-12-01). Layers: blind-hunter, edge-case-hunter, verification-gap, ponytail-review, ecc-verification-loop (READY) and security-audit (no finding). Design Review skipped: no `.tsx` or `.css` file in the diff. No intent_gap or bad_spec, so no loopback. D1 to D3 are the `deferred-work.md` entries this pass appends.

| # | Layer | Finding | Verdict | Evidence | Route |
|---|-------|---------|---------|----------|-------|
| 1 | blind-hunter | The frozen Boundaries and Upgrade row contradict the accepted re-resolution, the Spec Change Log is empty, and criterion 2's NFR-6 clause covers only added versions | low | The frozen block stays as approved; the owner's decision is in Implementation Notes and criterion 2, and the change log is for bad_spec loopbacks. The two re-pointed versions were already locked, with their publish dates in Implementation Notes. | rejected, edits the spec |
| 2 | blind-hunter | The epic context says the testing-library packages leave the lockfile | low | Storybook's own `@testing-library/dom`, `jest-dom`, and `user-event` stay in it (Story 1.1's Design Notes); a direct correction. | patch |
| 3 | blind-hunter | The Security sweep's scope leaves out the epic context and `sprint-status.yaml` | low | AGENTS.md's Security rule covers every committed file; the sweep covers every file in the commit, as in Story 1.3. | patch (sweep procedure) |
| 4 | blind-hunter | The epic-context recompile is unrecorded and ships under a `build(deps)` subject | low | The owner asked for one local commit holding the change, the epic context among its files; Implementation Notes record the files touched, the recompile included. | rejected, out of scope by intent |
| 5 | blind-hunter | The recompile dropped U7's name, NFR-6's major-version clause, the by-hand checks until Epic 2, the accepted-warnings bullet, and the AD-33 citation | low | Each was in the reviewed file and is in its source (the PRD's out-of-scope list, AGENTS.md, Epic 3, AD-33); restoring them is a direct correction. | patch |
| 6 | blind-hunter | Nothing exercises React 19.3 before the commit, and the one build is judged by exit code | medium | Same root as rows 17 and 18: the plan's first running-app check is Story 3.5's journey harness, and AGENTS.md judges the clean-checkout build by exit code. | defer, D1 |
| 7 | blind-hunter | `@types/react` and `@types/react-dom` lag the runtime, and no upgrade step names them | medium | Typecheck reads the 19.2 declarations; the owner ruled they move only if a gate needs it, and every gate passed. | defer, D2 |
| 8 | blind-hunter | Matrix row 2 says pnpm refuses a young indirect version, while for a range it picks the newest version over 7 days old | low | True for ranges (Story 1.3, row 6), yet no young version entered: criterion 2's publish times cover every added version. The fix rewords the frozen row. | rejected, edits the spec |
| 9 | blind-hunter | The re-resolution splits `@emnapi/core` 1.9.1 from `@emnapi/runtime` 1.11.3 under `@napi-rs/wasm-runtime@0.2.12` | low | Real, but the chain is optional and only `unrs-resolver`'s WebAssembly fallback reaches it, which a platform with a native binding never loads; aligning it needs a resolution change the spec rules out. | rejected |
| 10 | blind-hunter | No command in the spec reruns the key comparison or the publish-time reads | low | The fix edits this build's spec. | rejected, edits the spec |
| 11 | blind-hunter | The clean-checkout gate has no criterion and leaves no committed record | low | Matrix row 5 carries it, and the template keeps matrix scenarios out of the criteria; the commit cannot hold a check run on itself, and the owner asked for the result to be shown. | rejected, edits the spec |
| 12 | blind-hunter | The epic context's NFR-6 exception wording is unclear in the text that controls exclusions | false | The epic context controls nothing: NFR-6, AD-32, and the `pnpm-workspace.yaml` comment do, and this change leaves them alone; the sentence follows NFR-6's wording, with "that release" as its subject. | rejected |
| 13 | edge-case-hunter | React 19.3.1 is typechecked against the 19.2 type packages | medium | Same as row 7. | defer, D2 |
| 14 | edge-case-hunter | The epic context's testing-library rule is false for the lockfile | low | Same as row 2. | patch |
| 15 | edge-case-hunter | A fix release that needs a sibling at another version, as `react-dom` needs `scheduler`, stays held for 7 days | medium | NFR-6 and AD-32 admit only the packages the fix release pins at its own version, and React moves `scheduler` at its own version number; the wording is outside this story's writes. | defer, D3 |
| 16 | edge-case-hunter | The accepted-warnings entry in `deferred-work.md` names `eslint-config-next` 16.4.5 | low | The five are identified by rule and site, and Implementation Notes record that 16.4.6 raises the same five; existing entries are never modified, and the owner limited this run's appends to the skill's own. | rejected, out of scope by intent |
| 17 | verification-gap | Typecheck and the four node-environment test files never load React or Next.js | medium | Filed gap: no test imports either, and the type packages did not move; the epics place the first running-app check in Story 3.5. | defer, D1 |
| 18 | verification-gap | The clean-checkout build serves no request-time route and is judged by exit code | medium | Filed gap, filed as patch: its fix changes frozen row 5's exit-code judgment, which AGENTS.md sets and the owner's intent adopts, so it waits for the checks Stories 2.1 and 3.5 bring. | defer, D1 |
| 19 | ponytail-review | Epic context: the Story 1.2 order line states the order a third time | low | A direct deletion. | patch |
| 20 | ponytail-review | Epic context: the Story 2.1 clause restates the hold settings one by one | low | A direct shortening. | patch |
| 21 | ponytail-review | Epic context: the Epic 5 and Epic 13 line repeats the U1 line and binds no Epic 1 story | low | A direct deletion. | patch |
| 22 | ponytail-review | Spec: the Code Map's registry line is superseded by Implementation Notes | low | The fix edits this build's spec. | rejected, edits the spec |
| 23 | ponytail-review | Spec: Design Notes repeat the Tasks | low | The fix edits this build's spec. | rejected, edits the spec |
| 24 | ecc-verification-loop | The recompile dropped NFR-6's clause for an early major version | low | Same as row 5. | patch |

## Design Notes

Two `pnpm add` calls, since a flag applies to every package in a call: `-E` saves the exact version, and `-D` keeps `eslint-config-next` a dev dependency. The new tarballs land in pnpm's shared store, which `node_modules` already links from, as with Story 1.1's `pnpm remove`. The clean-checkout result is reported with the run, since it checks the commit that holds this spec.

## Verification

**Commands:**
- `git diff --numstat 9ba9f99 package.json pnpm-workspace.yaml`: only `package.json`, 4 lines out and 4 in.
- The gates and the scratch clone: as the criteria and the matrix state.
