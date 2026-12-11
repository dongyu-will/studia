import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";

export type StatusDotTone = "neutral" | "accent" | "success" | "warning" | "destructive";
export type StatusDotSize = "sm" | "md" | "lg";

export interface StatusDotProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  tone?: StatusDotTone;
  size?: StatusDotSize;
  pulse?: boolean;
  label?: string;
  class?: string;
}

export function StatusDot(props: StatusDotProps) {
  const rest = omit(props, "tone", "size", "pulse", "label", "class");

  return (
    <span
      {...rest}
      role={props.label ? "status" : props.role}
      aria-label={props.label ?? props["aria-label"]}
      aria-hidden={props.label || props["aria-label"] ? undefined : "true"}
      data-tone={props.tone ?? "neutral"}
      data-size={props.size ?? "md"}
      data-pulse={props.pulse ? "true" : undefined}
      class={props.class ? `st-status-dot ${props.class}` : "st-status-dot"}
    />
  );
}
