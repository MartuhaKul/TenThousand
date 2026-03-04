# Ten Thousand

A form builder and response app: create forms, share links to fill them, and view submitted responses. Built as a monorepo with a React (Vite) client and an Express + Apollo GraphQL server.

## What it does

- **Form builder** — Create forms with a title, optional description, and questions. Supported question types: text, multiple choice, checkboxes, date. Mark questions as required, reorder them, add/remove options for choice questions.
- **Fill forms** — Open a form by ID, answer questions, submit. Validation runs on required fields and value types.
- **View responses** — See all submissions for a form with question titles and answers.
- **API** — GraphQL at `/graphql`: queries `forms`, `form(id)`, `responses(formId)`; mutations `createForm`, `submitResponse`, `deleteForm`. Data is stored in memory (no database).

## How to run

**Prerequisites:** Node.js and npm.

1. From the project root, install dependencies:
   ```bash
   npm install
   ```
2. Start both client and server:
   ```bash
   npm run dev
   ```
   - Server: http://localhost:4000 (GraphQL at http://localhost:4000/graphql)
   - Client: http://localhost:5173 (or the port Vite prints)

To run only the server or only the client:
- `npm run dev:server` — server only
- `npm run dev:client` — client only (ensure server is running for form/list/submit to work)

## How to test

1. **In the browser** — Open the client URL. Create a form (Form Builder), add questions, save. Use “View Form” to open the fill page, submit a response. Use “View Responses” to see submissions. Use “Delete” to remove a form.
2. **Health check** — `GET http://localhost:4000/health` should return `{"ok":true}`.
3. **GraphQL** — Open http://localhost:4000/graphql (Apollo Sandbox if available) and run:
   - `query { forms { id title } }`
   - `mutation { createForm(title: "Test", questions: [{ title: "Q1", type: TEXT, required: true }]) { id } }`
   Then fill the form in the UI or via `submitResponse` and check `responses(formId: "…")`.
4. **Lint** — From root: `npm run lint -w client` to run the client linter.
