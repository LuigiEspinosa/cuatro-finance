# Review: currency of the named technologies

Verdict: every Stack version the run bound exists and matches the registry or the vendor on 2026-11-29, and every "today" version matches `package.json` and `pnpm-lock.yaml`, but three committed choices do not fit as written (better-auth's default token endpoint methods against the two-URL client allowlist, Debian 12 bases that left regular security support in July, and a cloudflared pin with no update path), and several tools the ADs lean on have no Stack row or memlog check. Counts: 0 critical, 3 high, 6 medium, 12 low.

Lens: currency verifier. Inputs read: `ARCHITECTURE-SPINE.md` (all 546 lines), `.memlog.md` (all 68 lines), `package.json`, `pnpm-lock.yaml` (importer block), `pnpm-workspace.yaml`. Checked on the web on 2026-11-29: the npm registry (versions, publish dates, peers, engines), published package files on jsdelivr (`@modelcontextprotocol/server` 2.4.0, `@better-auth/cimd` 1.7.28, `@better-auth/mcp` 1.7.28, `@better-auth/oauth-provider` 1.7.28, `date-holidays` 3.39.2), vendor documentation, GitHub release APIs, Docker Hub tag APIs, sources.debian.org, endoflife.date, webstatus.dev, and the two live Claude client metadata documents. Not read by rule: the re-entry assessment and anything under `.private/`.

## Lockfile against the Stack's "today" values

| Stack row | Stack says today | `package.json` | Lockfile | Status |
| --- | --- | --- | --- | --- |
| Next.js, eslint-config-next | 16.4.5 | 16.4.5 exact | 16.4.5 | matches |
| React, react-dom | 19.2.3 | 19.2.3 exact | 19.2.3 | matches |
| Prisma, @prisma/client, @prisma/adapter-pg | 7.6.0 | ^7.4.2 | 7.6.0 | matches |
| pg | 8.20.0 as locked | ^8.20.0 | 8.20.0 | matches |
| better-auth | 1.5.6 | ^1.5.4 | 1.5.6 | matches |
| zod | 4.3.6 | ^4.3.6 | 4.3.6 | matches |
| decimal.js | 10.6.0 | ^10.6.0 | 10.6.0 | matches |
| Tailwind CSS, @tailwindcss/postcss | 4.2.2 as locked | ^4 | 4.2.2 | matches |
| qrcode.react | 4.2.0 | ^4.2.0 | 4.2.0 | matches |
| Vitest, @vitest/coverage-v8 | 4.1.2 | ^4.0.18 | 4.1.2 | matches |
| Vite | 7.3.1 | ^7.3.1 | 7.3.1 | matches |
| ESLint | 9.39.4 | ^9 | 9.39.4 | matches |
| TypeScript | 5.9.3 | ^5 | 5.9.3 | matches |
| @types/node | 24.x after U5 | ^20 | 20.19.37 | matches (U5 pending) |
| pnpm | 10.34.7 | packageManager 10.34.7 | n/a | matches |
| Node.js | 24 | engines 24.x | n/a | matches |
| @playwright/test, @axe-core/playwright, otpauth, date-holidays, @modelcontextprotocol/server, @better-auth/mcp, cimd, oauth-provider | new | absent | absent | new dependencies, checked on the registry below |

`pnpm-workspace.yaml` holds only `allowBuilds` today; AD-32's `minimumReleaseAge` is target state, as the spine says.

## Named technologies

| Technology (where) | Claimed | Confirmed by | Status |
| --- | --- | --- | --- |
| Node.js (Stack, AD-32) | 24.22.3, Maintenance LTS to 2028-04-30 | nodejs.org dist index (24.22.3, 2026-11-10, security release); Release schedule (maintenance 2026-10-20, end 2028-04-30); memlog L14 | confirmed |
| Image `node:24-bookworm-slim` (Stack, AD-32) | pinned base | Docker Hub tag active (2026-11-24); Debian 12 regular support ended 2026-07-11, LTS to 2028-06-30; `node:24-trixie-slim` also active | stale (H2) |
| @types/node (Stack) | 24.x (U5) | registry: newest 24.19.4 (2026-11-25), newest older than 7 days 24.19.2 | unconfirmed in memlog; exists (L8) |
| pnpm (Stack, AD-32) | 10.34.7 | packageManager; registry 2026-10-12; newest 10.x 10.34.9; 12.25.0 latest; pnpm 10 end of life 2027-04-30 | stale (M5) |
| pnpm minimumReleaseAge (AD-32) | 10080 minutes, exact-version excludes | pnpm 10.x docs: setting since 10.16.0, default 0; exact versions in Exclude since 10.19.0; memlog L63 | confirmed |
| TypeScript (Stack) | 5.9.3 | lockfile; registry 5.9.3 is last 5.x; 6.0.3 (2026-04-16) and 7.0.2 exist; typescript-eslint 8.74.0 peers `>=4.8.4 <6.1.0` | confirmed, rationale gap (L2) |
| Next.js, eslint-config-next (Stack, AD-4, AD-5) | 16.4.6 exact | registry latest 16.4.6 (2026-11-09); docs: `middleware` renamed `proxy`, `bodySizeLimit` under `experimental.serverActions`; memlog L10 | confirmed |
| React, react-dom (Stack) | 19.3.1 exact | registry latest 19.3.1 (2026-10-14); next 16.4.6 peers `^19.0.0` | confirmed |
| Prisma, @prisma/client, @prisma/adapter-pg (Stack) | ^7.10.1; npm latest is an 8.0 rc | registry: client and adapter latest 7.10.1 (2026-10-15), prisma latest tag 8.0.0-rc.36; Prisma 7 docs list PostgreSQL 9.6 to 18; memlog L10, L14 | confirmed |
| pg (Stack) | 8.20.0 as locked | lockfile; registry latest 8.23.1 (2026-09-30); adapter-pg 7.10.1 needs `^8.16.3` | confirmed, behind latest (L3) |
| PostgreSQL, image `postgres:18-bookworm` (Stack, AD-26, AD-29) | 18 (18.7 newest); 19 waits for Prisma | postgresql.org versioning: 19.0 on 2026-11-19, 18 current minor 18.7; Docker Hub `18-bookworm`, `18.7-bookworm`, `18-trixie` exist; Prisma 7 tops out at 18 | confirmed; Debian release stale (H2) |
| PostgreSQL 18 client for `pg_dump` (AD-29) | in the worker image | sources.debian.org: bookworm ships postgresql-15, trixie postgresql-17, 18 only in forky and sid | missing from Stack (M3) |
| better-auth, two-factor and JWT plugins (Stack, AD-16) | 1.7.28 or later, adoptable 2026-12-01 | registry 1.7.28 (2026-11-24); 1.7.29 (2026-11-28, adoptable 2026-12-05) is latest; exports `./plugins/jwt`, `./plugins/two-factor`; memlog L11 | confirmed |
| @better-auth/mcp, @better-auth/cimd, @better-auth/oauth-provider (Stack, AD-16) | 1.7.28 or later, lockstep | registry 1.7.28 (2026-11-24) for all three; `mcp` and `cimd` exported; `isMetadataDocumentUrlAllowed` is a cimd option; peers `@better-auth/core` and `better-call ~1.4.5`; oauth-provider default `token_endpoint_auth_methods_supported` includes `private_key_jwt` | confirmed; fit gaps (H1, M1, L5) |
| @modelcontextprotocol/server, `createMcpHandler` (Stack, AD-18) | 2.4.0, stateless, `legacy: 'stateless'` | registry latest 2.4.0 (2026-10-23, Apache-2.0, node >=20, zod ^4.2.0 dependency); dist types: `createMcpHandler` serves 2026-07-28 and falls back to stateless 2025 serving by default, `legacy?: 'stateless' \| 'reject'`; exports `originValidationResponse`, `hostHeaderValidationResponse`; memlog L12 | confirmed |
| MCP protocol revision (AD-18) | 2026-07-28 | modelcontextprotocol.io versioning: current revision 2026-07-28; memlog L12 | confirmed, no Stack row (M6) |
| Claude client metadata URLs (AD-16) | `https://claude.ai/oauth/mcp-oauth-client-metadata`, `https://claude.ai/oauth/claude-code-client-metadata` | both fetched live: `client_name` Claude and Claude Code, redirects `https://claude.ai/api/mcp/auth_callback` and `http://localhost/callback`, `http://127.0.0.1/callback`, `token_endpoint_auth_method: none`; Claude connector auth docs; memlog L15 | confirmed; fit risks (H1, M2) |
| Claude outbound IPv4 ranges (memlog L16; AD-19 binds none) | 160.79.104.0/21, 153.61.208.0/20 | Claude platform IP address page lists exactly these two outbound IPv4 ranges | confirmed, not binding |
| zod (Stack) | 4.6.7 (U3) | registry latest 4.6.7 (2026-10-12); better-auth 1.7.28 and oauth-provider depend on `^4.5.4` | confirmed; sequencing gap (M4) |
| decimal.js (Stack, AD-13) | 10.6.0 | registry latest 10.6.0; lockfile | confirmed |
| date-holidays, CO (Stack, AD-8) | 3.39.2 | registry 3.39.2 (2026-11-14); `data/countries/CO.yaml` present with zone America/Bogota; 3.40.0 and 4.0.0 published 2026-11-29, 4.0.0 needs node >=26; license `ISC AND CC-BY-SA-4.0`; memlog L13 | confirmed (L4) |
| Tailwind CSS, @tailwindcss/postcss (Stack, AD-20) | 4.2.2 locked, 4.3.5 current | lockfile; registry latest 4.3.5 (2026-11-06); memlog L13 | confirmed |
| Cuatro design contract (Stack, AD-20) | 2.0.0 | memlog L8 (portfolio at 124c811); not a web artifact | confirmed by repository record |
| qrcode.react (Stack, AD-21) | 4.2.0 | registry latest 4.2.0; lockfile | confirmed |
| Vitest, @vitest/coverage-v8 (Stack) | 4.1.12 (U3) | registry: both 4.1.12 (2026-10-15), newest 4.x; latest major 5.1.2; memlog L10 names vitest only | confirmed (L12) |
| Vite (Stack) | 7.3.8 (U3) | registry 7.3.8 (2026-11-09), newest 7.x; vitest 4.1.12 accepts vite 6 to 8 | confirmed |
| @playwright/test (Stack, AD-23, AD-27) | 1.65.1 | registry latest 1.65.1 (2026-11-13); memlog L13 | confirmed |
| @axe-core/playwright (Stack, AD-27) | 4.14.0; 4.14.1 adoptable 2026-12-01 | registry 4.14.0 (2026-10-15), 4.14.1 (2026-11-24), MPL-2.0, node >=22.12.0; memlog L63 | confirmed |
| otpauth (Stack, AD-27) | 9.6.0 | registry latest 9.6.0 (2026-11-02); memlog L13 | confirmed |
| ESLint (Stack) | 9.39.4; 10 waits for U7 | lockfile; 9.39.5 (2026-07-10) is newest 9.x; ESLint 9 end of life 2026-08-06; latest 10.16.0 | stale (L1) |
| cloudflared (Stack, AD-19, AD-26, AD-28) | 2026.11.2 | GitHub release and Docker Hub tag 2026.11.2 dated 2026-11-23 (adoptable 2026-11-30 under a 7-day rule); Cloudflare supports versions within one year of the most recent release | confirmed version; no update path (H3) |
| age (Stack, AD-29) | 1.3.2 | GitHub release v1.3.2 (2026-08-29); Debian: bookworm 1.1.1, trixie 1.2.1, 1.3.2 only in forky and sid; memlog L18 | confirmed; install source missing (M3) |
| Trivy (Stack, AD-32) | 0.76.2 | GitHub release v0.76.2 (2026-11-05), Docker Hub `aquasec/trivy:0.76.2`; GHSA-69fq-xp46-6x23 (March 2026: malicious 0.69.4 binary, action tags, later Docker Hub images) | confirmed; no memlog version line (L11) |
| Ubuntu (Stack, AD-32) | 24.04 LTS | endoflife.date: 26.04 LTS released 2026-04-23 (26.04.1 current); memlog L19 | confirmed, older LTS (L7) |
| Cloudflare Tunnel and Access, Zero Trust Free (Stack, AD-19) | free plan, Bypass applications on chosen paths | Cloudflare Access policy docs: Bypass disables Access enforcement for matching paths, evaluated first; Zero Trust Free covers up to 50 users; memlog L19 | confirmed |
| Bot Fight Mode off (AD-19) | cannot exempt a path on the free plan | Cloudflare docs: Bot Fight Mode cannot be bypassed or skipped by WAF custom rules or Page Rules; only Super Bot Fight Mode takes Skip rules | confirmed; adjacent AI policy unchecked (L9) |
| Backblaze B2, Object Lock compliance mode (Stack, AD-29) | free tier, 10 GB | B2 pricing: first 10 GB always free; B2 Object Lock docs: compliance mode cannot be shortened; card-less Object Lock: no official statement found; memlog L18 says unconfirmed | unconfirmed (L10) |
| Cloudflare R2 bucket locks (AD-29 fallback) | fallback only | memlog L18 | no Stack row (L10) |
| Resend (Stack, AD-31) | free tier, 3.000 a month, 100 a day | Resend pricing: Free $0, 3,000 emails a month, 100 a day, 3 domains; memlog L19 | confirmed |
| UptimeRobot (Stack, AD-31) | free plan, 5-minute keyword monitor | UptimeRobot pricing: Free, 50 monitors, 5-minute interval, keyword monitor included, personal and commercial use; memlog L18 | confirmed |
| GitHub Actions, GHCR (Stack, AD-27, AD-28) | free for a public repository | GitHub billing docs: standard hosted runners free in public repositories; Packages free for public packages and container registry storage currently free | confirmed here; no memlog line (L12) |
| TRM source, datos.gov.co 32sa-8pi3 (Stack, AD-13) | keyless | live SODA call answered 200 without a key; fields `valor` (2 decimals), `unidad`, `vigenciadesde`, `vigenciahasta`; memlog L60 | confirmed |
| CoinGecko API Demo plan (Stack) | free, attribution required | memlog L60 (2026-11-29); pricing page answered 403 to this check | confirmed by memlog only |
| Baseline features (AD-22, AD-23) | `BroadcastChannel`, `ResizeObserver`, range media queries, `:user-invalid` widely available | webstatus.dev: all four `widely` (BroadcastChannel since 2024-09-14, `:user-invalid` since 2026-05-02); memlog L20 omits BroadcastChannel and ResizeObserver | confirmed (L12) |
| Docker Engine and Compose (AD-26, AD-28, AD-31) | named, no version | Compose v5.8.1 current (2026-11-27) | missing from Stack (M6) |
| Lighthouse runner (AD-27) | NFR-9 scores in CI | lighthouse 13.6.0 and @lhci/cli 0.16.1 exist (node >=22.19) | missing from Stack (M6) |
| Secret scanner (AD-27) | unnamed | none named in spine or memlog | missing from Stack (M6) |
| Scripted MCP client (AD-27, AD-31) | unnamed library | @modelcontextprotocol/client 2.4.0 exists (2026-10-23) | missing from Stack (M6) |

## Findings

### Critical

None.

### High

**H1. AD-16 and the better-auth row: the default token endpoint methods can route Claude to a client identity the allowlist refuses.** `@better-auth/oauth-provider` 1.7.28 advertises, unless overridden, `none` (when public clients are supported, which cimd turns on), `client_secret_basic`, `client_secret_post`, and `private_key_jwt`. Claude's connector docs say that when the authorization server metadata lists `private_key_jwt`, Claude can present a second, confidential metadata document (its URL ends in `/confidential_client`) and authenticate with a signed client assertion. AD-16 admits exactly the two public document URLs, so such a sign-in is refused, and admitting it would add a `jwks_uri` fetch beyond AD-15's one outbound call. AD-16 says only that the metadata advertises `none`. Change: AD-16 states that `token_endpoint_auth_methods_supported` is exactly `["none"]`, set through the oauth-provider metadata override, and AD-31's self-check asserts that exact value. Sources: https://claude.com/docs/connectors/building/authentication.md (DCR and CIMD details), https://claude.com/docs/connectors/building/lazy-authentication.md, https://cdn.jsdelivr.net/npm/@better-auth/oauth-provider@1.7.28/dist/ (authorize module).

**H2. Stack Node.js and PostgreSQL rows, AD-26, AD-32: both images pin Debian 12, which left regular security support on 2026-07-11.** Debian 12 bookworm is now in LTS (to 2028-06-30, a narrower package set); Debian 13 trixie is the current stable (support to 2028-08-09). `node:24-trixie-slim` and `postgres:18-trixie` (and `18.7-trixie`) are published. AD-32's base-advisory path (monthly rebuild from fresh bases, Trivy rebuild on a fixable advisory) only works while the base release receives fixes, and NFR-13's time away makes that load-bearing. Memlog L14 and L46 record the Node and PostgreSQL majors but never checked the Debian release. Change: pin `node:24-trixie-slim` and `postgres:18-trixie` in the Stack, AD-26, and AD-32, or record why bookworm and when it moves. Sources: https://endoflife.date/debian, https://hub.docker.com/_/node/tags?name=24-trixie-slim, https://hub.docker.com/_/postgres/tags?name=18-trixie.

**H3. cloudflared row against AD-28 and AD-32: the tunnel, the only ingress, has no update path.** The Stack binds the exact tag `2026.11.2`. AD-32 pins images to "a major and a Debian release ... never a digest and never a floating tag", a scheme cloudflared's tags do not have (exact versions or `latest`, which Cloudflare's own Docker update guidance uses), and AD-28's monthly re-pull of an exact tag fetches the same image. Cloudflare supports cloudflared versions within one year of the most recent release, so a pinned tunnel ages out during the owner's time away. Separately, 2026.11.2 was published 2026-11-23, so under NFR-6's 7-day rule it is adoptable from 2026-11-30, not on the date memlog L39 named it. Change: AD-32 names how the cloudflared version advances (for example, the monthly upkeep commits the newest release older than 7 days to the Compose file and passes the same deploy gate), and the Stack row reads "2026.11.2, adoptable from 2026-11-30" or binds 2026.11.1. Sources: https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/downloads/, https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/downloads/update-cloudflared/, https://github.com/cloudflare/cloudflared/releases/tag/2026.11.2.

### Medium

**M1. AD-16: cimd's required metadata fetch transport and its MCP profile are unnamed.** `@better-auth/cimd` 1.7.28 makes `fetchClientMetadataResource` a required option: the transport must resolve the hostname once, refuse special-use addresses, pin the approved address, and refuse redirects, and its types say a wrapper over the standard Fetch API cannot provide that. The package ships a Node entry (`@better-auth/cimd/node`) exporting `fetchClientMetadataResource`, and a `metadataProfile: "mcp-2026-07-28"` option that requires `client_name` and `redirect_uris`. Change: AD-16 names the Node entry's transport and the MCP 2026-07-28 profile, so no story hand-rolls the fetch. Source: https://cdn.jsdelivr.net/npm/@better-auth/cimd@1.7.28/dist/index.d.mts, https://cdn.jsdelivr.net/npm/@better-auth/cimd@1.7.28/dist/node.d.mts.

**M2. AD-15, AD-16, AD-31: the metadata fetch runs from a VPS, and a reported claude.ai bot block on cloud egress is unchecked.** A third-party mirror of a Claude Code issue (opened 2026-08-05, no maintainer reply cached, not confirmed on Anthropic's tracker) reports claude.ai answering 403 to server-side fetches of the Claude Code metadata document from some cloud provider IPs, which fails CIMD sign-in as an invalid client. Both documents answered 200 to this review's fetch from a non-cloud address. Change: FR-50's recorded check includes both metadata fetches from the production host, the hourly self-check fetches both and fails `/health` on a non-200, and AD-16 sets cimd's `metadataRevalidationInterval` and `metadataStaleIfError` so a transient refusal does not break a sign-in with a cached document. Sources: https://claudeissues.com/issue/84263-cimd-claude-ai-bot-protection-403s-server-side-fetches-of-oauth-claude-code-clie (unconfirmed), https://claude.com/docs/connectors/building/authentication.md.

**M3. AD-29 and the Stack: the PostgreSQL 18 client and age 1.3.2 have no install source in the one image.** Debian bookworm ships postgresql-15 and age 1.1.1; trixie ships postgresql-17 and age 1.2.1; PostgreSQL 18 and age 1.3.2 exist only in Debian forky and sid. A `pg_dump` older than the server refuses to dump it (memlog L18 notes the client must match the server's major). Change: add Stack rows for `postgresql-client-18` from the PostgreSQL project's apt repository and for age 1.3.2 from its upstream release with a checksum, both installed in the one image AD-26 runs as `app` and `worker`. Sources: https://sources.debian.org/src/age/, https://sources.debian.org/src/postgresql-18/, https://github.com/FiloSottile/age/releases/tag/v1.3.2.

**M4. AD-33 sequencing: U2 brings a zod floor that U3 meets only later.** better-auth 1.7.28, `@better-auth/core` 1.7.28, and `@better-auth/oauth-provider` 1.7.28 depend on `zod ^4.5.4`, while the lockfile holds zod 4.3.6 and the bump to 4.6.7 sits in U3, after U2. Between the two, the tree carries two zod copies, and any zod schema the app hands to better-auth crosses versions. Change: move zod 4.6.7 into U2 or before it, or record the accepted duplicate in AD-33. Source: https://registry.npmjs.org/better-auth (1.7.28 dependencies).

**M5. pnpm row: two majors behind, with an end of life inside the release horizon, unrecorded.** pnpm 10.34.7 is pinned; 10.34.9 (2026-10-25) is the newest 10.x; pnpm 11.29.0 and 12.25.0 exist; endoflife.date lists pnpm 10 and 11 ending 2027-04-30. Memlog L63 verified `minimumReleaseAge` on 10.x only. From pnpm 11 the default `minimumReleaseAge` is 1440, so AD-32's explicit 10080 still holds after a move. Change: the row reads "10.34.7 as pinned; 10.34.9 newest 10.x; 12.x current; pnpm 10 end of life 2027-04-30" and either schedules the move or defers it with U7. Sources: https://registry.npmjs.org/pnpm, https://endoflife.date/pnpm, https://pnpm.io/settings/dependency-resolution.

**M6. Technologies named in ADs with no Stack row and no memlog version check.** Docker Engine and Compose (AD-26, AD-28, AD-31's local log driver; Compose v5.8.1 is current); the Lighthouse runner behind NFR-9's CI scores (AD-27; `lighthouse` 13.6.0 and `@lhci/cli` 0.16.1, both node >=22.19); the secret scanner (AD-27, unnamed); the scripted MCP client used by the journey checks and the hourly self-check (AD-27, AD-31; `@modelcontextprotocol/client` 2.4.0 ships beside the server package); the MCP protocol revision the endpoint serves (AD-18; 2026-07-28 is current). Change: add a Stack row for each, verified like the others, or list it under Deferred with the story that picks it. Sources: https://github.com/docker/compose/releases, https://registry.npmjs.org/lighthouse, https://registry.npmjs.org/@lhci/cli, https://registry.npmjs.org/@modelcontextprotocol/client, https://modelcontextprotocol.io/specification/versioning.

### Low

**L1. ESLint row.** ESLint 9 reached end of life on 2026-08-06 and 9.39.5 (2026-07-10) is its last patch; the row binds 9.39.4. Change: "9.39.4 as locked, 9.39.5 last 9.x, ESLint 9 end of life 2026-08-06; 10 waits for U7". Source: https://endoflife.date/eslint.

**L2. TypeScript row.** Memlog L14's reason (typescript-eslint supports TypeScript below 6.1) admits 6.0.3 (2026-04-16), and typescript-eslint 8.74.0 peers `>=4.8.4 <6.1.0`, so it does not force 5.9.3. Change: record the actual reason for staying on 5.9.3, or name 6.0.3 under U7. Source: https://registry.npmjs.org/typescript-eslint.

**L3. pg row.** 8.23.1 (2026-09-30) is current and memlog L10 records it; the row keeps 8.20.0 "as locked" with no upgrade item. Both satisfy `@prisma/adapter-pg` 7.10.1 (`^8.16.3`). Change: say why 8.20.0 stays or fold 8.23.1 into U4. Source: https://registry.npmjs.org/pg.

**L4. date-holidays row.** 3.40.0 and 4.0.0 were published today; 4.0.0 requires node >=26, so the 3.x line is the fit while Node 24 holds, and 3.40.0 is adoptable from 2026-12-06. The package license is `ISC AND CC-BY-SA-4.0`, which carries attribution into the image. Change: "3.39.2; 3.x while Node 24; 4.x needs Node 26" and note the data license. Source: https://registry.npmjs.org/date-holidays.

**L5. better-auth lockstep row.** 1.7.29 (2026-11-28) is latest, adoptable 2026-12-05; the plugin packages peer on `@better-auth/core` and `better-call ~1.4.5`, which the row does not list; `@better-auth/mcp` takes oauth-provider as a dependency, not a peer (memlog L29 says peer); better-auth 1.7.28 peers `prisma ^7`, so U7's Prisma 8 also waits on better-auth. Change: add `@better-auth/core` to the lockstep set and note the Prisma peer under U7. Source: https://registry.npmjs.org/@better-auth/mcp.

**L6. AD-18 wording against the package.** FR-50: the MCP route validates Origin and Host on every request through the package's `originValidationResponse` and `hostHeaderValidationResponse`, and answers JSON through its `responseMode` option. Change: name both helpers and `responseMode: 'json'` in AD-18. Source: https://cdn.jsdelivr.net/npm/@modelcontextprotocol/server@2.4.0/dist/index.d.mts.

**L7. Ubuntu row.** The host is provisioned last (AD-33 step 8); 26.04 LTS (2026-04-23, 26.04.1 out) is the current LTS, while 24.04 stays supported to 2029. Change: record 24.04 as a choice or move to 26.04. Source: https://endoflife.date/ubuntu.

**L8. @types/node row.** "24.x" is the only Stack row without an exact version; 24.19.2 is the newest older than 7 days (24.19.3 and 24.19.4 dated 2026-11-25). Change: bind an exact version for U5. Source: https://registry.npmjs.org/@types/node.

**L9. AD-19 and Deferred owner services: the zone's AI traffic policies are unnamed.** Cloudflare replaced the single Block AI bots toggle with Search, Agent, and Training policies, carrying existing settings over; new domains default to allow. The hostname sits on an existing estate zone, and whether Claude's connector traffic is classed as Agent is unconfirmed. Change: add "AI agent policy allows, or confirmed not to touch the connector paths" beside Bot Fight Mode off. Sources: https://developers.cloudflare.com/bots/additional-configurations/block-ai-bots/, https://developers.cloudflare.com/changelog/post/2026-07-01-ai-traffic-options/.

**L10. Backblaze B2 row and the R2 fallback.** The row states Object Lock on the free tier as fact; memlog L18 records Object Lock on a card-less account as unconfirmed and this review found no official statement either way. The R2 fallback in AD-29 has no Stack row. Change: the row reads "free tier, 10 GB; Object Lock on a card-less account unconfirmed, fallback per AD-29", and R2 bucket locks get a fallback row. Sources: https://www.backblaze.com/cloud-storage/pricing, https://www.backblaze.com/docs/cloud-storage-object-lock.

**L11. Trivy row.** No memlog `version` line names 0.76.2 (L19 names Trivy only), and the March 2026 incident covered a release binary and Docker Hub images as well as action tags. 0.76.2 postdates it. Change: record the check and name how the scan obtains Trivy (the image or release, pinned and verified), beside AD-27's commit-pinned actions. Sources: https://github.com/aquasecurity/trivy/releases/tag/v0.76.2, https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23.

**L12. Rows traceable to neither a memlog check nor the repository.** @vitest/coverage-v8 4.1.12 (memlog L10 names vitest only), @types/node 24.x, GitHub Actions and GHCR, and AD-22's `ResizeObserver` and AD-23's `BroadcastChannel` (absent from memlog L20). This review confirmed each on the web (registry, GitHub billing docs, webstatus.dev). Change: add one memlog `version` or `constraint` line covering them. Sources: https://docs.github.com/en/billing/concepts/product-billing/github-actions, https://docs.github.com/en/billing/concepts/product-billing/github-packages, https://api.webstatus.dev/v1/features/broadcast-channel.
