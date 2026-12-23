import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { areas, homes } from "./schema";
import { seedHomes } from "./seed-data";
import { seedDatabase } from "./seed-database";
import { createTestDatabase } from "./test-database";

let db: Awaited<ReturnType<typeof createTestDatabase>>["db"];
let close: () => Promise<void>;

beforeAll(async () => {
  ({ db, close } = await createTestDatabase());
}, 30_000);

afterAll(() => close());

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
