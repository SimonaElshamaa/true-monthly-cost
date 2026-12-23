import { sql } from "drizzle-orm";
import type { PgColumn, PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { areas, homes } from "./schema";
import { seedAreas, seedHomes } from "./seed-data";

/**
 * Adds the demo data. Running it again updates rows with the same slug
 * instead of adding copies. It never deletes anything.
 */
export async function seedDatabase(
  db: PgDatabase<PgQueryResultHKT>,
): Promise<void> {
  // One transaction: either everything is saved or nothing is.
  await db.transaction(async (tx) => {
    const savedAreas = await tx
      .insert(areas)
      .values(seedAreas)
      .onConflictDoUpdate({
        target: areas.slug,
        set: { name: newValue(areas.name) },
      })
      .returning({ id: areas.id, slug: areas.slug });

    const areaIds = new Map(savedAreas.map(({ id, slug }) => [slug, id]));

    const rows = seedHomes.map(({ areaSlug, ...home }) => {
      const areaId = areaIds.get(areaSlug);
      if (areaId === undefined) throw new Error(`Unknown area: ${areaSlug}`);
      return { ...home, areaId };
    });

    await tx
      .insert(homes)
      .values(rows)
      .onConflictDoUpdate({
        target: homes.slug,
        set: {
          title: newValue(homes.title),
          description: newValue(homes.description),
          areaId: newValue(homes.areaId),
          priceSek: newValue(homes.priceSek),
          sizeSqm: newValue(homes.sizeSqm),
          rooms: newValue(homes.rooms),
          monthlyFeeSek: newValue(homes.monthlyFeeSek),
          yearlyRunningCostSek: newValue(homes.yearlyRunningCostSek),
          buildYear: newValue(homes.buildYear),
        },
      });
  });
}

/** In an upsert, PostgreSQL calls the row we tried to insert "excluded". */
function newValue(column: PgColumn) {
  return sql`excluded.${sql.identifier(column.name)}`;
}
