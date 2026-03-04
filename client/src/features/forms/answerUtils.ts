import { QuestionType, type AnswerInput, type Form } from "../../shared/graphql/generated";

export type AnswerState = Record<string, string | string[]>;

export function initAnswerState(form: Form): AnswerState {
  const state: AnswerState = {};
  for (const q of form.questions) {
    state[q.id] = q.type === QuestionType.Checkbox ? [] : "";
  }
  return state;
}

export function toAnswerInputs(form: Form, state: AnswerState): AnswerInput[] {
  return form.questions.map((q) => {
    const v = state[q.id];
    if (q.type === QuestionType.Checkbox) {
      const arr = Array.isArray(v) ? v : [];
      return { questionId: q.id, value: arr };
    }
    const s = typeof v === "string" ? v.trim() : "";
    return { questionId: q.id, value: s ? [s] : [] };
  });
}

export function validateAnswers(form: Form, state: AnswerState): string[] {
  const errors: string[] = [];
  for (const q of form.questions) {
    if (!q.required) continue;
    const v = state[q.id];
    if (q.type === QuestionType.Checkbox) {
      if (!Array.isArray(v) || v.length === 0) errors.push(`"${q.title}" is required.`);
    } else {
      if (typeof v !== "string" || !v.trim()) errors.push(`"${q.title}" is required.`);
    }
  }
  return errors;
}

