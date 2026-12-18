import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { Pool } from "pg";

const connectionString = `${process.env.DATABASE_URL}`;

const globalForPrisma = globalThis as unknown as {
    prisma?: PrismaClient;
    pgPool: Pool;
};

const pool =
    globalForPrisma.pgPool ??
    new Pool({
        connectionString,
        max: 20,
        min: 5,
        idleTimeoutMillis: 30_000,
        connectionTimeoutMillis: 5_000,
    });

const adapter = new PrismaPg(pool);

export const prisma =
    globalForPrisma.prisma ??
    new PrismaClient({
        adapter,
    });

if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = prisma;
    globalForPrisma.pgPool = pool;
}
