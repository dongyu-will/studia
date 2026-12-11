import {
  createInputController,
  Input as UiInput,
  InputClear as UiInputClear,
  InputGroup as UiInputGroup,
  type InputController,
  type InputGroupState,
  type InputState,
  type InputValueChangeReason,
} from "@ui-sdk/solid/input";
import type { JSX } from "@solidjs/web";
import { createMemo, omit, Show } from "solid-js";

export type InputSize = "sm" | "md" | "lg";

type UiInputProps = Parameters<typeof UiInput>[0];

export interface InputProps extends Omit<UiInputProps, "class" | "size"> {
  size?: InputSize;
  htmlSize?: number;
  leading?: JSX.Element;
  trailing?: JSX.Element;
  clearable?: boolean;
  clearLabel?: string;
  invalid?: boolean;
  class?: string;
  inputClass?: string;
}

function ClearIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[0.75em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.4"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

export function Input(props: InputProps) {
  const rest = omit(
    props,
    "size",
    "htmlSize",
    "leading",
    "trailing",
    "clearable",
    "clearLabel",
    "invalid",
    "class",
    "inputClass",
  );

  const hasGroup = createMemo(
    () => props.leading !== undefined || props.trailing !== undefined || Boolean(props.clearable),
  );

  return (
    <Show
      when={hasGroup()}
      fallback={
        <UiInput
          {...rest}
          size={props.htmlSize}
          data-size={props.size ?? "md"}
          data-invalid={props.invalid ? "" : undefined}
          aria-invalid={props.invalid ? "true" : props["aria-invalid"]}
          class={() => {
            const extra = props.inputClass ?? props.class;
            return extra ? `st-input ${extra}` : "st-input";
          }}
        />
      }
    >
      <UiInputGroup
        data-size={props.size ?? "md"}
        data-invalid={props.invalid ? "" : undefined}
        class={() => (props.class ? `st-input-group ${props.class}` : "st-input-group")}
      >
        <Show when={props.leading !== undefined}>
          <span class="st-input-affix">{props.leading}</span>
        </Show>
        <UiInput
          {...rest}
          size={props.htmlSize}
          aria-invalid={props.invalid ? "true" : props["aria-invalid"]}
          class={() =>
            props.inputClass
              ? `st-input-group-control ${props.inputClass}`
              : "st-input-group-control"
          }
        />
        <Show when={props.clearable}>
          <UiInputClear class="st-input-clear" aria-label={props.clearLabel ?? "Clear"}>
            <ClearIcon />
          </UiInputClear>
        </Show>
        <Show when={props.trailing !== undefined}>
          <span class="st-input-affix">{props.trailing}</span>
        </Show>
      </UiInputGroup>
    </Show>
  );
}

export interface InputGroupProps extends Omit<Parameters<typeof UiInputGroup>[0], "class"> {
  size?: InputSize;
  invalid?: boolean;
  class?: string;
}

export function InputGroup(props: InputGroupProps) {
  const rest = omit(props, "size", "invalid", "class");

  return (
    <UiInputGroup
      {...rest}
      data-size={props.size ?? "md"}
      data-invalid={props.invalid ? "" : undefined}
      class={() => (props.class ? `st-input-group ${props.class}` : "st-input-group")}
    />
  );
}

export interface InputClearProps extends Omit<
  Parameters<typeof UiInputClear>[0],
  "class" | "children"
> {
  class?: string;
  children?: JSX.Element | ((state: InputGroupState) => JSX.Element);
}

export function InputClear(props: InputClearProps) {
  const rest = omit(props, "class", "children");

  return (
    <UiInputClear
      {...rest}
      aria-label={props["aria-label"] ?? "Clear"}
      class={() =>
        props.class ? `st-input-clear st-focus-ring ${props.class}` : "st-input-clear st-focus-ring"
      }
    >
      {(state) => (
        <Show
          when={props.children === undefined}
          fallback={typeof props.children === "function" ? props.children(state) : props.children}
        >
          <ClearIcon />
        </Show>
      )}
    </UiInputClear>
  );
}

export {
  createInputController,
  type InputController,
  type InputGroupState,
  type InputState,
  type InputValueChangeReason,
};
