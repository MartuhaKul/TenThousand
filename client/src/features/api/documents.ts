export const FORMS_QUERY = /* GraphQL */ `
  query Forms {
    forms {
      id
      title
      description
      createdAt
    }
  }
`;

export const FORM_QUERY = /* GraphQL */ `
  query Form($id: ID!) {
    form(id: $id) {
      id
      title
      description
      createdAt
      questions {
        id
        title
        type
        required
        options
      }
    }
  }
`;

export const CREATE_FORM_MUTATION = /* GraphQL */ `
  mutation CreateForm($title: String!, $description: String, $questions: [QuestionInput!]) {
    createForm(title: $title, description: $description, questions: $questions) {
      id
      title
      description
      createdAt
      questions {
        id
        title
        type
        required
        options
      }
    }
  }
`;

export const SUBMIT_RESPONSE_MUTATION = /* GraphQL */ `
  mutation SubmitResponse($formId: ID!, $answers: [AnswerInput!]) {
    submitResponse(formId: $formId, answers: $answers) {
      id
      formId
      submittedAt
      answers {
        questionId
        value
      }
    }
  }
`;

export const DELETE_FORM_MUTATION = /* GraphQL */ `
  mutation DeleteForm($id: ID!) {
    deleteForm(id: $id)
  }
`;

export const RESPONSES_QUERY = /* GraphQL */ `
  query Responses($formId: ID!) {
    responses(formId: $formId) {
      id
      formId
      submittedAt
      answers {
        questionId
        value
      }
    }
  }
`;

