import {
  Button as UiButton,
  type ButtonProps as UiButtonProps,
  type ButtonState,
} from "@ui-sdk/solid/button";
import type { JSX } from "@solidjs/web";
import { createMemo, omit, Show } from "solid-js";
import { composeRefs, liquidGlass } from "../../optics";

export type ButtonVariant = "primary" | "secondary" | "glass" | "ghost" | "destructive";
export type ButtonSize = "sm" | "md" | "lg";
export type ButtonShape = "default" | "capsule" | "rounded";

export interface ButtonProps extends Omit<UiButtonProps, "class" | "children"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  shape?: ButtonShape;
  loading?: boolean;
  leadingIcon?: JSX.Element;
  trailingIcon?: JSX.Element;
  class?: string;
  children?: JSX.Element | ((state: ButtonState) => JSX.Element);
}

function SpinnerIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[1em] animate-spin"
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
  const glassRef = liquidGlass({
    get enabled() {
      return props.variant === "glass";
    },
    bezelWidth: 14,
    strength: 1.15,
    blur: 1.4,
    dispersion: 0.08,
    get interactive() {
      return props.variant === "glass";
    },
  });

  const rest = omit(
    props,
    "variant",
    "size",
    "shape",
    "loading",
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
      ref={composeRefs(props.ref as ((el: HTMLButtonElement) => void) | undefined, glassRef)}
      disabled={isDisabled()}
      data-variant={props.variant ?? "secondary"}
      data-size={props.size ?? "md"}
      data-shape={props.shape ?? "default"}
      data-pending={props.loading ? "" : undefined}
      class={() =>
        props.class ? `st-button st-focus-ring ${props.class}` : "st-button st-focus-ring"
      }
    >
      {(state) => {
        const showSpinner = props.loading || state.pending;
        return (
          <>
            <Show when={showSpinner} fallback={props.leadingIcon}>
              <SpinnerIcon />
            </Show>
            {typeof props.children === "function" ? props.children(state) : props.children}
            <Show when={!showSpinner}>{props.trailingIcon}</Show>
          </>
        );
      }}
    </UiButton>
  );
}

export type { ButtonActionDetails, ButtonState } from "@ui-sdk/solid/button";
