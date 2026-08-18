import { PrismaClient } from "@prisma/client";
import { env } from "./env.js";

/**
 * Single shared Prisma client for the whole process. Reused across
 * hot reloads in dev to avoid exhausting the Postgres connection
 * pool (a common footgun with `tsx watch`).
 */
declare global {
  // eslint-disable-next-line no-var
  var __resqnetPrisma: PrismaClient | undefined;
}

export const prisma =
  global.__resqnetPrisma ??
  new PrismaClient({
    log: env.isProduction ? ["error", "warn"] : ["warn", "error"],
  });

if (!env.isProduction) {
  global.__resqnetPrisma = prisma;
}
