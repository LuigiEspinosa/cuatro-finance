// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from "eslint-plugin-storybook";

import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// NFR-1 and AD-13: money arithmetic runs only in lib/money. A money name holds one of
// AD-13's ten words, singular or plural, as a whole word in camelCase, PascalCase,
// snake_case or SCREAMING_SNAKE_CASE.
const words = ["amounts?", "balances?", "centavos?", "payments?", "principals?", "prices?", "quantity", "quantities", "rates?", "costs?", "fees?"];
const capitalized = words.map((word) => `${word[0].toUpperCase()}${word.slice(1)}`);
const moneyName = `/(?:^|_)(?:${words.join("|")})(?=$|_|[A-Z0-9])|(?:${capitalized.join("|")})(?=$|_|[A-Z0-9])|(?:^|_)(?:${words.join("|").toUpperCase()})(?=$|_|[0-9])/`;

// A money operand is a money identifier, a member by money property name or string key, or an
// indexed money array.
const money = `:matches(Identifier[name=${moneyName}], MemberExpression[computed=false][property.name=${moneyName}], MemberExpression[computed=true][property.value=${moneyName}], MemberExpression[computed=true][object.name=${moneyName}], MemberExpression[computed=true][object.computed=false][object.property.name=${moneyName}])`;
const wrapper = ":matches(TSNonNullExpression, TSAsExpression, TSSatisfiesExpression, TSTypeAssertion, ChainExpression)";
// A shell is a wrapper, ?? or ||; a ternary, an await, a template key and && stay with review.
const shell = `:matches(${wrapper}, LogicalExpression[operator='??'], LogicalExpression[operator='||'])`;
// ponytail: esquery cannot repeat a step, so the operand sits bare or inside up to three stacked
// shells; a deeper stack stays with review.
const operand = (parent) => `:matches(${[0, 1, 2, 3].map((depth) => [parent, ...Array(depth).fill(shell), money].join(" > ")).join(", ")})`;

// esquery regex literals cannot hold "/", so every operator is matched as a string attribute.
const arithmetic = (operators, message) => ({ selector: operand(`:matches(${operators.join(", ")})`), message });
const moneyRule = "Money arithmetic belongs in lib/money (NFR-1)";
// AD-13: no float holds money. Number(), new Number(), parseFloat() and parseInt() are refused with a
// money operand anywhere inside them, and a toNumber member everywhere, called or not, since every
// decimal.js value here is money, a quantity, a rate or a price.
const coercions = [
  {
    selector: `:matches(CallExpression[callee.name=/^(?:Number|parseFloat|parseInt)$/], CallExpression[callee.object.name='Number'][callee.property.name=/^parse(?:Float|Int)$/], NewExpression[callee.name='Number']):has(${money})`,
    message: "No float holds money: parse amounts with parseAmount() and convert them with fromCentavos() or toCentavos(), never Number, parseFloat or parseInt (AD-13).",
  },
  {
    selector: ":matches(MemberExpression[computed=false][property.name='toNumber'], MemberExpression[computed=true][property.value='toNumber'])",
    message: "No float holds money: every decimal value is money, a quantity, a rate or a price, so only lib/money reads one, never through toNumber (AD-13).",
  },
];
const moneySelectors = [
  arithmetic(
    ["BinaryExpression[operator='+']", "AssignmentExpression[operator='+=']", "UpdateExpression[operator='++']"],
    `${moneyRule}: add amounts with add() or sum().`,
  ),
  arithmetic(
    ["BinaryExpression[operator='-']", "AssignmentExpression[operator='-=']", "UpdateExpression[operator='--']", "UnaryExpression[operator='-']"],
    `${moneyRule}: subtract amounts with subtract().`,
  ),
  arithmetic(
    ["BinaryExpression[operator='*']", "AssignmentExpression[operator='*=']"],
    `${moneyRule}: multiply amounts with multiply().`,
  ),
  arithmetic(
    [
      "BinaryExpression[operator='/']",
      "BinaryExpression[operator='%']",
      "BinaryExpression[operator='**']",
      "AssignmentExpression[operator='/=']",
      "AssignmentExpression[operator='%=']",
      "AssignmentExpression[operator='**=']",
      "UnaryExpression[operator='+']",
    ],
    `${moneyRule}: divide amounts with split(), and take a remainder of, raise or coerce them only there.`,
  ),
  ...coercions,
];

// AD-8: outside lib/db a business date (a name ending in _date) is a BusinessDate, never a
// JavaScript Date. Reported: a new Date() as the value of such a property (named or string key),
// assignment, declarator, default or class field, bare or inside one wrapper; such an identifier
// or member (named or string key) anywhere inside the arguments of new Date() or a Date.*() call,
// since no Date is built from a business date; a Date type in the annotation of such an
// identifier, property signature or class field.
const dateName = "/_date$/";
const newDate = "NewExpression[callee.name='Date']";
const dateHolder = `:matches(${[
  `Property[computed=false][key.name=${dateName}]`,
  `Property[key.value=${dateName}]`,
  `AssignmentExpression[left.name=${dateName}]`,
  `AssignmentExpression[left.computed=false][left.property.name=${dateName}]`,
  `AssignmentExpression[left.computed=true][left.property.value=${dateName}]`,
  `VariableDeclarator[id.name=${dateName}]`,
  `AssignmentPattern[left.name=${dateName}]`,
  `PropertyDefinition[computed=false][key.name=${dateName}]`,
  `PropertyDefinition[key.value=${dateName}]`,
].join(", ")})`;
// A member's own property name is not a value: only the member is reported.
const dateValue = `:matches(Identifier[name=${dateName}]:not(MemberExpression[computed=false] > Identifier.property), MemberExpression[computed=false][property.name=${dateName}], MemberExpression[computed=true][property.value=${dateName}])`;
const dateTyped = `:matches(${[
  `Identifier[name=${dateName}]`,
  `TSPropertySignature[computed=false][key.name=${dateName}]`,
  `TSPropertySignature[key.value=${dateName}]`,
  `PropertyDefinition[computed=false][key.name=${dateName}]`,
  `PropertyDefinition[key.value=${dateName}]`,
].join(", ")})`;
const dateRule = {
  selector: `:matches(${[
    `${dateHolder} > ${newDate}`,
    `${dateHolder} > ${wrapper} > ${newDate}`,
    `:matches(${newDate}, CallExpression[callee.object.name='Date']) ${dateValue}`,
    `${dateTyped} > TSTypeAnnotation TSTypeReference[typeName.name='Date']`,
  ].join(", ")})`,
  message: "Outside lib/db a *_date value is a BusinessDate from lib/core/dates, never a JavaScript Date (AD-8).",
};
const dateColumns = ["lib/db.ts", "lib/db/**"];

// AD-1: no-restricted-imports never sees import(), so governed trees load that way only a
// package or a path inside their own folder.
const dynamicImport = {
  selector: "ImportExpression:matches([source.type!='Literal'], [source.value=/^@\\x2F|(?:^|\\x2F)\\.\\.(?:\\x2F|$)/])",
  message: "A dynamic import() takes only a package or a ./ path inside its own folder; import across trees statically with the @/ alias (AD-1).",
};

const rawSql = "Raw SQL runs only through the parameterized template form of $queryRaw or $executeRaw (AD-1).";

// Every no-restricted-imports pattern is a case-sensitive regex.
const restrict = (regex, message, more = {}) => ({ regex, caseSensitive: true, message, ...more });
// The same pattern for import(); esquery regex literals cannot hold "/", so it becomes \x2F.
const loads = ({ regex, message }) => ({ selector: `ImportExpression[source.value=/${regex.replaceAll("/", "\\x2F")}/]`, message });

const prismaValues = restrict(
  "^(?:(?:@/|(?:\\.\\.?/)+)generated/prisma|@prisma/client)(?:/|$)",
  "Only lib/db and lib/access import Prisma client values; use import type here (AD-1).",
  { allowTypeImports: true },
);
const prismaLoads = loads(prismaValues);
const prismaHolders = [...dateColumns, "lib/access/**"];
// The Postgres driver and its Prisma adapter: values only in lib/db.
const driver = "Only lib/db imports values from pg and @prisma/adapter-pg; use import type here (AD-1).";
const driverValues = restrict("^(?:pg|@prisma/adapter-pg)(?:/|$)", driver, { allowTypeImports: true });
const driverLoads = loads(driverValues);
const climbing = restrict("(?:^|/)\\.\\.(?:/|$)", "Import across folders with the @/ alias, never a climbing ../ path (AD-1).");
// A single file's ./ reaches the old lib files and every other tree.
const sameFolder = restrict("^\\.(?:/|$)", "A single-file tree imports other files with the @/ alias, never ./ (AD-1).");
const singleFiles = ["lib/money.ts", "lib/db.ts", "lib/crypto.ts", "middleware.ts", "proxy.ts"];
const moneyLayer = ["lib/money.ts", "lib/money/**"];
const currencyDisplay = "components/atoms/CurrencyDisplay/**"; // Epic 3: leaves with the old screens (AD-21).

// AD-1's finer limits; type imports are exempt from both.
const entryLimits = [
  restrict("^@/lib/core(?!/(?:errors|strings|dates)(?:/|$))", "Entry adapters take from lib/core only its errors, strings and dates (AD-1).", {
    allowTypeImports: true,
  }),
  restrict("^@/lib/money(?:/|$)", "Entry adapters take only format* functions from lib/money; feature modules compute amounts (AD-1).", {
    allowTypeImports: true,
    allowImportNamePattern: "^format",
  }),
];
const componentLimits = [
  restrict("^@/lib/core(?!/(?:strings|dates)(?:/|$))", "Components take from lib/core only its strings and dates (AD-1).", {
    allowTypeImports: true,
  }),
  restrict(
    "^@/lib/(?:money|core/dates)(?:/|$)",
    "Components take only format* functions from lib/money and lib/core/dates; data arrives as props (AD-1).",
    { allowTypeImports: true, allowImportNamePattern: "^format" },
  ),
];

// AD-1's feature modules. Each owns its repository at lib/db/<module>, file or folder.
const modules = ["access", "connection", "accounts", "ledger", "import", "categorization", "review", "undo", "planning", "compute", "alerts", "rates", "settings", "ops"];
const repositories = (owner) =>
  restrict(
    `^@/lib/db/(?:${modules.filter((name) => name !== owner).join("|")})(?:/|\\.|$)`,
    "A feature module uses another module's commands and queries, never its repository (AD-1).",
  );
const connectionTools = restrict("^(?:\\./)+tools(?:/|$)", "lib/connection never imports its AI tools; the tools import the module (AD-1).");

// Import addresses after "@/" of AD-1's trees.
const address = {
  screens: "app(?!/mcp(?:/|$))",
  tools: "app/mcp|lib/connection/tools",
  jobs: "worker",
  seed: "prisma",
  modules: `lib/(?:${modules.map((name) => (name === "connection" ? "connection(?!/tools(?:/|$))" : name)).join("|")})`,
  core: "lib/money|lib/core",
  db: "lib/db",
  services: "lib/config|lib/log|lib/crypto",
  config: "lib/config",
  log: "lib/log",
  crypto: "lib/crypto",
  components: "components",
  client: "generated/prisma",
};

// AD-1's diagram, one row per tree: its files and the trees it may import. Every tree may
// also import Prisma client types; only lib/db and lib/access take its values, and only lib/db
// the driver's.
const trees = [
  {
    files: ["app/**", "middleware.ts", "proxy.ts"],
    ignores: ["app/mcp/**"],
    reaches: ["screens", "modules", "components", "core", "services"],
    limits: entryLimits,
    message: "Screens import only feature modules, components, the domain core, lib/config, lib/log and lib/crypto (AD-1).",
  },
  {
    files: ["app/mcp/**", "lib/connection/tools/**"],
    reaches: ["tools", "modules", "core", "services"],
    limits: entryLimits,
    message: "AI tools import only feature modules, the domain core, lib/config, lib/log and lib/crypto (AD-1).",
  },
  {
    files: ["worker/**"],
    reaches: ["jobs", "modules", "core", "services"],
    limits: entryLimits,
    message: "Jobs import only feature modules, the domain core, lib/config, lib/log and lib/crypto (AD-1).",
  },
  // prisma/ is not drawn and takes the entry adapters' allowlist.
  {
    files: ["prisma/**"],
    reaches: ["seed", "modules", "core", "services"],
    limits: entryLimits,
    message: "prisma/ imports only feature modules, the domain core, lib/config, lib/log and lib/crypto (AD-1).",
  },
  ...modules.map((name) => ({
    files: [`lib/${name}/**`],
    ignores: name === "connection" ? ["lib/connection/tools/**"] : [],
    reaches: ["modules", "core", "db", "services"],
    limits: [repositories(name)],
    prismaValues: name === "access",
    message: "Feature modules import only feature modules, the domain core, lib/db, lib/config, lib/log and lib/crypto (AD-1).",
  })),
  {
    files: ["lib/money.ts", "lib/money/**", "lib/core/**"],
    reaches: ["core"],
    message: "The domain core imports only lib/money and lib/core (AD-1).",
  },
  {
    files: ["lib/db.ts", "lib/db/**"],
    reaches: ["db", "core", "services"],
    prismaValues: true,
    driverValues: true,
    message: "lib/db imports only the domain core, lib/config, lib/log, lib/crypto and the Prisma client (AD-1).",
  },
  // Each cross-cutting service imports only itself and the domain core.
  ...["config", "log", "crypto"].map((name) => ({
    files: name === "crypto" ? ["lib/crypto.ts", "lib/crypto/**"] : [`lib/${name}/**`],
    reaches: [name, "core"],
    message: `lib/${name} imports only itself and the domain core (AD-1).`,
  })),
  {
    files: ["components/**"],
    reaches: ["components", "core"],
    limits: componentLimits,
    message: "Components import only components and the domain core's strings and formatters (AD-1).",
  },
];

const tests = ["**/__tests__/**", "**/*.test.*"];

// Shipped code that predates the plan: outside the layer and dynamic import checks until
// the named story retires it (deferred-work.md lists the lines each story deletes).
const layerExclusions = [
  "app/(app)/accounts/**", // Epic 3 replaces the old screens (AD-5).
  "app/(app)/dashboard/**", // Epic 3 replaces the old screens (AD-5).
  "app/(app)/layout.tsx", // Epic 3 replaces the old screens (AD-5).
  "app/(auth)/login/**", // Epic 3 replaces the old screens (AD-5).
  "app/(auth)/setup-mfa/**", // Epic 3 replaces the old screens (AD-5).
  "app/(auth)/verify-mfa/**", // Epic 3 replaces the old screens (AD-5).
  "app/api/accounts/**", // Epic 3 retires the old JSON API with the old screens (AD-5).
  "app/layout.tsx", // Epic 3 replaces the old screens (AD-5).
  "components/atoms/**", // Epic 3: leaves with the old screens (AD-21).
  "components/molecules/**", // Epic 3: leaves with the old screens (AD-21).
  "components/ui/**", // Epic 3: leaves with the old screens (AD-21).
  "components/layout/**", // Epic 3: leaves with the old screens (AD-21).
  "app/api/auth/**", // Story 2.7 moves better-auth's server instance into lib/access.
  "prisma/seed/admin.ts", // Story 2.14 splits the seed.
];

// One block per file pattern of each tree, each setting both rules' complete lists.
const treeBlocks = trees.flatMap(({ files, ignores = [], reaches, limits = [], prismaValues: takesValues = false, driverValues: takesDriver = false, message }) =>
  files.map((file) => {
    // The relative limits bind import() too.
    const local = [...(singleFiles.includes(file) ? [sameFolder] : []), ...(file === "lib/connection/**" ? [connectionTools] : [])];
    return {
      name: `AD-1 tree ${file}`,
      files: [file],
      ignores: [...ignores, ...tests, ...layerExclusions],
      rules: {
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              climbing,
              ...local,
              ...(takesValues ? [] : [prismaValues]),
              ...(takesDriver ? [] : [driverValues]),
              restrict(`^@/(?!(?:${[...reaches.map((tree) => address[tree]), address.client].join("|")})(?:/|$))`, message),
              ...limits,
            ],
          },
        ],
        "no-restricted-syntax": [
          "error",
          ...(moneyLayer.includes(file) ? [] : moneySelectors),
          ...(takesValues ? [] : [prismaLoads]),
          ...(takesDriver ? [] : [driverLoads]),
          ...(dateColumns.includes(file) ? [] : [dateRule]),
          dynamicImport,
          ...local.map(loads),
        ],
      },
    };
  }),
);

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Project-level Claude skills: git-ignored, installed per machine.
    ".claude/**",
    // Generated output: test coverage and the static Storybook build.
    "coverage/**",
    "storybook-static/**",
    // Owner-private material: git-ignored, never linted (see AGENTS.md).
    ".private/**",
  ]),
  ...storybook.configs["flat/recommended"],
  // no-restricted-syntax: money arithmetic (NFR-1, AD-13), Prisma client and driver values
  // loaded through import() (AD-1) and JavaScript dates on business dates (AD-8), each block
  // setting the complete list for its files.
  {
    name: "money arithmetic, Prisma client and driver loads, and business dates",
    ignores: [...moneyLayer, currencyDisplay],
    rules: { "no-restricted-syntax": ["error", ...moneySelectors, prismaLoads, driverLoads, dateRule] },
  },
  {
    name: "Prisma client and driver loads and business dates in the money layer",
    files: moneyLayer,
    rules: { "no-restricted-syntax": ["error", prismaLoads, driverLoads, dateRule] },
  },
  {
    name: "money coercions, Prisma client and driver loads and business dates in the old currency display",
    files: [currencyDisplay],
    rules: { "no-restricted-syntax": ["error", ...coercions, prismaLoads, driverLoads, dateRule] },
  },
  {
    name: "money arithmetic in lib/db",
    files: dateColumns,
    rules: { "no-restricted-syntax": ["error", ...moneySelectors] },
  },
  {
    name: "money arithmetic, driver loads and business dates in lib/access",
    files: ["lib/access/**"],
    rules: { "no-restricted-syntax": ["error", ...moneySelectors, driverLoads, dateRule] },
  },
  {
    name: "Prisma client and driver values (AD-1)",
    ignores: prismaHolders,
    rules: { "no-restricted-imports": ["error", { patterns: [prismaValues, driverValues] }] },
  },
  {
    name: "driver values in lib/access (AD-1)",
    files: ["lib/access/**"],
    rules: { "no-restricted-imports": ["error", { patterns: [driverValues] }] },
  },
  // The int project's globalSetup checks the database with the driver before any test runs.
  {
    name: "the throwaway database check's driver (AD-1)",
    files: ["__tests__/throwaway-database.ts"],
    rules: { "no-restricted-imports": ["error", { patterns: [prismaValues] }] },
  },
  ...treeBlocks,
  {
    name: "raw SQL (AD-1)",
    rules: {
      "no-restricted-properties": [
        "error",
        { property: "$queryRawUnsafe", message: rawSql },
        { property: "$executeRawUnsafe", message: rawSql },
        { object: "Prisma", property: "raw", message: rawSql },
      ],
    },
  },
  {
    name: "module cycles (AD-1)",
    files: modules.map((name) => `lib/${name}/**`),
    ignores: ["lib/connection/tools/**", ...tests],
    rules: { "import/no-cycle": ["error", { ignoreExternal: true, disableScc: true }] },
  },
]);

export default eslintConfig;
