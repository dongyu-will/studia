import {
  createNumberInputController,
  NumberInput as UiNumberInput,
  NumberInputControl as UiNumberInputControl,
  NumberInputDecrement as UiNumberInputDecrement,
  NumberInputGroup as UiNumberInputGroup,
  NumberInputIncrement as UiNumberInputIncrement,
  NumberInputScrubArea as UiNumberInputScrubArea,
  NumberInputScrubAreaCursor as UiNumberInputScrubAreaCursor,
  type NumberInputButtonState,
  type NumberInputChangeOptions,
  type NumberInputController,
  type NumberInputOptions,
  type NumberInputScrubAreaProps as UiNumberInputScrubAreaProps,
  type NumberInputState,
  type NumberInputValueChangeReason,
} from "@ui-sdk/solid/number-input";
import type { JSX } from "@solidjs/web";
import { omit, Show } from "solid-js";

export type NumberInputSize = "sm" | "md" | "lg";

function MinusIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[0.85em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.2"
      stroke-linecap="round"
    >
      <path d="M5 12h14" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[0.85em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.2"
      stroke-linecap="round"
    >
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  );
}

export interface NumberInputProps extends Omit<Parameters<typeof UiNumberInput>[0], "class"> {
  class?: string;
}

export function NumberInput(props: NumberInputProps) {
  const rest = omit(props, "class");

  return (
    <UiNumberInput
      {...rest}
      class={() => (props.class ? `st-number-input ${props.class}` : "st-number-input")}
    />
  );
}

export interface NumberInputGroupProps extends Omit<
  Parameters<typeof UiNumberInputGroup>[0],
  "class"
> {
  size?: NumberInputSize;
  invalid?: boolean;
  class?: string;
}

export function NumberInputGroup(props: NumberInputGroupProps) {
  const rest = omit(props, "size", "invalid", "class");

  return (
    <UiNumberInputGroup
      {...rest}
      data-size={props.size ?? "md"}
      data-invalid={props.invalid ? "" : undefined}
      class={() => (props.class ? `st-number-input-group ${props.class}` : "st-number-input-group")}
    />
  );
}

export interface NumberInputControlProps extends Omit<
  Parameters<typeof UiNumberInputControl>[0],
  "class"
> {
  class?: string;
}

export function NumberInputControl(props: NumberInputControlProps) {
  const rest = omit(props, "class");

  return (
    <UiNumberInputControl
      {...rest}
      class={() =>
        props.class ? `st-number-input-control ${props.class}` : "st-number-input-control"
      }
    />
  );
}

export interface NumberInputDecrementProps extends Omit<
  Parameters<typeof UiNumberInputDecrement>[0],
  "class" | "children"
> {
  class?: string;
  children?: JSX.Element | ((state: NumberInputButtonState) => JSX.Element);
}

export function NumberInputDecrement(props: NumberInputDecrementProps) {
  const rest = omit(props, "class", "children");

  return (
    <UiNumberInputDecrement
      {...rest}
      aria-label={props["aria-label"] ?? "Decrease"}
      class={() =>
        props.class
          ? `st-number-input-step st-focus-ring ${props.class}`
          : "st-number-input-step st-focus-ring"
      }
    >
      {(state) => (
        <Show
          when={props.children === undefined}
          fallback={typeof props.children === "function" ? props.children(state) : props.children}
        >
          <MinusIcon />
        </Show>
      )}
    </UiNumberInputDecrement>
  );
}

export interface NumberInputIncrementProps extends Omit<
  Parameters<typeof UiNumberInputIncrement>[0],
  "class" | "children"
> {
  class?: string;
  children?: JSX.Element | ((state: NumberInputButtonState) => JSX.Element);
}

export function NumberInputIncrement(props: NumberInputIncrementProps) {
  const rest = omit(props, "class", "children");

  return (
    <UiNumberInputIncrement
      {...rest}
      aria-label={props["aria-label"] ?? "Increase"}
      class={() =>
        props.class
          ? `st-number-input-step st-focus-ring ${props.class}`
          : "st-number-input-step st-focus-ring"
      }
    >
      {(state) => (
        <Show
          when={props.children === undefined}
          fallback={typeof props.children === "function" ? props.children(state) : props.children}
        >
          <PlusIcon />
        </Show>
      )}
    </UiNumberInputIncrement>
  );
}

export interface NumberInputScrubAreaProps extends Omit<
  Parameters<typeof UiNumberInputScrubArea>[0],
  "class"
> {
  class?: string;
}

export function NumberInputScrubArea(props: NumberInputScrubAreaProps) {
  const rest = omit(props, "class");

  return (
    <UiNumberInputScrubArea
      {...rest}
      class={() => (props.class ? `st-number-input-scrub ${props.class}` : "st-number-input-scrub")}
    />
  );
}

export interface NumberInputScrubAreaCursorProps extends Omit<
  Parameters<typeof UiNumberInputScrubAreaCursor>[0],
  "class"
> {
  class?: string;
}

export function NumberInputScrubAreaCursor(props: NumberInputScrubAreaCursorProps) {
  const rest = omit(props, "class");

  return (
    <UiNumberInputScrubAreaCursor
      {...rest}
      class={() =>
        props.class ? `st-number-input-scrub-cursor ${props.class}` : "st-number-input-scrub-cursor"
      }
    />
  );
}

export {
  createNumberInputController,
  type NumberInputButtonState,
  type NumberInputChangeOptions,
  type NumberInputController,
  type NumberInputOptions,
  type NumberInputState,
  type NumberInputValueChangeReason,
  type UiNumberInputScrubAreaProps,
};
