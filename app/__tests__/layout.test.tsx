import { expect, it, vi } from "vitest";
import RootLayout from "@/app/layout";

// AD-19: the root layout renders every page per request, so its scripts carry the request's CSP nonce.
// connection() here settles only when released, and next/font runs only under Next's compiler.
const connection = vi.hoisted(() => vi.fn<() => Promise<void>>());
vi.mock("next/server", () => ({ connection }));
vi.mock("next/font/google", () => ({
  Geist: () => ({ variable: "fuente-geist" }),
  Geist_Mono: () => ({ variable: "fuente-geist-mono" }),
  JetBrains_Mono: () => ({ variable: "fuente-jetbrains" }),
}));

it("awaits connection() before it renders, so no page prerenders without a nonce", async () => {
  let release!: () => void;
  connection.mockImplementation(
    () =>
      new Promise<void>((resolve) => {
        release = resolve;
      }),
  );
  let rendered = false;
  const rendering = RootLayout({ children: null }).then((element) => {
    rendered = true;
    return element;
  });
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(connection).toHaveBeenCalledOnce();
  expect(rendered).toBe(false);
  release();
  expect(await rendering).toBeTruthy();
  expect(rendered).toBe(true);
});
