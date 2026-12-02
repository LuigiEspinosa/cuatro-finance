---
title: 'Story 2.1: Continuous checks on every push to main'
type: 'chore'
created: '2026-12-01'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: '122fa8a984bcf0d92e25b78e2ec2c3fc82220e8a'
context: ['{project-root}/AGENTS.md', '{project-root}/_bmad-output/implementation-artifacts/epic-2-context.md']
---

<frozen-after-approval reason="human-owned intent: do not modify unless human renegotiates">

## Intent

**Problem:** No check runs on a push to `main`. Typecheck, tests and lint run by hand before a push, the clean-checkout install and build once per story by hand, and nothing scans for secrets or reads pnpm's release-age settings. FR-17, FR-6, NFR-6, NFR-10, AD-27, AD-32 and owner ruling 10 require every push checked by blocking gates, and the owner told of any failure.

**Approach:** One GitHub Actions workflow on push to `main`, read-only, its actions pinned to full commit SHAs, with six blocking jobs: typecheck; unit tests with NFR-10's coverage thresholds; lint, failing on any warning beyond the five accepted ones; the clean-checkout frozen install and build; integration tests against a Postgres service; and a gitleaks 8.30.1 secret scan. Vitest splits unit runs from `*.int.test.ts` runs, `__tests__/repo-config.test.ts` gains the release-age settings test, and AGENTS.md's no-CI and by-hand clean-checkout lines move to CI.

**Decisions (owner, 2026-12-01, all as recommended at the plan checkpoint):** The spec stays whole. Coverage counts by target path, one threshold per category: the money layer (`lib/money.ts`, then `lib/money/**`) at 100 percent of statements and branches; at 80 percent of lines each, route handlers `app/**/route.ts`, server actions `app/**/actions.ts`, `lib/core/**`, and the 14 feature modules `lib/<module>/**`. Two paths are excluded, each with a one-line comment giving why and when it goes: the old JSON API `app/api/accounts/**` until Epic 3 retires it (AD-5), and better-auth's one-line mount under `app/api/auth/` while it holds no logic of ours. The secret scan reads the tree and the commits each push adds, falling back to everything reachable from the pushed head when the push's base is not in the clone. The integration test, `lib/__tests__/db.int.test.ts`, has the app's `db` client answer `select 1` from a `postgres:18-trixie` service after `prisma generate`; it runs once here against a throwaway container from the `postgres:17-alpine` image already present, nothing pulled. A failed run reaches the owner through GitHub's own email to the user who triggered it (Settings, Notifications, System, Actions, "Email", on a watched repository); no workflow step sends anything. Actions: `actions/checkout` v7.0.1 at `3d3c42e5aac5ba805825da76410c181273ba90b1` and `actions/setup-node` v7.1.0 at `949feb2413d6458794dcd2491c4babbbce0c15c1`; pnpm through corepack; gitleaks from its release tarball, checked against sha256 `551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb`. Lint runs as `pnpm lint --max-warnings 5`, and a `deferred-work.md` entry asks each story that replaces a carrier to lower the cap. One local commit, `ci: check every push to main`, not pushed: this overrides AGENTS.md's push, and the owner pushes after review. The story ends at `review` and `epic-2` at `in-progress` in `sprint-status.yaml`, nothing else there changed.

## Boundaries & Constraints

**Always:** Trigger on `push` to `main` only, with workflow-level `permissions: contents: read` and nothing wider. Every `uses:` is the 40-character commit SHA of a release at least 7 days old, its tag in a comment; checkout sets `persist-credentials: false`. Node comes from `engines.node`, pnpm from `packageManager` through corepack, and every install uses `--frozen-lockfile`. Gitleaks runs with `--redact`, never `--verbose` or a report file. The CI Postgres password is a plain throwaway value. No dash or emoji in any file, YAML and comments included.

**Never:** A repository secret, a third-party notifier, a dependency cache, `pull_request_target`, or a step that prints an environment variable, a token, or a scan match. A new npm dependency, a pnpm setting change, or a `minimumReleaseAgeExclude` entry. A lowered threshold or an excluded coverage path beyond the two ruled. An allowlist, baseline, or `.gitleaksignore`. `passWithNoTests`. An AGENTS.md change beyond L24 and L26 (markers and provenance line stay). Writing outside `.github/workflows/`, `vitest.config.ts`, the test files, `package.json` scripts, those two AGENTS.md lines, this spec, `epic-2-context.md`, the story's and `epic-2`'s lines in `sprint-status.yaml`, `deferred-work.md` appends, and the re-entry assessment append. A push.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Clean push | the final tree | every job passes | N/A |
| New lint warning | a push adds a sixth warning | lint job fails | N/A |
| Missing generate | the build needs a step a clean tree lacks | build job fails | N/A |
| Setting lost | `pnpm-workspace.yaml` lacks `minimumReleaseAge: 10080` or `blockExoticSubdeps: true`, or holds a non-exact exclude entry | settings test fails, naming the setting | `pnpm config get` prints `undefined` for an unset key: read as missing, never as a parse error |
| Non-registry dependency | a `package.json` spec with a protocol, path, alias, or tag | settings test fails, naming the dependency | N/A |
| Coverage short | money layer under 100 percent of statements or branches, or a counted category under 80 percent of lines | test job fails | a category with no files yet passes |
| Secret pushed | a pushed commit adds a secret | secret-scan job fails; the log shows a count, never the match | N/A |
| Base not in clone | a branch's first push, or a force push | the history scan reads everything reachable from the pushed head | N/A |
| Any job fails | a push by the owner | GitHub emails the owner, given the account setting | N/A |

</frozen-after-approval>

## Code Map

- `package.json`: scripts L9 to L13; `test` is `vitest run`, `test:coverage` is `vitest run --coverage`, `typecheck` and `build` start with `prisma generate`, `lint` is `eslint .` (exit 0 on warnings). L59 to L63: `engines.node` `24.x`, `packageManager` pnpm 10.34.7 with its sha512. Every dependency spec is an exact version or a caret range.
- `vitest.config.ts`: node environment, `exclude` adds `.claude/**` and `.private/**`, a test `ENCRYPTION_KEY` in `env`, v8 coverage with reporters text and lcov, no `include`, no thresholds. Vitest 4.1.2: inline `projects` with `extends: true` keep the root `exclude`; a project `include` replaces the default; a threshold glob with no files passes; `coverage.include` counts files no test loads; test files stay out of coverage (probed in scratch). A glob reads `[...all]` as a character class, so the mount's exclusion is `app/api/auth/**`, which holds only it.
- `__tests__/repo-config.test.ts`: loads real repository config, resolving paths from the file (`fromRoot`); the deferred-work entry from Story 1.3 puts the settings test here.
- `pnpm-workspace.yaml`: `minimumReleaseAge: 10080`, `blockExoticSubdeps: true`, no exclude key. `pnpm config get <key>` prints the effective value: `10080`, `true`, a JSON array for a filled exclude list, and `undefined` when unset (probed); no `.npmrc` exists in the repository.
- `lib/db.ts`: exports `db`, a PrismaClient over `@prisma/adapter-pg` built from `DATABASE_URL`; it needs the git-ignored `generated/prisma`. `docker-compose.yml` runs Postgres 16 locally and CI uses `postgres:18-trixie` (Stack, AD-32), so no test asserts a server version.
- Coverage today (graph `src=lib/money.ts`, `src=app/api/accounts/route.ts`, `src=lib/validators/accounts.ts`, `src=lib/db/accounts.ts`): `lib/money.ts` 18 of 18 statements and 4 of 4 branches; the four route handlers 0 of 82 lines, all under the two ruled exclusions. No server action, `lib/core`, or feature module exists. Outside the counted paths until they move: `lib/validators/*` 0 of 8 lines, `lib/auth.ts` 0 of 1, `lib/utils/group-by-date.ts` 17 of 17; `lib/db`, `lib/config`, `lib/log` and `lib/crypto` are outside NFR-10's list.
- Lint today: exactly the five accepted warnings (two `react-hooks/incompatible-library`, three `@next/next/no-location-assign-relative-destination`), no error.
- `AGENTS.md`: managed block L3 to L40; L24 is the no-CI line, L26 the by-hand clean-checkout line.
- Gitleaks 8.30.1: `dir` skips `.git`; `git --log-opts` replaces its default `--all` with the given range. Today's tree and full history (91 commits) scan clean.
- `actions/setup-node` v7.1.0 reads `engines.node` from `node-version-file: package.json` and caches only npm projects by itself. Both pinned actions are lightweight tags, so each SHA is the tagged commit.

## Tasks & Acceptance

**Execution:**
- [x] `vitest.config.ts`: add projects `unit` (adds `**/*.int.test.ts` to the inherited exclude) and `int` (includes only `**/*.int.test.ts`); add `coverage.include` with the counted paths, `coverage.exclude` with the two ruled paths and their comments, and one threshold per category; nothing else changes.
- [x] `package.json` scripts: `test` is `vitest run --project unit`, `test:watch` is `vitest --project unit`, `test:coverage` is `vitest run --project unit --coverage`; add `test:int`, `prisma generate && vitest run --project int`; nothing else.
- [x] `__tests__/repo-config.test.ts`: add the release-age settings test (Design Notes).
- [x] `lib/__tests__/db.int.test.ts`: one test, `db.$queryRaw` of `select 1 as ok` equals `[{ ok: 1 }]`, with `db.$disconnect()` after all.
- [x] `.github/workflows/ci.yml`: the workflow (Design Notes).
- [x] `AGENTS.md` L24 and L26: the Design Notes wording, nothing else.
- [x] By the orchestrator: the settings test failing in a scratch clone that lacks each setting; `pnpm test:int` against the throwaway container; each job's command; the clean-checkout check; both gitleaks scans; the lint cap entry appended to `deferred-work.md`; `sprint-status.yaml`; the Security sweep; the commit.

**Acceptance Criteria:**
- Given the final tree, when each job's command runs locally as the workflow runs it, then `pnpm typecheck`, `pnpm test:coverage` with every threshold met, `pnpm lint --max-warnings 5`, a fresh clone's frozen install and build, and both gitleaks scans exit 0.
- Given a scratch clone whose `pnpm-workspace.yaml` lacks one setting, when the settings test runs there, then it fails and names that setting.
- Given `ci.yml`, then `push` to `main` is its only trigger, `permissions` is `contents: read` alone, and every `uses:` is a 40-character SHA with its tag comment.

## Implementation Notes

- The settings test runs `pnpm config get --json <key>`. Without `--json`, pnpm 10.34.7 prints a filled exclude list comma separated, after a `WARN` line on stdout, not as a JSON array (probed with two entries), so a valid list would fail the test. With `--json` a set key prints JSON (`10080`, `true`, an array) and an unset key prints nothing; the test reads an empty output or `undefined` as missing.
- The 14 feature modules share one brace glob in both `coverage.include` and `thresholds`, so they count as one category at 80 percent of lines, as the money layer counts `lib/money.ts` and `lib/money/**` as one.
- Probed in scratch with the test copied beside the real `package.json` and `pnpm-workspace.yaml`: the test passes on them and on an exact exclude list; it fails naming `minimumReleaseAge`, `blockExoticSubdeps`, `minimumReleaseAgeExclude` (an entry `@scope/*`), `dependencies: zod` (`npm:zod@4.3.6`) and `devDependencies: tsx` (`latest`). Running only the crypto test under coverage fails the money layer's statements and branches thresholds, so the globs match on Windows paths.
- After review pass 1: the typecheck, test, lint and build jobs are one `check` job with a four-gate matrix and `fail-fast: false`, so each gate still reports as its own blocking job and each action pin sits in three places; `coverage.include` comes from the thresholds' keys; the settings test also asserts `engines.pnpm` (AD-32); and the secret-scan job takes gitleaks' default rules whatever the repository carries (FR-6).
- Orchestrator checks on the final tree (2026-12-02): `pnpm typecheck`, `pnpm test` (66 tests), `pnpm test:coverage` (66, `lib/money.ts` at 100 percent) and `pnpm lint --max-warnings 5` (the five accepted warnings) exit 0, while `--max-warnings 4` exits 1; `pnpm test:int` passes its 1 test against a throwaway `postgres:17-alpine` container. In a fresh clone holding the final tree, the frozen install (828 packages) and `pnpm test:coverage` exit 0 with no generated client, so that script needs no `prisma generate`, and `pnpm build` exits 0. There, the settings test fails naming `minimumReleaseAge`, `blockExoticSubdeps`, `minimumReleaseAgeExclude`, `dependencies: zod` and `engines.pnpm` as each is lost, and the secret-scan job's steps pass, reading the 1 pushed commit and, from a zero base, all 92. The Any job fails row rests on the owner's account setting (D8).

## Spec Change Log

## Review Triage Log

Pass 1 (2026-12-02). Layers: blind-hunter, edge-case-hunter, verification-gap, ponytail-review, ecc-verification-loop (READY) and security-audit (no confirmed vulnerability). Design Review skipped: no `.tsx` or `.css` under `app/` or `components/`. No intent_gap or bad_spec, so no loopback. D1 to D9 are the `deferred-work.md` entries this pass appends, in that order.

| # | Layer | Finding | Verdict | Evidence | Route |
|---|-------|---------|---------|----------|-------|
| 1 | blind-hunter | `sprint-status.yaml` holds the story at `in-progress`, not `review` | false | Step 3 sets `in-progress`; step 5 moves it to `review` before the commit. | rejected |
| 2 | blind-hunter | The lint cap entry is missing from `deferred-work.md` | false | An orchestrator task, appended after the layers ran, as D1. | rejected |
| 3 | blind-hunter | Three `deferred-work.md` entries this story resolves stay open | low | Story 2.1 resolves the clean-checkout gate entries (baseline spec, Story 1.1) and Story 1.3's settings test entry, but the workflow only appends to that log; the Epic 2 retrospective reconciles it, and this row records the three. | rejected |
| 4 | blind-hunter | The spec is outside the reviewed diff | false | It is the claims file, withheld from every layer but the edge-case hunter by design, and it is committed with the change after the Security sweep. | rejected |
| 5 | blind-hunter | The lint gate counts warnings and cannot tell which ones they are | medium | A fixed accepted warning plus a new one keeps the count at five and passes; the owner ruled the count cap with a lowering entry at the plan checkpoint. | defer (D1) |
| 6 | blind-hunter | The lint comment's "any other fails" is untrue | low | Same swap as row 5; the comment now says the cap allows at most the five accepted warnings. | patch |
| 7 | blind-hunter | AGENTS.md's pre-push commands are weaker than CI's | low | `pnpm test` and `pnpm lint` skip the thresholds and the cap while pushes go straight to `main`; the fix edits an agent-context file. | defer (D6) |
| 8 | blind-hunter | AGENTS.md never says to read a push's CI result | low | The clean-checkout build is now proven only by the run; the fix edits an agent-context file. | defer (D7) |
| 9 | blind-hunter | Nothing confirms the owner receives the failure email | medium | FR-17 rests on an account setting no file can show, so only the owner can confirm it on GitHub. | defer (D8) |
| 10 | blind-hunter | Coverage from integration tests is discarded | low | `test:coverage` runs the unit project alone; no feature module exists yet, and how runs combine is a ruling for the first one tested only against the database. | defer (D5) |
| 11 | blind-hunter | The server-action category counts only files named `actions.ts` | low | The glob is ruled and the spine names no file; recording the convention belongs with the first server action. | defer (D4) |
| 12 | blind-hunter | The settings test skips AD-32's `engines.pnpm` floor | low | AD-32 makes `engines.pnpm` `>=10.34.7` part of the hold and the test already reads `package.json`; one assertion added. | patch |
| 13 | blind-hunter | Whether owner ruling 10's check should cover dependency overrides (NFR-6, AD-32) | low | None exists today, and Story 2.1's criterion scopes the check to the dependency fields. | defer (D3) |
| 14 | blind-hunter | The secret scan must use gitleaks' default rules whatever the repository carries (FR-6) | medium | Checked in scratch with a fictional token; the job now sets a default-only config through `GITLEAKS_CONFIG_TOML`, passes `--ignore-gitleaks-allow` to both scans, and fails on a root `.gitleaksignore`. | patch |
| 15 | blind-hunter | AGENTS.md's `test:int` line does not say the database must be throwaway | low | Same root as row 48: the one test only reads today. | defer (D2) |
| 16 | blind-hunter | The integration job applies no migrations | false | The first integration test that touches a table fails loudly on the empty schema, and that story adds the migrate step. | rejected |
| 17 | blind-hunter | The epic context omits `APP_ENV: ci` for Story 2.13 | false | When Story 2.13 makes `APP_ENV` required, the jobs fail loudly until that story sets it. | rejected |
| 18 | blind-hunter | The workflow header cites four of the six ids it serves | low | FR-6 and NFR-6 were missing; the header now cites all six. | patch |
| 19 | edge-case-hunter | `pnpm config get` can read user or environment config, not only `pnpm-workspace.yaml` | false | CI's runner holds no pnpm user or environment config, and outside the repository the command returns nothing for these keys (verification-gap layer). | rejected |
| 20 | edge-case-hunter | `execSync` has no timeout | low | `pnpm config get` reads local files after pnpm is installed, and the job's 15 minute limit still ends a hang in a failure; the fix adds a guard for a state never seen. | rejected |
| 21 | edge-case-hunter | `registryRange` rejects `>= 1.2.3` | low | semver allows whitespace after an operator; the comparator now does too. | patch |
| 22 | edge-case-hunter | Overrides and resolutions are never checked | low | Same as row 13. | defer (D3) |
| 23 | edge-case-hunter | `exactEntry` rejects a legacy uppercase package name | low | npm's legacy names can hold uppercase letters; the match is now case-insensitive. | patch |
| 24 | edge-case-hunter | An integration test named `*.int.test.tsx` or `*.int.spec.ts` runs in the unit project | false | The spine's Tests convention names integration tests `*.int.test.ts`, which both projects match. | rejected |
| 25 | edge-case-hunter | Parallel integration files could share rows | false | One integration file exists, and it only reads. | rejected |
| 26 | edge-case-hunter | A threshold glob with no files passes, and code outside the list is unmeasured | false | The frozen matrix makes an empty category pass, and the counted paths are the owner's ruling on NFR-10's list. | rejected |
| 27 | edge-case-hunter | Server actions in other file names escape the threshold | low | Same as row 11. | defer (D4) |
| 28 | edge-case-hunter | A module tested only by integration tests counts as uncovered | low | Same as row 10. | defer (D5) |
| 29 | edge-case-hunter | pre-existing security finding, tracked privately | medium | Details in the local assessment; the integration test's own guard is D2. | defer (D9) |
| 30 | edge-case-hunter | The integration job applies no migrations | false | Same as row 16. | rejected |
| 31 | edge-case-hunter | The Postgres service image is a moving tag, not a digest | low | The Stack names `postgres:18-trixie` so its patch releases arrive, and the job holds a read-only token and no secret; a digest pin needs a bump per patch release. | rejected |
| 32 | edge-case-hunter | The lint gate counts warnings | medium | Same as row 5. | defer (D1) |
| 33 | edge-case-hunter | The story row sits at `in-progress` | false | Same as row 1. | rejected |
| 34 | edge-case-hunter | No `deferred-work.md` hunk holds the cap entry | false | Same as row 2. | rejected |
| 35 | verification-gap | The lint gate counts warnings | medium | Same as row 5, filed as defer. | defer (D1) |
| 36 | verification-gap | The secret scan was only seen on clean input | medium | Positive control in scratch with a fictional token through the job's own step scripts: a push adding it fails the history scan (1 commit read), a zero base reads every commit, a later clean push reads only its own commit and passes, the tree scan fails, and the token never reaches the log. | patch |
| 37 | verification-gap | The server-action category counts only `actions.ts` | low | Same as row 11. | defer (D4) |
| 38 | ponytail-review | Four install jobs repeat the same setup | low | Each action pin sat in six places, so a bump could miss one; one `check` job with a four-gate matrix and `fail-fast: false` keeps four separately reported blocking jobs. | patch |
| 39 | ponytail-review | The range if/else could be two lines | false | No harm named: the if/else is the same behavior in plain shell, beside its comment. | rejected |
| 40 | ponytail-review | `coverage.include` repeats the threshold keys | low | A category added to the thresholds but not the include would pass with its untested files uncounted; include now comes from the thresholds. | patch |
| 41 | ponytail-review | The try/catch in `pnpmConfig` is dead | false | It turns unexpected non-JSON output into an assertion that names the setting instead of a bare parse error, as the Setting lost row asks. | rejected |
| 42 | ecc-verification-loop | The integration test never ran | false | The orchestrator ran `pnpm test:int` against a throwaway `postgres:17-alpine` container: 1 passed. | rejected |
| 43 | ecc-verification-loop | The coverage thresholds were not checked | false | `pnpm test:coverage` exits 0 with `lib/money.ts` at 100 percent; an empty category passes by the frozen matrix. | rejected |
| 44 | ecc-verification-loop | The lint cap counts and does not identify | medium | Same as row 5. | defer (D1) |
| 45 | ecc-verification-loop | No clean-checkout build was observed | false | The orchestrator runs it on the final tree before the commit. | rejected |
| 46 | ecc-verification-loop | No CI job ran | false | Each job's command runs locally before the commit, and the first push runs the workflow itself, as ruled. | rejected |
| 47 | ecc-verification-loop | The spec is outside the patch | false | Same as row 4. | rejected |
| 48 | security-audit | An integration test must run only against a throwaway database | low | The one test only reads today; the guard belongs with the first test that writes. | defer (D2) |
| 49 | security-audit | Whether the registry-only check should cover overrides and the lockfile | low | Same as row 13; no override exists and the lockfile holds only registry resolutions today. | defer (D3) |
| 50 | security-audit | The lint gate counts warnings | medium | Same as row 5. | defer (D1) |
| 51 | security-audit | The pinned action commits cannot be confirmed from source | false | Read from GitHub at planning and again by two layers: each tag points at its pinned commit, released 2026-07-20 and 2026-10-08. | rejected |
| 52 | security-audit | The Postgres image is a mutable tag | low | Same as row 31. | rejected |
| 53 | security-audit | A pushed secret is public before the scan reports it, and other branches go unscanned | low | A scan cannot precede a push to a public repository, and FR-16's rotation is the response; the trigger is `main` only by the frozen intent, and policy keeps one branch. | rejected |
| 54 | security-audit | The old JSON API's coverage exclusion leaves its routes unmeasured | low | The owner ruled the exclusion (AD-5), and those routes retire in Epic 3. | rejected |

## Design Notes

Each install job: checkout (pinned, `persist-credentials: false`), setup-node (pinned, `node-version-file: package.json`), `corepack enable`, `pnpm install --frozen-lockfile`, then its gate: `pnpm typecheck`; `pnpm test:coverage`; `pnpm lint --max-warnings 5`; `pnpm build`; `pnpm test:int` with the `postgres:18-trixie` service (health-checked) and `DATABASE_URL` in the job's `env`. Runner `ubuntu-24.04`, `timeout-minutes: 15` per job, so a hung job still ends in a failure notice.

The secret-scan job checks out with `fetch-depth: 0`, downloads the 8.30.1 linux_x64 tarball to `$RUNNER_TEMP`, checks it with `sha256sum -c`, runs `gitleaks dir --redact` on the tree, then `gitleaks git --redact --log-opts=<range>`, where `<range>` is `$BEFORE..$GITHUB_SHA` when `git cat-file -e "$BEFORE^{commit}"` succeeds and `$GITHUB_SHA` otherwise. `github.event.before` reaches the script through `env`, never inline.

Coverage exclusions, one comment each: `app/api/accounts/**` ("AD-5: the old JSON API retires with the old screens in Epic 3; remove this line then") and `app/api/auth/**` ("better-auth's handler, mounted in one line with no logic of ours; count it once it holds any").

Settings test: `pnpm config get <key>` at the root for each of the three settings (a 30 second timeout covers three pnpm starts); `undefined` reads as missing. It checks `dependencies`, `devDependencies`, `optionalDependencies` and `peerDependencies`. A registry version or range is semver comparators joined by spaces or `||` (`16.4.6`, `^19`, `~1.2`, `>=1 <2`, `1.x`, `*`, hyphen ranges); an exact entry is `name@1.2.3`, scoped names included. Each `expect` carries the setting or dependency name.

If the coverage run fails in a clean tree because a counted file imports the generated client, `test:coverage` starts with `prisma generate`, as `typecheck` and `build` do.

AGENTS.md L24: "GitHub Actions (`.github/workflows/ci.yml`) checks every push to `main`; still run `pnpm typecheck`, `pnpm test` and `pnpm lint` before pushing a code change. `pnpm test` skips `*.int.test.ts`, which `pnpm test:int` runs against the database in `DATABASE_URL`." L26: "CI's `build` job installs from a clean checkout with the frozen lockfile and builds on every push, outside the pre-push checks. Judge a build by its exit code: it logs errors while collecting page data and still exits 0."

## Verification

**Commands:**
- `pnpm typecheck`: exit 0.
- `pnpm test`: exit 0, the unit files only.
- `pnpm test:coverage`: exit 0, every threshold met.
- `pnpm lint --max-warnings 5`: exit 0, the five accepted warnings.
- `pnpm test:int` with `DATABASE_URL` pointing at the throwaway container: exit 0, one test.
- In a fresh `git clone -c core.longpaths=true` under a short scratch folder: `pnpm install --frozen-lockfile --store-dir <scratch>/pnpm-store`, then `pnpm build`: each exit 0.
- `gitleaks dir --redact` and `gitleaks git --redact` on that clone: no leaks.
