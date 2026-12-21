// Next calls this once per process, before the first request. It also copies this file into its Edge
// bundle, where lib/db cannot load, so each module is imported only inside the Node.js check.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    // AD-30: an invalid config ends the start. Next logs a throw from register() and keeps serving,
    // every request a 500, so the process exits instead.
    if (!(await import("@/lib/access/ingress")).configured()) process.exit(1);
    (await import("@/lib/ops/effects")).installEffects();
  }
}
