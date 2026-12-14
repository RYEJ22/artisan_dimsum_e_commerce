import type { ReactElement, ReactNode } from "react";

export type BadgeVariant =
  | "success"
  | "warning"
  | "danger"
  | "neutral"
  | "sample";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  success:
    "bg-success-container text-on-success-container border border-success",
  warning:
    "bg-warning text-ink border border-ink",
  danger:
    "bg-danger-container text-on-danger-container border border-danger",
  neutral:
    "bg-surface text-ink-muted border border-border",
  sample:
    "bg-warning-container text-on-warning-container border border-ink",
};

export interface BadgeProps {
  readonly variant?: BadgeVariant;
  readonly className?: string;
  readonly children: ReactNode;
}

export function Badge({
  variant = "neutral",
  className = "",
  children,
}: BadgeProps): ReactElement {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold leading-4 tracking-[0.015em] ${VARIANT_CLASSES[variant]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
