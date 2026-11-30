# Reviewer gate: operations and recovery

Verdict: not ready under this lens. The app's own failures reach the owner well, but three gaps break the promise of an owner away for weeks: scheduled workflows stop after 60 quiet days, nothing the host does on its own reaches an alert path, and the only off-server decryption key and the 4-hour restore are never proven. Seven high findings also need a spine change before the epics step.

Read: the whole spine (546 lines) and its memlog; `prd.md` FR-6, FR-15, FR-16, FR-17, FR-48, FR-63, NFR-6, NFR-11, NFR-12, NFR-13, A-12, A-13; `addendum.md` sections 3.1, 3.2, 3.5, 3.8, 3.9. No ruling is reopened: the own VPS, Tunnel and Access, B2 with Object Lock and the check identity, the pull-based deploy, and UptimeRobot on `/health` all stand. Every change below works inside them.

Public facts checked on the web on 2026-11-29: GitHub disables scheduled workflows in a public repository after 60 days without repository activity. Cloudflare supports each `cloudflared` release for one year. GitHub documents a first-published container package as private. better-auth (1.6 and later) rotates its secret through a versioned `BETTER_AUTH_SECRETS` list. B2's Caps and Alerts email at 75 and 100 percent of a cap, and its free daily list (class C) transactions are limited. Prisma keeps a failed migration record that refuses later deploys until it is resolved. Ubuntu's `docker.io` package ships through noble-security, and unattended-upgrades covers only archive origins by default. Not confirmed: whether UptimeRobot's free plan repeats notifications or offers maintenance windows. This review assumes it notifies on a change of state only.

## Scenarios

| Scenario | Covered by | Alert path | Gap |
| --- | --- | --- | --- |
| Host lost; restore on a new VPS within 4 hours from the off-server copy and the restore set | AD-29 (copy, restore set, runbook), AD-26, AD-19 | UptimeRobot emails within 5 minutes once `/health` stops answering | The restore set covers reading the data, not bringing the app back (OPS-H5). The recovery identity, the stored secrets, and the 4-hour runbook are never exercised (OPS-C3). The pull credential is unnamed (OPS-M6). The manifest dies with the database (OPS-M3). How the host gets `ops/` is unstated (OPS-M14) |
| Database corrupted | Physical damage: `pg_dump` fails and AD-29's backup alert fires. Damage that dumps cleanly: only AD-7's audit and undo | Backup failure: an FR-48 email from the worker, plus `/health` after 26 hours | The runbook has no in-place restore and no way to choose an older copy, and clean-dumping damage passes every restore check (OPS-M15) |
| Bad deploy and its rollback, including a migration that cannot be rolled back | AD-28 steps 3 to 5, expand-first | None: the outcome stays on the host (OPS-C2) | A rolled-back digest is retried every 5 minutes (OPS-H1). The wait reads the full `/health` (OPS-H3). A failed or irreversible migration has no exit, and the gated copy can be a day old (OPS-H7) |
| Worker stopped | AD-15 job state, AD-31 (`/health` fails when a job in use misses twice its interval; the outbox drain runs every minute) | UptimeRobot within minutes, without Resend | Covered. Masked if `/health` is already failing for another reason (OPS-H2) |
| Email provider failing | AD-31 (Resend), AD-15 retries, failed sends shown in the app | In the app only | An alert that never leaves fails nothing the monitor reads (OPS-H4). The daily quota is unguarded (OPS-M1) |
| Tunnel or Cloudflare down | AD-19, with the provider console as the fallback | UptimeRobot (its checks pass through Cloudflare) | The `cloudflared` pin ages, and its monthly re-pull fetches nothing (OPS-M12). The SSH path contradicts AD-26's topology (OPS-M13) |
| Backup storage refusing writes, or the free tier full | AD-29 backup failure alert, `/health` after 26 hours | FR-48 email plus UptimeRobot | Under compliance lock a full bucket cannot be freed for up to 30 days, and nothing forecasts the size (OPS-M2). A failing backup reruns every minute (OPS-H6). "Verified" is undefined (OPS-M4) |
| Monthly rebuild failing the NFR-6 gate while the owner is away | AD-28 step 2, AD-32 | None: the refusal happens on the host, and CI stays green (OPS-C2) | The rebuild workflow itself is disabled after 60 quiet days (OPS-C1). Where the audit runs, how it fails, and what a passed revisit date does are all unstated (OPS-M11) |
| High advisory in a base image | AD-32 weekly Trivy scan, which triggers the rebuild | The scan run's failure email from GitHub | Disabled after 60 quiet days (OPS-C1). The host's refusal is silent (OPS-C2). The rebuild repeats on findings a rebuild cannot fix (OPS-M10). Engine updates depend on the install source (OPS-L3) |
| Credential and key expiry or rotation: tunnel token, B2 key, age identities, the better-auth secret | AD-30 env files, AD-29 restore set | None | No credential records whether or when it expires, and none has a rotation procedure. A rotation must keep the previous value for 30 days (OPS-M5). The registry pull credential is unnamed (OPS-M6) |
| Disk full and log growth | AD-31, through Docker's local log driver with rotation | None until writes or the backup fail | Old images are never pruned. `scratch-db` leaves anonymous volumes behind. A dump file can sit on disk unencrypted. Nothing checks free space (OPS-M8, OPS-C2) |
| Time drift | AD-8 (one date module) | None | No clock check, although TOTP, sessions, token lifetimes, and job periods all read the host clock (OPS-M9, OPS-C2) |
| Owner returns after two months (NFR-13) | AD-17 (grants lapse, then the owner reconnects), FR-29 imports in date order, the review queue | Not needed if the paths above hold | Scheduled workflows are disabled near day 60 (OPS-C1). There is no return runbook (OPS-M7). Revisit dates that passed have no effect (OPS-M11) |

## Runbooks, drills, and records

The spine names three runbooks (restore, TOTP recovery, deploy), `ops/drill-log.md` (FR-63 dates and results), `ops/release-record.md`, the job state table (backup runs, manifests, restore checks), and the git-excluded advisory record on the host. Two of them can be acted on as they stand. The FR-63 drill is recorded, gated by AD-28, and checked yearly by AD-32. The restore check lives in job state and the deploy gate reads it. The rest falls short:

- The drill log records nothing for the restore set or the 4-hour restore (OPS-C3).
- The deploy keeps no record of its outcomes (OPS-C2, OPS-H1).
- Most of the procedures an owner acting alone needs are missing (OPS-M7).
- No list says which credentials expire (OPS-M5).

## Cost envelope (NFR-12)

The envelope holds. It is one VPS (the charge the owner accepted) plus free tiers: Cloudflare Zero Trust Free, B2's free 10 GB, Resend free, UptimeRobot free (the extra monitors OPS-H2 asks for stay on that plan), GitHub Actions for a public repository, CoinGecko's Demo plan, and Healthchecks.io's free plan if OPS-L1 is taken. Three conditions keep it free:

- The package is public (OPS-M6).
- B2's caps sit at the free amounts in case a card is ever on the account (OPS-M2).
- A failing job backs off, so it never spends a free allowance (OPS-H6).

No finding below needs a paid tier.

## Findings

### Critical

**OPS-C1** (AD-32; AD-28's unattended rebuilds; NFR-13)
- Gap: The monthly rebuild, the weekly Trivy scan, and the yearly drill-log check are all scheduled GitHub workflows. GitHub disables scheduled workflows in a public repository after 60 days without repository activity, and moving a tag in GHCR is not repository activity. A two-month absence, which is NFR-13's own case, therefore stops every base rebuild and every advisory scan. A disabled workflow runs nothing, so it fails nothing and sends no failure email, and nothing on the host notices.
- Change: Add to AD-32: on each run, every scheduled workflow re-enables itself and the other scheduled workflows through the Actions API with its own token (`actions: write`), which resets the inactivity counter without a commit. The CI story confirms the reset on a test schedule. The image-age bound in OPS-C2 is the host-side backstop if the workflows stop for any reason.

**OPS-C2** (AD-28, AD-31, AD-32)
- Gap: Nothing the host does on its own reaches an alert path. `ops/deploy.sh` runs from a systemd timer outside the worker. A refused NFR-6 gate, a refused migration gate, a failed pull, a rollback, or a stopped timer writes nothing that job state, `/health`, or CI can see, and CI is green once it has moved the tag. The host's own upkeep is just as invisible: an unattended upgrade that keeps failing, a reboot pending for days, free disk, clock sync. The monthly rebuild can be refused every month while the owner is away, and NFR-13's "rebuilt at least monthly" fails without anyone seeing it.
- Change: On every run, the timer's script writes one small root-owned status file that holds no secret. It records:
  - the last deploy outcome (applied, refused, or rolled back, with the step and a code);
  - the running image's build date (from a label CI sets);
  - the age of the last successful unattended-upgrades run;
  - how long a reboot has been pending;
  - free space on the Docker data volume;
  - the clock's sync flag.

  The file is mounted read-only into `worker`, whose hourly self-check records it in job state. `/health` fails (its host part, OPS-H2) when any of these holds:
  - the file is older than 15 minutes;
  - the last deploy was refused or rolled back;
  - the running image was built more than 35 days ago;
  - no upgrade run has succeeded in 3 days;
  - a reboot has been pending for more than 7 days;
  - free disk is below 20 percent;
  - the clock is not synchronized.

  The build-age bound alone catches a stopped timer, a lapsed pull credential, disabled workflows (OPS-C1), and a gate that refuses every rebuild.

**OPS-C3** (AD-29)
- Gap: The only key that can read the off-server copy once the host is gone is the recovery identity in the password manager, and it is never used. The monthly and manual checks decrypt with the check identity and read a TOTP secret with the live auth secret on the host. Nothing proves three things:
  - that the stored recovery identity matches the recipient the copies are sealed to;
  - that the stored auth secret and field key equal the host's (a rotation on the host that never reached the password manager leaves every copy's TOTP secrets and encrypted fields unreadable after a host loss);
  - that the runbook brings a fresh VPS back within FR-15's 4 hours.

  The drill log records FR-63 only.
- Change: Add two recorded checks to `ops/drill-log.md`, each with a date and a result (the drill also records its duration). Both are required before launch and at least yearly, and AD-32's yearly drill-log workflow fails when either is overdue.
  1. A restore-set check on the owner's machine that moves no data. `age-keygen -y` on the stored recovery identity prints the recipient the worker seals to. A host command prints a short sha256 prefix of the auth secret and of the field key, and each matches the same prefix of the stored copy.
  2. A host-loss drill. The restore runbook runs end to end on a throwaway VPS or on the local drill stack, with a fictional ledger and its own fictional restore set, from a bare OS to a signed-in owner, timed against the 4 hours.

### High

**OPS-H1** (AD-28)
- Gap: The timer deploys "on a change" of the `production` tag, but AD-28 never says what the tag is compared with. If the script compares it with the running digest, a rollback leaves the tag naming the failed digest. Every 5 minutes after that, the host pulls the same digest, migrates, restarts `app` and `worker`, fails the wait, and rolls back again, for as long as the owner is away, and the monitor alerts on each check that lands during a restart. A refused gate repeats the same way.
- Change: The script records each digest it attempted with its outcome (the same record as OPS-C2), and acts only when the tag names a digest it has not attempted. It retries a refused or rolled-back digest only after the owner moves the tag or clears the record with a documented host command.

**OPS-H2** (AD-31)
- Gap: `/health` is a single pass or fail, and UptimeRobot notifies when a monitor changes state. Any standing failure holds the monitor down, for example a rate or price source that is down for two days (a job in use past twice its interval). A second, worse failure in that time then sends no new email: backups going stale, the restore check failing, the worker stopping, the host being lost. An owner who read the first email as "the rate source again" never hears of the second.
- Change: `/health` takes an optional part selector and answers each part on its own:
  - reach: the app and the database;
  - backup: backup and restore check ages and verification;
  - jobs: job freshness and sends;
  - host: OPS-C2's status file.

  With no selector, `/health` stays the aggregate NFR-11 names. Each part gets its own free-plan keyword monitor on the same Bypass path, so a standing failure in one part never hides a new one in another. Every part returns a status only.

**OPS-H3** (AD-28)
- Gap: Step 5 waits for `/health`, which also fails on job freshness and backup ages that no new image can fix. While such a failure stands (a source down, B2 refusing writes), every deploy fails its wait and rolls back. That includes the unattended monthly and advisory rebuilds, so base patches stop for as long as the unrelated failure lasts.
- Change: The deploy waits on a readiness part of its own: the new `app` answers, the database is reachable at the migration the image expects, and the new `worker`'s runner heartbeat is fresh. The wait reads that part through the public hostname, which also proves the tunnel (OPS-M12), and never reads job, send, or backup freshness.

**OPS-H4** (AD-15, AD-31)
- Gap: Alert email depends on one provider through one worker path. If Resend refuses or the sending domain's records break, no alert leaves, and the spine shows a failed send only in the app, which an owner who is away does not open. AD-29's backup ages reach the monitor without email, but a payment due, new connected client, or write limit alert has no second path. The spine also never says whether an outbox row that cannot be delivered counts as a failure of the drain job.
- Change: An outbox row still unsent past its FR-48 bound (5 minutes for a new connected client, 1 hour for a scheduled alert) fails the drain job and the jobs part of `/health`. UptimeRobot, which does not depend on Resend, then carries the signal.

**OPS-H5** (AD-29, AD-30)
- Gap: AD-29's restore set holds what a restored database needs to be read: the recovery identity, the auth secret, and the field key. Bringing the app back on a new VPS needs more, and the env files that held it went with the host:
  - a read credential for the bucket (the worker's key is gone);
  - the tunnel token, or the step that mints a new one;
  - a new storage key and check identity for the new worker (whose public key then replaces the old recipient);
  - the Resend key;
  - the admin SSH key;
  - the registry pull, if the package is private (OPS-M6).

  The claim that the runbook "needs only that set and the off-server copy" holds only if each of these is either in the set or minted from a named console.
- Change: AD-29 lists every variable of every per-service env file by name and marks it either held (in the password manager, apart from the TOTP seed and backup codes) or minted on restore (with the service console that mints it). Held, at least: the recovery identity, the auth secret list, the field key list, and the tunnel token. The recovery recipient's public key is committed in `ops/`, so a new host seals to it without reading the set. `.env.example` (AD-30) carries the same held or minted mark for each variable.

**OPS-H6** (AD-15)
- Gap: Every minute, the runner starts each job whose current period has no success, so a failing job reruns up to 1.440 times a day. A price fetch that fails at its source spends CoinGecko's Demo allowance (10.000 calls a month) within days, which leaves prices stale for the rest of the month after the source recovers. A failing backup redoes a full dump and upload every minute. Failing list calls spend B2's free daily transactions, and then the hourly age check fails as well.
- Change: After a failed run, a job waits before its next attempt. The wait starts at 1 minute, doubles to at most 1 hour within the period, and resets on a success. It derives from the consecutive failure count that job state already holds. The outbox drain keeps its one-minute cadence.

**OPS-H7** (AD-28)
- Gap: Step 3 gates auth and money migrations on a restore check of "the newest backup taken after the previous migration", which can be up to a day old, and step 5 rolls back only the image. This leaves three problems:
  - A migration that fails partway leaves Prisma's failed-migration record, which refuses every later deploy, the unattended rebuilds included, until someone resolves it by hand.
  - The image rollback cannot undo a migration that rewrites data.
  - Restoring the gated copy loses up to a day of writes, Claude's included.
- Change: Before any migration step, the deploy runs the backup job on demand and waits for its verified upload (OPS-M4), so a restore from that copy loses nothing. A failed migration stops the deploy with the previous digest still serving (expand-first keeps it compatible) and records the outcome (OPS-C2). The rollback runbook names both exits: fix forward and then resolve the failed record, or restore the pre-migration copy. A migration that rewrites values either carries its own down step or is gated like an auth or money migration.

### Medium

**OPS-M1** (AD-15, AD-31)
- Gap: Resend's free tier sends 100 emails a day. Natural keys stop duplicates, but a day with many distinct always-on alerts can spend the day's quota before a backup or restore alert is raised, and that alert then fails to send.
- Change: Coalesce emails to at most one per alert type per hour, each carrying a count. Every alert still lands in the alert list. A send refused for quota counts as a failed send under OPS-H4.

**OPS-M2** (AD-29)
- Gap: Under compliance mode no one can delete a copy before its 30 days, the owner included. If the bucket reaches the free 10 GB, or a cap the owner set at the free amount, uploads are refused. Nothing can then be freed for up to a month, short of paid storage outside NFR-12. The spine forecasts no size, and the copies grow with the audit log, which keeps every tool call.
- Change: The manifest records each copy's size. The hourly age check raises the FR-48 alert and fails the backup part of `/health` when 31 times the newest copy's size passes 60 percent of 10 GB. B2's Caps and Alerts are set at the free amounts for storage and for each transaction class, with their emails to the owner on, so no charge can accrue if a card is ever on the account.

**OPS-M3** (AD-29)
- Gap: A query beside `pg_dump` reads the manifest's row counts and balances, while `pg_dump` reads its own snapshot. A write between the two (an outbox row, the audit call of a read tool, a Claude write) makes the monthly check fail on a sound copy, and makes a real mismatch look like the same noise. The manifest also lives in the database, so after a host loss nothing outside the restored database can check it.
- Change: The backup opens one repeatable-read transaction, computes the manifest inside it, exports its snapshot, and runs `pg_dump` on that snapshot (its `--snapshot` option). The manifest is sealed with age to the same two recipients and uploaded beside the copy, so the restore runbook can check a new host's restore against it.

**OPS-M4** (AD-29)
- Gap: The rule "no verified backup in 26 hours" never defines verified, so a story could count any finished upload call. The design must also check that each copy carries its compliance lock, so a copy without it counts as no backup and raises the alert.
- Change: A copy is verified when its size and the checksum B2 reports equal the local values, and B2 reports compliance-mode retention of at least 29 days on it. Anything less counts as no backup. The worker's key gains the capability to read file retention, never to write it.

**OPS-M5** (AD-30)
- Gap: No credential in AD-30 has a recorded expiry or a rotation procedure. Some can expire depending on how they are minted (a B2 key created with a duration, a registry token if the package stays private), and none has written rotation steps. Rotating the auth secret or the field key without keeping the old value makes the locked copies, up to 30 days old, unreadable, and so does replacing the recovery identity. better-auth rotates its secret without loss through the versioned `BETTER_AUTH_SECRETS` list (from 1.6, so the Stack's 1.7.28 has it). Whether the two-factor plugin's stored secrets use that envelope is not confirmed.
- Change: Add a credential table in `ops/`, listing for each credential its service, whether and when it expires ("never" being the preferred way to mint it), and its rotation steps. Rotation rules:
  - The auth secret and the field key become versioned lists. A rotated-out value stays in the list and in the restore set for 30 days.
  - A replaced recovery identity stays held for 30 days after the last copy sealed to it.

  The U2 story confirms the two-factor plugin reads through the versioned list, or names FR-63's recovery as the rotation path. The yearly restore-set check (OPS-C3) reads the expiry column.

**OPS-M6** (AD-26, AD-28; NFR-12)
- Gap: GitHub documents a first-published container package as private. If `cuatro-finance` stays private, the host needs a GitHub token to poll and pull, and the spine never names one. That token can lapse and stop every deploy and rebuild, and it is not in the restore set.
- Change: The first CI story makes the package public (AD-26 already keeps every secret out of the image), so the host and any restored host pull anonymously, and the release record notes it. A public package also keeps registry use free under GitHub's terms.

**OPS-M7** (Consistency Conventions, Documentation row; AD-28, AD-29)
- Gap: The spine names three runbooks: restore, TOTP recovery, and deploy. An owner acting alone, possibly from a phone and the provider console, also needs:
  - rollback and failed migration (OPS-H7);
  - rebuilding the host from a bare VPS: provisioning, hardening, the container engine, the timer, the tunnel;
  - taking the AI connection offline (FR-50): set `CONNECTION_ENABLED` off, restart, confirm `/mcp` answers unavailable;
  - credential rotation (OPS-M5);
  - disk full (OPS-M8);
  - console access while the tunnel is down;
  - returning after an absence (NFR-13): read Estado del sistema and the host part, check deploy outcomes and the drill log, review the advisory record's revisit dates on the host, reconnect lapsed grants, and import missed statements in date order.
- Change: The Documentation row lists these runbooks in `ops/`. Each is a numbered list of commands, with the expected result of each step. The host-loss drill (OPS-C3) exercises the restore and rebuild runbooks.

**OPS-M8** (AD-26, AD-28, AD-29, AD-31)
- Gap: Only container logs are bounded.
  - Every deploy and monthly rebuild leaves the previous image on disk.
  - `scratch-db` without a named volume still gets an anonymous one each time it is recreated, because the `postgres` image declares its data directory a volume. Each monthly check can therefore leave a full restored ledger on disk.
  - A dump written to a file before encryption stays on disk unencrypted for as long as the file exists.

  Nothing checks free space.
- Change:
  - The deploy prunes every image except the running and previous digests.
  - `scratch-db`'s data directory is a tmpfs sized above the database, and the check drops the restored database when it ends.
  - The backup streams `pg_dump` into age and the upload, writing no unencrypted file to disk.
  - Free space joins OPS-C2's status file.

**OPS-M9** (AD-8, AD-31)
- Gap: TOTP codes, the 30-minute idle window, the 24-hour cap, 1-hour access tokens, grant lapses, and every job period read the host clock, and nothing checks it. If the host's time sync stops, the clock drifts until TOTP sign-in fails, and nothing alerts.
- Change: Besides the sync flag in OPS-C2's status file, the hourly self-check compares the `Date` header on the public URL's answer with the worker's clock, and fails the host part of `/health` when they differ by more than 30 seconds. This check does not rely on the host's own report.

**OPS-M10** (AD-32)
- Gap: The weekly scan triggers the rebuild on "a fixable advisory at high or above" in any of the three images. A rebuild of the same commit cannot fix a finding in the app's own npm packages (the lockfile does not change) or one the upstream base has not yet republished, and the `postgres` and `cloudflared` images often carry findings their maintainers fix late. Each such finding would trigger a weekly rebuild that changes nothing, and the spine does not say whether the run then fails and emails.
- Change: Only findings in distribution packages trigger the rebuild. A finding in the app's language packages fails the run at once and emails the owner for NFR-6 triage. The Dockerfile applies the distribution's security updates while building, so a rebuild picks up a fix before the official base refreshes. A finding still present after its rebuild fails the next run, and that failure is the owner's email.

**OPS-M11** (AD-28 step 2; NFR-6)
- Gap: The host "builds nothing", yet step 2 runs the package manager's audit. The spine does not say what runs it, or what happens when the registry's audit service is unreachable. A response record's revisit date (NFR-6) can also pass while the owner is away, and the spine gives a passed date no effect.
- Change: The audit runs inside the pulled image, against that image's lockfile, with the package manager through corepack (which Node 24 still ships). An unreachable audit service refuses the deploy and records the outcome (OPS-C2). A passed revisit date fails the host part of `/health`, which names nothing, but does not refuse a rebuild of the same commit, since that adds no advisory.

**OPS-M12** (AD-28, AD-32, Stack)
- Gap: The Stack pins `cloudflared` 2026.11.2, AD-32 forbids floating tags, and AD-28's monthly upkeep re-pulls an exact tag, which fetches nothing new. Cloudflare supports each release for one year and may ship changes that break older ones, so the one inbound path, which is also the admin SSH path, ages toward that limit unattended. A story that reads the re-pull as a floating tag would instead get an untested connector every month, and a local health wait would not see it fail.
- Change: Keep the exact pin. The owner bumps it in a reviewed commit at least every six months, and the monthly rebuild workflow fails when the pinned release is more than nine months old. Every deploy and upkeep wait reads readiness through the public hostname (OPS-H3), so a connector that cannot carry traffic is rolled back.

**OPS-M13** (AD-19, AD-26, AD-33 step 8)
- Gap: AD-26 says `cloudflared` reaches only `app`, but AD-19 and AD-33 run admin SSH through the tunnel, which needs the connector to reach the host's SSH service. One of the two statements is wrong, and the network story and the SSH story would each build against a different one. SSH also drops whenever the upkeep restarts the connector.
- Change: State the one exception in AD-26: `cloudflared` reaches `app` and the host's SSH port on the Docker host gateway, and nothing else. AD-19 keeps the provider console as the path while the connector is down.

**OPS-M14** (AD-28)
- Gap: AD-28 runs "the committed `ops/deploy.sh`" and reads "the committed drill log", but the host builds nothing and holds no named checkout. The spine never says how the host gets each release's own deploy script, Compose files, units, and drill log. A host running an old copy deploys a new release through an old gate.
- Change: The image carries `ops/` at a fixed path. The timer's script extracts it from the pulled image by digest, runs that release's deploy script, and reads the drill log from it. Changes to the systemd units are a documented host step in the deploy runbook.

**OPS-M15** (AD-29)
- Gap: The restore runbook is written for a lost host. The spine does not name the case of a corrupted database on a live host: stop `app` and `worker`, restore into `db`, and choose an older copy when the newest already carries the damage. Damage that dumps cleanly passes every restore check, because its manifest comes from the same damaged state, so the 30 locked days are the whole window to notice it and pick a copy.
- Change: The restore runbook covers an in-place restore from a chosen copy among the 30, listed by date. It names the writes after that copy as lost and says how statement imports recover them (FR-29). It runs the deploy gate's restore check before the app restarts.

### Low

**OPS-L1** (Deferred: an external heartbeat monitor; AD-29)
- Gap: Every backup signal the monitor sees is the host's report about itself, so a backup job that records success without a copy landing goes unnoticed. The spine's Deferred list names this exact revisit trigger.
- Change: Take the revisit now. The worker pings a free heartbeat check only after a verified upload (OPS-M4), with a 26-hour grace; Healthchecks.io's free plan emails on a missed ping. It is one HTTP call, inside NFR-12.

**OPS-L2** (AD-26)
- Gap: `worker` shares one private network with `db` and `scratch-db`. If a story makes that network internal, as the private databases suggest, the worker loses its route out to B2, Resend, the rate sources, and the public URL its self-check calls.
- Change: State that `db` and `scratch-db` sit on an internal network and that `worker` also joins one with outbound access, as `app` does.

**OPS-L3** (AD-32)
- Gap: Unattended upgrades cover the Ubuntu archive by default. A container engine installed from Docker's own repository is not covered unless its origin is added, so the engine and its runtime would go unpatched while the owner is away.
- Change: Name the engine source: Ubuntu's `docker.io` and `docker-compose-v2` packages, which the default security origin covers, or Docker's repository added to the allowed origins.

**OPS-L4** (AD-28, AD-31, AD-32)
- Gap: The monitor alerts on the first failed check (the accepted deviation from NFR-11). The nightly reboot window, the monthly rebuild, advisory rebuilds, and the image re-pulls each send a down email and an up email whenever a check lands during the restart. An owner who learns to ignore those emails also ignores a real one.
- Change: Run every planned restart in one nightly slot after the daily backup, and keep `app` down for less than one check interval during a deploy. The release record notes the slot.

**OPS-L5** (AD-26, AD-32)
- Gap: The 4 GB floor carries `app`, `worker`, `db`, and `cloudflared`, plus, during the monthly check, a second Postgres holding a full restore. With no limits set, memory pressure lands wherever the kernel chooses, `db` included.
- Change: Set a memory limit per service in the Compose file, with `scratch-db` the first to give way, and add a swap file on the host.
