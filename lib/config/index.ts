import { z } from "zod";

// AD-30, Consistency Conventions (Config): one schema per process. The app process's config, which
// modules read through appConfig(), lib/db aside, which reads DATABASE_URL itself when it loads
// (validated here at start). The provisioning command's, read through provisioningConfig(), which
// better-auth also reads. The worker (Story 4.1) and the deploy gate commands (Story 13.2) still bring
// their own schemas to this module.
export type AppConfig = {
  release: 1 | 2;
  publicAddress: string;
  authSecrets: { version: number; value: string }[];
} & ({ env: "development" | "ci" | "drill" } | { env: "production"; access: { teamDomain: string; audience: string } });
export type ProvisioningConfig = Pick<AppConfig, "env" | "publicAddress" | "authSecrets">;

// A config that does not parse: the names of the variables that fail, never their values.
export class ConfigError extends Error {
  constructor(readonly variables: string[]) {
    super(`The config does not parse: ${variables.join(", ")}.`);
  }
}

// FR-6, A-13: a credential holds at least 32 characters and at least 120 bits by better-auth's
// estimate, its length times log2 of its distinct characters, here both counted in code points, so a
// repeated or patterned value fails. No check can prove a value random.
const isCredential = (value: string): boolean => {
  const characters = [...value];
  return characters.length >= 32 && characters.length * Math.log2(new Set(characters).size) >= 120;
};

// AD-25: the release whose features run, 1 until the go/no-go point flips it to 2.
const release = z.enum(["1", "2"]).transform((value): 1 | 2 => (value === "1" ? 1 : 2));

// FR-16: the public address, exactly an origin over http or https. In production it is https and its
// host is no local name and no IP address (once parsed, an IPv4 host is dotted digits and an IPv6 one
// is bracketed).
const publicAddress = (production: boolean) =>
  z.string().refine((value) => {
    const url = URL.parse(value);
    if (url?.origin !== value) return false;
    if (!production) return url.protocol === "http:" || url.protocol === "https:";
    return url.protocol === "https:" && !/^(?:(?:.+\.)?localhost\.?|[\d.]+|\[.*\])$/.test(url.hostname);
  });

// AD-30: the auth secret list, newest first. Its entries are version:value joined by commas with no
// space; a version is a positive integer of at most nine digits with no leading zero, each lower than
// the one before it; a value is base64 or base64url text, a credential, and in no other entry.
const authSecrets = z
  .string()
  .regex(/^[1-9]\d{0,8}:[\w+/=-]+(?:,[1-9]\d{0,8}:[\w+/=-]+)*$/)
  .transform((list) =>
    list.split(",").map((entry) => ({ version: Number(entry.slice(0, entry.indexOf(":"))), value: entry.slice(entry.indexOf(":") + 1) })),
  )
  .refine(
    (entries) =>
      new Set(entries.map(({ value }) => value)).size === entries.length &&
      entries.every(({ version, value }, index) => isCredential(value) && version < (entries[index - 1]?.version ?? Infinity)),
  );

// The app's database: a postgres or postgresql URL with a user, a host and a database name. Under
// production and drill its password, percent decoded, is a credential. Validated only: lib/db reads it.
const databaseAddress = (guarded: boolean) =>
  z.string().refine((value) => {
    const url = URL.parse(value);
    if (!url || !["postgres:", "postgresql:"].includes(url.protocol) || !url.username || !url.hostname || url.pathname.length < 2) return false;
    if (!guarded) return true;
    try {
      return isCredential(decodeURIComponent(url.password));
    } catch {
      // A malformed percent escape.
      return false;
    }
  });

// AD-19, AD-30: APP_ENV names the environment in every process, and a missing or unknown one is named
// alone. Production alone reads Cloudflare Access's team domain and the application's audience tag.
// AD-30, FR-16: the auth secrets come from BETTER_AUTH_SECRETS alone and the public address is the one
// trusted origin, so a start with BETTER_AUTH_SECRET, AUTH_SECRET or BETTER_AUTH_TRUSTED_ORIGINS set,
// even empty, is refused.
const everywhere = {
  RELEASE: release,
  BETTER_AUTH_URL: publicAddress(false),
  BETTER_AUTH_SECRETS: authSecrets,
  DATABASE_URL: databaseAddress(false),
  // zod requires a key whose schema is z.undefined() alone; optional() lets it stay absent.
  BETTER_AUTH_SECRET: z.undefined().optional(),
  AUTH_SECRET: z.undefined().optional(),
  BETTER_AUTH_TRUSTED_ORIGINS: z.undefined().optional(),
};
const local = z.object({ APP_ENV: z.enum(["development", "ci"]), ...everywhere });
const drill = z.object({ APP_ENV: z.literal("drill"), ...everywhere, DATABASE_URL: databaseAddress(true) });
const production = z.object({
  APP_ENV: z.literal("production"),
  ...everywhere,
  BETTER_AUTH_URL: publicAddress(true),
  DATABASE_URL: databaseAddress(true),
  ACCESS_TEAM_DOMAIN: z.string().regex(/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.cloudflareaccess\.com$/),
  ACCESS_AUD: z.string().regex(/^[0-9a-f]{64}$/),
});
const schema = z.discriminatedUnion("APP_ENV", [local, drill, production]);
// The provisioning command's: the app's under the same environment rules, without the release and the
// Access settings, which it never reads.
const provisioning = z.discriminatedUnion("APP_ENV", [
  local.omit({ RELEASE: true }),
  drill.omit({ RELEASE: true }),
  production.omit({ RELEASE: true, ACCESS_TEAM_DOMAIN: true, ACCESS_AUD: true }),
]);

// The parsed process environment, or a ConfigError naming each failing variable.
function parse<Schema extends z.ZodType>(of: Schema): z.output<Schema> {
  const parsed = of.safeParse(process.env);
  if (!parsed.success) throw new ConfigError([...new Set(parsed.error.issues.map(({ path }) => String(path[0])))]);
  return parsed.data;
}

// Parsed on every call and by no module when it loads: the start check, the middleware per request
// and the attempt source per attempt. A failure throws a ConfigError naming each failing variable.
export function appConfig(): AppConfig {
  const data = parse(schema);
  const settings = { release: data.RELEASE, publicAddress: data.BETTER_AUTH_URL, authSecrets: data.BETTER_AUTH_SECRETS };
  return data.APP_ENV === "production"
    ? { ...settings, env: "production", access: { teamDomain: data.ACCESS_TEAM_DOMAIN, audience: data.ACCESS_AUD } }
    : { ...settings, env: data.APP_ENV };
}

// Parsed on every call: the provisioning command at its start and better-auth at its first use. A
// failure throws a ConfigError naming each failing variable.
export function provisioningConfig(): ProvisioningConfig {
  const data = parse(provisioning);
  return { env: data.APP_ENV, publicAddress: data.BETTER_AUTH_URL, authSecrets: data.BETTER_AUTH_SECRETS };
}
