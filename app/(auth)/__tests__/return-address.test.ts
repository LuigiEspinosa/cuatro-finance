import { describe, expect, it } from "vitest";
import LoginPage from "@/app/(auth)/login/page";
import VerifyMFAPage from "@/app/(auth)/verify-mfa/page";

// AD-4: the sign-in pages carry the return address through the TOTP step. Each page hands its
// form the address the form leaves for; the forms only navigate there.
const visit = (returnTo?: string | string[]) => ({ searchParams: Promise.resolve(returnTo === undefined ? {} : { returnTo }) });
const address = "/accounts/cuenta-1?desde=2026-03-01&hasta=2026-03-31";

describe("the return address through sign-in", () => {
  it("passes an accepted address on to the TOTP step, filters included", async () => {
    const page = await LoginPage(visit(address));
    expect(page.props.children.props.verifyAddress).toBe("/verify-mfa?returnTo=%2Faccounts%2Fcuenta-1%3Fdesde%3D2026-03-01%26hasta%3D2026-03-31");
  });

  it("leaves the TOTP step for the accepted address", async () => {
    const page = await VerifyMFAPage(visit(address));
    expect(page.props.target).toBe(address);
  });

  it.each([
    ["no address", undefined],
    ["a refused address", "//example.test"],
    ["a repeated parameter", [address, "/dashboard"]],
  ])("with %s, sends the TOTP step no address and lands on /dashboard", async (_, returnTo) => {
    expect((await LoginPage(visit(returnTo))).props.children.props.verifyAddress).toBe("/verify-mfa");
    expect((await VerifyMFAPage(visit(returnTo))).props.target).toBe("/dashboard");
  });
});
