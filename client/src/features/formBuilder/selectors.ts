import type { RootState } from "../../redux/store";

export const selectDraftForm = (state: RootState) => state.formBuilder;

