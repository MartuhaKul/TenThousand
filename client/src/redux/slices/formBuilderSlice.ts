import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { QuestionType } from "../../shared/graphql/generated";
import type { DraftForm, DraftQuestion } from "../../features/formBuilder/types";
import {
  createEmptyDraft,
  isOptionsQuestion,
  makeDraftQuestion,
} from "../../features/formBuilder/formBuilderUtils";

type State = DraftForm;

const initialState: State = createEmptyDraft();

function findQuestion(state: State, id: string): DraftQuestion | undefined {
  return state.questions.find((q) => q.id === id);
}

export const formBuilderSlice = createSlice({
  name: "formBuilder",
  initialState,
  reducers: {
    resetDraft: () => createEmptyDraft(),
    setTitle: (state, action: PayloadAction<string>) => {
      state.title = action.payload;
    },
    setDescription: (state, action: PayloadAction<string>) => {
      state.description = action.payload;
    },
    addQuestion: (state, action: PayloadAction<QuestionType>) => {
      state.questions.push(makeDraftQuestion(action.payload));
    },
    removeQuestion: (state, action: PayloadAction<string>) => {
      state.questions = state.questions.filter((q) => q.id !== action.payload);
    },
    moveQuestion: (state, action: PayloadAction<{ id: string; direction: "up" | "down" }>) => {
      const idx = state.questions.findIndex((q) => q.id === action.payload.id);
      if (idx < 0) return;
      const nextIdx = action.payload.direction === "up" ? idx - 1 : idx + 1;
      if (nextIdx < 0 || nextIdx >= state.questions.length) return;
      const copy = [...state.questions];
      const tmp = copy[idx];
      copy[idx] = copy[nextIdx];
      copy[nextIdx] = tmp;
      state.questions = copy;
    },
    setQuestionTitle: (state, action: PayloadAction<{ id: string; title: string }>) => {
      const q = findQuestion(state, action.payload.id);
      if (!q) return;
      q.title = action.payload.title;
    },
    setQuestionType: (state, action: PayloadAction<{ id: string; type: QuestionType }>) => {
      const q = findQuestion(state, action.payload.id);
      if (!q) return;
      q.type = action.payload.type;
      if (isOptionsQuestion(q.type)) {
        if (q.options.length === 0) q.options = ["Option 1"];
      } else {
        q.options = [];
      }
    },
    toggleQuestionRequired: (state, action: PayloadAction<string>) => {
      const q = findQuestion(state, action.payload);
      if (!q) return;
      q.required = !q.required;
    },
    addOption: (state, action: PayloadAction<{ id: string }>) => {
      const q = findQuestion(state, action.payload.id);
      if (!q) return;
      if (!isOptionsQuestion(q.type)) return;
      q.options.push(`Option ${q.options.length + 1}`);
    },
    updateOption: (state, action: PayloadAction<{ id: string; index: number; value: string }>) => {
      const q = findQuestion(state, action.payload.id);
      if (!q) return;
      if (!isOptionsQuestion(q.type)) return;
      if (action.payload.index < 0 || action.payload.index >= q.options.length) return;
      q.options[action.payload.index] = action.payload.value;
    },
    removeOption: (state, action: PayloadAction<{ id: string; index: number }>) => {
      const q = findQuestion(state, action.payload.id);
      if (!q) return;
      if (!isOptionsQuestion(q.type)) return;
      q.options = q.options.filter((_o, i) => i !== action.payload.index);
    },
  },
});

export const {
  resetDraft,
  setTitle,
  setDescription,
  addQuestion,
  removeQuestion,
  moveQuestion,
  setQuestionTitle,
  setQuestionType,
  toggleQuestionRequired,
  addOption,
  updateOption,
  removeOption,
} = formBuilderSlice.actions;

export const formBuilderReducer = formBuilderSlice.reducer;

