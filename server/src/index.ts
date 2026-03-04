import http from "node:http";
import cors from "cors";
import express from "express";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express4";
import { typeDefs } from "./schema.js";
import { resolvers, type GraphQLContext } from "./resolvers.js";
import { InMemoryStore } from "./store.js";

const PORT = Number(process.env.PORT ?? 4000);

async function main() {
  const app = express();
  const httpServer = http.createServer(app);

  const store = new InMemoryStore();

  const server = new ApolloServer<GraphQLContext>({
    typeDefs,
    resolvers,
  });

  await server.start();

  app.get("/health", (_req, res) => res.status(200).json({ ok: true }));

  app.use(
    "/graphql",
    cors<cors.CorsRequest>(),
    express.json({ limit: "1mb" }),
    expressMiddleware(server, {
      context: async () => ({ store }),
    }),
  );

  await new Promise<void>((resolve) => {
    httpServer.listen({ port: PORT }, resolve);
  });

  console.log(`GraphQL ready at http://localhost:${PORT}/graphql`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
