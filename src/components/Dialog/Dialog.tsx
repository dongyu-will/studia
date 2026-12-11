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
import { useStudia } from "../../provider";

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
  const studia = useStudia();
  const rest = omit(props, "class");

  return (
    <UiDialogBackdrop
      {...rest}
      data-platform={studia.platform()}
      data-theme={studia.theme()}
      data-material={studia.material()}
      data-accent={studia.accent()}
      class={() => (props.class ? `st-dialog-backdrop ${props.class}` : "st-dialog-backdrop")}
    />
  );
}

export type DialogContentProps<Payload = unknown> = Omit<
  Parameters<typeof UiDialogContent<Payload>>[0],
  "class"
> & {
  class?: string;
};

export function DialogContent<Payload = unknown>(props: DialogContentProps<Payload>) {
  const studia = useStudia();
  const rest = omit(props, "class");

  return (
    <UiDialogContent<Payload>
      {...rest}
      data-platform={studia.platform()}
      data-theme={studia.theme()}
      data-material={studia.material()}
      data-accent={studia.accent()}
      data-optics={studia.optics() ? "on" : "off"}
      class={() =>
        props.class ? `st-dialog-content st-popover ${props.class}` : "st-dialog-content st-popover"
      }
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
  class?: string;
  children?: JSX.Element;
}

export function DialogClose(props: DialogCloseProps) {
  const rest = omit(props, "icon", "class", "children");
  return (
    <UiDialogClose
      {...rest}
      aria-label={props["aria-label"] ?? (props.icon ? "Close dialog" : undefined)}
      class={() => {
        const base = props.icon ? "st-dialog-close-icon st-focus-ring" : "st-focus-ring";
        return props.class ? `${base} ${props.class}` : base;
      }}
    >
      <Show when={props.children === undefined && props.icon} fallback={props.children}>
        <CloseIcon />
      </Show>
    </UiDialogClose>
  );
}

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
