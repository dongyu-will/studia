import { Button as UiButton, type ButtonState } from "@ui-sdk/solid/button";
import type { JSX } from "@solidjs/web";
import { createMemo, omit, Show } from "solid-js";
import { forwardComposedRef } from "../../internal/compose";
import { liquidGlass } from "../../optics";

export type ButtonVariant = "primary" | "tinted" | "secondary" | "glass" | "ghost" | "destructive";
export type ButtonSize = "xs" | "sm" | "md" | "lg";
export type ButtonShape = "default" | "capsule" | "rounded";

export interface ButtonProps extends Omit<Parameters<typeof UiButton>[0], "class" | "children"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  shape?: ButtonShape;
  loading?: boolean;
  loadingIndicator?: JSX.Element | null;
  iconOnly?: boolean;
  optics?: boolean;
  unstyled?: boolean;
  fullWidth?: boolean;
  leadingIcon?: JSX.Element;
  trailingIcon?: JSX.Element;
  class?: JSX.HTMLAttributes<HTMLButtonElement>["class"];
  children?: JSX.Element | ((state: ButtonState) => JSX.Element);
}

function SpinnerIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[1em] shrink-0 motion-safe:animate-spin"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.2"
      stroke-linecap="round"
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}

export function Button(props: ButtonProps) {
  const glassRef = liquidGlass(
    {
      get enabled() {
        return !props.unstyled && props.variant === "glass" && props.optics !== false;
      },
      get bezelWidth() {
        return props.size === "lg" ? 16 : 14;
      },
      strength: 1.06,
      blur: 4.5,
      dispersion: 0.09,
      saturation: 1.22,
      get interactive() {
        return !props.unstyled && props.variant === "glass" && props.optics !== false;
      },
    },
    "--st-button-filter",
  );

  const rest = omit(
    props,
    "variant",
    "size",
    "shape",
    "loading",
    "loadingIndicator",
    "iconOnly",
    "optics",
    "unstyled",
    "fullWidth",
    "leadingIcon",
    "trailingIcon",
    "class",
    "children",
    "disabled",
    "ref",
  );

  const isDisabled = createMemo(() => Boolean(props.disabled || props.loading));

  return (
    <UiButton
      {...rest}
      ref={forwardComposedRef(() => props.ref as JSX.Ref<HTMLButtonElement> | undefined, glassRef)}
      disabled={isDisabled()}
      aria-busy={props.loading ? "true" : props["aria-busy"]}
      data-variant={props.variant ?? "secondary"}
      data-size={props.size ?? "md"}
      data-icon-only={props.iconOnly ? "true" : undefined}
      data-full-width={props.fullWidth ? "true" : undefined}
      data-shape={props.shape ?? "default"}
      data-pending={props.loading ? "" : undefined}
      class={[!props.unstyled && "st-button st-focus-ring", props.class]}
    >
      {(state) => {
        const showSpinner = () =>
          Boolean((props.loading || state.pending) && props.loadingIndicator !== null);
        return (
          <>
            <Show when={showSpinner()} fallback={props.leadingIcon}>
              {props.loadingIndicator !== undefined ? props.loadingIndicator : <SpinnerIcon />}
            </Show>
            <Show when={!props.iconOnly || !showSpinner()}>
              {typeof props.children === "function" ? props.children(state) : props.children}
            </Show>
            <Show when={!showSpinner()}>{props.trailingIcon}</Show>
          </>
        );
      }}
    </UiButton>
  );
}

export type { ButtonActionDetails, ButtonState } from "@ui-sdk/solid/button";
