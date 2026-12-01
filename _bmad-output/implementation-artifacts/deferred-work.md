# Deferred work

- source_spec: `_bmad-output/implementation-artifacts/spec-secure-buildable-baseline.md`
  summary: Resolve the five lint warnings that `eslint-config-next` 16.4.5 raises on existing code.
  evidence: `react-hooks/incompatible-library` flags `form.watch()` in `app/(app)/accounts/AddAccountModal.tsx` and `app/(app)/accounts/[id]/AddTransactionModal.tsx`, and `@next/next/no-location-assign-relative-destination` flags the full-page redirects at two sites in `app/(auth)/verify-mfa/VerifyMFAForm.tsx` and one in `lib/auth-client.ts`. Fixing them changes form re-render and post-sign-in navigation behavior, which the maintenance spec rules out. The owner accepted them as warnings on 2026-11-26; `pnpm lint` still exits 0. The compiler warnings have no runtime effect while React Compiler stays off.
- source_spec: `_bmad-output/implementation-artifacts/spec-secure-buildable-baseline.md`
  summary: Make a clean-checkout `pnpm install --frozen-lockfile && pnpm build` one of the gates once CI or a deploy job exists.
  evidence: `pnpm build` now runs `prisma generate` first, but no gate builds a tree that lacks the git-ignored `generated/prisma`. AGENTS.md's pre-push checks and both verification-loop layers leave build out on purpose, and there is no CI.
- source_spec: `_bmad-output/implementation-artifacts/spec-secure-buildable-baseline.md`
  summary: Remove `@testing-library/react` and `@testing-library/jest-dom`, or bring back a DOM test environment when component tests are planned.
  evidence: No tracked file imports either package, Vitest runs with `environment: "node"`, and `jsdom` is gone. The maintenance spec kept every other dependency where it was.
- source_spec: `_bmad-output/implementation-artifacts/spec-secure-buildable-baseline.md`
  summary: Bring README.md in line with the repository.
  evidence: It names Next.js 15, a `test:e2e` script, a `docker compose exec pnpm` service and a `prisma/seed/demo.ts` script, none of which exist, plus a GitHub Actions deploy although there is no CI. It also never lists `pnpm lint`. All of this predates the maintenance spec.
- source_spec: `_bmad-output/implementation-artifacts/spec-secure-buildable-baseline.md`
  summary: Make the Prisma CLI, the seed and Next.js read the same env files with the same precedence.
  evidence: `prisma.config.ts` loads only `.env`, through `dotenv/config`. README's setup creates `.env.local`, which Next.js prefers and `prisma/seed/admin.ts` loads without override. So with only `.env.local`, `prisma migrate deploy` sees no `DATABASE_URL`, and with both files, `prisma db seed` takes the values from `.env`. The maintenance spec kept `dotenv/config` on purpose.
- source_spec: `_bmad-output/implementation-artifacts/spec-secure-buildable-baseline.md`
  summary: Extend the money-arithmetic lint rule to member expressions, compound assignment and division.
  evidence: Its selectors in `eslint.config.mjs` only match a bare identifier operand of `+`, `-` and `*`, so `account.balance_centavos + x`, `+=` and `/` pass unflagged. No such code exists today.
- source_spec: `_bmad-output/implementation-artifacts/spec-secure-buildable-baseline.md`
  summary: Bound the page size of every list to a positive integer range (FR-9).
  evidence: details in the local assessment. FR-9 lands in Story 2.9.
- source_spec: `_bmad-output/implementation-artifacts/spec-secure-buildable-baseline.md`
  summary: Align the `package.json` version with the CHANGELOG's latest release.
  evidence: `package.json` says 0.2.0, while the CHANGELOG's latest section is [0.3.0], dated 2026-03-31.
- source_spec: `_bmad-output/implementation-artifacts/spec-secure-buildable-baseline.md`
  summary: Decide whether `.env.development` should be ignored like `.env` and `.env.production`.
  evidence: No `.gitignore` rule has matched `.env.development`, before or after the maintenance spec. `.env`, `.env.production`, `.env.test` and the `.local` variants are all ignored, and `.env.example` is the tracked template.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-1-remove-the-unused-testing-library-packages.md`
  summary: Put the clean-checkout frozen-lockfile install and build on the normal check path, so a committed lockfile that no longer installs cannot pass the pre-push checks.
  evidence: Story 1.1's verification-gap review found that `pnpm typecheck`, `pnpm test` and `pnpm lint` never install or read the lockfile, so only the hand-run clean-checkout check catches it. Epic 2's continuous checks are planned to run it on every push, the gate the clean-checkout entry above already defers.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-1-remove-the-unused-testing-library-packages.md`
  summary: pre-existing security finding, tracked privately
  evidence: details in the local assessment
- source_spec: `_bmad-output/implementation-artifacts/spec-1-1-remove-the-unused-testing-library-packages.md`
  summary: Word Story 1.3's criterion and AD-32's advisory exception the way NFR-6 does, so only the version a known advisory names as its fix may skip the 7-day hold.
  evidence: NFR-6 defines a known advisory as one the package manager's audit of production dependencies reports at high or above, while Story 1.3's criterion in `epics.md` and AD-32 in the architecture spine say "a version an advisory names as its fix". Story 1.1's review corrected the same wording in `epic-1-context.md`, which Story 1.3's build loads in place of the PRD.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-hold-every-new-dependency-version-for-7-days.md`
  summary: Record an accepted advisory's NFR-6 response outside the repository, never through `pnpm audit --ignore` or `--ignore-unfixable`, which store the accepted ids in `pnpm-workspace.yaml`.
  evidence: pnpm 10.34.7's audit command writes those ids through its settings writer, and `pnpm-workspace.yaml` is committed, while NFR-6 keeps the recorded response outside the public repository. Story 1.3's review raised it because the file's new comment names `pnpm audit --prod`; the rule belongs with NFR-6's deploy check.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-hold-every-new-dependency-version-for-7-days.md`
  summary: Add a test, run by `pnpm test`, that reads pnpm's effective config at the repository root and asserts that `minimumReleaseAge` is 10080 and that every `minimumReleaseAgeExclude` entry is an exact `name@version` (NFR-6, AD-32).
  evidence: Story 1.3's verification-gap review found that no gate reads the setting: typecheck, the four test files, lint and the frozen-lockfile clean checkout all pass with or without it, and that story's boundaries ruled out test files. `__tests__/repo-config.test.ts` already loads real repository config, and Epic 2's continuous checks would then run the case on every push.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-hold-every-new-dependency-version-for-7-days.md`
  summary: pre-existing security finding, tracked privately
  evidence: details in the local assessment
- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-hold-every-new-dependency-version-for-7-days.md`
  summary: pre-existing security finding, tracked privately
  evidence: details in the local assessment
- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-hold-every-new-dependency-version-for-7-days.md`
  summary: pre-existing security finding, tracked privately
  evidence: details in the local assessment
- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-hold-every-new-dependency-version-for-7-days.md`
  summary: Decide whether NFR-6's advisory exception also admits the same-version sibling packages a fix release needs, each as an exact `minimumReleaseAgeExclude` entry under the same advisory id, and word AD-32 and Story 1.3's criterion to match.
  evidence: `next` 16.4.5 pins `@next/env` and its eight `@next/swc-*` builds at 16.4.5, and they publish together, so the hold would refuse them while the rule admits only the version the advisory names. Story 1.3's comment states the rule as NFR-6, AD-32 and the story's criterion word it, so the change starts in the planning record.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-2-u1-next-js-16-4-6-and-react-19-3-1.md`
  summary: Give each framework upgrade a check that runs the upgraded app before Story 3.5's journey harness exists: a request served by the built app, or the build's route list and logged errors compared with the previous commit's.
  evidence: U1's typecheck and its four node-environment test files never load React or Next.js, and the clean-checkout build compiles request-time routes without serving them and is judged by exit code (AGENTS.md), so a runtime regression from an upgrade step passes every current check.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-2-u1-next-js-16-4-6-and-react-19-3-1.md`
  summary: Move `@types/react` and `@types/react-dom` to React 19.3's declarations under the 7-day hold, since no upgrade step names them.
  evidence: U1 moved `react` and `react-dom` to 19.3.1 while the lockfile keeps `@types/react` 19.2.14 and `@types/react-dom` 19.2.3, so typecheck checks React usage against 19.2 declarations; the owner ruled they move only if a gate needs it, and every gate passed.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-2-u1-next-js-16-4-6-and-react-19-3-1.md`
  summary: Decide whether NFR-6's advisory exception also admits a package the fix release requires at a different version and publishes with it, as `react-dom` requires `scheduler`.
  evidence: NFR-6 and AD-32 admit only the packages the fix release pins at its own version, and React moves `scheduler` at its own version number (`react-dom` 19.3.1 requires `scheduler` `^0.28.0`), so such a package would wait out the 7-day hold while the fix itself could enter at once.
