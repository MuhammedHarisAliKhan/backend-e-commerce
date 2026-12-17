import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required");
}

const globalForDb = globalThis as typeof globalThis & {
  __zunaisShopPostgresqlPool?: Pool;
};

export const pool =
  globalForDb.__zunaisShopPostgresqlPool ??
  new Pool({
    connectionString: databaseUrl,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__zunaisShopPostgresqlPool = pool;
}

export const db = drizzle(pool);
