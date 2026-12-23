import { GraphQLError } from "graphql";
import type { Database } from "@/db/client";
import {
  findAreas,
  findHomeBySlug,
  findHomes,
  findSimilarHomes,
  type HomeFilter,
  type HomeWithArea,
} from "@/db/homes";
import { calculateMonthlyCost } from "@/lib/cost/monthly-cost";
import { DEFAULTS } from "@/lib/cost/rules";

export type GraphQLContext = { db: Database };

type MonthlyCostArgs = {
  downPaymentPercent?: number | null;
  interestRatePercent?: number | null;
};

const MAX_SIMILAR_HOMES = 10;

// Fields without a resolver here, such as title, are read from the row itself.
export const resolvers = {
  Query: {
    areas: (_parent: unknown, _args: unknown, { db }: GraphQLContext) =>
      findAreas(db),
    homes: (
      _parent: unknown,
      { filter }: { filter?: HomeFilter | null },
      { db }: GraphQLContext,
    ) => findHomes(db, filter ?? {}),
    home: (
      _parent: unknown,
      { slug }: { slug: string },
      { db }: GraphQLContext,
    ) => findHomeBySlug(db, slug),
  },

  Home: {
    monthlyCost(home: HomeWithArea, args: MonthlyCostArgs) {
      try {
        return calculateMonthlyCost({
          priceSek: home.priceSek,
          monthlyFeeSek: home.monthlyFeeSek,
          yearlyRunningCostSek: home.yearlyRunningCostSek,
          downPaymentPercent:
            args.downPaymentPercent ?? DEFAULTS.downPaymentPercent,
          interestRatePercent:
            args.interestRatePercent ?? DEFAULTS.interestRatePercent,
        });
      } catch (error) {
        if (error instanceof RangeError) throw badInput(error.message);
        throw error;
      }
    },
    similarHomes(
      home: HomeWithArea,
      { limit }: { limit?: number | null },
      { db }: GraphQLContext,
    ) {
      const count = limit ?? 5;
      if (count < 1 || count > MAX_SIMILAR_HOMES) {
        throw badInput(`limit must be from 1 to ${MAX_SIMILAR_HOMES}`);
      }
      return findSimilarHomes(db, home, count);
    },
  },
};

function badInput(message: string): GraphQLError {
  return new GraphQLError(message, { extensions: { code: "BAD_USER_INPUT" } });
}
