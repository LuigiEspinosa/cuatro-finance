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
};

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    // Project-level Claude skills ship their own tests, and owner-private
    // material is never scripted over (see AGENTS.md): never collect either.
    exclude: [...configDefaults.exclude, ".claude/**", ".private/**"],
    env: {
      // Provides a valid key for all tests that import lib/crypto.ts
      ENCRYPTION_KEY:
        "b2c80087a045112453054a988336ff2b1a26fe0a892fca07a64a9a4e802f8a34",
      // AD-16: the environment lib/access counts attempts in, with its one fixed local source.
      APP_ENV: "ci",
    },
    projects: [
      { extends: true, test: { name: "unit", exclude: ["**/*.int.test.ts"] } },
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
        // better-auth's handler, mounted in one line with no logic of ours; count it once it holds any.
        "app/api/auth/**",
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
