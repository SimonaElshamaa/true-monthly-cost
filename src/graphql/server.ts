import { ApolloServer } from "@apollo/server";
import { ApolloServerErrorCode } from "@apollo/server/errors";
import { GraphQLError, type ValidationRule } from "graphql";
import { type GraphQLContext, resolvers } from "./resolvers";
import { typeDefs } from "./schema";

/**
 * Each level of similarHomes inside similarHomes multiplies the number of
 * database queries, so a query can only use the field once.
 */
const similarHomesOnlyOnce: ValidationRule = (context) => {
  let count = 0;
  return {
    Field(node) {
      if (node.name.value !== "similarHomes") return;
      count += 1;
      if (count === 2) {
        context.reportError(
          new GraphQLError("similarHomes can only be used once in a query", {
            nodes: node,
          }),
        );
      }
    },
  };
};

export function createApolloServer() {
  return new ApolloServer<GraphQLContext>({
    typeDefs,
    resolvers,
    // The API is public and read-only, so anyone may explore its schema.
    introspection: true,
    validationRules: [similarHomesOnlyOnce],
    // Stops very long queries before they do any work.
    parseOptions: { maxTokens: 1000 },
    formatError(formattedError, error) {
      if (
        formattedError.extensions?.code !==
        ApolloServerErrorCode.INTERNAL_SERVER_ERROR
      ) {
        return formattedError;
      }
      // Unexpected errors can contain SQL, so only the server log gets them.
      console.error(error);
      return {
        message: "Something went wrong",
        extensions: { code: ApolloServerErrorCode.INTERNAL_SERVER_ERROR },
      };
    },
  });
}
