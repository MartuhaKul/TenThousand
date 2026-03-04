export const GRAPHQL_URL =
  (import.meta.env.VITE_GRAPHQL_URL as string | undefined) ??
  "http://localhost:4000/graphql";

