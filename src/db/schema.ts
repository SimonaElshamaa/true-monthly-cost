import { sql } from "drizzle-orm";
import { check, index, integer, pgTable, text } from "drizzle-orm/pg-core";

export const areas = pgTable("areas", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  slug: text().notNull().unique(),
  name: text().notNull(),
});

export const homes = pgTable(
  "homes",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    slug: text().notNull().unique(),
    title: text().notNull(),
    description: text().notNull(),
    areaId: integer("area_id")
      .notNull()
      .references(() => areas.id),
    priceSek: integer("price_sek").notNull(),
    sizeSqm: integer("size_sqm").notNull(),
    rooms: integer().notNull(),
    monthlyFeeSek: integer("monthly_fee_sek").notNull(),
    yearlyRunningCostSek: integer("yearly_running_cost_sek").notNull(),
    buildYear: integer("build_year").notNull(),
  },
  (table) => [
    // Finds similar homes: the same area and the closest size.
    index("homes_area_size_idx").on(table.areaId, table.sizeSqm),
    check("homes_price_positive", sql`${table.priceSek} > 0`),
    check("homes_size_positive", sql`${table.sizeSqm} > 0`),
    check("homes_rooms_positive", sql`${table.rooms} > 0`),
    check("homes_fee_not_negative", sql`${table.monthlyFeeSek} >= 0`),
    check(
      "homes_running_cost_not_negative",
      sql`${table.yearlyRunningCostSek} >= 0`,
    ),
  ],
);
