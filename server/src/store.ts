import type { Form, Question, QuestionType, Response } from "./domain.js";
import { v4 as uuidv4 } from "uuid";

type CreateQuestionInput = {
  title: string;
  type: QuestionType;
  required?: boolean | null;
  options?: string[] | null;
};

type CreateFormInput = {
  title: string;
  description?: string | null;
  questions?: CreateQuestionInput[] | null;
};

type SubmitAnswerInput = {
  questionId: string;
  value?: string[] | null;
};

type SubmitResponseInput = {
  formId: string;
  answers?: SubmitAnswerInput[] | null;
};

export class InMemoryStore {
  private forms = new Map<string, Form>();
  private responsesByFormId = new Map<string, Response[]>();

  listForms(): Form[] {
    return [...this.forms.values()].sort((a, b) =>
      a.createdAt.localeCompare(b.createdAt),
    );
  }

  getForm(id: string): Form | null {
    return this.forms.get(id) ?? null;
  }

  listResponses(formId: string): Response[] {
    return this.responsesByFormId.get(formId) ?? [];
  }

  deleteForm(id: string): boolean {
    if (!this.forms.has(id)) return false;
    this.forms.delete(id);
    this.responsesByFormId.delete(id);
    return true;
  }

  createForm(input: CreateFormInput): Form {
    const now = new Date().toISOString();
    const formId = uuidv4();

    const questions: Question[] = (input.questions ?? []).map((q) => {
      const type: QuestionType = q.type;
      const options =
        type === "MULTIPLE_CHOICE" || type === "CHECKBOX"
          ? (q.options ?? []).filter((o) => o.trim().length > 0)
          : undefined;

      if ((type === "MULTIPLE_CHOICE" || type === "CHECKBOX") && (!options || options.length === 0)) {
        throw new Error("Options are required for MULTIPLE_CHOICE/CHECKBOX questions.");
      }

      return {
        id: uuidv4(),
        title: q.title,
        type,
        required: q.required ?? false,
        ...(options ? { options } : {}),
      };
    });

    const form: Form = {
      id: formId,
      title: input.title,
      description: input.description ?? null,
      questions,
      createdAt: now,
    };

    this.forms.set(formId, form);
    return form;
  }

  submitResponse(input: SubmitResponseInput): Response {
    const form = this.getForm(input.formId);
    if (!form) throw new Error("Form not found.");

    const now = new Date().toISOString();
    const answersByQuestionId = new Map<string, string[]>();
    for (const a of input.answers ?? []) {
      answersByQuestionId.set(a.questionId, (a.value ?? []).filter((v) => v.trim().length > 0));
    }

    for (const q of form.questions) {
      if (!q.required) continue;
      const values = answersByQuestionId.get(q.id) ?? [];
      if (values.length === 0) throw new Error(`Question "${q.title}" is required.`);
    }

    for (const q of form.questions) {
      const values = answersByQuestionId.get(q.id) ?? [];
      if (values.length === 0) continue;

      if (q.type === "TEXT") {
        if (values.length !== 1) throw new Error(`Question "${q.title}" expects a single value.`);
      }
      if (q.type === "DATE") {
        if (values.length !== 1) throw new Error(`Question "${q.title}" expects a single date value.`);
        const d = new Date(values[0]);
        if (Number.isNaN(d.getTime())) throw new Error(`Question "${q.title}" expects an ISO date string.`);
      }
      if (q.type === "MULTIPLE_CHOICE") {
        if (values.length !== 1) throw new Error(`Question "${q.title}" expects a single option.`);
        if (!q.options?.includes(values[0])) throw new Error(`Question "${q.title}" has invalid option.`);
      }
      if (q.type === "CHECKBOX") {
        for (const v of values) {
          if (!q.options?.includes(v)) throw new Error(`Question "${q.title}" has invalid option.`);
        }
      }
    }

    const response: Response = {
      id: uuidv4(),
      formId: form.id,
      submittedAt: now,
      answers: form.questions.map((q) => ({
        questionId: q.id,
        value: answersByQuestionId.get(q.id) ?? [],
      })),
    };

    const existing = this.responsesByFormId.get(form.id) ?? [];
    this.responsesByFormId.set(form.id, [...existing, response]);
    return response;
  }
}
