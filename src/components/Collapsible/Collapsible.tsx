import {
  Collapsible as UiCollapsible,
  CollapsiblePanel as UiCollapsiblePanel,
  CollapsibleTrigger as UiCollapsibleTrigger,
  createCollapsibleController,
  type CollapsibleChangeOptions,
  type CollapsibleController,
  type CollapsibleOpenChangeReason,
  type CollapsiblePanelState,
  type CollapsibleState,
  type CollapsibleTriggerState,
} from "@ui-sdk/solid/collapsible";
import type { JSX } from "@solidjs/web";
import { omit, Show } from "solid-js";

function ChevronDownIcon() {
  return (
    <svg
      aria-hidden="true"
      class="st-collapsible-chevron size-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export interface CollapsibleProps extends Omit<Parameters<typeof UiCollapsible>[0], "class"> {
  class?: string;
}

export function Collapsible(props: CollapsibleProps) {
  const rest = omit(props, "class");

  return (
    <UiCollapsible
      {...rest}
      class={() => (props.class ? `st-collapsible ${props.class}` : "st-collapsible")}
    />
  );
}

export interface CollapsibleTriggerProps extends Omit<
  Parameters<typeof UiCollapsibleTrigger>[0],
  "class" | "children"
> {
  hideChevron?: boolean;
  class?: string;
  children?: JSX.Element | ((state: CollapsibleTriggerState) => JSX.Element);
}

export function CollapsibleTrigger(props: CollapsibleTriggerProps) {
  const rest = omit(props, "hideChevron", "class", "children");

  return (
    <UiCollapsibleTrigger
      {...rest}
      class={() =>
        props.class
          ? `st-collapsible-trigger st-focus-ring ${props.class}`
          : "st-collapsible-trigger st-focus-ring"
      }
    >
      {(state) => (
        <>
          <span class="st-collapsible-trigger-label">
            {typeof props.children === "function" ? props.children(state) : props.children}
          </span>
          <Show when={!props.hideChevron}>
            <ChevronDownIcon />
          </Show>
        </>
      )}
    </UiCollapsibleTrigger>
  );
}

export interface CollapsiblePanelProps extends Omit<
  Parameters<typeof UiCollapsiblePanel>[0],
  "class" | "children"
> {
  class?: string;
  children?: JSX.Element | ((state: CollapsiblePanelState) => JSX.Element);
}

export function CollapsiblePanel(props: CollapsiblePanelProps) {
  const rest = omit(props, "class", "children");

  return (
    <UiCollapsiblePanel
      {...rest}
      class={() => (props.class ? `st-collapsible-panel ${props.class}` : "st-collapsible-panel")}
    >
      {(state) => (
        <div class="st-collapsible-panel-inner">
          {typeof props.children === "function" ? props.children(state) : props.children}
        </div>
      )}
    </UiCollapsiblePanel>
  );
}

export {
  createCollapsibleController,
  type CollapsibleChangeOptions,
  type CollapsibleController,
  type CollapsibleOpenChangeReason,
  type CollapsiblePanelState,
  type CollapsibleState,
  type CollapsibleTriggerState,
};
