import type { BaseQueryFn } from "@reduxjs/toolkit/query";

export type GraphQLRequestArgs = {
  document: string;
  variables?: Record<string, unknown>;
};

export type GraphQLBaseQueryError = {
  message: string;
};

type GraphQLResponse<TData> = {
  data?: TData;
  errors?: Array<{ message: string }>;
};

export function graphqlBaseQuery({
  url,
}: {
  url: string;
}): BaseQueryFn<GraphQLRequestArgs, unknown, GraphQLBaseQueryError> {
  return async ({ document, variables }) => {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ query: document, variables }),
      });

      const json = (await res.json()) as GraphQLResponse<unknown>;

      if (!res.ok) {
        return {
          error: {
            message:
              json.errors?.map((e) => e.message).join("\n") ||
              `HTTP ${res.status}`,
          },
        };
      }

      if (json.errors?.length) {
        return { error: { message: json.errors.map((e) => e.message).join("\n") } };
      }

      return { data: json.data ?? null };
    } catch (e) {
      return {
        error: {
          message: e instanceof Error ? e.message : "Unknown error",
        },
      };
    }
  };
}

