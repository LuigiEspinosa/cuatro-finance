import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { describe, it, expect, vi } from "vitest";

// Resolved from this file, not the cwd, so the checks hold wherever vitest starts.
const fromRoot = (path: string) => new URL(`../${path}`, import.meta.url);

// pnpm's effective value for a setting, or undefined when unset. `--json` keeps a
// list a list; an unset key prints nothing with it and `undefined` without it.
const pnpmConfig = (key: string): unknown => {
  const out = execSync(`pnpm config get --json ${key}`, { cwd: fromRoot(""), encoding: "utf8" }).trim();
  if (out === "" || out === "undefined") return undefined;
  try {
    return JSON.parse(out);
  } catch {
    return out;
  }
};

// A registry version or range: semver comparators joined by spaces or `||`.
const version = String.raw`v?(?:\d+|[xX*])(?:\.(?:\d+|[xX*])){0,2}(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?`;
const comparator = String.raw`(?:(?:[~^]|[<>]=?|=)\s*)?${version}`;
const comparatorSet = String.raw`(?:${version}\s+-\s+${version}|${comparator}(?:\s+${comparator})*)`;
const registryRange = new RegExp(String.raw`^\s*${comparatorSet}(?:\s*\|\|\s*${comparatorSet})*\s*$`);

// An exact entry, scoped names and legacy uppercase names included:
// `name@1.2.3` or `@scope/name@1.2.3`.
const exactEntry = /^(?:@[a-z0-9][a-z0-9._~-]*\/)?[a-z0-9][a-z0-9._~-]*@\d+\.\d+\.\d+(?:-[0-9a-z.-]+)?(?:\+[0-9a-z.-]+)?$/i;

describe("repository config", () => {
  it("loads prisma.config.ts through the env file loader without DATABASE_URL, and names a seed script that exists", async () => {
    vi.stubEnv("DATABASE_URL", undefined);
    // A local env file must not refill the variable, or an env() regression would pass.
    const loadEnvFiles = vi.fn();
    vi.doMock("../lib/config/files", () => ({ loadEnvFiles }));
    const { default: config } = await import("../prisma.config");
    vi.unstubAllEnvs();
    // Deferred item 5: the Prisma CLI reads the env files the app reads.
    expect(loadEnvFiles).toHaveBeenCalledOnce();
    const script = config.migrations?.seed?.split(" ").at(-1);
    if (!script) throw new Error("prisma.config.ts names no seed script");
    expect(existsSync(fromRoot(script))).toBe(true);
  });

  it("keeps the .private/ and env file rules in the committed .gitignore", () => {
    const lines = readFileSync(fromRoot(".gitignore"), "utf8").split(/\r?\n/);
    expect(lines).toContain(".private/");
    expect(lines).toContain(".env*");
    expect(lines).toContain("!.env.example");
  });

  // NFR-6, AD-32: the release-age hold from Story 1.3 stands, and every
  // dependency resolves from the registry under it.
  it("keeps the release-age settings and registry-only dependencies", () => {
    expect(pnpmConfig("minimumReleaseAge"), "minimumReleaseAge").toBe(10080);
    expect(pnpmConfig("blockExoticSubdeps"), "blockExoticSubdeps").toBe(true);

    const excluded = pnpmConfig("minimumReleaseAgeExclude") ?? [];
    expect(Array.isArray(excluded), "minimumReleaseAgeExclude is a list").toBe(true);
    for (const entry of excluded as unknown[]) {
      expect(String(entry), "minimumReleaseAgeExclude").toMatch(exactEntry);
    }

    const pkg = JSON.parse(readFileSync(fromRoot("package.json"), "utf8"));
    // AD-32: no pnpm that predates the settings installs.
    expect(pkg.engines?.pnpm, "engines.pnpm").toBe(">=10.34.7");
    for (const field of ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies"]) {
      for (const [name, spec] of Object.entries<string>(pkg[field] ?? {})) {
        expect(spec, `${field}: ${name}`).toMatch(registryRange);
      }
    }
  }, 30_000);
});
