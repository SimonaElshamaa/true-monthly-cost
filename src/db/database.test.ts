import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { areas, homes } from "./schema";
import { seedHomes } from "./seed-data";
import { seedDatabase } from "./seed-database";

// PGlite is a real PostgreSQL that runs in memory, so these tests run the
// actual migration files without needing Neon.
const client = new PGlite();
const db = drizzle({ client });

beforeAll(async () => {
  await migrate(db, { migrationsFolder: "./drizzle" });
  await seedDatabase(db);
}, 30_000);

afterAll(() => client.close());

describe("database", () => {
  it("has 30 homes, six in each area", async () => {
    expect(await db.$count(homes)).toBe(30);
    for (const area of await db.select().from(areas)) {
      expect(await db.$count(homes, eq(homes.areaId, area.id))).toBe(6);
    }
  });

  it("restores changed rows without adding copies when seeded again", async () => {
    const [first] = seedHomes;
    await db
      .update(homes)
      .set({ priceSek: 1 })
      .where(eq(homes.slug, first.slug));

    await seedDatabase(db);

    const [saved] = await db
      .select()
      .from(homes)
      .where(eq(homes.slug, first.slug));
    expect(saved.priceSek).toBe(first.priceSek);
    expect(await db.$count(homes)).toBe(30);
  });

  it("rejects a home with a price of zero", async () => {
    await expect(
      db.update(homes).set({ priceSek: 0 }),
    ).rejects.toMatchObject({
      cause: { constraint: "homes_price_positive" },
    });
  });
});
