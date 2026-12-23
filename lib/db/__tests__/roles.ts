import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import { afterAll } from "vitest";
import { PrismaClient } from "@/generated/prisma/client";

// The first import of an int test that writes: the app's client in lib/db then runs as the runtime
// role (AD-30), and admin, for fixtures and cleanup, as the migration role.
const url = new URL(process.env.DATABASE_URL!);
export const migrationUrl = url.href;
export const admin = new PrismaClient({ adapter: new PrismaPg({ connectionString: migrationUrl, options: "-c TimeZone=UTC" }) });

// These files run one at a time, so no other file's write makes a test's write retry.
const turn = new pg.Client({ connectionString: migrationUrl });
await turn.connect();
await turn.query("select pg_advisory_lock(20261220)");
// Vitest runs the last registered hook first, so this one follows the file's own cleanup.
afterAll(async () => {
  await admin.$disconnect();
  await turn.end();
});

// An option in the address replaces lib/db's own, so the zone is repeated here.
url.searchParams.set("options", "-c TimeZone=UTC -c role=cuatro_finance_runtime");
process.env.DATABASE_URL = url.href;

// AD-3: at most one owner row. A file proving owner scope (FR-4) holds several fictional owners, so it
// lifts the index under its lock, and the index comes back as it was after that file's own cleanup.
// Called with top-level await right after the file's imports, so its hook runs after the file's own.
export async function liftOwnerLimit(): Promise<void> {
  const {
    rows: [index],
  } = await turn.query<{ indexdef: string }>("select indexdef from pg_indexes where schemaname = 'public' and indexname = 'auth_user_one_owner'");
  if (!index) throw new Error("The database lacks auth_user_one_owner; start a new throwaway database with the migrations applied.");
  await turn.query('drop index "public"."auth_user_one_owner"');
  afterAll(async () => {
    await turn.query(index.indexdef);
  });
}

// A file's fictional owners with everything they own. An account's opening values go by cascade.
export async function removeOwners(owners: string[]): Promise<void> {
  const owned = { where: { owner_id: { in: owners } } };
  await admin.auditChange.deleteMany({ where: { call: owned.where } });
  await admin.auditCall.deleteMany(owned);
  await admin.securityEvent.deleteMany(owned);
  await admin.accessAttempt.deleteMany(owned);
  await admin.transaction.deleteMany(owned);
  await admin.financialAccount.deleteMany(owned);
  await admin.user.deleteMany({ where: { id: { in: owners } } });
}
