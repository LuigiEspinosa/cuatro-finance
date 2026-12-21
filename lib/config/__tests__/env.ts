import { randomBytes } from "node:crypto";
import { vi } from "vitest";

// AD-30: a complete production config for a test, every value fictional and made at run time: a made-up
// team domain and public address, and an audience, an auth secret and a database password from
// randomBytes. Each change then applies, undefined dropping its variable.
export function stubProduction(changes: Record<string, string | undefined> = {}): void {
  const settings = {
    APP_ENV: "production",
    RELEASE: "1",
    BETTER_AUTH_URL: "https://finanzas.example.test",
    BETTER_AUTH_SECRETS: `1:${randomBytes(32).toString("base64url")}`,
    DATABASE_URL: `postgresql://finanzas:${randomBytes(32).toString("hex")}@db.example.test:5432/finanzas`,
    ACCESS_TEAM_DOMAIN: "equipo-prueba.cloudflareaccess.com",
    ACCESS_AUD: randomBytes(32).toString("hex"),
    ...changes,
  };
  for (const [name, value] of Object.entries(settings)) vi.stubEnv(name, value);
}
