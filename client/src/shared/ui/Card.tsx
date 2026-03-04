import type { PropsWithChildren, ReactNode } from "react";

export function Card({
  title,
  actions,
  children,
}: PropsWithChildren<{ title?: ReactNode; actions?: ReactNode }>) {
  return (
    <section className="card">
      {title || actions ? (
        <header className="card__header">
          <div className="card__title">{title}</div>
          <div className="card__actions">{actions}</div>
        </header>
      ) : null}
      <div className="card__body">{children}</div>
    </section>
  );
}

