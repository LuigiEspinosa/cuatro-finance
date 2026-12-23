import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { allEnvFiles, envFiles, loadEnvFiles } from "@/lib/config/files";

// Deferred item 5, AD-30: one way to load the environment, over fictional env files in a folder made
// for each case, the process environment put back after it.
type NextEnv = {
  initialEnv: Record<string, string | undefined> | undefined;
  updateInitialEnv(env: Record<string, string | undefined>): void;
  loadEnvConfig(folder: string, dev: boolean, log: { info(): void; error(): void }, forceReload: boolean): unknown;
};
// Next's own loader, resolved from next's folder: the app takes no dependency on @next/env.
const nextEnv = createRequire(createRequire(import.meta.url).resolve("next/package.json"))("@next/env") as NextEnv;

// The variables the fictional files set, and those the cases set or Next's loader marks.
const variables = ["CLAVE_PRUEBA", "SOLO_LOCAL", "SOLO_BASE", "DEL_PROCESO", "VACIA_EN_PROCESO"];
const stubbed = [...variables, "APP_ENV", "NODE_ENV", "__NEXT_PROCESSED_ENV"];
const valuesNow = () => Object.fromEntries(variables.map((name) => [name, process.env[name]]));

let folder = "";
const write = (files: Record<string, string>) => {
  for (const [name, text] of Object.entries(files)) writeFileSync(join(folder, name), text);
};
// Each stub records the variable as it was, so unstubAllEnvs puts it back, a file's value included.
const cleared = () => {
  for (const name of stubbed) vi.stubEnv(name, undefined);
};

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), "entorno-prueba-"));
  cleared();
});
afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(folder, { recursive: true, force: true });
});

describe("the files a mode reads", () => {
  it("lists each mode's files that exist, in Next's order", () => {
    write(Object.fromEntries([".env.development.local", ".env.local", ".env.development", ".env.production.local", ".env.production", ".env.test.local", ".env.test", ".env"].map((name) => [name, ""])));
    expect(envFiles(folder, "development")).toEqual([".env.development.local", ".env.local", ".env.development", ".env"]);
    expect(envFiles(folder, "production")).toEqual([".env.production.local", ".env.local", ".env.production", ".env"]);
    expect(envFiles(folder, "test")).toEqual([".env.test.local", ".env.test", ".env"]);
    // Every mode's, the development, production and test lists in that order, each file once.
    expect(allEnvFiles(folder)).toEqual([".env.development.local", ".env.local", ".env.development", ".env", ".env.production.local", ".env.production", ".env.test.local", ".env.test"]);
    rmSync(join(folder, ".env.local"));
    expect(envFiles(folder, "production")).toEqual([".env.production.local", ".env.production", ".env"]);
  });
});

describe("loading outside production", () => {
  it("takes a variable from the first file that sets it: .env.development.local, .env.local, .env.development, then .env", () => {
    const order = [".env.development.local", ".env.local", ".env.development", ".env"];
    write(Object.fromEntries(order.map((name) => [name, `CLAVE_PRUEBA=${name}\n`])));
    for (const name of order) {
      loadEnvFiles(folder);
      expect(process.env.CLAVE_PRUEBA).toBe(name);
      vi.stubEnv("CLAVE_PRUEBA", undefined);
      rmSync(join(folder, name));
    }
  });

  it("keeps a variable the process environment sets, an empty value included", () => {
    write({ ".env": "DEL_PROCESO=archivo\nVACIA_EN_PROCESO=archivo\n" });
    vi.stubEnv("DEL_PROCESO", "proceso");
    vi.stubEnv("VACIA_EN_PROCESO", "");
    loadEnvFiles(folder);
    expect([process.env.DEL_PROCESO, process.env.VACIA_EN_PROCESO]).toEqual(["proceso", ""]);
  });

  it("reads the test files under NODE_ENV=test, never .env.local", () => {
    vi.stubEnv("NODE_ENV", "test");
    write({ ".env.local": "SOLO_LOCAL=local\nCLAVE_PRUEBA=local\n", ".env.test.local": "CLAVE_PRUEBA=prueba-local\n", ".env.test": "CLAVE_PRUEBA=prueba\n" });
    loadEnvFiles(folder);
    expect([process.env.SOLO_LOCAL, process.env.CLAVE_PRUEBA]).toEqual([undefined, "prueba-local"]);
  });

  it("skips a missing file, reading the working folder by default", () => {
    write({ ".env": "SOLO_BASE=base\n" });
    const cwd = vi.spyOn(process, "cwd").mockReturnValue(folder);
    try {
      loadEnvFiles();
    } finally {
      cwd.mockRestore();
    }
    expect(process.env.SOLO_BASE).toBe("base");
  });
});

describe("Next's own loader", () => {
  // Every file of both modes, a variable repeated across them, a quoted value, a comment, and two
  // variables the process environment sets, one of them empty.
  const files = {
    ".env.development.local": "CLAVE_PRUEBA=desarrollo-local\n",
    ".env.local": 'CLAVE_PRUEBA=local\nSOLO_LOCAL="valor local"\n',
    ".env.development": "CLAVE_PRUEBA=desarrollo\n",
    ".env.test.local": "CLAVE_PRUEBA=prueba-local\n",
    ".env.test": "CLAVE_PRUEBA=prueba\n",
    ".env": "# comentario de prueba\nCLAVE_PRUEBA=base\nSOLO_BASE='valor base'\nDEL_PROCESO=archivo\nVACIA_EN_PROCESO=archivo\n",
  };
  const expected = {
    development: { CLAVE_PRUEBA: "desarrollo-local", SOLO_LOCAL: "valor local", SOLO_BASE: "valor base", DEL_PROCESO: "proceso", VACIA_EN_PROCESO: "" },
    test: { CLAVE_PRUEBA: "prueba-local", SOLO_LOCAL: undefined, SOLO_BASE: "valor base", DEL_PROCESO: "proceso", VACIA_EN_PROCESO: "" },
  };
  const prepared = (mode: "development" | "test") => {
    cleared();
    vi.stubEnv("NODE_ENV", mode === "test" ? "test" : undefined);
    vi.stubEnv("DEL_PROCESO", "proceso");
    vi.stubEnv("VACIA_EN_PROCESO", "");
  };

  it.each(["development", "test"] as const)("reads in %s mode the value next dev reads for every variable", (mode) => {
    write(files);
    prepared(mode);
    loadEnvFiles(folder);
    const ours = valuesNow();
    vi.unstubAllEnvs();
    prepared(mode);
    // Next's loader puts back the environment of its first call before each later one, so that
    // environment becomes this case's own first.
    const initial = Object.fromEntries(Object.keys(nextEnv.initialEnv ?? {}).map((name) => [name, undefined]));
    nextEnv.updateInitialEnv({ ...initial, ...process.env });
    nextEnv.loadEnvConfig(folder, true, { info: () => undefined, error: () => undefined }, true);
    expect(valuesNow()).toEqual(ours);
    expect(ours).toEqual(expected[mode]);
  });
});

describe("production (AD-30)", () => {
  it("refuses beside an env file when the process sets APP_ENV production, naming the file and loading nothing", () => {
    write({ ".env.local": "CLAVE_PRUEBA=local\n" });
    vi.stubEnv("APP_ENV", "production");
    expect(() => loadEnvFiles(folder)).toThrow("Production reads only the process environment and refuses to run beside .env.local.");
    expect(process.env.CLAVE_PRUEBA).toBeUndefined();
  });

  it("refuses beside another mode's env file, naming it", () => {
    write({ ".env.production": "CLAVE_PRUEBA=produccion\n" });
    vi.stubEnv("APP_ENV", "production");
    expect(() => loadEnvFiles(folder)).toThrow("Production reads only the process environment and refuses to run beside .env.production.");
  });

  it("refuses once a file sets APP_ENV production, after loading it", () => {
    write({ ".env.development": "CLAVE_PRUEBA=desarrollo\n", ".env": "APP_ENV=production\n" });
    expect(() => loadEnvFiles(folder)).toThrow("Production reads only the process environment and refuses to run beside .env.development, .env.");
    expect([process.env.APP_ENV, process.env.CLAVE_PRUEBA]).toEqual(["production", "desarrollo"]);
  });

  it("loads nothing and refuses nothing with no env file", () => {
    vi.stubEnv("APP_ENV", "production");
    expect(() => loadEnvFiles(folder)).not.toThrow();
    expect(valuesNow()).toEqual(Object.fromEntries(variables.map((name) => [name, undefined])));
  });
});

describe("load-env", () => {
  it("runs the loader once, as the first import of a process that reads env files itself", async () => {
    const loadEnvFiles = vi.fn();
    vi.doMock("@/lib/config/files", () => ({ loadEnvFiles }));
    try {
      await import("@/lib/config/load-env");
    } finally {
      vi.doUnmock("@/lib/config/files");
    }
    expect(loadEnvFiles).toHaveBeenCalledExactlyOnceWith();
  });
});
