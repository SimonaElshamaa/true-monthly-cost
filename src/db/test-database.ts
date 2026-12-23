import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { seedDatabase } from "./seed-database";

/**
 * PGlite is a real PostgreSQL that runs in memory, so tests use the actual
 * migration files and demo homes without needing Neon.
 */
export async function createTestDatabase() {
  const client = new PGlite();
  const db = drizzle({ client });
  await migrate(db, { migrationsFolder: "./drizzle" });
  await seedDatabase(db);
  return { db, close: () => client.close() };
}
