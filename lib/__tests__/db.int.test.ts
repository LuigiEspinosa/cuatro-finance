import { afterAll, describe, expect, it } from "vitest";
import { db } from "../db";

describe("db", () => {
  afterAll(() => db.$disconnect());

  it("answers a query from the database in DATABASE_URL", async () => {
    expect(await db.$queryRaw`select 1 as ok`).toEqual([{ ok: 1 }]);
  });
});
