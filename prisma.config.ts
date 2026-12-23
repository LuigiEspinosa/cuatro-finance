import { defineConfig } from "prisma/config";
import { loadEnvFiles } from "./lib/config/files";

// Deferred item 5, AD-30: the Prisma CLI reads the env files next dev reads, in Next's order, and in
// production only the process environment.
loadEnvFiles();

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed/fictional.ts",
  },
  datasource: {
    // process.env, not env(): env() throws when DATABASE_URL is unset, and prisma generate needs no database.
    url: process.env.DATABASE_URL,
  },
});
