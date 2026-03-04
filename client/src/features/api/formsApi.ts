import { createApi } from "@reduxjs/toolkit/query/react";
import { graphqlBaseQuery } from "./graphqlBaseQuery";
import { GRAPHQL_URL } from "../../shared/config";
import {
  FORMS_QUERY,
  FORM_QUERY,
  RESPONSES_QUERY,
  CREATE_FORM_MUTATION,
  SUBMIT_RESPONSE_MUTATION,
  DELETE_FORM_MUTATION,
} from "./documents";
import type {
  Form,
  Response,
  CreateFormMutationVariables,
  SubmitResponseMutationVariables,
} from "../../shared/graphql/generated";

type FormsList = Array<Pick<Form, "id" | "title" | "description" | "createdAt">>;

export const formsApi = createApi({
  reducerPath: "formsApi",
  baseQuery: graphqlBaseQuery({ url: GRAPHQL_URL }),
  tagTypes: ["Forms", "Form", "Responses"],
  endpoints: (builder) => ({
    getForms: builder.query<FormsList, void>({
      query: () => ({ document: FORMS_QUERY }),
      transformResponse: (response: { forms?: FormsList }) =>
        response?.forms ?? [],
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: "Forms" as const, id })),
              { type: "Forms", id: "LIST" },
            ]
          : [{ type: "Forms", id: "LIST" }],
    }),
    getForm: builder.query<Form | null, string>({
      query: (id) => ({ document: FORM_QUERY, variables: { id } }),
      transformResponse: (response: { form?: Form | null }) =>
        response?.form ?? null,
      providesTags: (_result, _err, id) => [{ type: "Form", id }],
    }),
    getResponses: builder.query<Response[], string>({
      query: (formId) => ({
        document: RESPONSES_QUERY,
        variables: { formId },
      }),
      transformResponse: (response: { responses?: Response[] }) =>
        response?.responses ?? [],
      providesTags: (_result, _err, formId) => [
        { type: "Responses", id: formId },
      ],
    }),
    createForm: builder.mutation<Form, CreateFormMutationVariables>({
      query: (variables) => ({
        document: CREATE_FORM_MUTATION,
        variables,
      }),
      transformResponse: (response: { createForm?: Form }) => {
        const form = response?.createForm;
        if (!form) throw new Error("Invalid response: missing createForm");
        return form;
      },
      invalidatesTags: [{ type: "Forms", id: "LIST" }],
    }),
    submitResponse: builder.mutation<
      Response,
      SubmitResponseMutationVariables
    >({
      query: (variables) => ({
        document: SUBMIT_RESPONSE_MUTATION,
        variables,
      }),
      transformResponse: (response: { submitResponse?: Response }) => {
        const res = response?.submitResponse;
        if (!res) throw new Error("Invalid response: missing submitResponse");
        return res;
      },
      invalidatesTags: (_result, _err, { formId }) => [
        { type: "Responses", id: formId },
      ],
    }),
    deleteForm: builder.mutation<boolean, string>({
      query: (id) => ({
        document: DELETE_FORM_MUTATION,
        variables: { id },
      }),
      transformResponse: (response: { deleteForm?: boolean }) =>
        response?.deleteForm ?? false,
      invalidatesTags: (_result, _err, id) => [
        { type: "Forms", id: "LIST" },
        { type: "Form", id },
        { type: "Responses", id },
      ],
    }),
  }),
});

export const {
  useGetFormsQuery,
  useGetFormQuery,
  useGetResponsesQuery,
  useCreateFormMutation,
  useSubmitResponseMutation,
  useDeleteFormMutation,
} = formsApi;
