import { afterEach, expect, it, vi } from "vitest";
import { register } from "@/instrumentation";
import { installEffects } from "@/lib/db";
import { effects } from "@/lib/ops/effects";

// AD-3: the app installs the module layer's one effect list at startup. The worker joins this test in
// Story 4.1 and the MCP route in Story 7.3.
vi.mock("@/lib/db", () => ({ installEffects: vi.fn() }));
afterEach(() => vi.unstubAllEnvs());

it("installs the one list in the app's Node.js process, and nothing in its Edge copy", async () => {
  vi.stubEnv("NEXT_RUNTIME", "edge");
  await register();
  expect(installEffects).not.toHaveBeenCalled();
  vi.stubEnv("NEXT_RUNTIME", "nodejs");
  await register();
  expect(installEffects).toHaveBeenCalledTimes(1);
  expect(vi.mocked(installEffects).mock.calls[0]?.[0]).toBe(effects);
});
