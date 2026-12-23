export const typeDefs = `#graphql
  type Query {
    areas: [Area!]!
    "The cheapest homes first."
    homes(filter: HomeFilter): [Home!]!
    "Null if there is no home with this slug."
    home(slug: String!): Home
  }

  input HomeFilter {
    areaSlug: String
    minPriceSek: Int
    maxPriceSek: Int
    minSizeSqm: Int
    maxSizeSqm: Int
  }

  type Area {
    slug: String!
    name: String!
  }

  type Home {
    slug: String!
    title: String!
    description: String!
    area: Area!
    priceSek: Int!
    sizeSqm: Int!
    rooms: Int!
    monthlyFeeSek: Int!
    yearlyRunningCostSek: Int!
    buildYear: Int!
    "Uses our starting values for anything you leave out."
    monthlyCost(downPaymentPercent: Float, interestRatePercent: Float): MonthlyCost!
    "The same area and the closest size. The limit can be from 1 to 10."
    similarHomes(limit: Int = 5): [Home!]!
  }

  "An estimate in whole kronor per month."
  type MonthlyCost {
    interestSek: Int!
    amortisationSek: Int!
    feeSek: Int!
    runningCostSek: Int!
    "The sum of the four parts, before tax reduction."
    totalSek: Int!
    "Assumes one borrower who pays enough tax to use all of it."
    estimatedTaxReductionSek: Int!
  }
`;
