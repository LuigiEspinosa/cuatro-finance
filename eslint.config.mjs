// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from "eslint-plugin-storybook";

import { relative, sep } from "node:path";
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

// Next copies instrumentation.ts into its Edge bundle, so it loads a feature module only through
// import(), inside its Node.js check.
const startup = "instrumentation.ts loads only a feature module, through import() inside its Node.js check (AD-1, AD-3).";

// AD-4: signed-in screens never prefetch, and no framework cache holds owner data, in any form:
// next/link's Link only under its own name, so the first check sees every one, and next/cache
// only by name, so the cache functions' check sees every import.
const fromLink = "[source.value='next/link']";
const fromCache = "[source.value='next/cache']";
const cacheFunctions = "/^(?:unstable_cache|cacheLife|cacheTag|unstable_cacheLife|unstable_cacheTag)$/";
const caching = [
  {
    selector: "JSXOpeningElement[name.name='Link']:not(:has(> JSXAttribute[name.name='prefetch'][value.expression.raw='false']))",
    message: "Signed-in screens never prefetch: give every Link prefetch={false} (AD-4).",
  },
  {
    selector: `:matches(ImportDeclaration${fromLink} > :matches(ImportDefaultSpecifier, ImportSpecifier[imported.name='default'], ImportSpecifier[imported.value='default']):not([local.name='Link']), ImportDeclaration${fromLink} > ImportNamespaceSpecifier, ImportExpression${fromLink}, ExportNamedDeclaration${fromLink}, ExportAllDeclaration${fromLink})`,
    message: "Signed-in screens never prefetch: import next/link's Link only as Link, so each one shows its prefetch={false} (AD-4).",
  },
  {
    selector: "JSXOpeningElement[name.name='Link'] > JSXSpreadAttribute",
    message: "Signed-in screens never prefetch: no spread attribute on a Link, which could turn its prefetch back on (AD-4).",
  },
  {
    selector: "MemberExpression:matches([computed=false][property.name='prefetch'], [computed=true][property.value='prefetch'])",
    message: "Signed-in screens never prefetch: no .prefetch() call (AD-4).",
  },
  {
    selector: "ObjectPattern > Property:matches([computed=false][key.name='prefetch'], [key.value='prefetch'])",
    message: "Signed-in screens never prefetch: no prefetch taken out of the router (AD-4).",
  },
  {
    selector: `:matches(ImportDeclaration, ImportExpression, ExportNamedDeclaration, ExportAllDeclaration)[source.value='next/form']`,
    message: "Signed-in screens never prefetch: no next/form, whose Form prefetches; use a native form (AD-4, AD-21).",
  },
  {
    selector: "ExpressionStatement[directive=/^use cache/]",
    message: 'No framework cache holds owner data, so no "use cache" directive (AD-4).',
  },
  {
    selector: `ImportDeclaration${fromCache} > ImportSpecifier:matches([imported.name=${cacheFunctions}], [imported.value=${cacheFunctions}])`,
    message: "No framework cache holds owner data, so no unstable_cache, cacheLife, cacheTag, unstable_cacheLife or unstable_cacheTag from next/cache (AD-4).",
  },
  {
    selector: `:matches(ImportDeclaration${fromCache} > :matches(ImportNamespaceSpecifier, ImportDefaultSpecifier), ImportExpression${fromCache}, ExportNamedDeclaration${fromCache}, ExportAllDeclaration${fromCache})`,
    message: "No framework cache holds owner data, so next/cache is imported only by name: no namespace or default import, import() or re-export (AD-4).",
  },
];

// AD-4: every page, layout, server action, and route handler starts with the one guard. Entry
// files are Next's request-time server files under app/ (pages, layouts, templates, defaults, the
// not-found, forbidden and unauthorized screens, the metadata images and files, and route
// handlers) and the actions files there. A "use server" directive stands only first in an actions
// file or first in a function it exports. Each exported function starts, past that directive,
// with await guard(), bare or assigned; in a route handler it starts with a try, with no finally,
// whose first statement is await guardRoute(request) and whose catch first returns a caught
// Response, the guard's 401. An export the rule cannot read as a function literal is reported: a
// default export by name, an export list, a re-export, and a route method, a metadata, viewport or
// static params function, or any export of an actions file, that is not one.
const entryFile =
  /^app\/(?:.+\/)?(page|layout|template|default|not-found|global-not-found|forbidden|unauthorized|opengraph-image|twitter-image|icon|apple-icon|sitemap|robots|manifest|route)\.[jt]sx?$/;
const actionsFile = /^app\/(?:.+\/)?actions\.[jt]s$/;
const calledExports = ["GET", "HEAD", "POST", "PUT", "DELETE", "PATCH", "OPTIONS", "generateMetadata", "generateViewport", "generateStaticParams"];
const functionLiterals = ["FunctionDeclaration", "FunctionExpression", "ArrowFunctionExpression"];
const guardFirst = {
  meta: {
    messages: {
      first: "An entry point's first statement is await guard() from @/lib/access/guard (AD-4).",
      route:
        "A route handler starts with a try, with no finally, whose first statement is await guardRoute(request) from @/lib/access/guard and whose catch first returns a caught Response (AD-4).",
      literal: "An entry point exports each page, layout, action and route method as a function literal, so its guard can be checked (AD-4).",
      action: 'A "use server" directive stands only first in an app/**/actions file or first in a function it exports, where the guard is checked (AD-4).',
    },
  },
  create(context) {
    // Relative to this file's folder, wherever ESLint runs from.
    const path = relative(import.meta.dirname, context.physicalFilename).split(sep).join("/");
    const kind = actionsFile.test(path) ? "actions" : entryFile.exec(path)?.[1];
    const route = kind === "route";
    // The awaited call resolves, through the scope manager's reference, to an import from
    // @/lib/access/guard: guardRoute on the handler's own request, which answers 401, in a route
    // handler, and guard, which redirects, elsewhere.
    const isGuard = (expression, fn) => {
      if (expression?.type !== "AwaitExpression" || expression.argument.type !== "CallExpression") return false;
      const { callee, arguments: args } = expression.argument;
      const definition = context.sourceCode.getScope(callee).references.find((reference) => reference.identifier === callee)?.resolved?.defs[0];
      if (definition?.type !== "ImportBinding" || definition.parent.source.value !== "@/lib/access/guard") return false;
      if (!route) return definition.node.imported?.name === "guard";
      return definition.node.imported?.name === "guardRoute" && args.length === 1 && args[0].type === "Identifier" && args[0].name === fn.params[0]?.name;
    };
    const guarded = (statement, fn) =>
      statement?.type === "ExpressionStatement"
        ? isGuard(statement.expression, fn)
        : statement?.type === "VariableDeclaration" && statement.declarations.length === 1 && isGuard(statement.declarations[0].init, fn);
    // A catch whose first statement is if (caught instanceof Response) return caught; only an if
    // has a consequent, and a throw has an argument too, so the return is checked by type.
    const returnsRefusal = (handler) => {
      const caught = handler?.param?.name;
      const [first] = handler?.body.body ?? [];
      const exit = first?.consequent?.type === "BlockStatement" ? first.consequent.body[0] : first?.consequent;
      return (
        caught !== undefined &&
        exit?.type === "ReturnStatement" &&
        exit.argument?.name === caught &&
        first.test.operator === "instanceof" &&
        first.test.left.name === caught &&
        first.test.right.name === "Response"
      );
    };
    // The exported functions checked here: an actions file's own "use server" may open them.
    const checked = new Set();
    const check = (fn) => {
      checked.add(fn);
      const [first, second] = fn.body.type === "BlockStatement" ? fn.body.body : [];
      const statement = first?.directive === "use server" ? second : first;
      // A finally could return over the guard's 401.
      const ok = route
        ? statement?.type === "TryStatement" && !statement.finalizer && guarded(statement.block.body[0], fn) && returnsRefusal(statement.handler)
        : guarded(statement, fn);
      if (!ok) context.report({ node: fn, messageId: route ? "route" : "first" });
    };
    const literal = (node) => context.report({ node, messageId: "literal" });
    return {
      // Export listeners run on entering an export, before the directives inside its functions.
      "ExpressionStatement[directive='use server']"(node) {
        const { parent } = node;
        const placed = kind === "actions" && parent.body[0] === node && (parent.type === "Program" || checked.has(parent.parent));
        if (!placed) context.report({ node, messageId: "action" });
      },
      ...(kind && {
        "Program > ExportDefaultDeclaration"(node) {
          if (functionLiterals.includes(node.declaration.type)) check(node.declaration);
          else literal(node);
        },
        "Program > ExportNamedDeclaration"(node) {
          const { declaration } = node;
          if (node.exportKind === "type") return;
          // An export list or a re-export, unless it names only types.
          if (!declaration) {
            if (node.specifiers.some((specifier) => specifier.exportKind !== "type")) literal(node);
          } else if (functionLiterals.includes(declaration.type)) check(declaration);
          else if (!declaration.declarations) {
            // A class, an enum or a namespace: a value, but no function literal.
            if (kind === "actions") literal(node);
          } else {
            for (const declarator of declaration.declarations) {
              if (functionLiterals.includes(declarator.init?.type)) check(declarator.init);
              else if (kind === "actions" || context.sourceCode.getDeclaredVariables(declarator).some(({ name }) => calledExports.includes(name))) literal(declarator);
            }
          }
        },
        "Program > ExportAllDeclaration"(node) {
          if (node.exportKind !== "type") literal(node);
        },
      }),
    };
  },
};

// AD-3: the reading client's one typed gap is a write in raw SQL. An update is one by its set, or by an
// interpolation before its set; a row lock (for update, for no key update) is none.
const rawUpdate = "(?<!\\bfor\\s+(?:no\\s+key\\s+)?)\\bupdate\\s[^;]*";
const rawWrite = {
  selector: `TaggedTemplateExpression:matches([tag.property.name=/^(?:sql|\\$queryRaw)$/], [tag.name=/^(?:sql|\\$queryRaw)$/]) > TemplateLiteral > :matches(TemplateElement[value.raw=/\\b(?:insert\\s+into|delete\\s+from|merge\\s+into|truncate)\\b|${rawUpdate}\\sset\\b/i], TemplateElement[tail=false][value.raw=/${rawUpdate}$/i])`,
  message: "A write goes through runWrite's handle, never raw SQL (AD-3).",
};
const rawSql = "Raw SQL runs only through the parameterized template form of $queryRaw or $executeRaw (AD-1).";
// Every file's no-restricted-properties entries, repeated by each block that sets its own list.
const rawSqlProperties = [
  { property: "$queryRawUnsafe", message: rawSql },
  { property: "$executeRawUnsafe", message: rawSql },
  { object: "Prisma", property: "raw", message: rawSql },
];
// NFR-7, AD-31: the trees that write only through lib/log, test files included.
const loggedTrees = ["app/**", "components/**", "lib/**", "worker/**", "middleware.ts", "proxy.ts", "instrumentation.ts"];
const streamWrite = "Only lib/log writes to stdout or stderr (AD-31, NFR-7).";
// The forms that make raw text into SQL: sql() or Prisma.sql() called rather than used as a tag,
// new Prisma.Sql(), and Prisma.join given a separator.
const rawForm = {
  selector:
    ":matches(CallExpression:matches([callee.name='sql'], [callee.property.name='sql']), NewExpression:matches([callee.name='Sql'], [callee.property.name='Sql']), CallExpression[callee.object.name='Prisma'][callee.property.name='join'][arguments.length>1])",
  message: rawSql,
};
// AD-1, AD-14: a text filter escapes pattern wildcards. Prisma's contains, startsWith and endsWith, its
// Json string_contains, string_starts_with and string_ends_with, and mode: "insensitive" hand their
// text to a pattern match, as do LIKE, ILIKE, SIMILAR TO, the tilde operators (~, ~*, !~, !~*, ~~,
// ~~*, !~~, !~~*) and the regexp_ functions in a raw SQL template.
const sqlTemplate = "TaggedTemplateExpression:matches([tag.property.name=/^(?:sql|\\$queryRaw|\\$executeRaw)$/], [tag.name=/^(?:sql|\\$queryRaw|\\$executeRaw)$/])";
const patternKeys = "/^(?:contains|startsWith|endsWith|string_contains|string_starts_with|string_ends_with)$/";
const textFilter = {
  selector: `:matches(${[
    `Property:matches([key.name=${patternKeys}], [key.value=${patternKeys}])`,
    "Property:matches([key.name='mode'], [key.value='mode']):has(:matches(Literal[value='insensitive'], Identifier[name='insensitive']))",
    `${sqlTemplate} > TemplateLiteral > TemplateElement[value.raw=/\\b(?:i?like|similar\\s+to)\\b|~|\\bregexp_\\w+\\s*\\(/i]`,
  ].join(", ")})`,
  message: "A text filter escapes pattern wildcards; Story 11.4 builds the escaped LIKE (AD-1, AD-14).",
};
// FR-4, AD-2: a read of an owned table takes an object literal as its first argument, holding no
// spread, whose keys could replace its where, and whose where is an object literal holding owner_id
// as a direct key, its value neither an object literal nor undefined, and holding no spread, whose
// keys the entry cannot see; a where built elsewhere is refused. The exempt delegates are the tables
// without owner_id, and a new table is governed until named there. A read of an exempt table loads no
// owned relation (each relation from an exempt model to an owned one) through include, select or
// _count. esquery anchors a relative :has only one level deep, so each step is a child combinator.
// The arguments' own checks report their object, the where's run only on arguments without a spread
// and report its object, so a read is reported once.
const reads = "/^(?:findUnique|findUniqueOrThrow|findFirst|findFirstOrThrow|findMany|count|aggregate|groupBy)$/";
const exemptTables = "category|trmRate|assetPrice|uvrValue|holidayOverride|user|session|account|verification|twoFactor|auditChange";
const ownedRelations =
  "transactions|budget_limits|financialAccounts|confirmedTransactions|openingValues|confirmedOpeningValues|accountTerms|confirmedAccountTerms|transfers|budgetLimits|auditCalls|accessAttempts|securityEvents|call";
const ownedRead = `CallExpression[callee.property.name=${reads}][callee.object.property.name=/^(?!(?:${exemptTables})$)/]`;
const readArgs = `${ownedRead} > ObjectExpression:first-child`;
const readWhere = `${readArgs}:not(:has(> SpreadElement)) > Property[key.name="where"]`;
const ownerScope = {
  selector: `:matches(${[
    `${ownedRead}:not([arguments.0.type="ObjectExpression"])`,
    `${readArgs}:matches(:not(:has(> Property[key.name="where"])), :has(> SpreadElement))`,
    `${readWhere}:not([value.type="ObjectExpression"])`,
    // esquery reads a missing attribute as the text "undefined", so the name is checked on an Identifier only.
    `${readWhere} > ObjectExpression:matches(${[
      ':not(:has(> Property[key.name="owner_id"]))',
      ":has(> SpreadElement)",
      ':has(> Property[key.name="owner_id"]:matches([value.type="ObjectExpression"], [value.type="Identifier"][value.name="undefined"]))',
    ].join(", ")})`,
    `CallExpression[callee.property.name=${reads}][callee.object.property.name=/^(?:${exemptTables})$/] Property:matches([key.name="include"], [key.name="select"], [key.name="_count"]) > ObjectExpression > Property[key.name=/^(?:${ownedRelations})$/]`,
  ].join(", ")})`,
  message: "A read of an owned table names owner_id in its query (FR-4, AD-2).",
};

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
const singleFiles = ["lib/money.ts", "lib/db.ts", "lib/crypto.ts", "middleware.ts", "proxy.ts", "instrumentation.ts"];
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
  { files: ["instrumentation.ts"], reaches: [], loads: "modules", message: startup },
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
  "prisma/seed/admin.ts", // Story 2.14 splits the seed.
];

// One block per file pattern of each tree, each setting both rules' complete lists.
const treeBlocks = trees.flatMap(({ files, ignores = [], reaches, limits = [], prismaValues: takesValues = false, driverValues: takesDriver = false, loads: loaded, message }) =>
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
          loaded ? { selector: `ImportExpression:not([source.value=/^@\\x2F(?:${address[loaded].replaceAll("/", "\\x2F")})\\x2F/])`, message } : dynamicImport,
          ...local.map(loads),
          ...caching,
          rawWrite,
          rawForm,
          textFilter,
          // Only the trees: tests read across owners.
          ownerScope,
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
  // loaded through import() (AD-1), JavaScript dates on business dates (AD-8), and prefetching and
  // framework caches (AD-4), each block setting the complete list for its files.
  {
    name: "money arithmetic, Prisma client and driver loads, and business dates",
    ignores: [...moneyLayer, currencyDisplay],
    rules: { "no-restricted-syntax": ["error", ...moneySelectors, prismaLoads, driverLoads, dateRule, ...caching, rawWrite, rawForm, textFilter] },
  },
  {
    name: "Prisma client and driver loads and business dates in the money layer",
    files: moneyLayer,
    rules: { "no-restricted-syntax": ["error", prismaLoads, driverLoads, dateRule, ...caching, rawWrite, rawForm, textFilter] },
  },
  {
    name: "money coercions, Prisma client and driver loads and business dates in the old currency display",
    files: [currencyDisplay],
    rules: { "no-restricted-syntax": ["error", ...coercions, prismaLoads, driverLoads, dateRule, ...caching, rawWrite, rawForm, textFilter] },
  },
  {
    name: "money arithmetic in lib/db",
    files: dateColumns,
    rules: { "no-restricted-syntax": ["error", ...moneySelectors, ...caching, rawWrite, rawForm, textFilter] },
  },
  {
    name: "money arithmetic, driver loads and business dates in lib/access",
    files: ["lib/access/**"],
    rules: { "no-restricted-syntax": ["error", ...moneySelectors, driverLoads, dateRule, ...caching, rawWrite, rawForm, textFilter] },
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
    rules: { "no-restricted-properties": ["error", ...rawSqlProperties] },
  },
  {
    name: "no console in the logged trees (AD-31, NFR-7)",
    files: loggedTrees,
    rules: { "no-console": "error" },
  },
  {
    name: "stdout and stderr only in lib/log, and raw SQL (AD-31, NFR-7, AD-1)",
    files: loggedTrees,
    ignores: ["lib/log/**"],
    rules: {
      "no-restricted-properties": [
        "error",
        ...rawSqlProperties,
        { object: "process", property: "stdout", message: streamWrite },
        { object: "process", property: "stderr", message: streamWrite },
      ],
    },
  },
  {
    name: "module cycles (AD-1)",
    files: modules.map((name) => `lib/${name}/**`),
    ignores: ["lib/connection/tools/**", ...tests],
    rules: { "import/no-cycle": ["error", { ignoreExternal: true, disableScc: true }] },
  },
  {
    name: "one guard first at every entry point (AD-4)",
    // Every linted file, where a "use server" directive could stand; the rule finds the entry files
    // under app/ itself. Exempt by name: the sign-in screens, better-auth's handler file, and the
    // root layout around the sign-in screens.
    ignores: [
      ...tests,
      "app/(auth)/layout.tsx",
      "app/(auth)/{login,setup-mfa,verify-mfa}/page.tsx",
      "app/api/auth/[[]...all[]]/route.ts",
      "app/layout.tsx",
    ],
    plugins: { access: { rules: { "guard-first": guardFirst } } },
    rules: { "access/guard-first": "error" },
  },
]);

export default eslintConfig;
