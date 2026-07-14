import { PrismaClient } from "@prisma/client";

// Hindari membuat banyak koneksi Prisma saat hot-reload di development,
// dan tetap aman dipakai di lingkungan serverless (Vercel).
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
