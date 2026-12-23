# cuatro-finance

<!-- bmad:context -->
<!-- Verified 2026-12-01 against d4782b1. Managed by bmad-project-context; edits inside this block are replaced on refresh. Keep anything you want preserved outside the markers. -->

Personal finance app for Colombia. One owner, public repository. Next.js 16 (App Router), React 19, TypeScript, Prisma 7 on PostgreSQL, pnpm. Work is planned with BMAD under `_bmad-output/` and built one story at a time with `bmad-build`.

## Policy

- One branch, `main`. When a change is done and verified, commit it on `main` and push it to `origin main`. No feature branches and no pull requests (owner decision, 2026-11-26).
- The repository is public: the Privacy and Security rules below govern every committed file, including specs, triage logs, `deferred-work.md` entries, and commit subjects.
- Privacy: describe the owner's accounts by type (for example "a credit card with cuotas"), never by institution, account number, balance, or any personal amount, and ask the owner before writing an institution name. The same applies to the owner's income (salary type included), pay schedule, employer, tax position, and holdings: no figures, names, or threshold status.
- Tests, fixtures, seeds, journeys, and examples are fictional: a made-up protagonist with made-up numbers.
- Security: write a security requirement only as the required behavior and its PRD id, never what the shipped code lacks, how anything could be exploited, or where a weakness lives (no file path, line number, port, or credential tied to one), even for a gap the change fixes. Naming where a required control lives in the target design is fine. The response recorded for an open advisory (NFR-6) never appears in a committed file.
- Never stage, quote, or paraphrase in a committed file `_bmad-output/planning-artifacts/research/reentry-assessment-2026-11-25.md` or the architecture workspace's `reviews/review-security.md`. Both stay excluded in `.git/info/exclude`, and no subagent reads either.

## Where things are

- Plan, in `_bmad-output/planning-artifacts/`: `epics.md`; the PRD in `prds/prd-cuatro-finance-2026-11-26/` (`prd.md`, `addendum.md`); UX in `ux-designs/ux-cuatro-finance-2026-11-27/` (`DESIGN.md`, `EXPERIENCE.md`); architecture in `architecture/architecture-cuatro-finance-2026-11-28/ARCHITECTURE-SPINE.md`.
- Build state, in `_bmad-output/implementation-artifacts/`: `sprint-status.yaml`, the story specs, and `deferred-work.md`.

## Running and verifying

- GitHub Actions (`.github/workflows/ci.yml`) checks every push to `main`; still run its gates before pushing a code change: `pnpm typecheck`, `pnpm test:coverage` and `pnpm lint --max-warnings 2`. `pnpm test` and `pnpm test:coverage` skip `*.int.test.ts`, which `pnpm test:int` runs against the database in `DATABASE_URL` after `pnpm exec prisma migrate deploy` there. That database must be a throwaway one, such as a `docker run --rm` Postgres container: the int tests write rows, and they refuse a database that holds an owner.
- `pnpm lint` exits 0 on warnings, but NFR-10 allows none beyond those the owner accepted (listed in `deferred-work.md`): treat any new warning as a failure.
- CI's `build` job installs from a clean checkout with the frozen lockfile and builds on every push, outside the pre-push checks. Judge a build by its exit code: it logs errors while collecting page data and still exits 0.
- A story is done only once its push's CI run passes: find the run with `gh run list --branch main --limit 1` and wait on it with `gh run watch <id> --exit-status`. If a run fails, fix `main` with a new commit.
- An epic is done only once its retrospective has run: when its last story is done, run `bmad-retrospective` for it before marking the epic `done` in `sprint-status.yaml` or starting the next epic. Never skip one, even where the file marks it `optional`.

## Conventions that differ from defaults

- New and changed code follows the story's spec and `ARCHITECTURE-SPINE.md` (AD-1 to AD-34), never the shape of the shipped code around it: that code predates the plan, so matching it is the wrong default here.
- Check money math against fixtures computed outside the code (NFR-10), never against the code's own output.
- In `sprint-status.yaml`, keep notes in a custom top-level block such as `owner_tasks`, never inside `development_status`: the sprint-planning script rewrites that map on every refresh and drops comments inside it. A repair with `--fresh` rebuilds the file carrying over only `action_items`, so restore `owner_tasks` from git after one.

## Known pitfalls

- Review, reconcile, triage, and verification files and `deferred-work.md` entries leak weakness details more often than specs do: sweep every one against the Security rule before committing. An unfixed gap appears in them only as `pre-existing security finding, tracked privately`, its details appended under a dated heading to the re-entry assessment.
- Never read `epics.md` (380 KB), `prd.md`, `DESIGN.md`, `EXPERIENCE.md`, or `ARCHITECTURE-SPINE.md` whole: grep the heading or id (`### Story 2.1:`, `### AD-13:`, `NFR-10`, `### Resumen`) and read that line range.

<!-- /bmad:context -->

## Private material

- `.private/` is git-excluded and holds the original plan, `.private/finance-guide.docx.md`. Its lines 45 to 57 and 408 to 413 are owner-private: never commit the file, and never quote or paraphrase those lines in any file, commit, or web query. Read it only with the Read tool, using offset and limit inside lines 1 to 44, 58 to 407, and 414 to the end. Never search or script over it. Pass the same rule to every subagent that reads it.
