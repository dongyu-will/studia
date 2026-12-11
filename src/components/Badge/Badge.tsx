import type { JSX } from "@solidjs/web";
import { omit, Show } from "solid-js";

export type BadgeTone = "neutral" | "accent" | "success" | "warning" | "destructive";
export type BadgeVariant = "subtle" | "solid" | "outline";
export type BadgeSize = "sm" | "md";

export interface BadgeProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  class?: string;
  children?: JSX.Element;
}

export function Badge(props: BadgeProps) {
  const rest = omit(props, "tone", "variant", "size", "dot", "class", "children");

  return (
    <span
      {...rest}
      data-tone={props.tone ?? "neutral"}
      data-variant={props.variant ?? "subtle"}
      data-size={props.size ?? "md"}
      class={props.class ? `st-badge ${props.class}` : "st-badge"}
    >
      <Show when={props.dot}>
        <span aria-hidden="true" class="st-badge-dot" />
      </Show>
      {props.children}
    </span>
  );
}
