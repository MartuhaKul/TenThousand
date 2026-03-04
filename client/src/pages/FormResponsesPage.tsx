import { Link, useParams } from "react-router-dom";
import { Alert } from "../shared/ui/Alert";
import { Card } from "../shared/ui/Card";
import { useGetFormQuery, useGetResponsesQuery } from "../features/api/formsApi";

export function FormResponsesPage() {
  const params = useParams();
  const formId = params.id ?? "";

  const { data: form = null, isLoading, error } = useGetFormQuery(formId, { skip: !formId });
  const { data: responses = [] } = useGetResponsesQuery(formId, { skip: !formId });

  if (!formId) return <Alert tone="danger">Missing form id.</Alert>;

  const questionById = new Map(form?.questions.map((q) => [q.id, q]));

  return (
    <div className="stack">
      {isLoading ? <div className="muted">Loading…</div> : null}
      {error ? (
        <Alert tone="danger">
          {"message" in error ? error.message : "Failed to load"}
        </Alert>
      ) : null}

      {form ? (
        <>
          <div className="page-header">
            <div>
              <h1 className="h1">Responses</h1>
              <div className="muted">
                {form.title} • {responses.length} response(s)
              </div>
            </div>
            <div className="row row--wrap">
              <Link to={`/forms/${form.id}/fill`} className="btn btn--secondary">
                View form
              </Link>
              <Link to="/" className="btn btn--secondary">
                Back to home
              </Link>
            </div>
          </div>

          {responses.length === 0 ? (
            <Alert tone="info">No responses yet.</Alert>
          ) : (
            <div className="stack">
              {responses.map((r) => (
                <Card
                  key={r.id}
                  title={
                    <div className="stack stack--xs">
                      <div className="card-title">Response</div>
                      <div className="muted small">
                        Submitted: {new Date(r.submittedAt).toLocaleString()}
                      </div>
                    </div>
                  }
                >
                  <div className="stack stack--xs">
                    {r.answers.map((a) => {
                      const q = questionById.get(a.questionId);
                      const title = q?.title ?? `Question ${a.questionId}`;
                      const value = (a.value ?? []).join(", ");
                      return (
                        <div key={a.questionId} className="qa">
                          <div className="qa__q">{title}</div>
                          <div className="qa__a">{value || <span className="muted">—</span>}</div>
                        </div>
                      );
                    })}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
