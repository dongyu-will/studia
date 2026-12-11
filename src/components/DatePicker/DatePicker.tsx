import {
  createDatePickerController,
  DatePicker as UiDatePicker,
  DatePickerClear as UiDatePickerClear,
  DatePickerContent as UiDatePickerContent,
  DatePickerHint as UiDatePickerHint,
  DatePickerInput as UiDatePickerInput,
  DatePickerPreset as UiDatePickerPreset,
  DatePickerTrigger as UiDatePickerTrigger,
  type DatePickerApi,
  type DatePickerChangeOptions,
  type DatePickerClearState,
  type DatePickerContentProps as UiDatePickerContentProps,
  type DatePickerContentState,
  type DatePickerController,
  type DatePickerDismissReason,
  type DatePickerHintState,
  type DatePickerInputProps as UiDatePickerInputProps,
  type DatePickerInputState,
  type DatePickerMode,
  type DatePickerMonthChangeReason,
  type DatePickerOpenChangeReason,
  type DatePickerOptions,
  type DatePickerPresetProps as UiDatePickerPresetProps,
  type DatePickerPresetState,
  type DatePickerState,
  type DatePickerTriggerState,
  type DatePickerValue,
  type DatePickerValueChangeReason,
} from "@ui-sdk/solid/date-picker";
import type { JSX } from "@solidjs/web";
import { omit, Show } from "solid-js";
import { useStudia } from "../../provider";

function CalendarIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M8 2v3" />
      <path d="M16 2v3" />
      <rect x="3" y="4" width="18" height="17" rx="2.5" />
      <path d="M3 9h18" />
    </svg>
  );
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

export interface DatePickerProps extends Omit<Parameters<typeof UiDatePicker>[0], "class"> {
  class?: string;
}

export function DatePicker(props: DatePickerProps) {
  const rest = omit(props, "class");

  return (
    <UiDatePicker
      {...rest}
      class={() => (props.class ? `st-date-picker ${props.class}` : "st-date-picker")}
    />
  );
}

export interface DatePickerInputProps extends Omit<
  Parameters<typeof UiDatePickerInput>[0],
  "class"
> {
  invalid?: boolean;
  class?: string;
}

export function DatePickerInput(props: DatePickerInputProps) {
  const rest = omit(props, "invalid", "class");

  return (
    <UiDatePickerInput
      {...rest}
      data-invalid={props.invalid ? "" : undefined}
      class={() =>
        props.class
          ? `st-date-picker-input st-input ${props.class}`
          : "st-date-picker-input st-input"
      }
    />
  );
}

export interface DatePickerTriggerProps extends Omit<
  Parameters<typeof UiDatePickerTrigger>[0],
  "class" | "children"
> {
  class?: string;
  children?: JSX.Element | ((state: DatePickerTriggerState) => JSX.Element);
}

export function DatePickerTrigger(props: DatePickerTriggerProps) {
  const rest = omit(props, "class", "children");

  return (
    <UiDatePickerTrigger
      {...rest}
      class={() =>
        props.class
          ? `st-date-picker-trigger st-focus-ring ${props.class}`
          : "st-date-picker-trigger st-focus-ring"
      }
    >
      {(state) => (
        <Show
          when={props.children === undefined}
          fallback={typeof props.children === "function" ? props.children(state) : props.children}
        >
          <CalendarIcon />
        </Show>
      )}
    </UiDatePickerTrigger>
  );
}

export interface DatePickerContentProps extends Omit<
  Parameters<typeof UiDatePickerContent>[0],
  "class"
> {
  class?: string;
}

export function DatePickerContent(props: DatePickerContentProps) {
  const studia = useStudia();
  const rest = omit(props, "class");

  return (
    <UiDatePickerContent
      {...rest}
      data-studia-root=""
      data-platform={studia.platform()}
      data-theme={studia.theme()}
      data-material={studia.material()}
      data-accent={studia.accent()}
      data-optics={studia.optics() ? "on" : "off"}
      class={() =>
        props.class
          ? `st-popover st-date-picker-content ${props.class}`
          : "st-popover st-date-picker-content"
      }
    />
  );
}

export interface DatePickerHintProps extends Omit<Parameters<typeof UiDatePickerHint>[0], "class"> {
  class?: string;
}

export function DatePickerHint(props: DatePickerHintProps) {
  const rest = omit(props, "class");

  return (
    <UiDatePickerHint
      {...rest}
      class={() => (props.class ? `st-date-picker-hint ${props.class}` : "st-date-picker-hint")}
    />
  );
}

export interface DatePickerClearProps extends Omit<
  Parameters<typeof UiDatePickerClear>[0],
  "class" | "children"
> {
  class?: string;
  children?: JSX.Element | ((state: DatePickerClearState) => JSX.Element);
}

export function DatePickerClear(props: DatePickerClearProps) {
  const rest = omit(props, "class", "children");

  return (
    <UiDatePickerClear
      {...rest}
      aria-label={props["aria-label"] ?? "Clear date"}
      class={() =>
        props.class
          ? `st-input-clear st-date-picker-clear st-focus-ring ${props.class}`
          : "st-input-clear st-date-picker-clear st-focus-ring"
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
    </UiDatePickerClear>
  );
}

export interface DatePickerPresetProps extends Omit<
  Parameters<typeof UiDatePickerPreset>[0],
  "class"
> {
  class?: string;
}

export function DatePickerPreset(props: DatePickerPresetProps) {
  const rest = omit(props, "class");

  return (
    <UiDatePickerPreset
      {...rest}
      class={() =>
        props.class
          ? `st-date-picker-preset st-focus-ring ${props.class}`
          : "st-date-picker-preset st-focus-ring"
      }
    />
  );
}

export {
  createDatePickerController,
  type DatePickerApi,
  type DatePickerChangeOptions,
  type DatePickerClearState,
  type DatePickerContentState,
  type DatePickerController,
  type DatePickerDismissReason,
  type DatePickerHintState,
  type DatePickerInputState,
  type DatePickerMode,
  type DatePickerMonthChangeReason,
  type DatePickerOpenChangeReason,
  type DatePickerOptions,
  type DatePickerPresetState,
  type DatePickerState,
  type DatePickerTriggerState,
  type DatePickerValue,
  type DatePickerValueChangeReason,
  type UiDatePickerContentProps,
  type UiDatePickerInputProps,
  type UiDatePickerPresetProps,
};
