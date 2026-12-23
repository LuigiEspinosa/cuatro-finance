# Cuatro Finance

A personal finance app for Colombia with one owner. The plan lives in `_bmad-output/planning-artifacts`; the screens in this repository predate it and are rebuilt from Epic 3.

## Stack

From `package.json`:

- Next.js 16.4.6 (App Router) and React 19.3.1, in TypeScript 5
- Prisma 7 with the pg adapter, on PostgreSQL
- better-auth 1.7.28: email and password with TOTP
- Zod 4 and Vitest 4
- Node 24 and pnpm 10.34.7

## Development

You need Node 24 and pnpm through corepack (`corepack enable`).

1. `pnpm install`
2. `docker compose up -d postgres`
3. Copy `.env.example` to `.env.local` and fill it.
4. `pnpm exec prisma migrate deploy`
5. Make the owner, either with `pnpm exec prisma db seed`, which creates a fictional owner and her ledger and prints her sign-in, or with `pnpm provision-owner` (see [The owner account](#the-owner-account)).
6. `pnpm dev`
7. Sign in at `http://localhost:3000/login` and set up TOTP when asked.

The seed and `pnpm provision-owner` both refuse once an owner exists. To start over in development, or after a migration or a seed that stopped partway, `pnpm exec prisma migrate reset` empties the database and applies every migration again. Prisma 7.10.1's reset runs no seed, so make the owner again as in step 5.

## Environment

Next.js, the Prisma CLI, the fictional seed and the provisioning command read the same env files in Next's order. A variable set in the process environment wins; then each variable comes from the first of `.env.development.local`, `.env.local`, `.env.development` and `.env` that sets it. That order is what `next dev` and the tools read. `next build` and `next start` read `.env.production.local` and `.env.production` in place of the two development files. Under `NODE_ENV=test`, `.env.test.local` and `.env.test` take their place and `.env.local` is skipped, so `.env.local` serves every mode but test, and `.env` every mode.

Production reads only the process environment: with `APP_ENV=production`, the app and every tool refuse to start beside any env file, naming it, and each service's env file on the host reaches it as its process environment.

Every variable is documented in `.env.example`. Credentials and their rotation are in `ops/credentials.md`.

## The owner account

The app has one account, the owner's, and sign-up is unavailable. `pnpm provision-owner` creates the account. It runs only in a terminal, asks for the email and then the password twice, and never reads either from its arguments or the environment. The password needs 15 to 128 characters. The command refuses once an owner exists, and it logs nothing. Then sign in and set up TOTP.

## Scripts

| Script | What it does |
| --- | --- |
| `pnpm dev` | Runs Next.js in development mode |
| `pnpm build` | Generates the Prisma client, then builds the app |
| `pnpm start` | Serves the build |
| `pnpm test` | Runs the unit tests |
| `pnpm test:watch` | Runs the unit tests in watch mode |
| `pnpm test:coverage` | Runs the unit tests with their coverage thresholds |
| `pnpm test:int` | Generates the Prisma client, then runs the integration tests against the database in `DATABASE_URL` |
| `pnpm typecheck` | Generates the Prisma client, then type checks |
| `pnpm lint` | Runs ESLint over the repository |
| `pnpm storybook` | Runs Storybook on port 6006 |
| `pnpm build-storybook` | Builds the static Storybook |
| `pnpm provision-owner` | Creates the owner account (see [The owner account](#the-owner-account)) |

## Checks before a push

- `pnpm typecheck`
- `pnpm test:coverage`
- `pnpm lint --max-warnings 2`, which allows only the two warnings the owner accepted, listed in `_bmad-output/implementation-artifacts/deferred-work.md`
- `pnpm build`

Then, against a throwaway database, such as a `docker run --rm` PostgreSQL container and never the development one (the integration tests write rows, and they refuse a database that holds an owner). Set the throwaway's `DATABASE_URL` in the shell, which wins over `.env.local`. In bash:

```bash
export DATABASE_URL="postgresql://USER:PASSWORD@127.0.0.1:PORT/DATABASE"
```

In PowerShell:

```powershell
$env:DATABASE_URL = "postgresql://USER:PASSWORD@127.0.0.1:PORT/DATABASE"
```

Then run:

- `pnpm exec prisma migrate deploy`
- the drift check, `pnpm exec prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --exit-code`
- `pnpm test:int`

CI runs these on every push to `main`, with a secret scan.

## Services

`docker-compose.yml` defines PostgreSQL 16, the app's database in development, and Redis and Caddy, which the app does not use. CI's integration job runs PostgreSQL 18.

## Deploys

None exist yet.

## License

See `LICENSE`.
