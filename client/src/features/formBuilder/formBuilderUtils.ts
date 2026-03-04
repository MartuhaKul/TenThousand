import type { DraftForm, DraftQuestion } from "./types";
import { QuestionType, type QuestionInput } from "../../shared/graphql/generated";

export function createEmptyDraft(): DraftForm {
  return { title: "", description: "", questions: [] };
}

export function makeDraftQuestion(type: QuestionType): DraftQuestion {
  const needsOptions = type === QuestionType.MultipleChoice || type === QuestionType.Checkbox;
  return {
    id: crypto.randomUUID(),
    title: "",
    type,
    required: false,
    options: needsOptions ? ["Option 1"] : [],
  };
}

export function isOptionsQuestion(type: QuestionType): boolean {
  return type === QuestionType.MultipleChoice || type === QuestionType.Checkbox;
}

export type DraftValidationError = { path: string; message: string };

export function validateDraft(form: DraftForm): DraftValidationError[] {
  const errors: DraftValidationError[] = [];
  if (!form.title.trim()) errors.push({ path: "title", message: "Title is required." });

  form.questions.forEach((q, idx) => {
    if (!q.title.trim()) errors.push({ path: `questions.${idx}.title`, message: "Question title is required." });
    if (isOptionsQuestion(q.type)) {
      const options = q.options.map((o) => o.trim()).filter(Boolean);
      if (options.length === 0) errors.push({ path: `questions.${idx}.options`, message: "At least one option is required." });
    }
  });

  return errors;
}

export function toQuestionInputs(questions: DraftQuestion[]): QuestionInput[] {
  return questions.map((q) => {
    const base: QuestionInput = {
      title: q.title.trim(),
      type: q.type,
      required: q.required,
    };
    if (isOptionsQuestion(q.type)) {
      return {
        ...base,
        options: q.options.map((o) => o.trim()).filter(Boolean),
      };
    }
    return base;
  });
}

