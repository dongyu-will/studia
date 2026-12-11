import {
  createPasswordInputController,
  PasswordInput as UiPasswordInput,
  PasswordInputControl as UiPasswordInputControl,
  PasswordInputToggle as UiPasswordInputToggle,
  type InputValueChangeReason,
  type PasswordInputController,
  type PasswordInputOptions,
  type PasswordInputState,
  type PasswordInputVisibleChangeReason,
} from "@ui-sdk/solid/password-input";
import type { JSX } from "@solidjs/web";
import { omit, Show } from "solid-js";

export type PasswordInputSize = "sm" | "md" | "lg";

function EyeIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[1em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[1em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
      <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
      <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
      <path d="m2 2 20 20" />
    </svg>
  );
}

export interface PasswordInputProps extends Omit<Parameters<typeof UiPasswordInput>[0], "class"> {
  size?: PasswordInputSize;
  invalid?: boolean;
  class?: string;
}

export function PasswordInput(props: PasswordInputProps) {
  const rest = omit(props, "size", "invalid", "class");

  return (
    <UiPasswordInput
      {...rest}
      data-size={props.size ?? "md"}
      data-invalid={props.invalid ? "" : undefined}
      class={() => (props.class ? `st-password-input ${props.class}` : "st-password-input")}
    />
  );
}

export interface PasswordInputControlProps extends Omit<
  Parameters<typeof UiPasswordInputControl>[0],
  "class"
> {
  class?: string;
}

export function PasswordInputControl(props: PasswordInputControlProps) {
  const rest = omit(props, "class");

  return (
    <UiPasswordInputControl
      {...rest}
      class={() =>
        props.class ? `st-password-input-control ${props.class}` : "st-password-input-control"
      }
    />
  );
}

export interface PasswordInputToggleProps extends Omit<
  Parameters<typeof UiPasswordInputToggle>[0],
  "class" | "children"
> {
  class?: string;
  children?: JSX.Element | ((state: PasswordInputState) => JSX.Element);
}

export function PasswordInputToggle(props: PasswordInputToggleProps) {
  const rest = omit(props, "class", "children");

  return (
    <UiPasswordInputToggle
      {...rest}
      aria-label={props["aria-label"] ?? "Show password"}
      class={() =>
        props.class
          ? `st-password-input-toggle st-focus-ring ${props.class}`
          : "st-password-input-toggle st-focus-ring"
      }
    >
      {(state) => (
        <Show
          when={props.children === undefined}
          fallback={typeof props.children === "function" ? props.children(state) : props.children}
        >
          <Show when={state.visible} fallback={<EyeIcon />}>
            <EyeOffIcon />
          </Show>
        </Show>
      )}
    </UiPasswordInputToggle>
  );
}

export {
  createPasswordInputController,
  type InputValueChangeReason as PasswordInputValueChangeReason,
  type PasswordInputController,
  type PasswordInputOptions,
  type PasswordInputState,
  type PasswordInputVisibleChangeReason,
};
