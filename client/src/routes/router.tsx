import { createBrowserRouter } from "react-router-dom";
import { AppLayout } from "../layout/AppLayout";
import { HomePage } from "../pages/HomePage";
import { FormBuilderPage } from "../pages/FormBuilderPage";
import { FormFillPage } from "../pages/FormFillPage";
import { FormResponsesPage } from "../pages/FormResponsesPage";
import { NotFoundPage } from "../pages/NotFoundPage";

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/forms/new", element: <FormBuilderPage /> },
      { path: "/forms/:id/fill", element: <FormFillPage /> },
      { path: "/forms/:id/responses", element: <FormResponsesPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);

