import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import { formBuilderReducer } from "./slices/formBuilderSlice";
import { formsApi } from "../features/api/formsApi";

export const store = configureStore({
  reducer: {
    formBuilder: formBuilderReducer,
    [formsApi.reducerPath]: formsApi.reducer,
  },
  middleware: (getDefault) => getDefault().concat(formsApi.middleware),
});

setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

