import {
  Collapsible as UiCollapsible,
  CollapsiblePanel as UiCollapsiblePanel,
  CollapsibleTrigger as UiCollapsibleTrigger,
  createCollapsibleController as createExplanationController,
  type CollapsibleChangeOptions,
  type CollapsibleController as ExplanationController,
  type CollapsibleOpenChangeReason as ExplanationOpenChangeReason,
  type CollapsiblePanelState as ExplanationContentState,
  type CollapsibleState as ExplanationPanelState,
  type CollapsibleTriggerState as ExplanationTriggerState,
} from "@ui-sdk/solid/collapsible";
import type { JSX } from "@solidjs/web";
import { omit, Show } from "solid-js";

type UiCollapsibleProps = Parameters<typeof UiCollapsible>[0];
type UiCollapsibleTriggerProps = Parameters<typeof UiCollapsibleTrigger>[0];
type UiCollapsiblePanelProps = Parameters<typeof UiCollapsiblePanel>[0];

function ChevronDownIcon() {
  return (
    <svg
      aria-hidden="true"
      class="st-explanation-chevron size-4 shrink-0"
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

export interface ExplanationPanelProps extends Omit<UiCollapsibleProps, "class" | "children"> {
  class?: string;
  children?: JSX.Element | ((state: ExplanationPanelState) => JSX.Element);
}

export function ExplanationPanel(props: ExplanationPanelProps) {
  const rest = omit(props, "class", "children");
  return (
    <UiCollapsible
      {...rest}
      class={() => (props.class ? `st-explanation-panel ${props.class}` : "st-explanation-panel")}
    >
      {props.children}
    </UiCollapsible>
  );
}

export interface ExplanationTriggerProps extends Omit<
  UiCollapsibleTriggerProps,
  "class" | "children" | "title"
> {
  title?: JSX.Element;
  summary?: JSX.Element;
  badge?: JSX.Element;
  class?: string;
  children?: JSX.Element | ((state: ExplanationTriggerState) => JSX.Element);
}

export function ExplanationTrigger(props: ExplanationTriggerProps) {
  const rest = omit(props, "title", "summary", "badge", "class", "children");
  return (
    <UiCollapsibleTrigger
      {...rest}
      class={() =>
        props.class
          ? `st-explanation-trigger st-focus-ring ${props.class}`
          : "st-explanation-trigger st-focus-ring"
      }
    >
      {(state) => (
        <Show
          when={props.children === undefined}
          fallback={typeof props.children === "function" ? props.children(state) : props.children}
        >
          <span class="st-explanation-trigger-lead">
            <span class="st-explanation-title">{props.title ?? "查看解析"}</span>
            <Show when={props.badge !== undefined}>{props.badge}</Show>
          </span>
          <span class="st-explanation-trigger-trail">
            <Show when={props.summary !== undefined}>
              <span class="st-explanation-summary">{props.summary}</span>
            </Show>
            <ChevronDownIcon />
          </span>
        </Show>
      )}
    </UiCollapsibleTrigger>
  );
}

export interface ExplanationContentProps extends Omit<
  UiCollapsiblePanelProps,
  "class" | "children"
> {
  class?: string;
  children?: JSX.Element | ((state: ExplanationContentState) => JSX.Element);
}

export function ExplanationContent(props: ExplanationContentProps) {
  const rest = omit(props, "class", "children");
  return (
    <UiCollapsiblePanel
      {...rest}
      class={() =>
        props.class ? `st-explanation-content ${props.class}` : "st-explanation-content"
      }
    >
      {(state) => (
        <div class="st-explanation-content-inner">
          {typeof props.children === "function" ? props.children(state) : props.children}
        </div>
      )}
    </UiCollapsiblePanel>
  );
}

export interface ExplanationSectionProps extends JSX.HTMLAttributes<HTMLElement> {
  label: JSX.Element;
  trailing?: JSX.Element;
  class?: string;
  children?: JSX.Element;
}

export function ExplanationSection(props: ExplanationSectionProps) {
  const rest = omit(props, "label", "trailing", "class", "children");
  return (
    <section
      {...rest}
      data-slot="explanation-section"
      class={props.class ? `st-explanation-section ${props.class}` : "st-explanation-section"}
    >
      <div class="st-explanation-section-head">
        <span class="st-explanation-section-label">{props.label}</span>
        <Show when={props.trailing !== undefined}>{props.trailing}</Show>
      </div>
      <div class="st-explanation-section-body">{props.children}</div>
    </section>
  );
}

export {
  createExplanationController,
  type CollapsibleChangeOptions as ExplanationChangeOptions,
  type ExplanationContentState,
  type ExplanationController,
  type ExplanationOpenChangeReason,
  type ExplanationPanelState,
  type ExplanationTriggerState,
};
