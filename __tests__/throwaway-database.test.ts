import { afterEach, describe, expect, it, vi } from "vitest";
import refuseKeptDatabase from "@/__tests__/throwaway-database";

afterEach(() => {
  vi.unstubAllEnvs();
});

// The owner case needs a database, so lib/db/__tests__/transactions.int.test.ts holds it.
describe("the int project's throwaway database guard", () => {
  it("refuses when DATABASE_URL is unset", async () => {
    vi.stubEnv("DATABASE_URL", undefined);
    await expect(refuseKeptDatabase()).rejects.toThrow("Refused: pnpm test:int needs DATABASE_URL");
  });

  it("refuses a database it cannot check, and never repeats the connection string", async () => {
    vi.stubEnv("DATABASE_URL", "postgresql://valeria:prueba@127.0.0.1:1/ninguna");
    const refusal = await refuseKeptDatabase().then(
      () => undefined,
      (error: unknown) => error,
    );
    expect(refusal).toBeInstanceOf(Error);
    expect((refusal as Error).message).toBe("Refused: the database in DATABASE_URL could not be checked (ECONNREFUSED).");
    expect((refusal as Error).message).not.toMatch(/127\.0\.0\.1|:1\b|valeria|prueba|ninguna|postgresql:/);
  });
});
