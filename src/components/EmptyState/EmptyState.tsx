import type { JSX } from "@solidjs/web";
import { omit, Show } from "solid-js";

export type EmptyStateSize = "sm" | "md" | "lg";

export interface EmptyStateProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, "title"> {
  icon?: JSX.Element;
  title: JSX.Element;
  description?: JSX.Element;
  actions?: JSX.Element;
  size?: EmptyStateSize;
  bordered?: boolean;
  class?: string;
  children?: JSX.Element;
}

export function EmptyState(props: EmptyStateProps) {
  const rest = omit(
    props,
    "icon",
    "title",
    "description",
    "actions",
    "size",
    "bordered",
    "class",
    "children",
  );

  return (
    <div
      {...rest}
      data-size={props.size ?? "md"}
      data-bordered={props.bordered ? "true" : undefined}
      class={props.class ? `st-empty-state ${props.class}` : "st-empty-state"}
    >
      <Show when={props.icon !== undefined}>
        <div class="st-empty-state-icon" aria-hidden="true">
          {props.icon}
        </div>
      </Show>
      <div class="st-empty-state-copy">
        <h3 class="st-empty-state-title">{props.title}</h3>
        <Show when={props.description !== undefined}>
          <p class="st-empty-state-description">{props.description}</p>
        </Show>
      </div>
      <Show when={props.children !== undefined}>
        <div class="st-empty-state-extra">{props.children}</div>
      </Show>
      <Show when={props.actions !== undefined}>
        <div class="st-empty-state-actions">{props.actions}</div>
      </Show>
    </div>
  );
}
