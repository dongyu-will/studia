import {
  createToggleController,
  createToggleGroupController,
  Toggle as UiToggle,
  ToggleGroup as UiToggleGroup,
  ToggleIcon as UiToggleIcon,
  type ToggleChangeOptions,
  type ToggleController,
  type ToggleGroupChangeOptions,
  type ToggleGroupController,
  type ToggleGroupOrientation,
  type ToggleGroupState,
  type ToggleGroupValueChangeReason,
  type ToggleIconState,
  type TogglePressedChangeReason,
  type TogglePressedState,
  type ToggleState,
} from "@ui-sdk/solid/toggle";
import { omit } from "solid-js";

export type ToggleVariant = "subtle" | "outline" | "ghost";
export type ToggleSize = "sm" | "md" | "lg";

type UiToggleProps = Parameters<typeof UiToggle>[0];
type UiToggleIconProps = Parameters<typeof UiToggleIcon>[0];
type UiToggleGroupProps<T extends string = string> = Parameters<typeof UiToggleGroup<T>>[0];

export interface ToggleProps extends Omit<UiToggleProps, "class"> {
  variant?: ToggleVariant;
  size?: ToggleSize;
  iconOnly?: boolean;
  class?: string;
}

export function Toggle(props: ToggleProps) {
  const rest = omit(props, "variant", "size", "iconOnly", "class");

  return (
    <UiToggle
      {...rest}
      data-variant={props.variant ?? "subtle"}
      data-size={props.size ?? "md"}
      data-icon-only={props.iconOnly ? "true" : undefined}
      class={() =>
        props.class ? `st-toggle st-focus-ring ${props.class}` : "st-toggle st-focus-ring"
      }
    />
  );
}

export interface ToggleIconProps extends Omit<UiToggleIconProps, "class"> {
  class?: string;
}

export function ToggleIcon(props: ToggleIconProps) {
  const rest = omit(props, "class");

  return (
    <UiToggleIcon
      {...rest}
      class={() => (props.class ? `st-toggle-icon ${props.class}` : "st-toggle-icon")}
    />
  );
}

export interface ToggleGroupProps<T extends string = string> extends Omit<
  UiToggleGroupProps<T>,
  "class"
> {
  variant?: ToggleVariant;
  size?: ToggleSize;
  attached?: boolean;
  class?: string;
}

export function ToggleGroup<T extends string = string>(props: ToggleGroupProps<T>) {
  const rest = omit(props, "variant", "size", "attached", "class");

  return (
    <UiToggleGroup<T>
      {...rest}
      data-variant={props.variant ?? "subtle"}
      data-size={props.size ?? "md"}
      data-attached={props.attached ? "true" : undefined}
      class={() => (props.class ? `st-toggle-group ${props.class}` : "st-toggle-group")}
    />
  );
}

export {
  createToggleController,
  createToggleGroupController,
  type ToggleChangeOptions,
  type ToggleController,
  type ToggleGroupChangeOptions,
  type ToggleGroupController,
  type ToggleGroupOrientation,
  type ToggleGroupState,
  type ToggleGroupValueChangeReason,
  type ToggleIconState,
  type TogglePressedChangeReason,
  type TogglePressedState,
  type ToggleState,
};
