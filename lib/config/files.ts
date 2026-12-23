import { existsSync } from "node:fs";
import { join } from "node:path";

// Deferred item 5, AD-30: the env files Next.js reads in a mode, in its order (@next/env): the first
// file that sets a variable wins, the process environment wins over every file, and the test mode
// skips .env.local. Only the files that exist in the folder.
export const envFiles = (folder: string, mode: "development" | "production" | "test"): string[] =>
  [`.env.${mode}.local`, ...(mode === "test" ? [] : [".env.local"]), `.env.${mode}`, ".env"].filter((name) => existsSync(join(folder, name)));

// AD-30: every env file of every mode that exists in the folder, the development, production and test
// lists in that order and each file once. A production process refuses to run beside any of them.
export const allEnvFiles = (folder: string): string[] =>
  [...new Set((["development", "production", "test"] as const).flatMap((mode) => envFiles(folder, mode)))];

// The Prisma CLI, the fictional seed and the provisioning command read the files next dev reads (the
// test files under NODE_ENV=test, as Next does). Production reads only the process environment, so a
// production process refuses to run beside an env file of any mode, whether APP_ENV came from the
// process or a file.
export function loadEnvFiles(folder = process.cwd()): void {
  // process.loadEnvFile never replaces a variable already set, so the first file read wins. The app
  // never runs this (its start check only lists the files), so its build traces no env file through it.
  if (process.env.APP_ENV !== "production") {
    for (const name of envFiles(folder, process.env.NODE_ENV === "test" ? "test" : "development")) process.loadEnvFile(join(/*turbopackIgnore: true*/ folder, name));
  }
  const present = allEnvFiles(folder);
  if (process.env.APP_ENV === "production" && present.length > 0) {
    throw new Error(`Production reads only the process environment and refuses to run beside ${present.join(", ")}.`);
  }
}
