import {
  createToolbarController,
  Toolbar as UiToolbar,
  ToolbarButton as UiToolbarButton,
  ToolbarGroup as UiToolbarGroup,
  ToolbarInput as UiToolbarInput,
  ToolbarLink as UiToolbarLink,
  ToolbarSeparator as UiToolbarSeparator,
  type ToolbarButtonState,
  type ToolbarController,
  type ToolbarGroupState,
  type ToolbarInputState,
  type ToolbarLinkState,
  type ToolbarOrientation,
  type ToolbarSeparatorState,
  type ToolbarState,
} from "@ui-sdk/solid/toolbar";
import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { composeRefs, liquidGlass } from "../../optics";
import { useStudia } from "../../provider";

export type ToolbarVariant = "surface" | "glass" | "plain";

export interface ToolbarProps extends Omit<Parameters<typeof UiToolbar>[0], "class"> {
  variant?: ToolbarVariant;
  floating?: boolean;
  class?: JSX.HTMLAttributes<HTMLDivElement>["class"];
}

export function Toolbar(props: ToolbarProps) {
  const studia = useStudia();
  const glassRef = liquidGlass({
    get enabled() {
      return props.variant === "glass";
    },
    bezelWidth: 14,
    strength: 0.95,
    blur: 1.6,
    dispersion: 0.06,
    get radius() {
      return props.floating ? (studia.platform() === "mobile" ? 9999 : 16) : 10;
    },
  });
  const rest = omit(props, "variant", "floating", "class", "ref");

  return (
    <UiToolbar
      {...rest}
      ref={composeRefs(props.ref as ((el: HTMLDivElement) => void) | undefined, glassRef)}
      data-variant={props.variant ?? "surface"}
      data-floating={props.floating ? "true" : undefined}
      class={() => [
        "st-toolbar",
        {
          "st-glass": props.variant === "glass",
          "st-surface": (props.variant ?? "surface") === "surface",
        },
        props.class,
      ]}
    />
  );
}

export interface ToolbarButtonProps extends Omit<Parameters<typeof UiToolbarButton>[0], "class"> {
  class?: string;
}

export function ToolbarButton(props: ToolbarButtonProps) {
  const rest = omit(props, "class");
  return (
    <UiToolbarButton {...rest} class={() => ["st-toolbar-button", "st-focus-ring", props.class]} />
  );
}

export interface ToolbarLinkProps extends Omit<Parameters<typeof UiToolbarLink>[0], "class"> {
  class?: string;
}

export function ToolbarLink(props: ToolbarLinkProps) {
  const rest = omit(props, "class");
  return (
    <UiToolbarLink {...rest} class={() => ["st-toolbar-link", "st-focus-ring", props.class]} />
  );
}

export interface ToolbarGroupProps extends Omit<Parameters<typeof UiToolbarGroup>[0], "class"> {
  class?: string;
}

export function ToolbarGroup(props: ToolbarGroupProps) {
  const rest = omit(props, "class");
  return <UiToolbarGroup {...rest} class={() => ["st-toolbar-group", props.class]} />;
}

export interface ToolbarInputProps extends Omit<Parameters<typeof UiToolbarInput>[0], "class"> {
  class?: string;
}

export function ToolbarInput(props: ToolbarInputProps) {
  const rest = omit(props, "class");
  return <UiToolbarInput {...rest} class={() => ["st-input", props.class]} />;
}

export interface ToolbarSeparatorProps extends Omit<
  Parameters<typeof UiToolbarSeparator>[0],
  "class"
> {
  class?: string;
}

export function ToolbarSeparator(props: ToolbarSeparatorProps) {
  const rest = omit(props, "class");
  return <UiToolbarSeparator {...rest} class={() => ["st-toolbar-separator", props.class]} />;
}

export {
  createToolbarController,
  type ToolbarButtonState,
  type ToolbarController,
  type ToolbarGroupState,
  type ToolbarInputState,
  type ToolbarLinkState,
  type ToolbarOrientation,
  type ToolbarSeparatorState,
  type ToolbarState,
};
