export type QuestionType = "TEXT" | "MULTIPLE_CHOICE" | "CHECKBOX" | "DATE";

export type Question = {
  id: string;
  title: string;
  type: QuestionType;
  required: boolean;
  options?: string[];
};

export type Form = {
  id: string;
  title: string;
  description?: string | null;
  questions: Question[];
  createdAt: string;
};

export type Answer = {
  questionId: string;
  value: string[];
};

export type Response = {
  id: string;
  formId: string;
  answers: Answer[];
  submittedAt: string;
};
