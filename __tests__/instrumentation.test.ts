import { randomBytes } from "node:crypto";
import { afterEach, beforeEach, expect, it, vi, type MockInstance } from "vitest";
import { register } from "@/instrumentation";
import { stubProduction } from "@/lib/config/__tests__/env";
import { log } from "@/lib/log";
import { installEffects } from "@/lib/ops/effects";

// AD-30: the app's start in its Node.js process. process.exit throws here, so nothing runs past it.
vi.mock("@/lib/ops/effects", () => ({ installEffects: vi.fn() }));
vi.mock("@/lib/log", async (importOriginal) => ({ ...(await importOriginal<typeof import("@/lib/log")>()), log: vi.fn() }));

let exit: MockInstance<typeof process.exit>;
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("NEXT_RUNTIME", "nodejs");
  exit = vi.spyOn(process, "exit").mockImplementation(() => {
    throw new Error("process.exit");
  });
});
afterEach(() => {
  exit.mockRestore();
  vi.unstubAllEnvs();
});

it("ends a production start without the Access settings with exit code 1, before the effects install", async () => {
  stubProduction({ ACCESS_TEAM_DOMAIN: undefined, ACCESS_AUD: undefined });
  await expect(register()).rejects.toThrow("process.exit");
  expect(exit).toHaveBeenCalledExactlyOnceWith(1);
  expect(vi.mocked(log).mock.calls).toEqual([
    ["config_invalid", { code: "access_team_domain" }],
    ["config_invalid", { code: "access_aud" }],
  ]);
  expect(installEffects).not.toHaveBeenCalled();
});

it.each(["RELEASE", "BETTER_AUTH_URL", "BETTER_AUTH_SECRETS", "DATABASE_URL"])("ends a start without %s with exit code 1, one config_invalid line naming it", async (name) => {
  vi.stubEnv(name, undefined);
  await expect(register()).rejects.toThrow("process.exit");
  expect(exit).toHaveBeenCalledExactlyOnceWith(1);
  expect(vi.mocked(log).mock.calls).toEqual([["config_invalid", { code: name.toLowerCase() }]]);
  expect(installEffects).not.toHaveBeenCalled();
});

it("ends a start with BETTER_AUTH_SECRET set with exit code 1, one config_invalid line naming it", async () => {
  vi.stubEnv("BETTER_AUTH_SECRET", randomBytes(32).toString("base64url"));
  await expect(register()).rejects.toThrow("process.exit");
  expect(exit).toHaveBeenCalledExactlyOnceWith(1);
  expect(vi.mocked(log).mock.calls).toEqual([["config_invalid", { code: "better_auth_secret" }]]);
  expect(installEffects).not.toHaveBeenCalled();
});

it("installs the effects under ci, and does not exit", async () => {
  vi.stubEnv("APP_ENV", "ci");
  await register();
  expect(installEffects).toHaveBeenCalledTimes(1);
  expect(exit).not.toHaveBeenCalled();
  expect(log).not.toHaveBeenCalled();
});

it("does nothing in the Edge runtime, where the config and lib/db never load", async () => {
  vi.stubEnv("NEXT_RUNTIME", "edge");
  vi.stubEnv("APP_ENV", undefined);
  await register();
  expect(exit).not.toHaveBeenCalled();
  expect(installEffects).not.toHaveBeenCalled();
  expect(log).not.toHaveBeenCalled();
});
