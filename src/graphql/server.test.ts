import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { Database } from "@/db/client";
import { createTestDatabase } from "@/db/test-database";
import { createApolloServer } from "./server";

const server = createApolloServer();
let db: Database;
let close: () => Promise<void>;

beforeAll(async () => {
  ({ db, close } = await createTestDatabase());
}, 30_000);

afterAll(async () => {
  await server.stop();
  await close();
});

async function run(
  query: string,
  variables?: Record<string, unknown>,
  database = db,
) {
  const { body } = await server.executeOperation(
    { query, variables },
    { contextValue: { db: database } },
  );
  if (body.kind !== "single") throw new Error("Expected a single result");
  // Turns GraphQL's special objects into plain ones, like a real response.
  return JSON.parse(JSON.stringify(body.singleResult));
}

const homesQuery = `
  query ($filter: HomeFilter) {
    homes(filter: $filter) { slug priceSek sizeSqm area { slug } }
  }
`;

describe("areas", () => {
  it("lists all areas by name", async () => {
    const { data } = await run("{ areas { slug name } }");
    expect(data.areas).toHaveLength(5);
    expect(data.areas[0]).toEqual({ slug: "almbacken", name: "Almbacken" });
  });
});

describe("homes", () => {
  it("returns every home, cheapest first, without a filter", async () => {
    const { data } = await run(homesQuery);
    const prices = data.homes.map((h: { priceSek: number }) => h.priceSek);
    expect(prices).toHaveLength(30);
    expect(prices).toEqual(prices.toSorted((a: number, b: number) => a - b));
  });

  it("combines the area, price and size filters", async () => {
    const { data } = await run(homesQuery, {
      filter: {
        areaSlug: "almbacken",
        minPriceSek: 1_000_000,
        maxPriceSek: 1_700_000,
        minSizeSqm: 58,
        maxSizeSqm: 80,
      },
    });
    expect(data.homes.map((h: { slug: string }) => h.slug)).toEqual([
      "easy-care-two-room",
      "three-rooms-with-large-balcony",
    ]);
  });

  it("includes homes exactly on the limits", async () => {
    const { data } = await run(homesQuery, {
      filter: {
        minPriceSek: 895_000,
        maxPriceSek: 895_000,
        minSizeSqm: 36,
        maxSizeSqm: 36,
      },
    });
    expect(data.homes).toHaveLength(1);
  });

  it("ignores null filters and returns nothing for an unknown area", async () => {
    const all = await run(homesQuery, { filter: { areaSlug: null } });
    expect(all.data.homes).toHaveLength(30);
    const none = await run(homesQuery, { filter: { areaSlug: "nowhere" } });
    expect(none.data.homes).toEqual([]);
  });
});

describe("home", () => {
  const costQuery = `
    query ($down: Float, $rate: Float) {
      home(slug: "first-home-on-the-hill") {
        title
        monthlyCost(downPaymentPercent: $down, interestRatePercent: $rate) {
          interestSek amortisationSek feeSek runningCostSek
          totalSek estimatedTaxReductionSek
        }
      }
    }
  `;

  it("calculates the monthly cost with the buyer's numbers", async () => {
    const { data } = await run(costQuery, { down: 15, rate: 4 });
    expect(data.home).toEqual({
      title: "First home on the hill",
      monthlyCost: {
        interestSek: 2_536,
        amortisationSek: 1_268,
        feeSek: 2_690,
        runningCostSek: 250,
        totalSek: 6_744,
        estimatedTaxReductionSek: 761,
      },
    });
  });

  it("uses the starting values when none are given", async () => {
    const withDefaults = await run(costQuery);
    const explicit = await run(costQuery, { down: 15, rate: 2.86 });
    expect(withDefaults.data).toEqual(explicit.data);
  });

  it("explains an invalid down payment", async () => {
    const { errors } = await run(costQuery, { down: 5 });
    expect(errors[0].message).toBe("downPaymentPercent must be from 10 to 100");
    expect(errors[0].extensions.code).toBe("BAD_USER_INPUT");
  });

  it("returns null for an unknown home", async () => {
    const { data, errors } = await run(`{ home(slug: "nope") { title } }`);
    expect(data.home).toBeNull();
    expect(errors).toBeUndefined();
  });
});

describe("similarHomes", () => {
  it("returns the closest sizes in the same area, without the home itself", async () => {
    const { data } = await run(`{
      home(slug: "easy-care-two-room") {
        similarHomes(limit: 3) { sizeSqm area { slug } }
      }
    }`);
    // The home is 60 sqm. The others in the area: 36, 55, 75, 92 and 110.
    expect(data.home.similarHomes).toEqual(
      [55, 75, 36].map((sizeSqm) => ({ sizeSqm, area: { slug: "almbacken" } })),
    );
  });

  it.each([0, 11])("rejects a limit of %d", async (limit) => {
    const { errors } = await run(
      `{ home(slug: "easy-care-two-room") { similarHomes(limit: ${limit}) { slug } } }`,
    );
    expect(errors[0].extensions.code).toBe("BAD_USER_INPUT");
  });

  it("can't be nested", async () => {
    const { data, errors } = await run(
      "{ homes { similarHomes { similarHomes { slug } } } }",
    );
    expect(data).toBeUndefined();
    expect(errors[0].message).toContain("only be used once");
  });
});

describe("unexpected errors", () => {
  it("are logged but don't show database details", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const brokenDb = {
      select() {
        throw new Error("secret SQL");
      },
    } as unknown as Database;

    const result = await run("{ areas { slug } }", {}, brokenDb);

    expect(JSON.stringify(result)).not.toContain("secret SQL");
    expect(result.errors[0].message).toBe("Something went wrong");
    expect(log).toHaveBeenCalledOnce();
    log.mockRestore();
  });
});
