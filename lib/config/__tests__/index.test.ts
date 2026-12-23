import { randomBytes } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { appConfig, ConfigError, provisioningConfig } from "@/lib/config";
import { stubProduction } from "./env";

// AD-19, AD-25, AD-30, FR-6, FR-16: the app process's config, over fictional values made for the run.
const environments = ["development", "ci", "drill", "production"] as const;
const team = "equipo-prueba.cloudflareaccess.com";
const audience = randomBytes(32).toString("hex");
// Credentials as openssl rand makes them: 32 random bytes in base64url or hex.
const secret = () => randomBytes(32).toString("base64url");
const hex = () => randomBytes(32).toString("hex");
const database = (password: string) => `postgresql://finanzas:${password}@db.example.test:5432/finanzas`;

afterEach(() => {
  vi.unstubAllEnvs();
});

// The ConfigError appConfig throws: the failing names, and a message naming them and holding no value.
const refused = (...variables: string[]) => {
  expect(appConfig).toThrow(ConfigError);
  expect(appConfig).toThrow(expect.objectContaining({ variables, message: `The config does not parse: ${variables.join(", ")}.` }));
};

describe("a complete config", () => {
  it("parses the unit project's own environment: ci, with a database address no test connects to", () => {
    expect(appConfig()).toEqual({ env: "ci", release: 1, publicAddress: "http://localhost:3000", authSecrets: [{ version: 1, value: expect.any(String) }] });
  });

  it("parses the made-up production config every production case starts from", () => {
    stubProduction();
    expect(appConfig()).toMatchObject({ env: "production", release: 1, publicAddress: "https://finanzas.example.test" });
  });

  it.each(environments)("holds every value under %s, the Access settings in production alone", (env) => {
    const current = secret();
    stubProduction({ APP_ENV: env, RELEASE: "2", BETTER_AUTH_SECRETS: `7:${current}`, ACCESS_TEAM_DOMAIN: team, ACCESS_AUD: audience });
    const held = { env, release: 2, publicAddress: "https://finanzas.example.test", authSecrets: [{ version: 7, value: current }] };
    expect(appConfig()).toEqual(env === "production" ? { ...held, access: { teamDomain: team, audience } } : held);
  });

  it.each([undefined, "", "staging", "test", "PRODUCTION"])("refuses APP_ENV %s, naming it alone whatever else fails", (env) => {
    stubProduction({ APP_ENV: env, RELEASE: undefined, BETTER_AUTH_SECRETS: "" });
    refused("APP_ENV");
  });

  it("names every failing variable together, in the schema's order", () => {
    stubProduction({ RELEASE: "3", BETTER_AUTH_URL: "http://finanzas.example.test", BETTER_AUTH_SECRETS: `1:${secret().slice(0, 31)}`, DATABASE_URL: database("corta"), ACCESS_AUD: undefined });
    refused("RELEASE", "BETTER_AUTH_URL", "BETTER_AUTH_SECRETS", "DATABASE_URL", "ACCESS_AUD");
  });
});

describe.each(environments)("under %s", (env) => {
  const stub = (changes: Record<string, string | undefined>) => stubProduction({ APP_ENV: env, ...changes });

  it.each(["1", "2"])("holds RELEASE %s as a number (AD-25)", (value) => {
    stub({ RELEASE: value });
    expect(appConfig().release).toBe(Number(value));
  });

  it.each([
    ["no value", undefined],
    ["an empty value", ""],
    ["0", "0"],
    ["3", "3"],
    ["a leading zero", "01"],
    ["a decimal", "1.0"],
    ["a space", " 1"],
  ])("refuses RELEASE with %s, naming it (AD-25)", (_, value) => {
    stub({ RELEASE: value });
    refused("RELEASE");
  });

  it("takes an https origin as the public address, a port included (FR-16)", () => {
    for (const address of ["https://finanzas.example.test", "https://finanzas.example.test:8443"]) {
      stub({ BETTER_AUTH_URL: address });
      expect(appConfig().publicAddress).toBe(address);
    }
  });

  it.each([
    ["no value", undefined],
    ["an empty value", ""],
    ["no scheme", "finanzas.example.test"],
    ["a path", "https://finanzas.example.test/app"],
    ["a trailing slash", "https://finanzas.example.test/"],
    ["a query", "https://finanzas.example.test?origen=1"],
    ["a fragment", "https://finanzas.example.test#inicio"],
    ["user info", "https://valeria@finanzas.example.test"],
    ["its scheme's default port", "https://finanzas.example.test:443"],
    ["capitals", "https://Finanzas.example.test"],
    ["another scheme", "ftp://finanzas.example.test"],
    ["a websocket scheme", "wss://finanzas.example.test"],
  ])("refuses BETTER_AUTH_URL with %s, naming it (FR-16)", (_, address) => {
    stub({ BETTER_AUTH_URL: address });
    refused("BETTER_AUTH_URL");
  });

  it("holds the auth secret list in its order, newest first, taking every base64 and base64url character (AD-30)", () => {
    const [newest, middle, oldest] = [`${secret()}+/=`, `${secret()}-_`, secret()];
    stub({ BETTER_AUTH_SECRETS: `999999999:${newest},12:${middle},1:${oldest}` });
    expect(appConfig().authSecrets).toEqual([
      { version: 999999999, value: newest },
      { version: 12, value: middle },
      { version: 1, value: oldest },
    ]);
  });

  it("takes a secret of exactly 120 bits by better-auth's estimate: 40 characters over 8 distinct ones", () => {
    const value = "01234567".repeat(5);
    stub({ BETTER_AUTH_SECRETS: `1:${value}` });
    expect(appConfig().authSecrets).toEqual([{ version: 1, value }]);
  });

  it("takes a secret of exactly 32 characters that clears 120 bits: 16 distinct ones, 128 bits", () => {
    const value = "0123456789abcdef".repeat(2);
    stub({ BETTER_AUTH_SECRETS: `1:${value}` });
    expect(appConfig().authSecrets).toEqual([{ version: 1, value }]);
  });

  it.each([
    ["no value", () => undefined],
    ["an empty value", () => ""],
    ["no version", () => secret()],
    ["version 0", () => `0:${secret()}`],
    ["a leading zero", () => `01:${secret()}`],
    ["ten digits", () => `1234567890:${secret()}`],
    ["a space after a comma", () => `2:${secret()}, 1:${secret()}`],
    ["a trailing comma", () => `1:${secret()},`],
    ["versions ascending", () => `1:${secret()},2:${secret()}`],
    ["a repeated version", () => `1:${secret()},1:${secret()}`],
    [
      "a value repeated under two versions",
      () => {
        const value = secret();
        return `2:${value},1:${value}`;
      },
    ],
    ["an empty secret", () => `2:${secret()},1:`],
    ["a character outside base64", () => `1:${secret()}.`],
    ["a secret under 32 characters", () => `1:${secret().slice(0, 31)}`],
    ["a repeated secret, under 120 bits", () => `1:${"ab".repeat(32)}`],
    ["39 characters over 8 distinct ones, 117 bits", () => `1:${"01234567".repeat(5).slice(1)}`],
    ["an older secret under 32 characters", () => `2:${secret()},1:${secret().slice(0, 31)}`],
  ])("refuses BETTER_AUTH_SECRETS with %s, naming it (FR-6, AD-30)", (_, list) => {
    stub({ BETTER_AUTH_SECRETS: list() });
    refused("BETTER_AUTH_SECRETS");
  });

  it.each([
    ["no value", undefined],
    ["an empty value", ""],
    ["no scheme", "db.example.test:5432/finanzas"],
    ["another scheme", "mysql://finanzas@db.example.test:3306/finanzas"],
    ["no user", "postgresql://db.example.test:5432/finanzas"],
    ["no host", "postgresql://finanzas@:5432/finanzas"],
    ["no database", "postgresql://finanzas@db.example.test:5432"],
    ["an empty database name", "postgresql://finanzas@db.example.test:5432/"],
  ])("refuses DATABASE_URL with %s, naming it", (_, address) => {
    stub({ DATABASE_URL: address });
    refused("DATABASE_URL");
  });

  it.each([
    ["BETTER_AUTH_SECRET", () => secret()],
    ["AUTH_SECRET", () => secret()],
    ["BETTER_AUTH_TRUSTED_ORIGINS", () => "https://otro.example.test"],
  ])("refuses a start with %s set, even empty, naming it (AD-30)", (name, value) => {
    for (const set of ["", value()]) {
      stub({ [name]: set });
      refused(name);
    }
  });
});

describe.each(["development", "ci", "drill"] as const)("under %s", (env) => {
  it("takes a local origin over http as the public address", () => {
    for (const address of ["http://localhost:3000", "http://127.0.0.1:3000", "http://[::1]:3000", "http://finanzas.localhost"]) {
      stubProduction({ APP_ENV: env, BETTER_AUTH_URL: address });
      expect(appConfig().publicAddress).toBe(address);
    }
  });

  it("never reads the Access settings", () => {
    stubProduction({ APP_ENV: env, ACCESS_TEAM_DOMAIN: "no-es-un-dominio", ACCESS_AUD: undefined });
    expect(appConfig()).not.toHaveProperty("access");
  });
});

describe.each(["development", "ci"] as const)("under %s", (env) => {
  it("takes a database address with no password, or a short one", () => {
    for (const address of ["postgres://finanzas@db.example.test/finanzas", database("prueba")]) {
      stubProduction({ APP_ENV: env, DATABASE_URL: address });
      expect(appConfig).not.toThrow();
    }
  });
});

describe.each(["drill", "production"] as const)("under %s", (env) => {
  it("takes a database password of at least 32 characters and 120 bits once percent decoded (FR-6)", () => {
    for (const address of [database(hex()), `postgres://finanzas:${encodeURIComponent(`${secret()}@:/`)}@db.example.test/finanzas`]) {
      stubProduction({ APP_ENV: env, DATABASE_URL: address });
      expect(appConfig).not.toThrow();
    }
  });

  it.each([
    ["no password", () => "postgresql://finanzas@db.example.test:5432/finanzas"],
    ["a password under 32 characters", () => database(hex().slice(0, 31))],
    ["a repeated password, under 120 bits", () => database("a".repeat(64))],
    ["a password of 31 characters once percent decoded", () => database(`${hex().slice(0, 30)}%41`)],
    ["a malformed percent escape", () => database(`${hex()}%zz`)],
    ["an escape that decodes to no UTF-8 text", () => database(`${hex()}%ff`)],
    // 16 distinct astral characters are 32 UTF-16 units but 16 characters.
    ["16 distinct astral characters", () => database(encodeURIComponent(String.fromCodePoint(...Array.from({ length: 16 }, (_, index) => 0x1d400 + index))))],
  ])("refuses DATABASE_URL with %s, naming it (FR-6)", (_, address) => {
    stubProduction({ APP_ENV: env, DATABASE_URL: address() });
    refused("DATABASE_URL");
  });
});

describe("in production", () => {
  it.each([
    ["http", "http://finanzas.example.test"],
    ["localhost", "https://localhost"],
    ["localhost with a port", "https://localhost:3000"],
    ["localhost with its trailing dot", "https://localhost."],
    ["a name under localhost", "https://finanzas.localhost"],
    ["an IPv4 address", "https://192.0.2.10"],
    ["an IPv6 address", "https://[2001:db8::1]"],
  ])("refuses a public address with %s, so no part of sign-in falls back to a local one (FR-16)", (_, address) => {
    stubProduction({ BETTER_AUTH_URL: address });
    refused("BETTER_AUTH_URL");
  });

  it.each(["ACCESS_TEAM_DOMAIN", "ACCESS_AUD"])("refuses a start without %s, naming it", (name) => {
    stubProduction({ [name]: undefined });
    refused(name);
  });

  it("refuses a start without either Access setting, naming both", () => {
    stubProduction({ ACCESS_TEAM_DOMAIN: undefined, ACCESS_AUD: undefined });
    refused("ACCESS_TEAM_DOMAIN", "ACCESS_AUD");
  });

  it.each([
    ["an address", `https://${team}`],
    ["a trailing slash", `${team}/`],
    ["capitals", "Equipo-Prueba.cloudflareaccess.com"],
    ["a leading hyphen", "-equipo.cloudflareaccess.com"],
    ["a trailing hyphen", "equipo-.cloudflareaccess.com"],
    ["a dotted team name", "equipo.prueba.cloudflareaccess.com"],
    ["a 64-character label", `${"e".repeat(64)}.cloudflareaccess.com`],
    ["another domain", "equipo-prueba.example.test"],
    ["the Access domain as a label", `${team}.example.test`],
    ["an empty value", ""],
  ])("refuses a team domain with %s, naming the variable and never its value", (_, value) => {
    stubProduction({ ACCESS_TEAM_DOMAIN: value });
    refused("ACCESS_TEAM_DOMAIN");
  });

  it("takes a one-character and a 63-character team name", () => {
    for (const name of ["e", "e".repeat(63)]) {
      stubProduction({ ACCESS_TEAM_DOMAIN: `${name}.cloudflareaccess.com` });
      expect(appConfig()).toMatchObject({ env: "production" });
    }
  });

  it.each([
    ["capitals", () => audience.toUpperCase()],
    ["63 characters", () => audience.slice(1)],
    ["65 characters", () => `${audience}0`],
    ["a letter past f", () => `g${audience.slice(1)}`],
    ["a space", () => ` ${audience.slice(1)}`],
    ["an empty value", () => ""],
  ])("refuses an audience with %s, naming the variable and never its value", (_, value) => {
    stubProduction({ ACCESS_AUD: value() });
    refused("ACCESS_AUD");
  });
});

// AD-30: the provisioning command's config, which better-auth also reads: the app's variables under
// the same rules, without the release and the Access settings.
describe.each(environments)("the provisioning config under %s", (env) => {
  const stub = (changes: Record<string, string | undefined> = {}) =>
    stubProduction({ APP_ENV: env, RELEASE: undefined, ACCESS_TEAM_DOMAIN: undefined, ACCESS_AUD: undefined, ...changes });
  const refusedHere = (...variables: string[]) => {
    expect(provisioningConfig).toThrow(ConfigError);
    expect(provisioningConfig).toThrow(expect.objectContaining({ variables, message: `The config does not parse: ${variables.join(", ")}.` }));
  };

  it("parses without RELEASE and the Access settings, which it never reads", () => {
    const current = secret();
    stub({ BETTER_AUTH_SECRETS: `3:${current}` });
    expect(provisioningConfig()).toEqual({ env, publicAddress: "https://finanzas.example.test", authSecrets: [{ version: 3, value: current }] });
  });

  it.each([
    ["APP_ENV", undefined],
    ["APP_ENV", "staging"],
    ["BETTER_AUTH_URL", undefined],
    ["BETTER_AUTH_URL", "https://finanzas.example.test/"],
    ["BETTER_AUTH_SECRETS", undefined],
    ["BETTER_AUTH_SECRETS", "sin-version"],
    ["DATABASE_URL", undefined],
    ["DATABASE_URL", "mysql://finanzas@db.example.test:3306/finanzas"],
  ])("refuses %s as %s, naming it", (name, value) => {
    stub({ [name]: value });
    refusedHere(name);
  });

  it("refuses an auth secret under 32 characters, naming it (FR-6)", () => {
    stub({ BETTER_AUTH_SECRETS: `1:${secret().slice(0, 31)}` });
    refusedHere("BETTER_AUTH_SECRETS");
  });

  it.each(["BETTER_AUTH_SECRET", "AUTH_SECRET", "BETTER_AUTH_TRUSTED_ORIGINS"])("refuses %s set, even empty, naming it", (name) => {
    for (const set of ["", secret()]) {
      stub({ [name]: set });
      refusedHere(name);
    }
  });
});

describe.each(["drill", "production"] as const)("the provisioning config under %s", (env) => {
  it("refuses a database password under 32 characters, naming it (FR-6)", () => {
    stubProduction({ APP_ENV: env, DATABASE_URL: database(hex().slice(0, 31)) });
    expect(provisioningConfig).toThrow(expect.objectContaining({ variables: ["DATABASE_URL"] }));
  });
});

describe.each(["development", "ci"] as const)("the provisioning config under %s", (env) => {
  it("takes a local origin over http and a database address with no password", () => {
    stubProduction({ APP_ENV: env, BETTER_AUTH_URL: "http://localhost:3000", DATABASE_URL: "postgres://finanzas@db.example.test/finanzas" });
    expect(provisioningConfig()).toMatchObject({ env, publicAddress: "http://localhost:3000" });
  });
});

describe("the provisioning config in production", () => {
  it("refuses a public address over http, naming it (FR-16)", () => {
    stubProduction({ BETTER_AUTH_URL: "http://finanzas.example.test" });
    expect(provisioningConfig).toThrow(expect.objectContaining({ variables: ["BETTER_AUTH_URL"] }));
  });
});
