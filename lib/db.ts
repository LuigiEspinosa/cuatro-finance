import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import type { BusinessDate } from "@/lib/core/dates";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

function createPrismaClient() {
  // AD-8: a UTC session, so every timestamptz value reads and writes as its UTC instant.
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL!, options: "-c TimeZone=UTC" });
  return new PrismaClient({ adapter });
}

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;

// AD-8: a DATE column travels as the UTC midnight of its calendar date. Only lib/db converts.
export const toDateColumn = (date: BusinessDate): Date => new Date(`${date}T00:00:00.000Z`);
export const fromDateColumn = (column: Date): BusinessDate => column.toISOString().slice(0, 10) as BusinessDate;
