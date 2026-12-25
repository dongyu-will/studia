import {
  createToaster,
  toast,
  Toast as UiToast,
  ToastAction as UiToastAction,
  ToastClose as UiToastClose,
  ToastDescription as UiToastDescription,
  ToastProgress as UiToastProgress,
  ToastRegion as UiToastRegion,
  ToastTitle as UiToastTitle,
  type ToastActionData,
  type ToastActionDetails,
  type ToastButtonState,
  type ToastCancel,
  type ToastData,
  type ToastDismissDetails,
  type ToastDismissReason,
  type Toaster,
  type ToastItem,
  type ToastOptions,
  type ToastPauseReason,
  type ToastProgressState,
  type ToastRegionOptions,
  type ToastRegionProps as UiToastRegionProps,
  type ToastRegionState,
  type ToastState,
  type ToastType,
} from "@ui-sdk/solid/toast";
import type { JSX } from "@solidjs/web";
import { createMemo, omit, Show } from "solid-js";
import { useOptionalStudia } from "../../provider";
import { resolveToastPlacement, type ToastAlign, type ToastSide } from "./placement";

function ToastStatusIcons() {
  return (
    <span class="st-toast-icon" aria-hidden="true">
      <svg
        data-show="success"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="m15.5 9.5-4.5 4.5-2.5-2.5" />
      </svg>
      <svg
        data-show="info"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 16v-4" />
        <path d="M12 8h.01" />
      </svg>
      <svg
        data-show="warning"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
        <path d="M12 9v4" />
        <path d="M12 17h.01" />
      </svg>
      <svg
        data-show="error"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="m14.5 9.5-5 5" />
        <path d="m9.5 9.5 5 5" />
      </svg>
      <svg
        data-show="loading"
        class="motion-safe:animate-spin"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.2"
        stroke-linecap="round"
      >
        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
      </svg>
    </span>
  );
}

function CloseIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[0.85em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

export interface ToastRegionProps extends Omit<UiToastRegionProps, "class"> {
  class?: string;
}

export function ToastRegion(props: ToastRegionProps) {
  const studia = useOptionalStudia();
  const rest = omit(props, "side", "align", "class", "children");
  const placement = createMemo(() =>
    resolveToastPlacement(studia?.platform() ?? "desktop", props.side, props.align),
  );

  return (
    <UiToastRegion
      {...rest}
      {...studia?.scopeAttrs()}
      side={placement().side}
      align={placement().align}
      class={() => (props.class ? `st-toast-region ${props.class}` : "st-toast-region")}
    >
      {(toastData, item) => (
        <Show when={props.children === undefined} fallback={props.children?.(toastData, item)}>
          <Toast>
            <ToastStatusIcons />
            <div class="st-toast-body">
              <ToastTitle />
              <ToastDescription />
            </div>
            <div class="st-toast-actions">
              <Show when={toastData.cancel}>
                {(cancel) => <ToastClose action={cancel().onCancel}>{cancel().label}</ToastClose>}
              </Show>
              <Show when={toastData.action}>
                <ToastAction />
              </Show>
              <Show when={!toastData.cancel && toastData.dismissible !== false}>
                <ToastClose icon aria-label="Dismiss notification" />
              </Show>
            </div>
            <ToastProgress />
          </Toast>
        </Show>
      )}
    </UiToastRegion>
  );
}

export interface ToastProps extends Omit<Parameters<typeof UiToast>[0], "class"> {
  variant?: "default" | "inverted";
  class?: string;
}

export function Toast(props: ToastProps) {
  const rest = omit(props, "variant", "class");

  return (
    <UiToast
      {...rest}
      data-variant={props.variant === "inverted" ? "inverted" : undefined}
      class={() => {
        const base =
          props.variant === "inverted" ? "st-toast st-toast-inverted" : "st-toast st-popover";
        return props.class ? `${base} ${props.class}` : base;
      }}
    />
  );
}

export interface ToastTitleProps extends Omit<Parameters<typeof UiToastTitle>[0], "class"> {
  class?: string;
}

export function ToastTitle(props: ToastTitleProps) {
  const rest = omit(props, "class");

  return (
    <UiToastTitle
      {...rest}
      class={() => (props.class ? `st-toast-title ${props.class}` : "st-toast-title")}
    />
  );
}

export interface ToastDescriptionProps extends Omit<
  Parameters<typeof UiToastDescription>[0],
  "class"
> {
  class?: string;
}

export function ToastDescription(props: ToastDescriptionProps) {
  const rest = omit(props, "class");

  return (
    <UiToastDescription
      {...rest}
      class={() => (props.class ? `st-toast-description ${props.class}` : "st-toast-description")}
    />
  );
}

export interface ToastActionProps extends Omit<Parameters<typeof UiToastAction>[0], "class"> {
  class?: string;
}

export function ToastAction(props: ToastActionProps) {
  const rest = omit(props, "class");

  return (
    <UiToastAction
      {...rest}
      class={() =>
        props.class
          ? `st-toast-action st-focus-ring ${props.class}`
          : "st-toast-action st-focus-ring"
      }
    />
  );
}

export interface ToastCloseProps extends Omit<
  Parameters<typeof UiToastClose>[0],
  "class" | "children"
> {
  icon?: boolean;
  class?: string;
  children?: JSX.Element;
}

export function ToastClose(props: ToastCloseProps) {
  const rest = omit(props, "icon", "class", "children");

  return (
    <UiToastClose
      {...rest}
      aria-label={props["aria-label"] ?? (props.icon ? "Dismiss notification" : undefined)}
      class={() => {
        const base = props.icon
          ? "st-toast-close-icon st-focus-ring"
          : "st-toast-close st-focus-ring";
        return props.class ? `${base} ${props.class}` : base;
      }}
    >
      <Show when={props.children === undefined && props.icon} fallback={props.children}>
        <CloseIcon />
      </Show>
    </UiToastClose>
  );
}

export interface ToastProgressProps extends Omit<Parameters<typeof UiToastProgress>[0], "class"> {
  class?: string;
}

export function ToastProgress(props: ToastProgressProps) {
  const rest = omit(props, "class");

  return (
    <UiToastProgress
      {...rest}
      class={() => (props.class ? `st-toast-progress ${props.class}` : "st-toast-progress")}
    />
  );
}

export { AppToastHost, type AppToastHostProps } from "./AppToast";
export {
  createToastFeedback,
  type ToastFeedbackController,
  type ToastFeedbackKind,
  type ToastFeedbackOptions,
  type ToastFeedbackToaster,
} from "./toastFeedback";
export {
  createToaster,
  resolveToastPlacement,
  toast,
  type ToastActionData,
  type ToastActionDetails,
  type ToastAlign,
  type ToastButtonState,
  type ToastCancel,
  type ToastData,
  type ToastDismissDetails,
  type ToastDismissReason,
  type Toaster,
  type ToastItem,
  type ToastOptions,
  type ToastPauseReason,
  type ToastProgressState,
  type ToastRegionOptions,
  type ToastRegionState,
  type ToastSide,
  type ToastState,
  type ToastType,
};
