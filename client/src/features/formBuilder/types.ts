import type { QuestionType } from "../../shared/graphql/generated";

export type DraftQuestion = {
  id: string;
  title: string;
  type: QuestionType;
  required: boolean;
  options: string[];
};

export type DraftForm = {
  title: string;
  description: string;
  questions: DraftQuestion[];
};

