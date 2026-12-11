import {
  Accordion as UiAccordion,
  AccordionHeader as UiAccordionHeader,
  AccordionItem as UiAccordionItem,
  AccordionPanel as UiAccordionPanel,
  AccordionTrigger as UiAccordionTrigger,
  createAccordionController,
  type AccordionChangeOptions,
  type AccordionController,
  type AccordionHeaderState,
  type AccordionItemState,
  type AccordionPanelState,
  type AccordionState,
  type AccordionTriggerState,
  type AccordionValueChangeReason,
} from "@ui-sdk/solid/accordion";
import type { JSX } from "@solidjs/web";
import { omit, Show } from "solid-js";

export type AccordionVariant = "grouped" | "plain" | "separated";

type UiAccordionProps<T extends string = string> = Parameters<typeof UiAccordion<T>>[0];

function ChevronDownIcon() {
  return (
    <svg
      aria-hidden="true"
      class="st-accordion-chevron size-4 shrink-0"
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

export interface AccordionProps<T extends string = string> extends Omit<
  UiAccordionProps<T>,
  "class"
> {
  variant?: AccordionVariant;
  class?: string;
}

export function Accordion<T extends string = string>(props: AccordionProps<T>) {
  const rest = omit(props, "variant", "class");

  return (
    <UiAccordion<T>
      {...rest}
      data-variant={props.variant ?? "grouped"}
      class={() => (props.class ? `st-accordion ${props.class}` : "st-accordion")}
    />
  );
}

export interface AccordionItemProps<T extends string = string> extends Omit<
  Parameters<typeof UiAccordionItem>[0],
  "class" | "value"
> {
  value?: T;
  class?: string;
}

export function AccordionItem<T extends string = string>(props: AccordionItemProps<T>) {
  const rest = omit(props, "class", "value");

  return (
    <UiAccordionItem
      {...rest}
      value={props.value}
      class={() => (props.class ? `st-accordion-item ${props.class}` : "st-accordion-item")}
    />
  );
}

export interface AccordionHeaderProps extends Omit<
  Parameters<typeof UiAccordionHeader>[0],
  "class"
> {
  class?: string;
}

export function AccordionHeader(props: AccordionHeaderProps) {
  const rest = omit(props, "class");

  return (
    <UiAccordionHeader
      {...rest}
      class={() => (props.class ? `st-accordion-header ${props.class}` : "st-accordion-header")}
    />
  );
}

export interface AccordionTriggerProps extends Omit<
  Parameters<typeof UiAccordionTrigger>[0],
  "class" | "children"
> {
  hideChevron?: boolean;
  class?: string;
  children?: JSX.Element | ((state: AccordionTriggerState) => JSX.Element);
}

export function AccordionTrigger(props: AccordionTriggerProps) {
  const rest = omit(props, "hideChevron", "class", "children");

  return (
    <UiAccordionTrigger
      {...rest}
      class={() =>
        props.class
          ? `st-accordion-trigger st-focus-ring ${props.class}`
          : "st-accordion-trigger st-focus-ring"
      }
    >
      {(state) => (
        <>
          <span class="st-accordion-trigger-label">
            {typeof props.children === "function" ? props.children(state) : props.children}
          </span>
          <Show when={!props.hideChevron}>
            <ChevronDownIcon />
          </Show>
        </>
      )}
    </UiAccordionTrigger>
  );
}

export interface AccordionPanelProps extends Omit<
  Parameters<typeof UiAccordionPanel>[0],
  "class" | "children"
> {
  class?: string;
  children?: JSX.Element | ((state: AccordionPanelState) => JSX.Element);
}

export function AccordionPanel(props: AccordionPanelProps) {
  const rest = omit(props, "class", "children");

  return (
    <UiAccordionPanel
      {...rest}
      class={() => (props.class ? `st-accordion-panel ${props.class}` : "st-accordion-panel")}
    >
      {(state) => (
        <div class="st-accordion-panel-inner">
          {typeof props.children === "function" ? props.children(state) : props.children}
        </div>
      )}
    </UiAccordionPanel>
  );
}

export {
  createAccordionController,
  type AccordionChangeOptions,
  type AccordionController,
  type AccordionHeaderState,
  type AccordionItemState,
  type AccordionPanelState,
  type AccordionState,
  type AccordionTriggerState,
  type AccordionValueChangeReason,
};
