import { startServerAndCreateNextHandler } from "@as-integrations/next";
import type { NextRequest } from "next/server";
import { getDb } from "@/db/client";
import type { GraphQLContext } from "@/graphql/resolvers";
import { createApolloServer } from "@/graphql/server";

const handler = startServerAndCreateNextHandler<NextRequest, GraphQLContext>(
  createApolloServer(),
  { context: async () => ({ db: getDb() }) },
);

export async function GET(request: NextRequest) {
  return handler(request);
}

export async function POST(request: NextRequest) {
  return handler(request);
}
