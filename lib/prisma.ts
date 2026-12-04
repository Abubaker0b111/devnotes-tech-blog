import { PrismaClient } from "@prisma/client";

// One shared Prisma Client for the whole app.
// In development, Next.js hot-reloads modules, so we keep the client on globalThis
// to avoid opening a new database connection on every reload.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
