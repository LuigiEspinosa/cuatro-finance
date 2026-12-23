# Epic 1 Context: A clean, current toolchain

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Put the repository on maintained framework versions with nothing unused, so every later story starts from a known-good floor. It is the first step of the build order: the unused testing-library packages leave, the package manager starts refusing any dependency version published less than 7 days earlier, and then Next.js and React move to the versions the rest of the plan builds on.

## Stories

- Story 1.1: Remove the unused testing-library packages
- Story 1.2: U1, Next.js 16.4.6 and React 19.3.1
- Story 1.3: Hold every new dependency version for 7 days

## Requirements & Constraints

- A package nothing uses is deleted, never upgraded. The testing-library packages leave `package.json` while Storybook's own copies stay in the lockfile, and no DOM test environment replaces them; they return only when component tests are planned.
- Adoption rule (NFR-6): a new dependency version is adopted only once it has been public for at least 7 days. The one exception is the version a known advisory (one the audit of production dependencies reports at high or above) names as its fix, together with any dependency version that release requires and the 7-day hold would otherwise refuse: adopted after the owner reviews their changes, recorded with the advisory id. A recorded response to an open advisory lives outside the public repository and is never committed. Until the first deploy, the upgrade plan's order decides which dependency changes come when.
- The dependency set stays within known-safe bounds (FR-8).
- Quality gates (NFR-10): typecheck, tests, and lint pass before every push. Lint allows no warning beyond the five the owner accepted (two on existing forms, three on post-sign-in redirects), and no new warning is allowed, including one that U1's `eslint-config-next` bump brings. Every bug fix comes with a regression test.
- The clean-checkout gate: an install from a clean checkout with the frozen lockfile, followed by a build, succeeds. That check stays out of the pre-push checks on purpose; it matters because the generated database client is not committed, so only a clean tree shows a missing generate step.

## Technical Decisions

- Order inside the epic: the testing-library removal, then the 7-day hold, then U1, so the hold checks every version U1 adds, indirect ones included (AD-33 step 1, owner ruling 8).
- Upgrade steps U1 to U6 run strictly in order, each followed by typecheck and tests before any other upgrade. Only U1 belongs here: later steps' packages and the middleware-to-proxy rename wait for Epic 5, and U7's deferred majors (ESLint 10, Vitest 5, Vite 8, TypeScript 6 or 7, Prisma 8, pnpm past 10, date-holidays 4.x) stay out unless NFR-6 needs a major version to clear an advisory.
- U1 sets `next` and `eslint-config-next` to 16.4.6 and `react` and `react-dom` to 19.3.1, each as an exact version, never a range.
- The React Compiler stays off: two of the five accepted warnings are harmless only while it is off, so enabling it waits until those two forms are patched or replaced.
- The release-age hold lives in `pnpm-workspace.yaml` (AD-32):
  - `minimumReleaseAge: 10080` (minutes, so 7 days).
  - `minimumReleaseAgeExclude` holds only NFR-6's exception: each entry an exact `name@version` under the same advisory id, added after the owner reviews the changes, with the advisory id recorded in the commit (owner ruling 9).
  - `blockExoticSubdeps: true`, so every dependency another package pulls in resolves from the registry and the hold applies to it.
  - `package.json` `engines` requires pnpm 10.34.7 or later, so no pnpm that predates these settings installs.
- pnpm stays at 10.34.7 as pinned. No dependency automation opens pull requests.

## Cross-Story Dependencies

- Epic 2's continuous checks (Story 2.1) will run typecheck, tests, lint, and the clean-checkout install and build on every push, plus a test that fails unless the hold settings above stand and every `package.json` dependency is a registry version or range (owner ruling 10). Until then, each Epic 1 story runs these checks by hand.
- The five accepted lint warnings are retired in later epics as the code carrying them is patched or replaced (the post-sign-in redirects in Epic 3). Fixing them is not this epic's work.
