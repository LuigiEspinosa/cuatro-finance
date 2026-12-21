import { afterEach, beforeEach, expect, it, vi, type MockInstance } from "vitest";
import { register } from "@/instrumentation";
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
  vi.stubEnv("APP_ENV", "production");
  vi.stubEnv("ACCESS_TEAM_DOMAIN", undefined);
  vi.stubEnv("ACCESS_AUD", undefined);
  await expect(register()).rejects.toThrow("process.exit");
  expect(exit).toHaveBeenCalledExactlyOnceWith(1);
  expect(vi.mocked(log).mock.calls).toEqual([
    ["config_invalid", { code: "access_team_domain" }],
    ["config_invalid", { code: "access_aud" }],
  ]);
  expect(installEffects).not.toHaveBeenCalled();
});

it("installs the effects under ci, and does not exit", async () => {
  vi.stubEnv("APP_ENV", "ci");
  await register();
  expect(installEffects).toHaveBeenCalledTimes(1);
  expect(exit).not.toHaveBeenCalled();
  expect(log).not.toHaveBeenCalled();
});
