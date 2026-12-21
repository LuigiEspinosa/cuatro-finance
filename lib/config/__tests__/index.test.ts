import { randomBytes } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { appConfig, ConfigError } from "@/lib/config";

// AD-19, AD-30: the app process's config, over fictional Access settings made for the run.
const team = "equipo-prueba.cloudflareaccess.com";
const audience = randomBytes(32).toString("hex");

beforeEach(() => {
  vi.stubEnv("ACCESS_TEAM_DOMAIN", undefined);
  vi.stubEnv("ACCESS_AUD", undefined);
});
afterEach(() => {
  vi.unstubAllEnvs();
});

const production = (settings: { ACCESS_TEAM_DOMAIN?: string; ACCESS_AUD?: string }) => {
  vi.stubEnv("APP_ENV", "production");
  for (const [name, value] of Object.entries(settings)) vi.stubEnv(name, value);
};
// The ConfigError appConfig throws: the failing names, and a message naming them and no value.
const refused = (...variables: string[]) => {
  expect(appConfig).toThrow(ConfigError);
  expect(appConfig).toThrow(expect.objectContaining({ variables, message: `The config does not parse: ${variables.join(", ")}.` }));
};

describe("production", () => {
  it("holds the team domain and the audience", () => {
    production({ ACCESS_TEAM_DOMAIN: team, ACCESS_AUD: audience });
    expect(appConfig()).toEqual({ env: "production", access: { teamDomain: team, audience } });
  });

  it.each([
    ["ACCESS_TEAM_DOMAIN", { ACCESS_AUD: audience }],
    ["ACCESS_AUD", { ACCESS_TEAM_DOMAIN: team }],
  ])("refuses a start without %s, naming it", (name, settings) => {
    production(settings);
    refused(name);
  });

  it("refuses a start without either, naming both", () => {
    production({});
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
    production({ ACCESS_TEAM_DOMAIN: value, ACCESS_AUD: audience });
    refused("ACCESS_TEAM_DOMAIN");
  });

  it("takes a one-character and a 63-character team name", () => {
    for (const name of ["e", "e".repeat(63)]) {
      production({ ACCESS_TEAM_DOMAIN: `${name}.cloudflareaccess.com`, ACCESS_AUD: audience });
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
    production({ ACCESS_TEAM_DOMAIN: team, ACCESS_AUD: value() });
    refused("ACCESS_AUD");
  });
});

describe("outside production", () => {
  it.each(["development", "ci", "drill"] as const)("runs %s without the Access settings, and never reads them", (env) => {
    vi.stubEnv("APP_ENV", env);
    expect(appConfig()).toEqual({ env });
    vi.stubEnv("ACCESS_TEAM_DOMAIN", "no-es-un-dominio");
    vi.stubEnv("ACCESS_AUD", "no-es-una-audiencia");
    expect(appConfig()).toEqual({ env });
  });

  it.each([undefined, "", "staging", "test", "PRODUCTION"])("refuses APP_ENV %s in every environment, naming APP_ENV", (env) => {
    vi.stubEnv("APP_ENV", env);
    refused("APP_ENV");
  });
});
