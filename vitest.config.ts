import { randomBytes } from "node:crypto";
import { configDefaults, defineConfig } from "vitest/config";
import path from "path";

// NFR-10: one threshold per counted category; coverage counts exactly these paths.
const thresholds = {
  "lib/{money.ts,money/**}": { statements: 100, branches: 100 },
  "app/**/route.ts": { lines: 80 },
  "app/**/actions.ts": { lines: 80 },
  "lib/core/**": { lines: 80 },
  // The feature modules of AD-1, counted together.
  "lib/{access,connection,accounts,ledger,import,categorization,review,undo,planning,compute,alerts,rates,settings,ops}/**":
    { lines: 80 },
  // NFR-7, AD-31: the one logger, every line and branch.
  "lib/log/**": { lines: 100, branches: 100 },
  // AD-30, AD-19: the config module and the two root files holding the start check and the Access check.
  "lib/config/**": { lines: 100, branches: 100 },
  "middleware.ts": { lines: 100, branches: 100 },
  "instrumentation.ts": { lines: 100, branches: 100 },
  // FR-7: the authenticated cipher, every line and branch.
  "lib/crypto/**": { lines: 100, branches: 100 },
  // FR-2, AD-16: the provisioning command and its prompt.
  "lib/access/provision.ts": { lines: 100, branches: 100 },
};

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    // Project-level Claude skills ship their own tests, and owner-private
    // material is never scripted over (see AGENTS.md): never collect either.
    exclude: [...configDefaults.exclude, ".claude/**", ".private/**"],
    env: {
      // AD-16: the environment lib/access counts attempts in, with its one fixed local source.
      APP_ENV: "ci",
      // AD-30: the rest of the app's config, its secret list made when this file loads.
      RELEASE: "1",
      BETTER_AUTH_URL: "http://localhost:3000",
      BETTER_AUTH_SECRETS: `1:${randomBytes(32).toString("base64url")}`,
    },
    projects: [
      // A database address no unit test connects to; the int project takes its own from the shell.
      { extends: true, test: { name: "unit", exclude: ["**/*.int.test.ts"], env: { DATABASE_URL: "postgresql://ficticio@127.0.0.1:1/ninguna" } } },
      {
        extends: true,
        test: { name: "int", include: ["**/*.int.test.ts"], globalSetup: ["__tests__/throwaway-database.ts"] },
      },
    ],
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      include: Object.keys(thresholds),
      exclude: [
        // AD-5: the old JSON API retires with the old screens in Epic 3; remove this line then.
        "app/api/accounts/**",
      ],
      thresholds,
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
});
