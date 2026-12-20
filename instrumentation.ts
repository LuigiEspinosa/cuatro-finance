// Next calls this once per process, before the first request. It also copies this file into its Edge
// bundle, where lib/db cannot load, so the module is imported only inside the Node.js check.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") (await import("@/lib/ops/effects")).installEffects();
}
