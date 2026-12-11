import {
  createRadioGroupController,
  Radio as UiRadio,
  RadioGroup as UiRadioGroup,
  RadioIndicator as UiRadioIndicator,
  type RadioGroupController,
  type RadioGroupState,
  type RadioGroupValueChangeReason,
  type RadioState,
} from "@ui-sdk/solid/radio";
import type { JSX } from "@solidjs/web";
import { createUniqueId, omit, Show } from "solid-js";

type UiRadioProps = Parameters<typeof UiRadio>[0];
type UiRadioGroupProps<T extends string = string> = Parameters<typeof UiRadioGroup<T>>[0];

export interface RadioGroupProps<T extends string = string> extends Omit<
  UiRadioGroupProps<T>,
  "class"
> {
  orientation?: "vertical" | "horizontal";
  class?: string;
}

export function RadioGroup<T extends string = string>(props: RadioGroupProps<T>) {
  const rest = omit(props, "orientation", "class");

  return (
    <UiRadioGroup
      {...rest}
      data-orientation={props.orientation ?? "vertical"}
      class={() => (props.class ? `st-radio-group ${props.class}` : "st-radio-group")}
    />
  );
}

export interface RadioProps extends Omit<UiRadioProps, "class" | "children"> {
  class?: string;
  controlClass?: string;
  description?: JSX.Element;
  children?: JSX.Element;
}

export function Radio(props: RadioProps) {
  const rest = omit(props, "class", "controlClass", "description", "children");
  const baseId = createUniqueId();
  const labelId = `studia-radio-label-${baseId}`;
  const descId = `studia-radio-desc-${baseId}`;

  const renderControl = () => (
    <UiRadio
      {...rest}
      aria-labelledby={
        props["aria-labelledby"] ??
        (props["aria-label"] === undefined && props.children !== undefined ? labelId : undefined)
      }
      aria-describedby={
        props["aria-describedby"] ?? (props.description !== undefined ? descId : undefined)
      }
      class={() =>
        props.controlClass
          ? `st-radio st-focus-ring ${props.controlClass}`
          : "st-radio st-focus-ring"
      }
    >
      <UiRadioIndicator class="st-radio-indicator" />
    </UiRadio>
  );

  return (
    <Show when={props.children !== undefined} fallback={renderControl()}>
      <label
        class={props.class ? `st-radio-row ${props.class}` : "st-radio-row"}
        data-disabled={props.disabled ? "" : undefined}
      >
        {renderControl()}
        <span class="st-radio-text">
          <span id={labelId}>{props.children}</span>
          <Show when={props.description !== undefined}>
            <span id={descId} class="st-radio-description">
              {props.description}
            </span>
          </Show>
        </span>
      </label>
    </Show>
  );
}

export {
  createRadioGroupController,
  UiRadioIndicator as RadioIndicator,
  type RadioGroupController,
  type RadioGroupState,
  type RadioGroupValueChangeReason,
  type RadioState,
};
