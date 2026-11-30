# Review: compliance with the owner's writing rules

Lens: the Privacy rule, the Security rule (NFR-6 included), the no-dash and no-emoji rule, and fitness for a public repository. Files checked in full: `ARCHITECTURE-SPINE.md` (546 lines), `.memlog.md` (68 lines), and the four `reconcile-*.md` files in `reviews/`, as of 2026-11-29T16:48. Method: every line read, plus scripted scans for non-ASCII characters, double hyphens, institution names, amounts, income and tax words, security wording, addresses, domains, and secrets.

## Verdicts

- **Privacy (a): pass.** No file names an institution that holds the owner's accounts, an account number, a balance, a personal amount, income, a pay schedule, an employer, a tax position, or a holding; every example is generic or the PRD's fictional journey.
- **Security (b): breach.** One memlog line describes another live system of the owner in terms the rule keeps out (H-1), and two AD-5 lines need rewording (M-1); no NFR-6 advisory response appears anywhere.
- **No dash, no emoji (c): pass.** There is no em dash, en dash, or emoji, and every double hyphen is a mermaid arrow, a table rule, a front matter marker, or a CSS custom property.
- **Public repository fitness (d): breach.** The same memlog line (H-1) records version, layout, and billing facts about the owner's live estate host; every other address, domain, port, and id is a public fact about a third party.

## Findings

### Critical

None.

### High

**H-1.** `.memlog.md` line 17, the (constraint) line on ecosystem precedent: the parenthetical after "one estate VPS", and every clause from "one estate PostgreSQL" up to the sentence that begins "The target topology".
- Rules: Security ("where a weakness lives", which covers anything, not only this app's code) and (d).
- Why: the line records the current operational state of another live system of the owner, beyond what the decision at line 22 needed. Once committed, it stays in history, since no later memlog line can retract it.
- Fix: the memlog script cannot edit or remove a line, so the owner decides on a hand edit before the first commit (the file is untracked, so no history holds it yet). A replacement that keeps the precedent line 22 relies on: "Ecosystem precedent read from cuatro-portfolio ops records (2026-11-28): one shared estate VPS behind the estate's Cloudflare zone, one shared PostgreSQL and one backup path for every consumer, builds in GitHub Actions pushed to GHCR. The target topology drew finance on the estate VPS, but it was never placed."

### Medium

**M-1.** `ARCHITECTURE-SPINE.md` AD-5: reword the Prevents clause and the Rule's second sentence as below.
- Rule: Security.
- Fix: line 112, change the clause to "a second API beside the tools, with its own rules"; line 113, change the sentence to "The old JSON API retires with the old screens."

### Low

**L-1.** `ARCHITECTURE-SPINE.md` line 178 (AD-16 Prevents), the final clause after "attempt counts".
- Rule: Security (a requirement is written only as the required behavior and its PRD id; FR-64 states only the required behavior).
- Fix: end the clause at "attempt counts kept other than FR-64 requires". The Rule at line 179 already states the required behavior and the trusted source (FR-64).

## Checked, no finding

- NFR-6: spine lines 233, 260, and 289 and memlog lines 48, 63, and 66 describe the mechanism (the git-excluded record, `CONNECTION_ENABLED`, the deploy check, the fix exclusion). None of them gives an advisory id, a response, or the record's path. AD-32's advisory id in a commit records a fix, not a response to an open advisory.
- Security requirements are written as required behavior with their PRD ids, naming where the control lives in the target design (`lib/crypto`, `proxy.ts`, the guard, `runWrite`, the provisioning command), and the wording matches the PRD's own (FR-7 against PRD line 318, for example).
- Public third-party facts: Anthropic's published outbound IPv4 ranges and port 443 (memlog 16), the Claude client metadata URLs and loopback redirects (spine 179, memlog 15), the TRM dataset id on the national open data portal (spine 369, memlog 60), the central bank named only as a data source (memlog 60), and package and image versions. The Stack's "today" versions match the public lockfile, so they add nothing.
- Service providers (Backblaze B2, Cloudflare R2, Tunnel and Access, Resend, UptimeRobot, CoinGecko, GHCR) are chosen for the app and never tied to the owner's financial accounts. The password manager, the GHCR namespace, the hostname, the sending domain, the VPS provider, and the monitor are never named.
- Owner-related wording that stays by type or without a figure: "a UVR mortgage" (spine 524), "the formats the owner's git-excluded note names" (spine 525), "a new recurring charge the owner accepted" (memlog 22), the payment card note at memlog 44, and the "my card" example taken from the PRD's fictional journey (spine 119, reconcile-prd-part-1 line 22).
- Dashes: the only non-ASCII characters are Spanish letters, section signs, and one arrow in the spine's capability map heading (line 485), which is not a dash. No file holds a spaced single hyphen used as a dash.
- The private material: memlog line 8 and reconcile-memlog-code-contract line 5 only say that the assessment and `.private/` were not read. Nothing quotes or paraphrases them.
