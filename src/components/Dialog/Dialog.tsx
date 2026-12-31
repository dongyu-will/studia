import {
  createDialogController,
  Dialog as UiDialog,
  DialogBackdrop as UiDialogBackdrop,
  DialogClose as UiDialogClose,
  DialogContent as UiDialogContent,
  DialogDescription as UiDialogDescription,
  DialogShortcut as UiDialogShortcut,
  DialogTitle as UiDialogTitle,
  DialogTrigger as UiDialogTrigger,
  DialogViewport as UiDialogViewport,
  type DialogBackdropState,
  type DialogCloseActionDetails,
  type DialogCloseState,
  type DialogContentState,
  type DialogController,
  type DialogDismissReason,
  type DialogOpenChangeReason,
  type DialogProps,
  type DialogShortcutState,
  type DialogTriggerState,
  type DialogViewportState,
} from "@ui-sdk/solid/dialog";
import type { JSX } from "@solidjs/web";
import { omit, Show } from "solid-js";
import { useOptionalStudia } from "../../provider";

export { UiDialog as Dialog, UiDialogTrigger as DialogTrigger, UiDialogViewport as DialogViewport };

function CloseIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[0.9em]"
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

export interface DialogBackdropProps extends Omit<Parameters<typeof UiDialogBackdrop>[0], "class"> {
  class?: string;
}

export function DialogBackdrop(props: DialogBackdropProps) {
  const studia = useOptionalStudia();
  const rest = omit(props, "class");

  return (
    <UiDialogBackdrop
      {...rest}
      {...studia?.scopeAttrs()}
      class={() => (props.class ? `st-dialog-backdrop ${props.class}` : "st-dialog-backdrop")}
    />
  );
}

export type DialogContentProps<Payload = unknown> = Omit<
  Parameters<typeof UiDialogContent<Payload>>[0],
  "class"
> & {
  anchored?: boolean;
  class?: string;
};

export function DialogContent<Payload = unknown>(props: DialogContentProps<Payload>) {
  const studia = useOptionalStudia();
  const rest = omit(props, "anchored", "class");

  return (
    <UiDialogContent<Payload>
      {...rest}
      {...studia?.scopeAttrs()}
      class={() => {
        const base = props.anchored
          ? "st-dialog-content st-popover st-dialog-anchored"
          : "st-dialog-content st-popover";
        return props.class ? `${base} ${props.class}` : base;
      }}
    />
  );
}

export interface DialogTitleProps extends Omit<Parameters<typeof UiDialogTitle>[0], "class"> {
  class?: string;
}

export function DialogTitle(props: DialogTitleProps) {
  const rest = omit(props, "class");
  return (
    <UiDialogTitle
      {...rest}
      class={() => (props.class ? `st-dialog-title ${props.class}` : "st-dialog-title")}
    />
  );
}

export interface DialogDescriptionProps extends Omit<
  Parameters<typeof UiDialogDescription>[0],
  "class"
> {
  class?: string;
}

export function DialogDescription(props: DialogDescriptionProps) {
  const rest = omit(props, "class");
  return (
    <UiDialogDescription
      {...rest}
      class={() => (props.class ? `st-dialog-description ${props.class}` : "st-dialog-description")}
    />
  );
}

export interface DialogCloseProps extends Omit<
  Parameters<typeof UiDialogClose>[0],
  "class" | "children"
> {
  icon?: boolean;
  class?: JSX.HTMLAttributes<HTMLButtonElement>["class"];
  children?: JSX.Element;
}

export function DialogClose(props: DialogCloseProps) {
  const rest = omit(props, "icon", "class", "children");
  return (
    <UiDialogClose
      {...rest}
      aria-label={props["aria-label"] ?? (props.icon ? "Close dialog" : undefined)}
      class={[props.icon ? "st-dialog-close-icon st-focus-ring" : "st-focus-ring", props.class]}
    >
      <Show when={props.children === undefined && props.icon} fallback={props.children}>
        <CloseIcon />
      </Show>
    </UiDialogClose>
  );
}

export { ConfirmDialogHost, type ConfirmDialogHostProps } from "./ConfirmDialogHost";
export {
  confirmAction,
  createConfirmController,
  createDismissGuard,
  defaultConfirmController,
  type ConfirmController,
  type ConfirmDialogEntry,
  type ConfirmDialogOptions,
  type DismissGuard,
  type DismissGuardOpenChangeDetails,
  type DismissGuardOptions,
} from "./confirmState";
export {
  createDialogController,
  UiDialogShortcut as DialogShortcut,
  type DialogBackdropState,
  type DialogCloseActionDetails,
  type DialogCloseState,
  type DialogContentState,
  type DialogController,
  type DialogDismissReason,
  type DialogOpenChangeReason,
  type DialogProps,
  type DialogShortcutState,
  type DialogTriggerState,
  type DialogViewportState,
};
