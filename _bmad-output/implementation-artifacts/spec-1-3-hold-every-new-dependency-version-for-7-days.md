---
title: 'Story 1.3: Hold every new dependency version for 7 days'
type: 'chore'
created: '2026-12-01'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '430d29c18b454685455ce6ed66814e30b9409f7d'
context: ['{project-root}/AGENTS.md']
---

<frozen-after-approval reason="human-owned intent: do not modify unless human renegotiates">

## Intent

**Problem:** NFR-6 adopts a new dependency version only after it has been public for 7 days, except the version a known advisory names as its fix, adopted after the owner reviews its changes. AD-32 puts that rule in pnpm itself, and owner ruling 8 lands it before Story 1.2, so the hold checks every version U1 adds, indirect ones included.

**Approach:** Set `minimumReleaseAge: 10080` in `pnpm-workspace.yaml` under the pinned pnpm 10.34.7, with a short comment beside it giving the rule for adding a `minimumReleaseAgeExclude` entry. Prove it three ways: the repository install changes no version, a throwaway project refuses a version under 7 days old and accepts an older one, and a clean checkout installs and builds.

**Decisions (owner, 2026-12-01):** The exclusion list starts empty, so there is no `minimumReleaseAgeExclude` key, and the comment cites NFR-6 and AD-32. After the setting lands, `pnpm install` runs once in the repository and any lockfile change is shown; no package may change version, and if pnpm refuses a locked version the run stops and reports, changing nothing. The refusal proof uses exact versions of a widely used package, runs with `--ignore-scripts` in a scratch folder outside the repository with its own store, shows each version's registry publish time, and the folder is deleted. One local commit with a Conventional Commit subject, not pushed: this overrides AGENTS.md's push, and the owner pushes after review. The clean-checkout check follows AGENTS.md on that commit, and the clone is deleted. The story ends at `review` in `sprint-status.yaml`, nothing else there changed.

## Boundaries & Constraints

**Always:** Use pnpm 10.34.7 as pinned; never edit the lockfile by hand. Give the value in minutes, exactly 10080. Keep `allowBuilds` as it is. Every dependency keeps its range and resolved version. Lint stays at the five accepted warnings (NFR-10).

**Never:** Add a `minimumReleaseAgeExclude` key, an `.npmrc`, or other pnpm config. Change `package.json`. Write beyond `pnpm-workspace.yaml`, `pnpm-lock.yaml` if pnpm itself changes it, this spec, `epic-1-context.md`, the story's line in `sprint-status.yaml`, and appends to `deferred-work.md`. Install anything outside the repository and the scratch folders. Push.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Young version | throwaway project with the setting; `pnpm add <name>@<published under 7 days ago> --ignore-scripts` | refused with `ERR_PNPM_NO_MATURE_MATCHING_VERSION`, nothing installed | N/A |
| Older version | the same project; `pnpm add <name>@<published over 7 days ago> --ignore-scripts` | installed, exit 0 | N/A |
| Repository install | `pnpm install` after the setting lands | resolution skipped, `pnpm-lock.yaml` unchanged | a refused locked version: stop and report |
| Clean checkout | fresh clone of the commit, its own store | `pnpm install --frozen-lockfile`, then `pnpm build`, each exit 0 | the build logs errors while collecting page data, so judge it by exit code |

</frozen-after-approval>

## Code Map

- `pnpm-workspace.yaml`: L1 to L7 hold `allowBuilds` (six packages), which stays. AD-32 names this file for the setting, which goes after the list. The working copy is CRLF and the index LF (`core.autocrlf`).
- `package.json`: L62 `packageManager` pins `pnpm@10.34.7` with its sha512 (graph `src=package.json loc=L62`), run by corepack.
- `pnpm-lock.yaml`: pnpm 10.34.7 marks a lockfile outdated only on catalogs, overrides, patches, package extensions, the pnpmfile, or its recorded settings, none of which this touches, so the next install skips resolution. Every locked version is at least 27 days old: the last commit that added any (2026-11-26) added 45, the newest published 2026-11-03, and every other entry was locked by 2026-03-30.
- pnpm 10.34.7 (docs and its resolver): `minimumReleaseAge` counts minutes, is off unless set, and once set resolves strictly. `minimumReleaseAgeExclude` takes exact versions (`name@1.2.3`, or a `||` list) since 10.19.0 and rejects ranges; a bare name exempts every version.

## Tasks & Acceptance

**Execution:**
- [x] `pnpm-workspace.yaml`: after `allowBuilds`, add the comment and `minimumReleaseAge: 10080` as Design Notes shows; nothing else.
- [x] `pnpm-lock.yaml`, by the orchestrator after the implementation: run `pnpm install` once in the repository and show `git diff pnpm-lock.yaml`.
- [x] Scratch proof, by the orchestrator after the implementation: a throwaway `package.json` with the repository's `packageManager` pin, a `pnpm-workspace.yaml` with the same setting, and its own store. With `electron-to-chromium` (a browserslist dependency with none of its own), add its newest version, then one over 7 days old.
- [x] Gates on the final tree: `pnpm typecheck`, `pnpm test`, `pnpm lint`, and the verification layer's secret scan (`git grep -l --untracked`, file names only).
- [x] After review, by the orchestrator: `_bmad-output/implementation-artifacts/sprint-status.yaml`, the story's line to `review`.
- [x] After review, by the orchestrator: sweep this spec, its triage log, and any `deferred-work.md` entry against the owner's Security rule, then commit locally: `build(deps): hold every new dependency version for 7 days`.
- [ ] After the commit, by the orchestrator: the clean-checkout check, reported with the run.

**Acceptance Criteria:**
- Given the final `pnpm-workspace.yaml`, when pnpm reads it in the repository, then `pnpm config get minimumReleaseAge` prints `10080`, `allowBuilds` is unchanged, no `minimumReleaseAgeExclude` key exists, and the comment gives the exclusion rule citing NFR-6 and AD-32.
- Given the final tree, when the gates run, then typecheck exits 0, tests pass 65 of 65, lint exits 0 with exactly the five accepted warnings, and the secret scan matches no file.

## Implementation Notes

- `pnpm-workspace.yaml`, by the implementation subagent: a blank line, the Design Notes comment word for word, and `minimumReleaseAge: 10080` after `allowBuilds`, whose lines are unchanged. `pnpm config get minimumReleaseAge` prints `10080` and `minimumReleaseAgeExclude` prints `undefined`; the file's top-level keys are `allowBuilds` and `minimumReleaseAge`.
- Repository install, run once by the orchestrator: `pnpm install` exit 0, "Lockfile is up to date, resolution step is skipped", "Already up to date". `git diff --exit-code pnpm-lock.yaml` exit 0, so no version changed.
- Scratch proof, by the orchestrator at 2026-12-01 15:15 UTC: a throwaway project outside the repository with the repository's `packageManager` pin, a copy of `pnpm-workspace.yaml` (`pnpm config get minimumReleaseAge` prints `10080`), and its own store and cache. `electron-to-chromium@1.5.496`, published 2026-11-30T23:05:20Z: exit 1 with `ERR_PNPM_NO_MATURE_MATCHING_VERSION` ("released 16 hours ago"), nothing installed. `electron-to-chromium@1.5.493`, published 2026-11-23T23:04:21Z: exit 0, 1.5.493 installed. The folder was then deleted.
- pnpm's refusal message suggests adding the package name to `minimumReleaseAgeExclude`; the comment's rule, an exact `name@version` only, is what governs here.
- pnpm 10.34.7 rewrites this file through the `yaml` library's `parseDocument`, which keeps comments (read in its code, not exercised).
- Gates on the working tree, by the orchestrator: `pnpm typecheck` exit 0; `pnpm test` exit 0, 4 files, 65 of 65; `pnpm lint` exit 0, 0 errors and the five accepted warnings; the secret scan matches no file.
- Matrix audit: no row is a unit test, and the boundaries rule out new test files. Rows 1 and 2 ran in the scratch proof and row 3 in the repository install, each as expected; row 4 is the clean-checkout check, which runs on the commit after review.
- `sprint-status.yaml`: only the story's line moved, to `in-progress`. The skill's sync would also move `last_updated`, which the owner ruled out for this run.
- `epic-1-context.md` was recompiled at step 1, since AD-32 and this story's wording changed after Story 1.1 compiled it; the compiling subagent read only `epics.md`, the PRD folder, the UX folder, and the architecture spine. Review pass 1 then patched it (rows 1, 8 to 10, 20, 24 and 25).
- Review pass 1 patched the comment's first line to "refuses to resolve" (row 1), and Design Notes show the patched wording.
- On the patched tree: `pnpm config get minimumReleaseAge` prints `10080`; `git diff --exit-code pnpm-lock.yaml` exit 0; `pnpm typecheck` exit 0; `pnpm test` exit 0, 65 of 65; `pnpm lint` exit 0 with the five accepted warnings; the secret scan matches no file.
- Pre-commit sweep, by the orchestrator, of every file in the commit against the owner's Security and Privacy rules: nothing found, and the added lines carry no dash, emoji, or non-ASCII character. `sprint-status.yaml`: only the story's line moved, to `review`.
- The clean-checkout check runs on the commit that holds this spec, so its result is reported with the run, not here; its task stays open in this file.

## Spec Change Log

## Review Triage Log

Pass 1 (2026-12-01). Layers: blind-hunter, edge-case-hunter, verification-gap, ponytail-review, ecc-verification-loop (READY) and security-audit (no confirmed finding, one lead). Design Review skipped: no `.tsx` or `.css` under `app/` or `components/`. No intent_gap or bad_spec, so no loopback. D1 to D6 are the `deferred-work.md` entries this pass appends.

| # | Layer | Finding | Verdict | Evidence | Route |
|---|-------|---------|---------|----------|-------|
| 1 | blind-hunter | The comment and the epic context's Goal say pnpm refuses any young version, while the story's criterion says it refuses to resolve one | low | The criterion's wording is the precise one; two words fix both lines, and the third line the finding names goes with row 25. The Code Map already gives how the 27 days was found. | patch |
| 2 | blind-hunter | The epic context's last Cross-Story line also counts pnpm's own version, which `packageManager` pins | low | Deleting the line (row 25) removes the claim; moving pnpm is U7 work, which NFR-6 governs through its own story. | patch (row 25) |
| 3 | blind-hunter | The comment leaves out how pnpm matches exclusion entries: a bare name, the first entry per package, and when an entry comes out | low | The comment already admits only an exact `name@version`, which a bare name is not; a second entry for a listed package fails loudly, and the list starts empty. The owner asked for a short comment giving the rule, and pnpm's refusal links its docs. | rejected, out of scope by intent |
| 4 | blind-hunter | Accepting an advisory with `pnpm audit --ignore` would write it into this committed file, and the comment names the audit without `--audit-level` | medium | pnpm 10.34.7's `--ignore` and `--ignore-unfixable` store the ids through its settings writer, which targets `pnpm-workspace.yaml`; that predates this change and belongs with NFR-6's deploy check. The threshold part is false: the comment says high or above. | defer, D1 |
| 5 | blind-hunter | Nothing exercises an exact exclusion entry under the pinned pnpm | false | pnpm 10.34.7's publish-date filter keeps a version that is old enough or is one of an entry's exact versions (read in the pinned bundle), and the docs give exact entries since 10.19.0; the row it asks for would also edit the frozen matrix. | rejected |
| 6 | blind-hunter | The range case that ruling 8 relies on is untested | false | The same filter drops versions under 7 days old before pnpm picks within a range, and the strict picker is on whenever the setting is, so a range resolves to its newest version over 7 days old; the row would also edit the frozen matrix. | rejected |
| 7 | blind-hunter | The clean-checkout install is missing from the Acceptance Criteria and has no failure path | false | Matrix row 4 carries it, and the template keeps matrix scenarios out of the criteria; a failure is reported with nothing pushed, since the owner pushes after review. | rejected |
| 8 | blind-hunter | The recompiled epic context drops AD-32, AD-33, NFR-10 and FR-16, calls ruling 8 "an owner ruling (2026-12-01)", and leaves "known-good floor" undefined | low | Story 1.2's build loads this file; the ids and the ruling number are direct corrections. FR-16 is not in Epic 1's coverage list, and the floor's checks are listed under Requirements, in the epic's own words. | patch |
| 9 | blind-hunter | The recompile dropped two scope rules, and "the two accepted form warnings" names nothing | low | Story 1.2's eslint-config-next upgrade could pull warning fixes forward, while Epic 3 retires the redirect warnings (`epics.md`); restoring the reviewed bullet and naming the account forms are direct corrections. AGENTS.md, which every spec loads, keeps the clean-checkout check outside the pre-push checks. | patch |
| 10 | blind-hunter | The clean-checkout frequency reads as every change in one line and once per story in another | low | AGENTS.md and the epic's criteria check once per story; a direct rewording. | patch |
| 11 | blind-hunter | The spec neither records nor sweeps the epic context's recompile | low | The fix edits this build's spec; Implementation Notes record the recompile, and the pre-commit sweep covers every file in the commit. | rejected, edits the spec |
| 12 | blind-hunter | Whether the comment survives pnpm's own rewrites of the file is assumed | maybe-false | pnpm 10.34.7 rewrites the file through the `yaml` library's `parseDocument`, which keeps comments; a rewrite on a copy, diffed, would settle it. If true it would be low: NFR-6, AD-32 and the epic context keep the rule. | rejected |
| 13 | blind-hunter | Nothing keeps the setting in place after this story | medium | Same gap as row 23. | defer, D2 |
| 14 | edge-case-hunter | Pre-existing security finding, tracked privately | n/a | Details in the local assessment. | defer, D3 |
| 15 | edge-case-hunter | Pre-existing security finding, tracked privately | n/a | Details in the local assessment. | defer, D4 |
| 16 | edge-case-hunter | Pre-existing security finding, tracked privately | n/a | Details in the local assessment. | defer, D5 |
| 17 | edge-case-hunter | A fix release can need same-version sibling packages, which the exact-version rule does not admit | medium | `next` 16.4.5 pins `@next/env` and its `@next/swc-*` builds at 16.4.5, so adopting a `next` fix at once needs them too; the rule's wording comes from NFR-6, AD-32 and the story's criterion, outside this story's writes. | defer, D6 |
| 18 | edge-case-hunter | Nothing checks the form of an exclusion entry | medium | Same gap as row 23. | defer, D2 |
| 19 | edge-case-hunter | A second exclusion entry for an already-listed package is ignored | low | Same as row 3. | rejected, out of scope by intent |
| 20 | edge-case-hunter | Nothing says which rule wins when an advisory's only fix is a U7 major | low | The PRD revisits U7 sooner when NFR-6 needs a major version to clear an advisory; adding that clause to the epic context is a direct correction. | patch |
| 21 | edge-case-hunter | The recompile dropped the rule that fixing the five accepted warnings is not this epic's work | low | Same as row 9. | patch |
| 22 | edge-case-hunter | Pre-existing security finding, tracked privately | n/a | Details in the local assessment. | defer, D3 |
| 23 | verification-gap | No gate checks the hold's setting or the form of an exclusion entry | medium | Filed gap: typecheck, the four test files, lint and the frozen-lockfile clean checkout pass with or without the setting, and this story's boundaries rule out test files. | defer, D2 |
| 24 | ponytail-review | The epic context's U1 bullet repeats a check the hold now makes | low | A direct deletion. | patch |
| 25 | ponytail-review | The epic context's last Cross-Story bullet repeats the Goal | low | A direct deletion, which also settles rows 1 (its third line), 2 and 33; the reviewed warnings bullet (row 9) takes its place. | patch |
| 26 | ecc-verification-loop | The Code Map's `package.json` bullet records the setting's state before the change | medium | The owner's rule for committed files outranks the skill's no-spec-edit rule. | patch (sentence removed) |
| 27 | ecc-verification-loop | The recompiled epic context drops plan ids, the fixtures clause, and the warnings bullet | low | Same as rows 8 and 9; the fixtures rule lives in AGENTS.md, which every spec loads. | patch |
| 28 | ecc-verification-loop | Pre-existing security finding, tracked privately | n/a | Details in the local assessment. | defer, D3 |
| 29 | ecc-verification-loop | The secret-scan claim holds only for the scan's `*.ts` and `*.js` scope | false | The criterion names the verification-loop scan, whose patterns cover those types; the one whole-tree hit, in the unchanged `.gitignore`, is `sk-` inside a word, not a key. | rejected |
| 30 | security-audit | Pre-existing security finding, tracked privately | n/a | Details in the local assessment. | defer, D5 |
| 31 | security-audit | The exact-version rule for exclusions rests on a comment | medium | Same gap as row 23. | defer, D2 |
| 32 | security-audit | The Code Map states the setting's value before the change | medium | Same as row 26. | patch (sentence removed) |
| 33 | security-audit | Moving pnpm itself at U7 needs its 7 days checked by hand | low | Same as row 2. | patch (row 25) |

## Design Notes

The comment carries the exclusion rule, so whoever adds an entry meets it at the setting:

```yaml
# NFR-6, AD-32: pnpm refuses to resolve any dependency version under 7 days old.
# Only the version a known advisory (high or above in `pnpm audit --prod`) names
# as its fix may enter minimumReleaseAgeExclude: as an exact name@version, after
# the owner reviews its changes, with the advisory id in its commit.
minimumReleaseAge: 10080
```

## Verification

**Commands:**
- `pnpm config get minimumReleaseAge`: prints `10080`.
- `git diff --exit-code pnpm-lock.yaml` after `pnpm install`: exit 0.
- The gates, the scratch proof, and the scratch clone: as the acceptance criteria and the matrix state.
