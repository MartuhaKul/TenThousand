import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../hooks/reduxHooks";
import {
  addOption,
  addQuestion,
  moveQuestion,
  removeOption,
  removeQuestion,
  resetDraft,
  setDescription,
  setQuestionTitle,
  setQuestionType,
  setTitle,
  toggleQuestionRequired,
  updateOption,
} from "../redux/slices/formBuilderSlice";
import { useCreateFormMutation } from "../features/api/formsApi";
import { selectDraftForm } from "../features/formBuilder/selectors";
import { isOptionsQuestion, toQuestionInputs, validateDraft } from "../features/formBuilder/formBuilderUtils";
import { QuestionType } from "../shared/graphql/generated";
import { Alert } from "../shared/ui/Alert";
import { Button } from "../shared/ui/Button";
import { Card } from "../shared/ui/Card";
import { Field } from "../shared/ui/Field";
import { Input } from "../shared/ui/Input";
import { Select } from "../shared/ui/Select";
import { Textarea } from "../shared/ui/Textarea";

const QUESTION_TYPES: Array<{ value: QuestionType; label: string }> = [
  { value: QuestionType.Text, label: "Text" },
  { value: QuestionType.MultipleChoice, label: "Multiple choice" },
  { value: QuestionType.Checkbox, label: "Checkboxes" },
  { value: QuestionType.Date, label: "Date" },
];

export function FormBuilderPage() {
  const draft = useAppSelector(selectDraftForm);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [createForm, { isLoading, error }] = useCreateFormMutation();

  const errors = useMemo(() => validateDraft(draft), [draft]);
  const canSave = errors.length === 0 && !isLoading;

  const onSave = async () => {
    try {
      const res = await createForm({
        title: draft.title.trim(),
        description: draft.description.trim() || undefined,
        questions: toQuestionInputs(draft.questions),
      }).unwrap();
      dispatch(resetDraft());
      navigate(`/forms/${res.id}/fill`);
    } catch {
      // error shown from mutation state
    }
  };

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1 className="h1">Form Builder</h1>
          <div className="muted">Add questions, then save.</div>
        </div>
        <div className="row row--wrap">
          <Button variant="danger" type="button" onClick={() => dispatch(resetDraft())}>
            Reset
          </Button>
          <Button variant="primary" type="button" onClick={onSave} disabled={!canSave}>
            {isLoading ? "Saving…" : "Save form"}
          </Button>
        </div>
      </div>

      {error ? (
        <Alert tone="danger">
          {"message" in error ? error.message : "Failed to create form"}
        </Alert>
      ) : null}

      {errors.length ? (
        <Alert tone="danger">
          <div className="stack stack--xs">
            <div><strong>Fix these issues:</strong></div>
            <ul className="list">
              {errors.map((e) => (
                <li key={e.path}>{e.message}</li>
              ))}
            </ul>
          </div>
        </Alert>
      ) : null}

      <Card title="Form details">
        <div className="stack">
          <Field label="Title" error={errors.find((e) => e.path === "title")?.message}>
            <Input value={draft.title} onChange={(e) => dispatch(setTitle(e.target.value))} placeholder="Untitled form" />
          </Field>
          <Field label="Description (optional)">
            <Textarea
              value={draft.description}
              onChange={(e) => dispatch(setDescription(e.target.value))}
              placeholder="Short description"
              rows={3}
            />
          </Field>
        </div>
      </Card>

      <div className="row row--wrap">
        {QUESTION_TYPES.map((t) => (
          <Button key={t.value} variant="secondary" type="button" onClick={() => dispatch(addQuestion(t.value))}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden>
              <path d="M9 4v10M4 9h10" />
            </svg>
            {t.label}
          </Button>
        ))}
      </div>

      {draft.questions.length === 0 ? (
        <Alert tone="info">Add at least one question to start building your form.</Alert>
      ) : null}

      <div className="stack">
        {draft.questions.map((q, idx) => (
          <Card
            key={q.id}
            title={
              <div className="row row--wrap row--gap-sm">
                <div className="pill">Q{idx + 1}</div>
              </div>
            }
            actions={
              <div className="row row--wrap">
                <Button
                  variant="secondary"
                  type="button"
                  disabled={idx === 0}
                  onClick={() => dispatch(moveQuestion({ id: q.id, direction: "up" }))}
                >
                  Up
                </Button>
                <Button
                  variant="secondary"
                  type="button"
                  disabled={idx === draft.questions.length - 1}
                  onClick={() => dispatch(moveQuestion({ id: q.id, direction: "down" }))}
                >
                  Down
                </Button>
                <Button variant="danger" type="button" onClick={() => dispatch(removeQuestion(q.id))}>
                  Delete
                </Button>
              </div>
            }
          >
            <div className="stack">
              <Field label="Question title">
                <Input
                  value={q.title}
                  onChange={(e) => dispatch(setQuestionTitle({ id: q.id, title: e.target.value }))}
                  placeholder="Write your question"
                />
              </Field>

              <div className="row row--wrap">
                <Field label="Type">
                  <Select
                    value={q.type}
                    onChange={(e) =>
                      dispatch(
                        setQuestionType({
                          id: q.id,
                          type: e.target.value as unknown as QuestionType,
                        }),
                      )
                    }
                  >
                    {QUESTION_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </Select>
                </Field>

                <label className="checkbox">
                  <input
                    type="checkbox"
                    checked={q.required}
                    onChange={() => dispatch(toggleQuestionRequired(q.id))}
                  />
                  <span>Required</span>
                </label>
              </div>

              {isOptionsQuestion(q.type) ? (
                <div className="stack stack--xs">
                  <div className="row row--wrap">
                    <div className="muted">Options</div>
                    <Button variant="secondary" type="button" onClick={() => dispatch(addOption({ id: q.id }))}>
                      + Add option
                    </Button>
                  </div>
                  {q.options.map((opt, i) => (
                    <div key={i} className="row row--wrap row--gap-sm">
                      <Input
                        value={opt}
                        onChange={(e) =>
                          dispatch(updateOption({ id: q.id, index: i, value: e.target.value }))
                        }
                        placeholder={`Option ${i + 1}`}
                      />
                      <Button
                        variant="danger"
                        type="button"
                        onClick={() => dispatch(removeOption({ id: q.id, index: i }))}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
