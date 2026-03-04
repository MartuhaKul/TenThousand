import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { QuestionType, type Form } from "../shared/graphql/generated";
import { Alert } from "../shared/ui/Alert";
import { Button } from "../shared/ui/Button";
import { Card } from "../shared/ui/Card";
import { Field } from "../shared/ui/Field";
import { Input } from "../shared/ui/Input";
import { validateAnswers, initAnswerState, toAnswerInputs, type AnswerState } from "../features/forms/answerUtils";
import { useGetFormQuery, useSubmitResponseMutation } from "../features/api/formsApi";

function isFormReady(form: Form | null | undefined): form is Form {
  return Boolean(form);
}

export function FormFillPage() {
  const params = useParams();
  const formId = params.id ?? "";

  const { data: form = null, isLoading, error } = useGetFormQuery(formId, { skip: !formId });
  const [submitResponse, { isLoading: isSubmitting, error: submitError }] = useSubmitResponseMutation();

  const [answers, setAnswers] = useState<AnswerState>({});
  const [submitted, setSubmitted] = useState(false);
  const [localErrors, setLocalErrors] = useState<string[]>([]);

  useEffect(() => {
    if (isFormReady(form)) {
      setAnswers(initAnswerState(form));
      setSubmitted(false);
      setLocalErrors([]);
    }
  }, [form?.id]);

  const canSubmit = Boolean(form) && !isSubmitting;

  const onSubmit = async () => {
    if (!form) return;
    const errs = validateAnswers(form, answers);
    setLocalErrors(errs);
    if (errs.length) return;

    try {
      await submitResponse({
        formId: form.id,
        answers: toAnswerInputs(form, answers),
      }).unwrap();
      setSubmitted(true);
    } catch {
      // error from mutation state
    }
  };

  if (!formId) return <Alert tone="danger">Missing form id.</Alert>;

  return (
    <div className="stack">
      {isLoading ? <div className="muted">Loading…</div> : null}
      {error ? (
        <Alert tone="danger">
          {"message" in error ? error.message : "Failed to load form"}
        </Alert>
      ) : null}

      {form ? (
        <>
          <div className="page-header">
            <div>
              <h1 className="h1">{form.title}</h1>
              {form.description ? <div className="muted">{form.description}</div> : null}
            </div>
            <div className="row row--wrap">
              <Link to={`/forms/${form.id}/responses`} className="btn btn--secondary">
                View Responses
              </Link>
              <Link to="/" className="btn btn--secondary">
                Back to home
              </Link>
            </div>
          </div>

          {submitted ? <Alert tone="success">Form submitted successfully!</Alert> : null}
          {submitError ? (
            <Alert tone="danger">
              {"message" in submitError ? submitError.message : "Failed to submit"}
            </Alert>
          ) : null}
          {localErrors.length ? (
            <Alert tone="danger">
              <ul className="list">
                {localErrors.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </Alert>
          ) : null}

          <div className="stack">
            {form.questions.map((q, idx) => (
              <Card key={q.id} title={<div className="row row--wrap row--gap-sm"><div className="pill">Q{idx + 1}</div><div>{q.title}</div>{q.required ? <span className="req">*</span> : null}</div>}>
                {q.type === QuestionType.Text ? (
                  <Field label="Answer">
                    <Input
                      value={typeof answers[q.id] === "string" ? (answers[q.id] as string) : ""}
                      onChange={(e) => setAnswers((s) => ({ ...s, [q.id]: e.target.value }))}
                      placeholder="Type your answer"
                    />
                  </Field>
                ) : null}

                {q.type === QuestionType.Date ? (
                  <Field label="Date">
                    <Input
                      type="date"
                      value={typeof answers[q.id] === "string" ? (answers[q.id] as string) : ""}
                      onChange={(e) => setAnswers((s) => ({ ...s, [q.id]: e.target.value }))}
                    />
                  </Field>
                ) : null}

                {q.type === QuestionType.MultipleChoice ? (
                  <div className="stack stack--xs">
                    {(q.options ?? []).map((opt) => {
                      const checked = answers[q.id] === opt;
                      return (
                        <label key={opt} className="choice">
                          <input
                            type="radio"
                            name={q.id}
                            checked={checked}
                            onChange={() => setAnswers((s) => ({ ...s, [q.id]: opt }))}
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                ) : null}

                {q.type === QuestionType.Checkbox ? (
                  <div className="stack stack--xs">
                    {(q.options ?? []).map((opt) => {
                      const selected = Array.isArray(answers[q.id])
                        ? (answers[q.id] as string[])
                        : [];
                      const checked = selected.includes(opt);
                      return (
                        <label key={opt} className="choice">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              setAnswers((s) => {
                                const arr = Array.isArray(s[q.id]) ? (s[q.id] as string[]) : [];
                                return {
                                  ...s,
                                  [q.id]: checked ? arr.filter((x) => x !== opt) : [...arr, opt],
                                };
                              });
                            }}
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                ) : null}
              </Card>
            ))}
          </div>

          <div className="row">
            <Button variant="primary" type="button" disabled={!canSubmit} onClick={onSubmit}>
              {isSubmitting ? "Submitting…" : "Submit"}
            </Button>
          </div>
        </>
      ) : null}
    </div>
  );
}
