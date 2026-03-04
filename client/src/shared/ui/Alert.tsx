import type { PropsWithChildren } from "react";

type Tone = "info" | "success" | "danger";

export function Alert({
  tone = "info",
  children,
}: PropsWithChildren<{ tone?: Tone }>) {
  return <div className={["alert", `alert--${tone}`].join(" ")}>{children}</div>;
}

