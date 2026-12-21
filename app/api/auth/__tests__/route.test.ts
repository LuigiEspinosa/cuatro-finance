import { afterEach, describe, expect, it, vi } from "vitest";
import { GET, POST } from "@/app/api/auth/[...all]/route";
import { log } from "@/lib/log";

// NFR-7, AD-31: better-auth's handler, mocked, behind the route's one catch. The logger's own
// tests read the line it writes; here its event and fields.
const handler = vi.hoisted(() => vi.fn<(request: Request) => Promise<Response>>());
vi.mock("@/lib/access/auth", () => ({ auth: { handler } }));
vi.mock("@/lib/log", async (importOriginal) => ({ ...(await importOriginal<typeof import("@/lib/log")>()), log: vi.fn() }));

afterEach(() => {
  vi.clearAllMocks();
});

describe.each([
  ["GET", GET],
  ["POST", POST],
] as const)("%s", (method, route) => {
  const request = new Request("http://localhost/api/auth/get-session", { method });

  it("hands the request to better-auth and its response back as it is, writing nothing", async () => {
    const answered = Response.json({ code: "INVALID_EMAIL_OR_PASSWORD" }, { status: 401 });
    handler.mockResolvedValueOnce(answered);
    expect(await route(request)).toBe(answered);
    expect(handler).toHaveBeenCalledExactlyOnceWith(request);
    expect(log).not.toHaveBeenCalled();
  });

  it("answers an error thrown out of better-auth with a 500 and no body, and one auth_request_failed line with its code", async () => {
    handler.mockRejectedValueOnce(Object.assign(new Error("fila de prueba"), { code: "P2039", meta: { driverAdapterError: { cause: { originalCode: "P0001" } } } }));
    const response = await route(request);
    expect(response.status).toBe(500);
    expect(response.body).toBeNull();
    expect(log).toHaveBeenCalledExactlyOnceWith("auth_request_failed", { code: "P0001" });
  });
});
