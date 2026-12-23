import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { ESLint } from "eslint";
import { version as reactVersion } from "react";
import { describe, expect, it } from "vitest";
import * as money from "@/lib/money";

// Resolved from this file, not the cwd, so the checks hold wherever vitest starts.
const root = fileURLToPath(new URL("..", import.meta.url));
const configFile = join(root, "eslint.config.mjs");

// The custom messages of eslint.config.mjs.
const moneyRule = "Money arithmetic belongs in lib/money (NFR-1)";
const add = `${moneyRule}: add amounts with add() or sum().`;
const subtract = `${moneyRule}: subtract amounts with subtract().`;
const multiply = `${moneyRule}: multiply amounts with multiply().`;
const other = `${moneyRule}: divide amounts with split(), and take a remainder of, raise or coerce them only there.`;
const coerce =
  "No float holds money: parse amounts with parseAmount() and convert them with fromCentavos() or toCentavos(), never Number, parseFloat or parseInt (AD-13).";
const toNumber =
  "No float holds money: every decimal value is money, a quantity, a rate or a price, so only lib/money reads one, never through toNumber (AD-13).";
const driver = "Only lib/db imports values from pg and @prisma/adapter-pg; use import type here (AD-1).";
const dynamic = "A dynamic import() takes only a package or a ./ path inside its own folder; import across trees statically with the @/ alias (AD-1).";
const raw = "Raw SQL runs only through the parameterized template form of $queryRaw or $executeRaw (AD-1).";
const rawWrite = "A write goes through runWrite's handle, never raw SQL (AD-3).";
const textFilter = "A text filter escapes pattern wildcards; Story 11.4 builds the escaped LIKE (AD-1, AD-14).";
const ownerScope = "A read of an owned table names owner_id in its query (FR-4, AD-2).";
const startup = "instrumentation.ts loads only a feature module, through import() inside its Node.js check (AD-1, AD-3).";
const prisma = "Only lib/db and lib/access import Prisma client values; use import type here (AD-1).";
const climbing = "Import across folders with the @/ alias, never a climbing ../ path (AD-1).";
const sameFolder = "A single-file tree imports other files with the @/ alias, never ./ (AD-1).";
const entryCore = "Entry adapters take from lib/core only its errors, strings and dates (AD-1).";
const entryMoney = "Entry adapters take only format* functions from lib/money; feature modules compute amounts (AD-1).";
const componentCore = "Components take from lib/core only its strings and dates (AD-1).";
const componentFormat = "Components take only format* functions from lib/money and lib/core/dates; data arrives as props (AD-1).";
const repository = "A feature module uses another module's commands and queries, never its repository (AD-1).";
const connectionTools = "lib/connection never imports its AI tools; the tools import the module (AD-1).";
const screens = "Screens import only feature modules, components, the domain core, lib/config, lib/log and lib/crypto (AD-1).";
const tools = "AI tools import only feature modules, the domain core, lib/config, lib/log and lib/crypto (AD-1).";
const jobs = "Jobs import only feature modules, the domain core, lib/config, lib/log and lib/crypto (AD-1).";
const seed = "prisma/ imports only feature modules, the domain core, lib/config, lib/log and lib/crypto (AD-1).";
const modules = "Feature modules import only feature modules, the domain core, lib/db, lib/config, lib/log and lib/crypto (AD-1).";
const core = "The domain core imports only lib/money and lib/core (AD-1).";
const db = "lib/db imports only the domain core, lib/config, lib/log, lib/crypto and the Prisma client (AD-1).";
const service = (name: string) => `lib/${name} imports only itself and the domain core (AD-1).`;
const components = "Components import only components and the domain core's strings and formatters (AD-1).";
const date = "Outside lib/db a *_date value is a BusinessDate from lib/core/dates, never a JavaScript Date (AD-8).";
const prefetch = "Signed-in screens never prefetch: give every Link prefetch={false} (AD-4).";
const linkName = "Signed-in screens never prefetch: import next/link's Link only as Link, so each one shows its prefetch={false} (AD-4).";
const linkSpread = "Signed-in screens never prefetch: no spread attribute on a Link, which could turn its prefetch back on (AD-4).";
const prefetchCall = "Signed-in screens never prefetch: no .prefetch() call (AD-4).";
const prefetchOut = "Signed-in screens never prefetch: no prefetch taken out of the router (AD-4).";
const nextForm = "Signed-in screens never prefetch: no next/form, whose Form prefetches; use a native form (AD-4, AD-21).";
const useCache = 'No framework cache holds owner data, so no "use cache" directive (AD-4).';
const nextCache = "No framework cache holds owner data, so no unstable_cache, cacheLife, cacheTag, unstable_cacheLife or unstable_cacheTag from next/cache (AD-4).";
const wholeCache = "No framework cache holds owner data, so next/cache is imported only by name: no namespace or default import, import() or re-export (AD-4).";
const guardFirst = "An entry point's first statement is await guard() from @/lib/access/guard (AD-4).";
const routeFirst =
  "A route handler starts with a try, with no finally, whose first statement is await guardRoute(request) from @/lib/access/guard and whose catch first returns a caught Response (AD-4).";
const literal = "An entry point exports each page, layout, action and route method as a function literal, so its guard can be checked (AD-4).";
const serverDirective = 'A "use server" directive stands only first in an app/**/actions file or first in a function it exports, where the guard is checked (AD-4).';
const streamWrite = "Only lib/log writes to stdout or stderr (AD-31, NFR-7).";
const known = [
  add, subtract, multiply, other, coerce, toNumber, dynamic, raw, rawWrite, textFilter, ownerScope, startup, prisma, driver, climbing, sameFolder, entryCore, entryMoney, componentCore,
  componentFormat, repository, connectionTools, screens, tools, jobs, seed, modules, core, db, components,
  service("config"), service("log"), service("crypto"), date, prefetch, linkName, linkSpread, prefetchCall, prefetchOut, nextForm, useCache,
  nextCache, wholeCache, guardFirst, routeFirst, literal, serverDirective, streamWrite,
];

const syntax = (message: string) => `no-restricted-syntax ${message}`;
const imports = (message: string) => `no-restricted-imports ${message}`;
const guarded = (message: string) => `access/guard-first ${message}`;
const rawCall = `no-restricted-properties ${raw}`;
const rules = ["no-restricted-syntax", "no-restricted-imports", "import/no-cycle", "no-restricted-properties"];

const eslint = new ESLint({ cwd: root });

// The kept rules' reports, each keyed by rule and the config's message it ends with. A
// parse failure or any other report without a rule stays in, so the case fails.
const reports = async (path: string, code: string, kept = rules) =>
  (await eslint.lintText(code, { filePath: join(root, path) }))
    .flatMap((result) => result.messages)
    .filter((report) => report.fatal || report.ruleId === null || kept.includes(report.ruleId))
    .map((report) => `${report.ruleId} ${known.find((text) => report.message.endsWith(text)) ?? report.message}`)
    .sort();

// Fictional snippets.
const feeSum = "export const total = (fee: bigint, tax: bigint): bigint => fee + tax;";
// Behind ??, so every tree also meets one of the operand's shells.
const coercion = "export const shown = (balance?: bigint) => Number(balance ?? 0n);";
const toNumberCall = "export const shown = (value: { toNumber(): number }) => value.toNumber();";
const prismaValue = 'import { PrismaClient } from "@/generated/prisma/client";\nexport const client = PrismaClient;';
const driverValue = 'import { Client } from "pg";\nexport const client = Client;';
const rawQuery = 'declare const store: { $queryRawUnsafe(sql: string): Promise<unknown> };\nexport const rows = store.$queryRawUnsafe("select 1");';
// Thirteen writes in raw SQL, then the reads the rule leaves: a lock, also before an interpolation,
// and columns and text that only resemble a write.
const rawWrites = [
  "declare const store: { $queryRaw<T>(sql: TemplateStringsArray, ...values: unknown[]): Promise<T> };",
  "declare const Prisma: { sql(sql: TemplateStringsArray, ...values: unknown[]): unknown };",
  "const { $queryRaw } = store;",
  "const { sql } = Prisma;",
  "export const writes = (id: string, table: unknown) => [",
  "  store.$queryRaw<string[]>`insert into accounts (id) values (${id}) returning id`,",
  "  store.$queryRaw`with gone as (DELETE FROM accounts where id = ${id} returning id) select id from gone`,",
  "  store.$queryRaw`merge into accounts a using accounts b on a.id = b.id when matched then delete`,",
  "  store.$queryRaw`truncate accounts`,",
  '  store.$queryRaw`update "accounts" a\n  set "name" = ${id}`,',
  "  Prisma.sql`where id = ${id}; Update accounts Set name = null`,",
  "  Prisma.sql`insert\n  into accounts select * from accounts where id = ${id}`,",
  '  store.$queryRaw`truncate "accounts"`,',
  "  store.$queryRaw`truncate ${table}`,",
  "  store.$queryRaw`update ${table} set name = ${id}`,",
  "  Prisma.sql`Update only\n  ${table} a set name = null`,",
  "  $queryRaw<string[]>`delete from accounts where id = ${id}`,",
  "  sql`update accounts set name = ${id}`,",
  "];",
  "export const reads = (id: string, wait: unknown) => [",
  "  store.$queryRaw`select id from accounts where id = ${id} for update`,",
  "  store.$queryRaw`select id from accounts for no key update skip locked`,",
  "  store.$queryRaw`select id from accounts for update ${wait}`,",
  "  Prisma.sql`select id from accounts for no  key\n update ${wait}`,",
  "  $queryRaw`select id from accounts where id = ${id}`,",
  "  sql`select id from accounts for update of accounts ${wait}`,",
  "  store.$queryRaw`select updated_at, date_trunc('month', created_at) from accounts`,",
  "  Prisma.sql`select 1 as inserted, 2 as deleted, 3 as \"offset\"`,",
  "];",
].join("\n");
const rawWriteReports = Array(13).fill(syntax(rawWrite));
// Five forms that make raw text into SQL (sql and Prisma.sql called, new Prisma.Sql and new Sql, and
// Prisma.join given a separator), then the template forms, a join without one, and an array's join.
const rawForms = [
  "declare const Prisma: { sql(...parts: unknown[]): unknown; join(values: unknown[], separator?: string): unknown; Sql: new (strings: string[], values: unknown[]) => unknown };",
  "declare const sql: (...parts: unknown[]) => unknown;",
  "declare const Sql: new (strings: string[], values: unknown[]) => unknown;",
  "export const forms = (text: string, ids: string[]) => [sql([text]), Prisma.sql([text]), new Prisma.Sql([text], []), new Sql([text], []), Prisma.join(ids, text)];",
  "export const kept = (id: string, ids: string[]) => [sql`select ${id}`, Prisma.sql`select ${id}`, Prisma.join(ids), ids.join(', ')];",
].join("\n");
const rawFormReports = Array(5).fill(syntax(raw));
// Twenty-three text filters: Prisma's three pattern keys, one by its string key, the three Json string
// keys, a case-insensitive mode in three forms, and in raw SQL LIKE, ILIKE, SIMILAR TO, each tilde
// operator and three regexp_ functions. Then the forms that only resemble one: an exact match, another
// mode, a string's own startsWith, words holding "like", a regexp_ column, and a tilde passed as a value.
const textFilters = [
  'declare const Prisma: { QueryMode: { insensitive: "insensitive" } };',
  "declare const store: { $queryRaw(sql: TemplateStringsArray, ...values: unknown[]): unknown };",
  "export const filters = (text: string) => [",
  "  { name: { contains: text } },",
  '  { name: { "startsWith": text } },',
  "  { description: { endsWith: text } },",
  '  { data: { path: ["nota"], string_contains: text } },',
  '  { data: { "string_starts_with": text } },',
  "  { data: { string_ends_with: text } },",
  '  { name: { equals: text, mode: "insensitive" } },',
  '  { name: { equals: text, mode: "insensitive" as const } },',
  "  { name: { equals: text, mode: Prisma.QueryMode.insensitive } },",
  "  store.$queryRaw`select id from accounts where name like ${text}`,",
  "  store.$queryRaw`select id from accounts where name ILIKE ${text}`,",
  "  store.$queryRaw`select id from accounts where name similar\n  to ${text}`,",
  ...["~", "~*", "!~", "!~*", "~~", "~~*", "!~~", "!~~*"].map((operator) => `  store.$queryRaw\`select id from accounts where name ${operator} \${text}\`,`),
  "  store.$queryRaw`select id from accounts where regexp_like(name, ${text})`,",
  "  store.$queryRaw`select REGEXP_MATCHES (name, ${text}) from accounts`,",
  "  store.$queryRaw`select regexp_replace(name, ${text}, '') from accounts`,",
  "];",
  "export const kept = (text: string) => [",
  '  { name: { equals: text, mode: "default" } },',
  '  { data: { path: ["nota"], equals: text } },',
  '  text.startsWith("a"),',
  "  store.$queryRaw`select likes, unlike from accounts where name = ${text}`,",
  "  store.$queryRaw`select regexp_flag from accounts where name = ${text}`,",
  '  store.$queryRaw`select id from accounts where name = ${"~"}`,',
  "];",
].join("\n");
const textFilterReports = Array(23).fill(syntax(textFilter));
// Twenty-five refused reads, each reported once. Of owned tables: none, a variable or a where of no
// owner_id as argument (also for findUnique, findUniqueOrThrow, findFirstOrThrow and aggregate), a
// where in a variable, no where, owner_id only in a select, an orderBy, or an OR, AND or NOT branch,
// owner_id as an object or undefined, a where holding a spread before owner_id, after it, and on both
// sides, and arguments holding a spread before a scoped where, after it, and beside a where of no
// owner_id. Of tables without owner_id: an owned relation loaded by include, by select and by _count.
// Then the kept reads: scoped ones, also beside those forms, a table without owner_id read alone or
// for its own columns, and a groupBy that is no table's.
const ownerReads = [
  "declare const db: Record<string, Record<string, (args?: object) => unknown>>;",
  "declare const write: { read: typeof db };",
  "declare const args: object;",
  "declare const scope: { ownerId: string };",
  "export const unscoped = (id: string) => {",
  "  const where = { owner_id: id };",
  "  return [",
  "    db.transaction.findMany(),",
  "    db.transaction.findMany(args),",
  "    db.financialAccount.findFirst({ where: { id } }),",
  "    write.read.openingValue.count({ where }),",
  '    db.budgetLimit.groupBy({ by: ["category_id"] }),',
  "    db.transaction.findUnique({ where: { id } }),",
  "    db.transaction.findUniqueOrThrow({ where: { id } }),",
  "    db.transaction.findFirstOrThrow({ where: { id } }),",
  "    db.transaction.aggregate({ where: { account_id: id }, _count: true }),",
  "    db.transaction.findMany({ where: { id }, select: { owner_id: true } }),",
  '    db.transaction.findMany({ orderBy: { owner_id: "asc" } }),',
  "    db.transaction.findMany({ where: { OR: [{ owner_id: id }, { id }] } }),",
  "    db.transaction.findMany({ where: { AND: [{ owner_id: id }] } }),",
  "    db.transaction.findMany({ where: { NOT: { owner_id: id } } }),",
  "    db.transaction.findMany({ where: { owner_id: { not: id } } }),",
  "    db.transaction.findMany({ where: { owner_id: undefined } }),",
  "    db.transaction.findMany({ where: { ...scope, owner_id: id } }),",
  "    db.transaction.findMany({ where: { owner_id: id, ...scope } }),",
  "    db.transaction.findMany({ where: { ...scope, owner_id: id, ...scope } }),",
  "    db.transaction.findMany({ ...args, where: { owner_id: id } }),",
  "    db.transaction.findMany({ where: { owner_id: id }, ...args }),",
  "    db.transaction.findMany({ ...args, where: { id } }),",
  "    db.user.findMany({ include: { financialAccounts: true } }),",
  "    db.auditChange.findFirst({ where: { record_id: id }, select: { call: true } }),",
  "    db.category.findMany({ include: { _count: { select: { transactions: true } } } }),",
  "  ];",
  "};",
  "export const scoped = (id: string, owner_id: string) => [",
  "  db.transaction.findMany({ where: { owner_id: id } }),",
  "  write.read.financialAccount.findFirst({ where: { id, owner_id } }),",
  "  db.transaction.findFirst({ where: { owner_id: scope.ownerId, account_id: id } }),",
  '  db.transaction.findMany({ where: { owner_id, OR: [{ id }], NOT: { id } }, select: { owner_id: true }, orderBy: { id: "asc" } }),',
  "  db.transaction.aggregate({ where: { owner_id }, _count: true }),",
  "  db.auditCall.findMany({ where: { owner_id }, include: { changes: true } }),",
  "  db.auditChange.findFirst({ where: { record_id: id }, select: { call_id: true } }),",
  "  db.category.findMany(),",
  "  db.user.findFirst({ where: { id } }),",
  "  db.auditChange.count(),",
  "  Map.groupBy([id], (each) => each),",
  "];",
].join("\n");
const ownerScopeReports = Array(25).fill(syntax(ownerScope));
// Each relation from a model without owner_id to a model with it, as prisma/schema.prisma declares
// them, loaded by a read of its model: the owner scope entry names every one.
const models = [...readFileSync(join(root, "prisma/schema.prisma"), "utf8").matchAll(/^model (\w+) \{([\s\S]*?)^\}/gm)].map(([, name = "", body = ""]) => ({
  name,
  fields: [...body.matchAll(/^\s+(\w+)\s+(\w+)/gm)].map(([, field = "", type = ""]) => ({ field, type })),
}));
const ownedModels = new Set(models.filter(({ fields }) => fields.some(({ field }) => field === "owner_id")).map(({ name }) => name));
const ownedLoads = models
  .filter(({ name }) => !ownedModels.has(name))
  .flatMap(({ name, fields }) => fields.filter(({ type }) => ownedModels.has(type)).map(({ field }) => `  db.${name.charAt(0).toLowerCase()}${name.slice(1)}.findMany({ include: { ${field}: true } }),`));
const importing = (source: string) => `import { thing } from "${source}";\nexport const value = thing;`;
const loading = (source: string) => `export const load = () => import("${source}");`;
const dateValue = "export const row = { transaction_date: new Date() };";
// Four Links that prefetch (no prefetch, a bare one, true and null), one whose spread attribute could
// turn prefetch={false} back off, then one that does not prefetch.
const links = [
  'import Link from "next/link";',
  "export const Nav = ({ rest }: { rest: object }) => (",
  "  <>",
  '    <Link href="/cuentas">Cuentas</Link>',
  '    <Link href="/metas" prefetch>Metas</Link>',
  '    <Link href="/presupuesto" prefetch={true}>Presupuesto</Link>',
  '    <Link href="/reglas" prefetch={null}>Reglas</Link>',
  '    <Link href="/ajustes" prefetch={false} {...rest}>Ajustes</Link>',
  '    <Link href="/movimientos" prefetch={false}>Movimientos</Link>',
  "  </>",
  ");",
].join("\n");
const linkReports = [...Array(4).fill(syntax(prefetch)), syntax(linkSpread)];
// Every caching form outside JSX, each reported once: a file and a function "use cache"
// directive; the five cache functions by name, beside one that only clears a path; next/cache
// whole in each form; next/link's Link under another name in each form, beside the forms that
// keep its name; next/form in each form; and a prefetch call in each form, and one destructured.
const caches = [
  '"use cache";',
  'export async function categories() {\n  "use cache: private";\n  return ["Mercado"];\n}',
  'import { unstable_cache, cacheLife, cacheTag, unstable_cacheLife, unstable_cacheTag as tag, revalidatePath } from "next/cache";',
  'import * as cache from "next/cache";',
  'import cacheDefault from "next/cache";',
  'export { revalidateTag } from "next/cache";',
  'export * from "next/cache";',
  'import Enlace from "next/link";',
  'import { default as Vinculo } from "next/link";',
  'import * as NextLink from "next/link";',
  'import Link, { useLinkStatus } from "next/link";',
  'export { default as Anchor } from "next/link";',
  'import Form from "next/form";',
  'import * as NextForm from "next/form";',
  'export { default as Formulario } from "next/form";',
  'export * from "next/form";',
  "declare const router: { prefetch(href: string): void };",
  "const { prefetch: warmUp } = router;",
  "export const used = [unstable_cache, cacheLife, cacheTag, unstable_cacheLife, tag, revalidatePath, cache, cacheDefault, Enlace, Vinculo, NextLink, Link, useLinkStatus, Form, NextForm, warmUp];",
  'export const loads = () => [import("next/cache"), import("next/link"), import("next/form")];',
  'export const warm = () => [router.prefetch("/cuentas"), router?.prefetch("/movimientos"), router["prefetch"]("/presupuesto")];',
].join("\n");
const cacheReports = [
  ...Array(2).fill(syntax(useCache)),
  ...Array(5).fill(syntax(nextCache)),
  ...Array(5).fill(syntax(wholeCache)),
  ...Array(5).fill(syntax(linkName)),
  ...Array(5).fill(syntax(nextForm)),
  ...Array(3).fill(syntax(prefetchCall)),
  syntax(prefetchOut),
];

type Case = { name: string; path: string; code: string; expected: string[] };

// The checks every governed tree takes, with its own forbidden import and allowed snippet.
const governed = (
  path: string,
  forbidden: string,
  message: string,
  allowed: string,
  { moneyLayer = false, prismaValues = false, driverValues = false, dateColumns = false, startsUp = false } = {},
): Case[] => [
  { name: "money arithmetic", path, code: feeSum, expected: moneyLayer ? [] : [syntax(add)] },
  { name: "money coercion", path, code: coercion, expected: moneyLayer ? [] : [syntax(coerce)] },
  { name: "a toNumber call", path, code: toNumberCall, expected: moneyLayer ? [] : [syntax(toNumber)] },
  { name: "a Date on a *_date value", path, code: dateValue, expected: dateColumns ? [] : [syntax(date)] },
  { name: `import of ${forbidden}`, path, code: importing(forbidden), expected: [imports(message)] },
  { name: "Prisma value import", path, code: prismaValue, expected: prismaValues ? [] : [imports(prisma)] },
  { name: "pg value import", path, code: driverValue, expected: driverValues ? [] : [imports(driver)] },
  { name: "pg load", path, code: loading("pg"), expected: driverValues ? [] : [...(startsUp ? [syntax(startup)] : []), syntax(driver)] },
  { name: "raw query", path, code: rawQuery, expected: [rawCall] },
  { name: "writes in raw SQL", path, code: rawWrites, expected: rawWriteReports },
  { name: "raw text made into SQL", path, code: rawForms, expected: rawFormReports },
  { name: "text filters", path, code: textFilters, expected: textFilterReports },
  { name: "reads of owned tables without owner_id", path, code: ownerReads, expected: ownerScopeReports },
  { name: "dynamic @/ import", path, code: loading("@/lib/config"), expected: [syntax(startsUp ? startup : dynamic)] },
  { name: "climbing import", path, code: importing("../shared"), expected: [imports(climbing)] },
  { name: "allowed imports", path, code: allowed, expected: [] },
  // The snippet's three import() calls of Next's modules are no feature module either.
  { name: "every caching form outside JSX", path, code: caches, expected: startsUp ? [...cacheReports, ...Array(3).fill(syntax(startup))] : cacheReports },
  ...(path.endsWith(".tsx") ? [{ name: "Links that prefetch", path, code: links, expected: linkReports }] : []),
];

const trees: Case[] = [
  ...governed(
    "app/(app)/ledger/page.tsx",
    "@/lib/db/ledger",
    screens,
    [
      'import { listMovements } from "@/lib/ledger";',
      'import { AmountCell } from "@/components/ledger/AmountCell";',
      'import { formatCOP, type Money } from "@/lib/money";',
      'import { NotFound } from "@/lib/core/errors";',
      'import type { Rule } from "@/lib/core/rules";',
      'import { config } from "@/lib/config";',
      'import { Header } from "@/app/(app)/ledger/Header";',
      'import type { Account } from "@/generated/prisma/client";',
      'import { Row } from "./Row";',
      'export const load = () => import("./Detail");',
      "export const next = (count: number) => count + 1;",
    ].join("\n"),
  ),
  ...governed("middleware.ts", "@/lib/db", screens, 'import { guard } from "@/lib/access";'),
  ...governed("proxy.ts", "@/lib/utils", screens, 'import { guard } from "@/lib/access";'),
  ...governed(
    "app/mcp/route.ts",
    "@/components/ledger/AmountCell",
    tools,
    'import { tools } from "@/lib/connection/tools";\nimport { session } from "@/lib/connection";\nimport { formatUSD } from "@/lib/money";',
  ),
  ...governed(
    "lib/connection/tools/accounts.ts",
    "@/app/(app)/ledger/page",
    tools,
    'import { openAccount } from "@/lib/accounts";\nimport { schema } from "@/app/mcp/schema";\nimport { log } from "@/lib/log";',
  ),
  ...governed("worker/jobs/rates.ts", "@/lib/db/rates", jobs, 'import { fetchRates } from "@/lib/rates";\nimport { log } from "@/lib/log";'),
  ...governed("instrumentation.ts", "@/lib/ops/effects", startup, loading("@/lib/ops/effects"), { startsUp: true }),
  ...governed(
    "prisma/seed/categories.ts",
    "@/lib/db",
    seed,
    'import { applySeed } from "@/lib/settings";\nimport { list } from "@/prisma/seed/list";',
  ),
  ...governed(
    "lib/ledger/commands.ts",
    "@/components/ledger/AmountCell",
    modules,
    [
      'import { openAccount } from "@/lib/accounts";',
      'import { runWrite } from "@/lib/db";',
      'import { movements } from "@/lib/db/ledger";',
      'import { add } from "@/lib/money";',
      'import { compute } from "@/lib/core/compute";',
      'import { encrypt } from "@/lib/crypto";',
      'import { schema } from "./schema";',
    ].join("\n"),
  ),
  ...governed("lib/connection/session.ts", "@/lib/connection/tools/accounts", modules, 'import { guard } from "@/lib/access";'),
  ...governed("lib/access/guard.ts", "@/lib/utils", modules, 'import { db } from "@/lib/db";\nimport { config } from "@/lib/config";', {
    prismaValues: true,
  }),
  ...governed("lib/core/dates.ts", "@/lib/config", core, 'import { split } from "@/lib/money";\nimport { calendar } from "./calendar";'),
  ...governed("lib/money.ts", "@/lib/db", core, 'import { strings } from "@/lib/core/strings";', { moneyLayer: true }),
  ...governed("lib/money/split.ts", "@/lib/log", core, 'import { round } from "./round";\nimport { strings } from "@/lib/core/strings";', {
    moneyLayer: true,
  }),
  ...governed("lib/db.ts", "@/lib/ledger", db, 'import { config } from "@/lib/config";\nimport { toCentavos } from "@/lib/money";', {
    prismaValues: true,
    driverValues: true,
    dateColumns: true,
  }),
  ...governed("lib/db/ledger.ts", "@/lib/accounts", db, 'import { runWrite } from "@/lib/db";\nimport { log } from "@/lib/log";', {
    prismaValues: true,
    driverValues: true,
    dateColumns: true,
  }),
  ...governed("lib/config/index.ts", "@/lib/log", service("config"), 'import { NotFound } from "@/lib/core/errors";\nimport { schema } from "./schema";'),
  ...governed("lib/log/index.ts", "@/lib/config", service("log"), 'import { formatDate } from "@/lib/core/dates";\nimport { sink } from "@/lib/log/sink";'),
  ...governed("lib/crypto.ts", "@/lib/config", service("crypto"), 'import { Exact } from "@/lib/money";\nimport { cipher } from "@/lib/crypto/cipher";'),
  ...governed("lib/crypto/cipher.ts", "@/lib/db", service("crypto"), 'import { key } from "./key";'),
  ...governed(
    "components/ledger/AmountCell.tsx",
    "@/lib/ledger",
    components,
    [
      'import { formatCOP } from "@/lib/money";',
      'import { formatDate } from "@/lib/core/dates";',
      'import { strings } from "@/lib/core/strings";',
      'import type { Movement } from "@/lib/core/compute";',
      'import { Badge } from "@/components/ledger/Badge";',
    ].join("\n"),
  ),
];

const limits: Case[] = [
  { name: "a screen taking a money function", path: "app/(app)/ledger/page.tsx", code: 'import { add } from "@/lib/money";\nexport const value = add;', expected: [imports(entryMoney)] },
  { name: "a screen taking a money namespace", path: "app/(app)/ledger/page.tsx", code: 'import * as m from "@/lib/money";\nexport const value = m;', expected: [imports(entryMoney)] },
  { name: "a screen taking lib/core's rules", path: "app/(app)/ledger/page.tsx", code: importing("@/lib/core/rules"), expected: [imports(entryCore)] },
  { name: "a job taking lib/core's rules", path: "worker/jobs/rates.ts", code: importing("@/lib/core/rules"), expected: [imports(entryCore)] },
  { name: "a component taking a money function", path: "components/ledger/AmountCell.tsx", code: 'import { toCentavos } from "@/lib/money";\nexport const value = toCentavos;', expected: [imports(componentFormat)] },
  { name: "a component taking a date helper", path: "components/ledger/AmountCell.tsx", code: importing("@/lib/core/dates"), expected: [imports(componentFormat)] },
  { name: "a component taking lib/core's errors", path: "components/ledger/AmountCell.tsx", code: importing("@/lib/core/errors"), expected: [imports(componentCore)] },
  { name: "a module taking another's repository file", path: "lib/ledger/commands.ts", code: importing("@/lib/db/accounts"), expected: [imports(repository)] },
  { name: "a module taking another's repository folder", path: "lib/ledger/commands.ts", code: importing("@/lib/db/accounts/queries"), expected: [imports(repository)] },
  { name: "a module taking another's repository by extension", path: "lib/ledger/commands.ts", code: importing("@/lib/db/accounts.js"), expected: [imports(repository)] },
  { name: "a screen taking a repository's type", path: "app/(app)/ledger/page.tsx", code: 'import type { Row } from "@/lib/db/ledger";\nexport type Line = Row;', expected: [imports(screens)] },
  { name: "lib/connection taking its tools", path: "lib/connection/session.ts", code: importing("./tools/accounts"), expected: [imports(connectionTools)] },
  { name: "lib/connection taking its tools through ././", path: "lib/connection/session.ts", code: importing("././tools/accounts"), expected: [imports(connectionTools)] },
  { name: "lib/connection loading its tools", path: "lib/connection/session.ts", code: loading("./tools/accounts"), expected: [syntax(connectionTools)] },
  { name: "lib/money.ts taking a sibling", path: "lib/money.ts", code: importing("./money/split"), expected: [imports(sameFolder)] },
  { name: "lib/db.ts taking a sibling", path: "lib/db.ts", code: importing("./db/ledger"), expected: [imports(sameFolder)] },
  { name: "lib/crypto.ts taking a sibling", path: "lib/crypto.ts", code: importing("./utils"), expected: [imports(sameFolder)] },
  { name: "middleware.ts taking a root path", path: "middleware.ts", code: importing("./lib/db/ledger"), expected: [imports(sameFolder)] },
  { name: "proxy.ts taking a root path", path: "proxy.ts", code: importing("./lib/utils"), expected: [imports(sameFolder)] },
  { name: "instrumentation.ts taking a root path", path: "instrumentation.ts", code: importing("./lib/ops/effects"), expected: [imports(sameFolder)] },
  { name: "instrumentation.ts taking lib/db", path: "instrumentation.ts", code: importing("@/lib/db"), expected: [imports(startup)] },
  { name: "instrumentation.ts loading lib/db", path: "instrumentation.ts", code: loading("@/lib/db"), expected: [syntax(startup)] },
  { name: "instrumentation.ts loading a computed path", path: "instrumentation.ts", code: "export const load = (name: string) => import(name);", expected: [syntax(startup)] },
  { name: "a climbing path behind ./", path: "lib/ledger/commands.ts", code: importing("./../accounts"), expected: [imports(climbing)] },
  { name: "a computed dynamic import", path: "lib/ledger/commands.ts", code: "export const load = (name: string) => import(`./${name}`);", expected: [syntax(dynamic)] },
  { name: "a dynamic climbing import", path: "lib/money/split.ts", code: loading("../db"), expected: [syntax(dynamic)] },
  { name: "a dynamic climbing import behind ./", path: "lib/ledger/commands.ts", code: loading("./../db"), expected: [syntax(dynamic)] },
  { name: "lib/money.ts loading a sibling", path: "lib/money.ts", code: loading("./money/split"), expected: [syntax(sameFolder)] },
  { name: "lib/db.ts loading a sibling", path: "lib/db.ts", code: loading("./db"), expected: [syntax(sameFolder)] },
  { name: "middleware.ts loading a root path", path: "middleware.ts", code: loading("./lib/db"), expected: [syntax(sameFolder)] },
  { name: "proxy.ts loading a root path", path: "proxy.ts", code: loading("./lib/utils"), expected: [syntax(sameFolder)] },
  { name: "a dynamic ./ import in a folder tree", path: "lib/money/split.ts", code: loading("./round"), expected: [] },
  { name: "a dynamic package import", path: "lib/ledger/commands.ts", code: loading("decimal.js"), expected: [] },
  { name: "a screen loading @prisma/client", path: "app/(app)/ledger/page.tsx", code: loading("@prisma/client"), expected: [syntax(prisma)] },
  { name: "lib/db loading the Prisma client", path: "lib/db/ledger.ts", code: loading("@/generated/prisma/client"), expected: [syntax(dynamic)] },
  { name: "lib/access loading @prisma/client", path: "lib/access/guard.ts", code: loading("@prisma/client"), expected: [] },
  { name: "the accounts repository taking a feature module", path: "lib/db/accounts.ts", code: importing("@/lib/accounts"), expected: [imports(db)] },
  { name: "a raw executeRawUnsafe", path: "lib/db/ledger.ts", code: 'declare const store: { $executeRawUnsafe(sql: string): Promise<number> };\nexport const done = store.$executeRawUnsafe("select 1");', expected: [rawCall] },
  { name: "Prisma.raw", path: "lib/db/ledger.ts", code: 'import { Prisma } from "@/generated/prisma/client";\nexport const fragment = Prisma.raw("1");', expected: [rawCall] },
  { name: "a Prisma value from @prisma/client", path: "lib/ledger/commands.ts", code: 'import { Prisma } from "@prisma/client";\nexport const sql = Prisma.sql;', expected: [imports(prisma)] },
  { name: "a Prisma type from @prisma/client", path: "lib/ledger/commands.ts", code: 'import type { Prisma } from "@prisma/client";\nexport type Sql = Prisma.Sql;', expected: [] },
];

// Files outside the governed trees keep only the money, Prisma value and business date rules, and raw SQL.
const outside: Case[] = [
  { name: "an old lib file with a Date on a *_date value", path: "lib/utils.ts", code: dateValue, expected: [syntax(date)] },
  { name: "a module test with a Date on a *_date value", path: "lib/ledger/__tests__/commands.test.ts", code: dateValue, expected: [syntax(date)] },
  { name: "a money layer test with a Date on a *_date value", path: "lib/money/__tests__/split.test.ts", code: dateValue, expected: [syntax(date)] },
  { name: "a lib/db test with a Date on a *_date value", path: "lib/db/__tests__/ledger.int.test.ts", code: dateValue, expected: [] },
  { name: "a repository with a Date on a *_date value", path: "lib/db/ledger.ts", code: dateValue, expected: [] },
  { name: "a lib/access test with a Date on a *_date value", path: "lib/access/__tests__/guard.test.ts", code: dateValue, expected: [syntax(date)] },
  { name: "a config file with a Date on a *_date value", path: "vitest.config.ts", code: dateValue, expected: [syntax(date)] },
  { name: "a Storybook file with a Date on a *_date value", path: ".storybook/preview.tsx", code: dateValue, expected: [syntax(date)] },
  { name: "an excluded old screen with a Date on a *_date value", path: "app/(app)/accounts/page.tsx", code: dateValue, expected: [syntax(date)] },
  { name: "the excluded currency display with a Date on a *_date value", path: "components/atoms/CurrencyDisplay/CurrencyDisplay.tsx", code: dateValue, expected: [syntax(date)] },
  { name: "an old lib file importing anything", path: "lib/utils.ts", code: 'import { list } from "@/lib/db/accounts";\nimport { a } from "../prisma/seed/fictional";\nexport const load = () => import("@/lib/auth");', expected: [] },
  { name: "an old lib file with money arithmetic", path: "lib/utils.ts", code: feeSum, expected: [syntax(add)] },
  { name: "an old lib file with a Prisma value", path: "lib/utils.ts", code: prismaValue, expected: [imports(prisma)] },
  { name: "an old lib file with a raw query", path: "lib/utils.ts", code: rawQuery, expected: [rawCall] },
  { name: "a module test importing anything", path: "lib/ledger/__tests__/commands.test.ts", code: 'import { a } from "../commands";\nimport { b } from "@/lib/db/accounts";\nexport const load = () => import("@/lib/db");', expected: [] },
  { name: "a module test with money arithmetic", path: "lib/ledger/__tests__/commands.test.ts", code: feeSum, expected: [syntax(add)] },
  { name: "a module test with a Prisma value", path: "lib/ledger/__tests__/commands.test.ts", code: prismaValue, expected: [imports(prisma)] },
  { name: "a module test with a relative Prisma value", path: "lib/ledger/__tests__/commands.test.ts", code: importing("../../../generated/prisma/client"), expected: [imports(prisma)] },
  { name: "a module test loading the Prisma client", path: "lib/ledger/__tests__/commands.test.ts", code: loading("@/generated/prisma/client"), expected: [syntax(prisma)] },
  { name: "a module .mts test importing anything", path: "lib/ledger/commands.test.mts", code: importing("../accounts/queries"), expected: [] },
  { name: "a money layer test with money arithmetic", path: "lib/money/__tests__/split.test.ts", code: feeSum, expected: [] },
  { name: "a money layer test loading the Prisma client", path: "lib/money/__tests__/split.test.ts", code: loading("@prisma/client"), expected: [syntax(prisma)] },
  { name: "a lib/db test with a Prisma value", path: "lib/db/__tests__/ledger.int.test.ts", code: prismaValue, expected: [] },
  { name: "a lib/db test loading the Prisma client", path: "lib/db/__tests__/ledger.int.test.ts", code: loading("@/generated/prisma/client"), expected: [] },
  { name: "a lib/db test with money arithmetic", path: "lib/db/__tests__/ledger.int.test.ts", code: feeSum, expected: [syntax(add)] },
  { name: "a lib/access test loading the Prisma client", path: "lib/access/__tests__/guard.test.ts", code: loading("@/generated/prisma/client"), expected: [] },
  { name: "a config file importing anything", path: "vitest.config.ts", code: 'import { db } from "./lib/db";\nimport { a } from "@/lib/db/accounts";', expected: [] },
  { name: "a config file with money arithmetic", path: "vitest.config.ts", code: feeSum, expected: [syntax(add)] },
  { name: "a config file with a Prisma value", path: "vitest.config.ts", code: prismaValue, expected: [imports(prisma)] },
  { name: "a config file with a relative Prisma value", path: "vitest.config.ts", code: importing("./generated/prisma/client"), expected: [imports(prisma)] },
  { name: "a config file loading the Prisma client", path: "vitest.config.ts", code: loading("./generated/prisma/client"), expected: [syntax(prisma)] },
  { name: "an old lib file loading the Prisma client", path: "lib/utils.ts", code: loading("@/generated/prisma/client"), expected: [syntax(prisma)] },
  { name: "a Storybook file with money arithmetic", path: ".storybook/preview.tsx", code: feeSum, expected: [syntax(add)] },
  { name: "a Storybook file with a Prisma value", path: ".storybook/preview.tsx", code: prismaValue, expected: [imports(prisma)] },
  { name: "an excluded old screen importing a repository", path: "app/(app)/accounts/page.tsx", code: importing("@/lib/db/accounts"), expected: [] },
  { name: "an excluded old screen with money arithmetic", path: "app/(app)/accounts/page.tsx", code: feeSum, expected: [syntax(add)] },
  { name: "an excluded old screen with a Prisma value", path: "app/(app)/accounts/page.tsx", code: prismaValue, expected: [imports(prisma)] },
  { name: "the excluded currency display with money arithmetic", path: "components/atoms/CurrencyDisplay/CurrencyDisplay.tsx", code: feeSum, expected: [] },
  { name: "the excluded currency display with a money coercion", path: "components/atoms/CurrencyDisplay/CurrencyDisplay.tsx", code: coercion, expected: [syntax(coerce)] },
  { name: "the excluded currency display with a toNumber call", path: "components/atoms/CurrencyDisplay/CurrencyDisplay.tsx", code: toNumberCall, expected: [syntax(toNumber)] },
  { name: "the throwaway database check with a pg value", path: "__tests__/throwaway-database.ts", code: driverValue, expected: [] },
  { name: "the throwaway database check with a Prisma value", path: "__tests__/throwaway-database.ts", code: prismaValue, expected: [imports(prisma)] },
  { name: "the throwaway database check loading pg", path: "__tests__/throwaway-database.ts", code: loading("pg"), expected: [syntax(driver)] },
  { name: "a module test with a pg value", path: "lib/ledger/__tests__/commands.test.ts", code: driverValue, expected: [imports(driver)] },
  { name: "a lib/db test with a pg value", path: "lib/db/__tests__/ledger.int.test.ts", code: driverValue, expected: [] },
  { name: "a lib/db test loading pg", path: "lib/db/__tests__/ledger.int.test.ts", code: loading("pg"), expected: [] },
  { name: "a lib/access test with a pg value", path: "lib/access/__tests__/guard.test.ts", code: driverValue, expected: [imports(driver)] },
  { name: "a lib/access test loading pg", path: "lib/access/__tests__/guard.test.ts", code: loading("pg"), expected: [syntax(driver)] },
  { name: "a money layer test loading pg", path: "lib/money/__tests__/split.test.ts", code: loading("pg"), expected: [syntax(driver)] },
  { name: "an old lib file with the Prisma adapter", path: "lib/utils.ts", code: importing("@prisma/adapter-pg"), expected: [imports(driver)] },
  { name: "an old lib file with a pg type", path: "lib/utils.ts", code: 'import type { Client } from "pg";\nexport type Connection = Client;', expected: [] },
  // The owner scope entry joins only the trees' list, since tests read across owners.
  { name: "a lib/db test reading across owners", path: "lib/db/__tests__/ledger.int.test.ts", code: ownerReads, expected: [] },
  { name: "an excluded old screen reading across owners", path: "app/(app)/accounts/page.tsx", code: ownerReads, expected: [] },
  // AD-4's prefetch and framework cache selectors, AD-3's raw SQL one, and AD-1's raw text forms and
  // text filters, in each no-restricted-syntax list outside the trees: the old screens and components,
  // the old currency display, and the money layer's, lib/db's and lib/access's tests.
  ...["app/(app)/accounts/page.tsx", "components/layout/Sidebar.tsx", "components/atoms/CurrencyDisplay/CurrencyDisplay.tsx"].map((path) => ({
    name: "Links that prefetch",
    path,
    code: links,
    expected: linkReports,
  })),
  ...[
    "lib/utils.ts",
    "components/atoms/CurrencyDisplay/CurrencyDisplay.tsx",
    "lib/money/__tests__/split.test.ts",
    "lib/db/__tests__/ledger.int.test.ts",
    "lib/access/__tests__/guard.test.ts",
  ].flatMap((path) => [
    { name: "every caching form outside JSX", path, code: caches, expected: cacheReports },
    { name: "writes in raw SQL", path, code: rawWrites, expected: rawWriteReports },
    { name: "raw text made into SQL", path, code: rawForms, expected: rawFormReports },
    { name: "text filters", path, code: textFilters, expected: textFilterReports },
  ]),
];

// NFR-7, AD-31: no console call in the four trees and the root entry files, test files included, and
// stdout and stderr written there only in lib/log; files outside them keep both.
const consoleCalls = "export const report = (line: string) => {\n  console.log(line);\n  console.error(line);\n};";
const streamWrites = "export const report = (line: string) => [process.stdout.write(line), process.stderr.write(line)];";
const consoleCall = "no-console Unexpected console statement.";
const logging: Case[] = [
  ...[
    "app/(app)/ledger/page.tsx",
    "app/(app)/dashboard/page.tsx",
    "app/(auth)/__tests__/return-address.test.ts",
    "app/api/accounts/refusal.ts",
    "components/ledger/AmountCell.tsx",
    "components/ui/button.tsx",
    "lib/ledger/commands.ts",
    "lib/ledger/__tests__/commands.test.ts",
    "lib/core/text.ts",
    "lib/db.ts",
    "lib/db/ledger.ts",
    "lib/access/auth.ts",
    "lib/utils.ts",
    "lib/log/index.ts",
    "lib/log/__tests__/log.test.ts",
    "worker/jobs/rates.ts",
    "middleware.ts",
    "proxy.ts",
    "instrumentation.ts",
  ].flatMap((path) => [
    { name: "console calls", path, code: consoleCalls, expected: Array(2).fill(consoleCall) },
    { name: "stdout and stderr writes", path, code: streamWrites, expected: path.startsWith("lib/log/") ? [] : Array(2).fill(`no-restricted-properties ${streamWrite}`) },
  ]),
  ...["__tests__/privacy-canary.int.test.ts", "prisma/seed/fictional.ts"].flatMap((path) => [
    { name: "console calls", path, code: consoleCalls, expected: [] },
    { name: "stdout and stderr writes", path, code: streamWrites, expected: [] },
  ]),
];

// AD-4's one guard, checked with the layer rules: fictional entry points, then the exempt ones.
const fromGuard = 'import { guard, guardRoute } from "@/lib/access/guard";\n';
const unguarded = "export default async function Entry() {\n  return null;\n}";
// A route handler's leading try around the given first statement, its catch returning the guard's 401.
const handler = (first: string) =>
  `export async function GET(request: Request) {\n  try {\n    ${first}\n    return Response.json([]);\n  } catch (error) {\n    if (error instanceof Response) return error;\n    throw error;\n  }\n}`;
const guards: Case[] = [
  {
    name: "a page starting with its guard, assigned, beside type, enum and config exports",
    path: "app/(app)/ledger/page.tsx",
    code: `${fromGuard}export type LedgerProps = { title: string };\nexport type { LedgerProps as Props };\nexport interface LedgerState { tab: string }\nexport enum LedgerTab { Movements, Accounts }\nexport const dynamic = "force-dynamic";\nexport default async function LedgerPage() {\n  const actor = await guard();\n  return actor.ownerId;\n}`,
    expected: [],
  },
  {
    name: "a layout and its metadata function starting with their guard, bare",
    path: "app/(app)/ledger/layout.tsx",
    code: `${fromGuard}export async function generateMetadata() {\n  await guard();\n  return { title: "Movimientos" };\n}\nexport default async function LedgerLayout({ children }: { children: string }) {\n  await guard();\n  return children;\n}`,
    expected: [],
  },
  {
    name: "route handlers starting with their guard on their own request in a leading try, beside route config",
    path: "app/api/ledger/route.ts",
    code: `${fromGuard}export const runtime = "nodejs";\n${handler("const actor = await guardRoute(request);")}\nexport const POST = async (sent: Request) => {\n  try {\n    const { ownerId } = await guardRoute(sent);\n    return Response.json({ ownerId });\n  } catch (err) {\n    if (err instanceof Response) {\n      return err;\n    }\n    throw err;\n  }\n};`,
    expected: [],
  },
  {
    name: "server actions starting with their guard past a directive",
    path: "app/(app)/ledger/actions.ts",
    code: `"use server";\n${fromGuard}export type Renamed = { name: string };\nexport async function renameCategory(name: string) {\n  const actor = await guard();\n  return { name, ownerId: actor.ownerId };\n}\nexport const archiveCategory = async () => {\n  "use server";\n  await guard();\n};`,
    expected: [],
  },
  {
    name: "a page starting with its guard under another name",
    path: "app/(app)/ledger/page.tsx",
    code: 'import { guard as requireOwner } from "@/lib/access/guard";\nexport default async function LedgerPage() {\n  await requireOwner();\n}',
    expected: [],
  },
  // Every entry file kind, in each extension Next reads, without its guard.
  ...[
    "page",
    "layout",
    "template",
    "default",
    "not-found",
    "global-not-found",
    "forbidden",
    "unauthorized",
    "opengraph-image",
    "twitter-image",
    "icon",
    "apple-icon",
    "sitemap",
    "robots",
    "manifest",
  ].flatMap((kind) =>
    ["js", "jsx", "ts", "tsx"].map((extension) => ({
      name: `a ${kind}.${extension} without its guard`,
      path: `app/(app)/ledger/${kind}.${extension}`,
      code: unguarded,
      expected: [guarded(guardFirst)],
    })),
  ),
  ...["js", "jsx", "ts", "tsx"].map((extension) => ({
    name: `a route.${extension} without its guard`,
    path: `app/api/ledger/route.${extension}`,
    code: "export async function GET() {\n  return Response.json([]);\n}",
    expected: [guarded(routeFirst)],
  })),
  ...["js", "ts"].map((extension) => ({
    name: `an actions.${extension} without its guard`,
    path: `app/(app)/ledger/actions.${extension}`,
    code: '"use server";\nexport async function renameCategory() {\n  return null;\n}',
    expected: [guarded(guardFirst)],
  })),
  {
    name: "a page whose guard comes second",
    path: "app/(app)/ledger/page.tsx",
    code: `${fromGuard}export default async function LedgerPage() {\n  const title = "Movimientos";\n  await guard();\n  return title;\n}`,
    expected: [guarded(guardFirst)],
  },
  {
    name: "the root page without its guard",
    path: "app/page.tsx",
    code: 'import { redirect } from "next/navigation";\nexport default function Home() {\n  redirect("/dashboard");\n}',
    expected: [guarded(guardFirst)],
  },
  { name: "a guard not awaited", path: "app/(app)/ledger/page.tsx", code: `${fromGuard}export default async function LedgerPage() {\n  guard();\n}`, expected: [guarded(guardFirst)] },
  {
    name: "a route handler starting with the screens' guard, which redirects",
    path: "app/api/ledger/route.ts",
    code: `${fromGuard}${handler("await guard();")}`,
    expected: [guarded(routeFirst)],
  },
  {
    name: "a page starting with the route handlers' guard",
    path: "app/(app)/ledger/page.tsx",
    code: `${fromGuard}export default async function LedgerPage() {\n  await guardRoute(new Request("http://localhost/movimientos"));\n}`,
    expected: [guarded(guardFirst)],
  },
  {
    name: "a guard from another module",
    path: "app/(app)/ledger/page.tsx",
    code: 'import { guard } from "@/lib/access";\nexport default async function LedgerPage() {\n  await guard();\n}',
    expected: [guarded(guardFirst)],
  },
  {
    name: "a local function named guard",
    path: "app/(app)/ledger/page.tsx",
    code: 'const guard = async () => ({ ownerId: "valeria-prueba" });\nexport default async function LedgerPage() {\n  await guard();\n}',
    expected: [guarded(guardFirst)],
  },
  {
    name: "a page with its guard inside a try",
    path: "app/(app)/ledger/page.tsx",
    code: `${fromGuard}export default async function LedgerPage() {\n  try {\n    await guard();\n  } catch {\n    return null;\n  }\n}`,
    expected: [guarded(guardFirst)],
  },
  {
    name: "a page's metadata function without its guard",
    path: "app/(app)/ledger/page.tsx",
    code: `${fromGuard}export async function generateMetadata() {\n  return { title: "Movimientos" };\n}\nexport default async function LedgerPage() {\n  await guard();\n}`,
    expected: [guarded(guardFirst)],
  },
  { name: "a route method with an expression body", path: "app/api/ledger/route.ts", code: "export const GET = async () => Response.json([]);", expected: [guarded(routeFirst)] },
  {
    name: "a route handler whose guard leads no try",
    path: "app/api/ledger/route.ts",
    code: `${fromGuard}export async function GET(request: Request) {\n  const actor = await guardRoute(request);\n  return Response.json(actor);\n}`,
    expected: [guarded(routeFirst)],
  },
  {
    name: "a route handler guarding a request other than its own",
    path: "app/api/ledger/route.ts",
    code: `${fromGuard}${handler('await guardRoute(new Request("http://localhost/movimientos"));')}`,
    expected: [guarded(routeFirst)],
  },
  {
    name: "route handlers whose catch does not first return the guard's 401, or whose finally could return over it",
    path: "app/api/ledger/route.ts",
    code: [
      `${fromGuard}export async function GET(request: Request) {\n  try {\n    await guardRoute(request);\n    return Response.json([]);\n  } catch (error) {\n    console.error(error);\n    if (error instanceof Response) return error;\n    throw error;\n  }\n}`,
      "export async function POST(request: Request) {\n  try {\n    await guardRoute(request);\n    return Response.json([]);\n  } catch {\n    return new Response(null, { status: 500 });\n  }\n}",
      "export async function PUT(request: Request) {\n  try {\n    await guardRoute(request);\n    return Response.json([]);\n  } catch (error) {\n    if (error instanceof Response) return new Response(null, { status: 500 });\n    throw error;\n  }\n}",
      'export async function DELETE(request: Request) {\n  try {\n    await guardRoute(request);\n    return Response.json([]);\n  } finally {\n    console.info("Borrado");\n  }\n}',
      'export async function PATCH(request: Request) {\n  try {\n    await guardRoute(request);\n    return Response.json([]);\n  } catch (error) {\n    if (error instanceof Response) return error;\n    throw error;\n  } finally {\n    console.info("Actualizado");\n  }\n}',
      "export async function OPTIONS(request: Request) {\n  try {\n    await guardRoute(request);\n    return Response.json([]);\n  } catch (error) {\n    if (error instanceof NextResponse) return error;\n    throw error;\n  }\n}",
      "export async function HEAD(request: Request) {\n  try {\n    await guardRoute(request);\n    return new Response(null);\n  } catch (error) {\n    if (error instanceof Response) throw error;\n    throw error;\n  }\n}",
    ].join("\n"),
    expected: Array(7).fill(guarded(routeFirst)),
  },
  {
    name: "a default export by name",
    path: "app/(app)/ledger/page.tsx",
    code: `${fromGuard}async function LedgerPage() {\n  await guard();\n}\nexport default LedgerPage;`,
    expected: [guarded(literal)],
  },
  {
    name: "a default export behind satisfies",
    path: "app/(app)/ledger/page.tsx",
    code: `${fromGuard}export default (async () => {\n  await guard();\n}) satisfies () => Promise<void>;`,
    expected: [guarded(literal)],
  },
  {
    name: "an export list, a re-export and an export *",
    path: "app/api/ledger/route.ts",
    code: `${fromGuard}async function GET(request: Request) {\n  await guardRoute(request);\n  return new Response(null);\n}\nexport { GET };\nexport { POST } from "./handlers";\nexport * from "./shared";`,
    expected: Array(3).fill(guarded(literal)),
  },
  {
    name: "route methods that are not function literals",
    path: "app/api/ledger/route.ts",
    code: `${fromGuard}const handle = async (request: Request) => {\n  await guardRoute(request);\n  return new Response(null);\n};\nexport const GET = handle;\nexport const { POST } = { POST: handle };`,
    expected: Array(2).fill(guarded(literal)),
  },
  {
    name: "a page's metadata, viewport and static params that are not function literals",
    path: "app/(app)/ledger/page.tsx",
    code: `${fromGuard}declare function titled<T>(make: T): T;\ndeclare const viewport: () => object, params: () => object[];\nexport const generateMetadata = titled(async () => {\n  await guard();\n  return { title: "Movimientos" };\n});\nexport const generateViewport = viewport;\nexport const generateStaticParams = params;\nexport default async function LedgerPage() {\n  await guard();\n}`,
    expected: Array(3).fill(guarded(literal)),
  },
  {
    name: "actions that are not function literals",
    path: "app/(app)/ledger/actions.ts",
    code: `"use server";\n${fromGuard}declare function withLog<T>(action: T): T;\nexport const renameCategory = withLog(async () => {\n  await guard();\n});\nexport const limit = 3;\nexport class Categories {}\nexport enum Kind { Income, Expense }`,
    expected: Array(4).fill(guarded(literal)),
  },
  {
    name: 'a "use server" function in a page beside its guard',
    path: "app/(app)/ledger/page.tsx",
    code: `${fromGuard}export default async function LedgerPage() {\n  await guard();\n  async function rename() {\n    "use server";\n  }\n  return rename;\n}`,
    expected: [guarded(serverDirective)],
  },
  // Every linted file, not only app/, components/ and lib/.
  ...["components/ledger/RenameForm.tsx", "lib/ledger/commands.ts", "app/(app)/ledger/helpers.ts", "app/(app)/ledger/actions.tsx", "worker/jobs/rates.ts"].map(
    (path) => ({
      name: 'a "use server" file outside an actions file',
      path,
      code: '"use server";\nexport async function renameCategory() {\n  return null;\n}',
      expected: [guarded(serverDirective)],
    }),
  ),
  {
    name: 'an actions file whose "use server" is not its first statement',
    path: "app/(app)/ledger/actions.ts",
    code: `"use strict";\n"use server";\n${fromGuard}export async function renameCategory() {\n  await guard();\n}`,
    expected: [guarded(serverDirective)],
  },
  {
    name: 'an actions file whose unexported and nested functions open with "use server", callable unchecked',
    path: "app/(app)/ledger/actions.ts",
    code: `"use server";\n${fromGuard}async function hidden() {\n  "use server";\n  return null;\n}\nexport async function renameCategory() {\n  await guard();\n  async function nested() {\n    "use server";\n    return null;\n  }\n  return [hidden, nested];\n}`,
    expected: Array(2).fill(guarded(serverDirective)),
  },
  // Exempt by name: the sign-in screens, the root layout around them, and better-auth's handler.
  ...["app/(auth)/layout.tsx", "app/(auth)/login/page.tsx", "app/(auth)/setup-mfa/page.tsx", "app/(auth)/verify-mfa/page.tsx"].map((path) => ({
    name: "a sign-in screen",
    path,
    code: unguarded,
    expected: [],
  })),
  { name: "another screen in the sign-in group", path: "app/(auth)/authorize/page.tsx", code: unguarded, expected: [guarded(guardFirst)] },
  {
    name: "the root layout around the sign-in screens",
    path: "app/layout.tsx",
    code: "export default function RootLayout({ children }: { children: string }) {\n  return children;\n}",
    expected: [],
  },
  {
    name: "better-auth's route as it stands, now governed",
    path: "app/api/auth/[...all]/route.ts",
    code: 'import { auth } from "@/lib/access/auth";\nimport { toNextJsHandler } from "better-auth/next-js";\n\nexport const { GET, POST } = toNextJsHandler(auth);',
    expected: [],
  },
  { name: "better-auth's route taking a repository", path: "app/api/auth/[...all]/route.ts", code: importing("@/lib/db"), expected: [imports(screens)] },
  {
    name: "another route beside better-auth's handler",
    path: "app/api/auth/export/route.ts",
    code: "export async function GET() {\n  return Response.json([]);\n}",
    expected: [guarded(routeFirst)],
  },
  { name: "a component beside a page", path: "app/(app)/ledger/Header.tsx", code: "export function Header() {\n  return null;\n}", expected: [] },
  { name: "a test beside a page", path: "app/(app)/ledger/__tests__/page.test.tsx", code: `"use server";\n${unguarded}`, expected: [] },
];

// Each money operand form, bare or in stacked shells; then a ternary, an await, a template key
// and &&, which stay with review, and names that only contain a money word.
const operands = [
  "declare const tx: { amount_centavos: bigint; amount: bigint; fee?: bigint };",
  "declare const a: bigint | undefined, b: { amount: bigint }, c: bigint, x: bigint, ready: boolean;",
  "declare const row: Record<string, bigint>;",
  "declare let totalBalance: bigint;",
  "declare const amounts: bigint[];",
  "declare const statement: { payments: bigint[] };",
  "declare const unitPrice: number;",
  "declare const MAX_FEE: number;",
  "declare const PrincipalDue: bigint;",
  "declare const quantities: number[];",
  "declare const fxRate: number, unitCost: number, costs: number, quantity: number, centavos: bigint;",
  "declare const rateLimitMs: number, paymentCount: number;",
  "declare let fee: number;",
  "declare const accurate: number, feed: number, coffee: number, ratelimit: number;",
  "export const forms = () => [",
  "  fxRate * 2,",
  "  unitCost + 1,",
  "  costs - 1,",
  "  quantity * 2,",
  "  centavos + 1n,",
  "  (fee /= 2),",
  "  (fee %= 2),",
  "  (fee **= 2),",
  "  rateLimitMs * 2,",
  "  paymentCount + 1,",
  "  tx!.amount_centavos + 1n,",
  "  tx?.amount_centavos - 1n,",
  '  row["fee"] * 2n,',
  "  (totalBalance += 1n),",
  "  amounts[0]! / 2n,",
  "  statement.payments[1] % 2n,",
  "  (unitPrice as number) ** 2,",
  "  (MAX_FEE satisfies number) - 1,",
  "  <number>unitPrice * 3,",
  "  -PrincipalDue,",
  "  +unitPrice,",
  "  totalBalance--,",
  "  quantities[2] + 1,",
  "  (totalBalance -= 1n),",
  "  (totalBalance *= 2n),",
  "  totalBalance++,",
  "  (tx.fee ?? 0n) + x,",
  "  (a || b.amount) - c,",
  "  (tx.amount as unknown as bigint) + 1n,",
  "  tx.amount! as bigint * 2n,",
  "  ((tx.fee ?? 0n) as bigint)! + x,",
  "  (ready ? tx.amount : 0n) + 1n,",
  "  tx[`amount`] + 1n,",
  "  (ready && tx.amount) + 1n,",
  "  amounts.length - 1,",
  "  accurate + feed + coffee + ratelimit,",
  "  totalBalance > 0n,",
  "];",
  "export const awaited = async () => (await tx.amount) + 1n;",
].join("\n");

// Number(), new Number(), parseFloat() and parseInt() with a money name anywhere inside them (8
// reports); toNumber called plainly, optionally, optionally twice, by string key, on a call's result
// and through call() (6 reports); then calls that only look like either.
const coercions = [
  "declare const balance: bigint, tx: { amount: string }, fee: string, price: string, quantity: string, count: string, page: string;",
  "declare const d: { toNumber(): number }, total: { toNumber?(): number } | undefined;",
  "declare function fromCentavos(centavos: bigint): { toNumber(): number };",
  "export const forms = () => [",
  "  Number(balance),",
  "  parseFloat(tx.amount),",
  "  parseInt(fee, 10),",
  "  Number.parseFloat(price),",
  "  Number.parseInt(quantity, 10),",
  "  new Number(balance),",
  "  Number(fromCentavos(balance)),",
  "  Number(String(tx.amount).trim()),",
  "  d.toNumber(),",
  "  d?.toNumber(),",
  "  total?.toNumber?.(),",
  '  d["toNumber"](),',
  "  fromCentavos(balance).toNumber(),",
  "  d.toNumber.call(d),",
  "  Number(count),",
  "  parseInt(page, 10),",
  "  new Number(count),",
  "  Number.isInteger(balance),",
  "];",
].join("\n");

// Each business date form (32 reports), then names and values that only look like one.
const dateForms = [
  "declare const tx: { transaction_date: string; created_at: string };",
  "declare const row: Record<string, string>;",
  "declare const record: Record<string, unknown>;",
  "declare let start_date: unknown;",
  "declare const statementDate: string, mandate: string, key_date: string;",
  "export const forms = () => [",
  "  { transaction_date: new Date() },",
  '  { "rate_date": new Date(0) },',
  "  { point_date: new Date() as Date },",
  "  (start_date = new Date()),",
  "  (record.end_date = new Date()),",
  '  (record["due_date"] = new Date()),',
  "  (issue_date = new Date()) => issue_date,",
  "  new Date(tx.transaction_date),",
  '  new Date(row["posted_date"]),',
  "  new Date(start_date),",
  "  Date.parse(tx.transaction_date),",
  "  new Date(`${tx.transaction_date}T00:00:00.000Z`),",
  "  new Date(tx?.transaction_date),",
  "  new Date(tx.transaction_date!),",
  "  new Date(tx.transaction_date as string),",
  '  new Date(tx.transaction_date + "T05:00:00Z"),',
  "  new Date(String(tx.transaction_date)),",
  "  Date.parse(tx?.transaction_date),",
  "  Date.parse(tx.transaction_date!),",
  "  Date.parse(tx.transaction_date as string),",
  '  Date.parse(tx.transaction_date + "T05:00:00Z"),',
  "  Date.parse(String(tx.transaction_date)),",
  "  (booking_date: Date) => booking_date,",
  "];",
  "const cut_date = new Date();",
  "const value_date = new Date() satisfies Date;",
  "let settle_date: Date | null = null;",
  'export type Row = { posted_date: Date; "paid_date": Date[] };',
  'export class Statement { close_date = new Date(); "open_date" = new Date(); cut_off_date!: Date; "billing_date"?: Date; }',
  "export const kept = [cut_date, value_date, settle_date];",
  "export const instants = { created_at: new Date(), statementDate: new Date(), mandate: new Date(), update: new Date(), date: new Date() };",
  'export const text = { transaction_date: "2026-03-10", [key_date]: new Date() };',
  "export const due_dates = [new Date()];",
  'record.end_date = "2026-03-10";',
  "export const reads = [new Date(tx.created_at), new Date(statementDate), new Date(`${mandate}T00:00:00.000Z`), String(tx.transaction_date), Date.now(), new Date(0), new Date(String(tx.created_at)), Date.parse(`${statementDate}Z`)];",
  "export const typed = (booking: Date, posted_at: Date, entry_date: string) => [booking, posted_at, entry_date];",
  "export type Typed = { posted_date: string; dated: Date; due_dates: Date[] };",
].join("\n");

describe("lint rules", { timeout: 60_000 }, () => {
  it.each([...trees, ...limits, ...outside])("$path: $name", async ({ path, code, expected }) => {
    expect(await reports(path, code)).toEqual([...expected].sort());
  });

  it.each(guards)("one guard first, $path: $name", async ({ path, code, expected }) => {
    expect(await reports(path, code, [...rules, "access/guard-first"])).toEqual([...expected].sort());
  });

  it.each(logging)("one logger, $path: $name", async ({ path, code, expected }) => {
    expect(await reports(path, code, [...rules, "no-console"])).toEqual([...expected].sort());
  });

  it("refuses a read of a table without owner_id that loads any owned relation the schema declares (FR-4, AD-2)", async () => {
    expect(ownedLoads.length).toBeGreaterThan(0);
    const code = ["declare const db: Record<string, Record<string, (args?: object) => unknown>>;", "export const loads = () => [", ...ownedLoads, "];"].join("\n");
    expect(await reports("lib/db/ledger.ts", code)).toEqual(Array(ownedLoads.length).fill(syntax(ownerScope)));
  });

  it("checks an entry point when ESLint runs from a subfolder", async () => {
    const fromApp = new ESLint({ cwd: join(root, "app") });
    const [result] = await fromApp.lintText("export default async function Entry() {\n  return null;\n}", { filePath: join(root, "app/(app)/ledger/page.tsx") });
    expect(result?.messages.filter((report) => report.ruleId === "access/guard-first").map((report) => report.message)).toEqual([guardFirst]);
  });

  it("refuses every money operand form and only whole money words", async () => {
    expect(await reports("lib/ledger/totals.ts", operands)).toEqual(
      [
        ...Array(10).fill(syntax(add)),
        ...Array(7).fill(syntax(subtract)),
        ...Array(7).fill(syntax(multiply)),
        ...Array(7).fill(syntax(other)),
      ].sort(),
    );
  });

  it("refuses Number, parseFloat and parseInt only on a money name, and toNumber in each form", async () => {
    expect(await reports("lib/ledger/totals.ts", coercions)).toEqual(
      [...Array(8).fill(syntax(coerce)), ...Array(6).fill(syntax(toNumber))].sort(),
    );
  });

  it("refuses every business date form and only *_date names", async () => {
    expect(await reports("lib/ledger/dates.ts", dateForms)).toEqual(Array(32).fill(syntax(date)));
  });

  it("names in its money messages only functions lib/money exports", () => {
    const named = [add, subtract, multiply, other, coerce, toNumber].flatMap((message) => [...message.matchAll(/(\w+)\(\)/g)].map((match) => match[1] as keyof typeof money));
    expect(named.length).toBeGreaterThan(0);
    for (const name of named) expect(typeof money[name], name).toBe("function");
  });

  it("refuses a cycle between feature modules and none inside lib/core", async () => {
    const dir = mkdtempSync(join(tmpdir(), "lint-cycle-"));
    try {
      const files = {
        "tsconfig.json": JSON.stringify({ compilerOptions: { paths: { "@/*": ["./*"] } }, include: ["**/*.ts"] }),
        "lib/planning/index.ts": 'import { forecast } from "@/lib/compute";\nexport const plan = () => forecast;',
        "lib/compute/index.ts": 'import { plan } from "@/lib/planning";\nexport const forecast = () => plan;',
        "lib/accounts/index.ts":'import { ledgerName } from "../ledger";\nexport const accountName = "Cuenta de ahorros";\nexport const names = () => [accountName, ledgerName];',
        "lib/ledger/index.ts": 'import { accountName } from "../accounts";\nexport const ledgerName = "Movimientos";\nexport const owner = () => accountName;',
        "lib/review/index.ts": 'import type { Undo } from "../undo";\nexport type Review = { undo?: Undo };',
        "lib/undo/index.ts": 'import type { Review } from "../review";\nexport type Undo = { review?: Review };',
        "lib/core/a.ts": 'import { b } from "./b";\nexport const a = () => b;',
        "lib/core/b.ts": 'import { a } from "./a";\nexport const b = () => a;',
      };
      for (const [path, code] of Object.entries(files)) {
        mkdirSync(dirname(join(dir, path)), { recursive: true });
        writeFileSync(join(dir, path), code);
      }
      // Outside the repository no plugin finds React or the app folder on its own, and the
      // TypeScript resolver reads the tsconfig in the process's cwd unless pointed at one.
      const { settings } = (await eslint.calculateConfigForFile(join(root, "lib/ledger/index.ts"))) as {
        settings: Record<string, Record<string, unknown>>;
      };
      const resolver = Object.keys(settings["import/resolver"] ?? {}).find((key) => key.includes("eslint-import-resolver-typescript"));
      expect(resolver).toBeDefined();
      const fixture = new ESLint({
        cwd: dir,
        overrideConfigFile: configFile,
        overrideConfig: {
          settings: {
            react: { version: reactVersion },
            next: { rootDir: root },
            "import/resolver": { [resolver!]: { alwaysTryTypes: true, project: join(dir, "tsconfig.json") } },
          },
        },
      });
      const cycles = Object.fromEntries(
        (await fixture.lintFiles(["lib/**/*.ts"])).map((result) => [
          relative(dir, result.filePath).split(sep).join("/"),
          result.messages.filter((report) => report.ruleId === "import/no-cycle").length,
        ]),
      );
      expect(cycles).toEqual({
        "lib/planning/index.ts": 1,
        "lib/compute/index.ts": 1,
        "lib/accounts/index.ts": 1,
        "lib/ledger/index.ts": 1,
        "lib/review/index.ts": 0,
        "lib/undo/index.ts": 0,
        "lib/core/a.ts": 0,
        "lib/core/b.ts": 0,
      });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
