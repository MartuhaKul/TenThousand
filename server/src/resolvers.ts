import type { InMemoryStore } from "./store.js";

export type GraphQLContext = {
  store: InMemoryStore;
};

export const resolvers = {
  Query: {
    forms: (_p: unknown, _a: unknown, ctx: GraphQLContext) => ctx.store.listForms(),
    form: (_p: unknown, args: { id: string }, ctx: GraphQLContext) => ctx.store.getForm(args.id),
    responses: (_p: unknown, args: { formId: string }, ctx: GraphQLContext) =>
      ctx.store.listResponses(args.formId),
  },
  Mutation: {
    createForm: (
      _p: unknown,
      args: { title: string; description?: string | null; questions?: Array<any> | null },
      ctx: GraphQLContext,
    ) =>
      ctx.store.createForm({
        title: args.title,
        description: args.description ?? null,
        questions: args.questions ?? [],
      }),
    submitResponse: (
      _p: unknown,
      args: { formId: string; answers?: Array<{ questionId: string; value?: string[] | null }> | null },
      ctx: GraphQLContext,
    ) =>
      ctx.store.submitResponse({
        formId: args.formId,
        answers:
          args.answers?.map((a) => ({
            questionId: a.questionId,
            value: a.value ?? [],
          })) ?? [],
      }),
    deleteForm: (_p: unknown, args: { id: string }, ctx: GraphQLContext) =>
      ctx.store.deleteForm(args.id),
  },
} as const;
