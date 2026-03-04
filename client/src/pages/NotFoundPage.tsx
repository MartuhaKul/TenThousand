import { Link } from "react-router-dom";
import { Alert } from "../shared/ui/Alert";

export function NotFoundPage() {
  return (
    <Alert tone="danger">
      Page not found. Go <Link to="/">home</Link>.
    </Alert>
  );
}

