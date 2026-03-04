import { Link } from "react-router-dom";
import { useGetFormsQuery, useDeleteFormMutation } from "../features/api/formsApi";
import { Card } from "../shared/ui/Card";
import { Alert } from "../shared/ui/Alert";
import { Button } from "../shared/ui/Button";

export function HomePage() {
  const { data: forms = [], isLoading, error, refetch } = useGetFormsQuery();
  const [deleteForm, { isLoading: isDeleting }] = useDeleteFormMutation();

  const onDelete = (id: string, title: string) => {
    if (window.confirm(`Delete form "${title}"? This cannot be undone.`)) {
      void deleteForm(id);
    }
  };

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1 className="h1">Your forms</h1>
          <div className="muted">Create, fill, and review responses.</div>
        </div>
        <div className="row">
          <Button
            variant="secondary"
            onClick={() => void refetch()}
            disabled={isLoading}
            type="button"
          >
            Refresh
          </Button>
          <Link to="/forms/new" className="btn btn--primary btn--add">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden>
              <path d="M9 4v10M4 9h10" />
            </svg>
            Add
          </Link>
        </div>
      </div>

      {isLoading ? <div className="muted">Loading…</div> : null}
      {error ? (
        <Alert tone="danger">
          Failed to load forms. {"message" in error ? error.message : "Unknown error"}
        </Alert>
      ) : null}

      {!isLoading && forms.length === 0 ? (
        <Alert tone="info">
          No forms yet. Create your first one:{" "}
          <Link to="/forms/new">Form Builder</Link>.
        </Alert>
      ) : null}

      <div className="grid">
        {forms.map((f) => (
          <Card
            key={f.id}
            title={
              <div className="stack stack--xs">
                <div className="card-title">{f.title}</div>
                {f.description ? <div className="muted">{f.description}</div> : null}
              </div>
            }
            actions={
              <div className="row row--wrap">
                <Link to={`/forms/${f.id}/fill`} className="btn btn--secondary">
                  View Form
                </Link>
                <Link to={`/forms/${f.id}/responses`} className="btn btn--secondary">
                  View Responses
                </Link>
                <Button
                  variant="danger"
                  type="button"
                  disabled={isDeleting}
                  onClick={() => onDelete(f.id, f.title)}
                >
                  Delete
                </Button>
              </div>
            }
          >
            <div className="muted small">Created: {new Date(f.createdAt).toLocaleString()}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}
