import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { Pool } from "pg";

/** Any Drizzle PostgreSQL database: Neon in the app, in-memory in tests. */
export type Database = PgDatabase<PgQueryResultHKT>;

let db: Database | undefined;

/**
 * Connects on first use, so building the app doesn't need a database.
 * Later requests reuse the same pool of connections.
 */
export function getDb(): Database {
  if (!db) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL is not set");

    const pool = new Pool({ connectionString });
    // Closes idle connections before Vercel pauses the function.
    attachDatabasePool(pool);
    db = drizzle({ client: pool });
  }
  return db;
}
