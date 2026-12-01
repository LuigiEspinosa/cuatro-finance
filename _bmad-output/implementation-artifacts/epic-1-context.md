# Epic 1 Context: A clean, current toolchain

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Put the repository on maintained framework versions with nothing unused in its dependency set, and make the 7-day rule for adopting a new dependency version hold mechanically on every install. This is the floor of the build order (AD-33): every later story, starting with Epic 2's continuous checks and single write path, builds on a dependency set that installs from a clean checkout, builds, and passes typecheck, tests, and lint. The remaining upgrade steps, U2 to U6, continue from this floor in Epic 5.

## Stories

- Story 1.1: Remove the unused testing-library packages
- Story 1.2: U1, Next.js 16.4.6 and React 19.3.1
- Story 1.3: Hold every new dependency version for 7 days

## Requirements & Constraints

- The dependency set stays within known-safe bounds (FR-8). For this epic that means next and eslint-config-next at 16.4.6 and react and react-dom at 19.3.1, each pinned as an exact version (U1).
- A new dependency version is adopted only after it has been public for 7 days (NFR-6). The one exception is the version a known advisory names as its fix, a known advisory being one the package manager's audit of production dependencies reports at high or above: that version may be adopted at once, only after the owner reviews its changes, with the advisory id recorded in its commit.
- A package nothing uses is deleted, never upgraded. The unused testing-library packages leave with nothing in their place: no DOM test environment is added, and they come back only when component tests are planned.
- Typecheck, tests, and lint pass before every push (NFR-10). Lint allows no warning beyond the five the owner accepted (two on existing forms, three on post-sign-in redirects), and no new warning is allowed. Every bug fix comes with a regression test, and test fixtures are fictional.
- Typecheck and tests run after each upgrade step, before any other upgrade starts.
- After each story, an install from a clean checkout with the frozen lockfile, followed by a build, succeeds. The generated database client is not committed, so only a clean tree shows a missing generate step, and the deployment is later built the same way (FR-16). This check stays out of the pre-push checks on purpose; until Epic 2's continuous checks run it on every push, it is run by hand.

## Technical Decisions

- pnpm stays at 10.34.7 as pinned. The major upgrades (U7: ESLint 10, Vitest 5, Vite 8, TypeScript 6 or 7, Prisma 8, pnpm past 10, date-holidays 4.x) are not this epic's work.
- The React Compiler stays off. Two of the accepted lint warnings have no runtime effect only while it is off, so enabling it waits until those two forms are patched or replaced.
- The 7-day hold lives in `pnpm-workspace.yaml` (AD-32): `minimumReleaseAge` is 10080 minutes, and the advisory exception above enters `minimumReleaseAgeExclude` only as an exact version.
- No dependency automation that opens pull requests is adopted.

## Cross-Story Dependencies

- Story 1.2 starts only after Story 1.1 has landed, so no unused package is ever upgraded.
- Story 1.2 lands before Story 1.3's hold exists, so nothing enforces the 7-day rule mechanically yet: every version the U1 lockfile change adds or changes, indirect ones included, must have been public for at least 7 days (10080 minutes, by the registry's publish time) when it is adopted (NFR-6).
- The five accepted lint warnings are retired in later epics as the code carrying them is patched or replaced (the post-sign-in redirects in Epic 3). Fixing them is not this epic's work.
