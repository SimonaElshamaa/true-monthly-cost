# True monthly cost

A small web app that shows what a home in Sweden could really cost each month,
with Swedish housing words explained in simple English.

All homes are invented. Results are estimates, not financial advice.

## Run it on your computer

You need Node 24 (`nvm use` picks it from `.nvmrc`).

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Database

The data is in PostgreSQL on Neon, with one branch for development (`dev`) and
one for the live site (`production`). Copy `.env.example` to `.env.local`, fill
in the connection strings for `dev`, then run:

```bash
npm run db:migrate   # creates or updates the tables
npm run db:seed      # adds the invented homes, safe to run again
```

After changing `src/db/schema.ts`, run `npm run db:generate` to create a new
migration file in `drizzle/`. The tests use an in-memory PostgreSQL, so they
don't need Neon.

## API

The GraphQL API is at `/api/graphql`. While `npm run dev` is running, open
http://localhost:3000/api/graphql to try queries in the browser:

```graphql
{
  homes(filter: { maxPriceSek: 2000000 }) {
    title
    monthlyCost(downPaymentPercent: 15, interestRatePercent: 4) {
      totalSek
    }
  }
}
```

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
```
