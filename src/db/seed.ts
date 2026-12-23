import { drizzle } from "drizzle-orm/node-postgres";
import { Client } from "pg";
import { areas, homes } from "./schema";
import { seedDatabase } from "./seed-database";

async function main() {
  const connectionString = process.env.DATABASE_URL_UNPOOLED;
  if (!connectionString) throw new Error("DATABASE_URL_UNPOOLED is not set");

  const client = new Client({ connectionString });
  await client.connect();
  try {
    const db = drizzle({ client });
    await seedDatabase(db);
    console.log(
      `The database now has ${await db.$count(areas)} areas and ${await db.$count(homes)} homes.`,
    );
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
