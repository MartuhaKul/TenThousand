import type { PropsWithChildren, ReactNode } from "react";

export function Field({
  label,
  hint,
  error,
  children,
}: PropsWithChildren<{ label: ReactNode; hint?: ReactNode; error?: ReactNode }>) {
  return (
    <label className="field">
      <div className="field__label">{label}</div>
      <div className="field__control">{children}</div>
      {error ? <div className="field__error">{error}</div> : null}
      {!error && hint ? <div className="field__hint">{hint}</div> : null}
    </label>
  );
}

