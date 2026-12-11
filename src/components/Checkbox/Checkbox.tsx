import {
  Checkbox as UiCheckbox,
  CheckboxGroup as UiCheckboxGroup,
  CheckboxIndicator as UiCheckboxIndicator,
  createCheckboxController,
  createCheckboxGroupController,
  type CheckboxCheckedChangeReason,
  type CheckboxController,
  type CheckboxGroupController,
  type CheckboxGroupState,
  type CheckboxGroupValueChangeReason,
  type CheckboxState,
  type CheckedState,
} from "@ui-sdk/solid/checkbox";
import type { JSX } from "@solidjs/web";
import { createUniqueId, omit, Show } from "solid-js";

type UiCheckboxProps = Parameters<typeof UiCheckbox>[0];
type UiCheckboxGroupProps<T extends string = string> = Parameters<typeof UiCheckboxGroup<T>>[0];

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[0.75em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.6"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function MinusIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[0.75em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M5 12h14" />
    </svg>
  );
}

export interface CheckboxProps extends Omit<UiCheckboxProps, "class" | "children"> {
  class?: string;
  boxClass?: string;
  description?: JSX.Element;
  children?: JSX.Element;
}

export function Checkbox(props: CheckboxProps) {
  const rest = omit(props, "class", "boxClass", "description", "children");
  const baseId = createUniqueId();
  const labelId = `studia-checkbox-label-${baseId}`;
  const descId = `studia-checkbox-desc-${baseId}`;

  const renderControl = () => (
    <UiCheckbox
      {...rest}
      aria-labelledby={
        props["aria-labelledby"] ??
        (props["aria-label"] === undefined && props.children !== undefined ? labelId : undefined)
      }
      aria-describedby={
        props["aria-describedby"] ?? (props.description !== undefined ? descId : undefined)
      }
      class={() =>
        props.boxClass ? `st-checkbox st-focus-ring ${props.boxClass}` : "st-checkbox st-focus-ring"
      }
    >
      <UiCheckboxIndicator class="st-checkbox-indicator">
        {(state) => (
          <Show when={state.indeterminate} fallback={<CheckIcon />}>
            <MinusIcon />
          </Show>
        )}
      </UiCheckboxIndicator>
    </UiCheckbox>
  );

  return (
    <Show when={props.children !== undefined} fallback={renderControl()}>
      <label
        class={props.class ? `st-checkbox-row ${props.class}` : "st-checkbox-row"}
        data-disabled={props.disabled ? "" : undefined}
      >
        {renderControl()}
        <span class="st-checkbox-text">
          <span id={labelId}>{props.children}</span>
          <Show when={props.description !== undefined}>
            <span id={descId} class="st-checkbox-description">
              {props.description}
            </span>
          </Show>
        </span>
      </label>
    </Show>
  );
}

export interface CheckboxGroupProps<T extends string = string> extends Omit<
  UiCheckboxGroupProps<T>,
  "class"
> {
  orientation?: "vertical" | "horizontal";
  class?: string;
}

export function CheckboxGroup<T extends string = string>(props: CheckboxGroupProps<T>) {
  const rest = omit(props, "orientation", "class");

  return (
    <UiCheckboxGroup
      {...rest}
      data-orientation={props.orientation ?? "vertical"}
      class={() => (props.class ? `st-checkbox-group ${props.class}` : "st-checkbox-group")}
    />
  );
}

export {
  createCheckboxController,
  createCheckboxGroupController,
  UiCheckboxIndicator as CheckboxIndicator,
  type CheckboxCheckedChangeReason,
  type CheckboxController,
  type CheckboxGroupController,
  type CheckboxGroupState,
  type CheckboxGroupValueChangeReason,
  type CheckboxState,
  type CheckedState,
};
