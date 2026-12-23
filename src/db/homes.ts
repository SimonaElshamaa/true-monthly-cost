import { and, asc, eq, getTableColumns, gte, lte, ne, sql } from "drizzle-orm";
import type { Database } from "./client";
import { areas, homes } from "./schema";

export type HomeFilter = {
  areaSlug?: string | null;
  minPriceSek?: number | null;
  maxPriceSek?: number | null;
  minSizeSqm?: number | null;
  maxSizeSqm?: number | null;
};

export type HomeWithArea = typeof homes.$inferSelect & {
  area: typeof areas.$inferSelect;
};

export function findAreas(db: Database) {
  return db.select().from(areas).orderBy(asc(areas.name));
}

/** The cheapest homes first. Filters that are missing or null are ignored. */
export function findHomes(
  db: Database,
  filter: HomeFilter = {},
): Promise<HomeWithArea[]> {
  const { areaSlug, minPriceSek, maxPriceSek, minSizeSqm, maxSizeSqm } = filter;
  return selectHomes(db)
    .where(
      and(
        areaSlug != null ? eq(areas.slug, areaSlug) : undefined,
        minPriceSek != null ? gte(homes.priceSek, minPriceSek) : undefined,
        maxPriceSek != null ? lte(homes.priceSek, maxPriceSek) : undefined,
        minSizeSqm != null ? gte(homes.sizeSqm, minSizeSqm) : undefined,
        maxSizeSqm != null ? lte(homes.sizeSqm, maxSizeSqm) : undefined,
      ),
    )
    .orderBy(asc(homes.priceSek), asc(homes.id));
}

export async function findHomeBySlug(
  db: Database,
  slug: string,
): Promise<HomeWithArea | null> {
  const [home] = await selectHomes(db).where(eq(homes.slug, slug));
  return home ?? null;
}

/** Other homes in the same area, with the closest size first. */
export function findSimilarHomes(
  db: Database,
  home: HomeWithArea,
  limit: number,
): Promise<HomeWithArea[]> {
  return selectHomes(db)
    .where(and(eq(homes.areaId, home.areaId), ne(homes.id, home.id)))
    .orderBy(sql`abs(${homes.sizeSqm} - ${home.sizeSqm})`, asc(homes.id))
    .limit(limit);
}

/** Loads the area in the same query, instead of one extra query per home. */
function selectHomes(db: Database) {
  return db
    .select({ ...getTableColumns(homes), area: getTableColumns(areas) })
    .from(homes)
    .innerJoin(areas, eq(homes.areaId, areas.id));
}
