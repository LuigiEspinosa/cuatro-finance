import { z } from "zod";

// AD-30, Consistency Conventions (Config): the app process's schema. Story 2.13 adds the rest.
export type AppConfig =
  | { env: "development" | "ci" | "drill" }
  | { env: "production"; access: { teamDomain: string; audience: string } };

// A config that does not parse: the names of the variables that fail, never their values.
export class ConfigError extends Error {
  constructor(readonly variables: string[]) {
    super(`The config does not parse: ${variables.join(", ")}.`);
  }
}

// AD-19, AD-30: APP_ENV names the environment in every process. Production alone reads Cloudflare
// Access's team domain and the application's audience tag; elsewhere neither is read.
const schema = z.discriminatedUnion("APP_ENV", [
  z.object({ APP_ENV: z.enum(["development", "ci", "drill"]) }),
  z.object({
    APP_ENV: z.literal("production"),
    ACCESS_TEAM_DOMAIN: z.string().regex(/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.cloudflareaccess\.com$/),
    ACCESS_AUD: z.string().regex(/^[0-9a-f]{64}$/),
  }),
]);

// Parsed on every call, since tests stub the environment per case. A failure throws a ConfigError
// naming each failing variable, APP_ENV for a missing or unknown environment.
export function appConfig(): AppConfig {
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) throw new ConfigError([...new Set(parsed.error.issues.map(({ path }) => String(path[0])))]);
  const { data } = parsed;
  return data.APP_ENV === "production"
    ? { env: "production", access: { teamDomain: data.ACCESS_TEAM_DOMAIN, audience: data.ACCESS_AUD } }
    : { env: data.APP_ENV };
}
