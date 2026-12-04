import pg from "pg";

// The int project's globalSetup. Integration tests write and delete rows, so they run only
// against a throwaway database: DATABASE_URL must name one, and it must hold no owner.
export default async function refuseKeptDatabase() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("Refused: pnpm test:int needs DATABASE_URL to name a throwaway database.");
  let client: pg.Client | undefined;
  let owners: number;
  try {
    client = new pg.Client({ connectionString });
    await client.connect();
    const { rows } = await client.query<{ owners: number }>('select count(*)::int as owners from "auth_user"');
    owners = rows[0]?.owners ?? 0;
  } catch (error) {
    // Only the error's code travels on: a driver or URL error's message and fields can name the
    // host, port, user or database, or carry the whole connection string.
    const code = error instanceof Error && "code" in error && typeof error.code === "string" ? error.code : "unknown";
    throw new Error(`Refused: the database in DATABASE_URL could not be checked (${code}).`);
  } finally {
    await client?.end().catch(() => undefined);
  }
  if (owners > 0) throw new Error("Refused: the database in DATABASE_URL holds an owner, so it is not a throwaway database.");
}
