import type { ButtonHTMLAttributes, PropsWithChildren } from "react";

type Variant = "primary" | "secondary" | "danger";

export function Button({
  variant = "primary",
  className,
  children,
  ...rest
}: PropsWithChildren<ButtonHTMLAttributes<HTMLButtonElement>> & { variant?: Variant }) {
  const cn = ["btn", `btn--${variant}`, className].filter(Boolean).join(" ");
  return (
    <button className={cn} {...rest}>
      {children}
    </button>
  );
}

