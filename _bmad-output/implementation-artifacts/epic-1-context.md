# Epic 1 Context: A clean, current toolchain

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

The repository moves onto maintained framework versions with nothing unused in its dependency set, and the package manager itself refuses to resolve any dependency version published less than 7 days ago, so every later story starts from a known-good floor. This is the first step of the build order, ahead of the skeleton that Epic 2 builds. It covers only the first upgrade step, U1 (Next.js and React); the steps after it, U2 to U6, belong to Epic 5.

## Stories

- Story 1.1: Remove the unused testing-library packages
- Story 1.2: U1, Next.js 16.4.6 and React 19.3.1
- Story 1.3: Hold every new dependency version for 7 days

## Requirements & Constraints

- The dependency set stays within known-safe bounds (FR-8).
- A new dependency version is adopted only after it has been public for 7 days. The one exception is the version a known advisory names as its fix, which may be adopted at once after the owner reviews its changes, recorded with the advisory id. A known advisory is one the package manager's audit of production dependencies reports at high or above (NFR-6).
- The response recorded for an open advisory lives outside the public repository and never appears in a committed file (NFR-6).
- Nothing unused stays: a package nothing uses is deleted, never upgraded. The testing-library packages return only together with component tests, and no DOM test environment stands in for them until then.
- Typecheck, tests, and lint pass before every push (NFR-10). Lint allows no warning beyond the five the owner accepted, so a warning the eslint-config-next upgrade adds is a failure. Every bug fix comes with a regression test.
- Each story is checked once from a clean checkout: a frozen-lockfile install with the 7-day hold set, then a build. The generated database client is not committed, so only a clean tree shows a missing generate step.

## Technical Decisions

- U1 sets next and eslint-config-next to 16.4.6 and react and react-dom to 19.3.1, each as an exact version.
- Upgrades run in a fixed sequence, U1 to U6, each step followed by typecheck and tests before any other upgrade starts.
- Major moves wait for the deferred step U7 (ESLint 10, TypeScript 6 or 7, Vitest 5, Vite 8, Prisma 8, pnpm past 10, and date-holidays 4.x), unless NFR-6 needs a major version to clear an advisory. The React Compiler stays off until the two accepted warnings on the account forms are gone, since those warnings have no runtime effect only while it is off.
- The package manager enforces the hold itself (AD-32): `minimumReleaseAge` set to 10080 minutes in `pnpm-workspace.yaml`, under the pinned pnpm 10.34.7.
- Only a known advisory's named fix may enter `minimumReleaseAgeExclude`, and only as an exact version, after the owner reviews its changes, with the advisory id recorded in the commit that adds it (NFR-6, AD-32).
- No dependency automation that opens pull requests is adopted.

## Cross-Story Dependencies

- Build order (AD-33 and owner ruling 8): Story 1.1, then Story 1.3, then Story 1.2. The unused packages leave before U1, and owner ruling 8 puts the hold in before U1 too, so it checks every version U1 adds, indirect ones included.
- Epic 2 brings continuous checks on every push to main (typecheck, tests, lint, and the clean-checkout install and build). Until they run, each Epic 1 story runs these checks by hand.
- The five accepted lint warnings are retired in later epics as the code carrying them is patched or replaced (the post-sign-in redirects in Epic 3). Fixing them is not this epic's work.
