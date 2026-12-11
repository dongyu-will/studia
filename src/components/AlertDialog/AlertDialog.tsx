import {
  AlertDialog as UiAlertDialog,
  AlertDialogBackdrop as UiAlertDialogBackdrop,
  AlertDialogClose as UiAlertDialogClose,
  AlertDialogContent as UiAlertDialogContent,
  AlertDialogDescription as UiAlertDialogDescription,
  AlertDialogShortcut as UiAlertDialogShortcut,
  AlertDialogTitle as UiAlertDialogTitle,
  AlertDialogTrigger as UiAlertDialogTrigger,
  confirm,
  createAlertDialogController,
  createConfirm,
  type AlertDialogBackdropState,
  type AlertDialogCloseActionDetails,
  type AlertDialogCloseState,
  type AlertDialogContentState,
  type AlertDialogController,
  type AlertDialogOpenChangeReason,
  type AlertDialogProps,
  type AlertDialogShortcutState,
  type AlertDialogTriggerState,
  type ConfirmEntry,
  type ConfirmOptions,
} from "@ui-sdk/solid/alert-dialog";
import { omit } from "solid-js";
import { useStudia } from "../../provider";
import type { ButtonSize, ButtonVariant } from "../Button/Button";

export {
  confirm,
  createAlertDialogController,
  createConfirm,
  UiAlertDialog as AlertDialog,
  UiAlertDialogShortcut as AlertDialogShortcut,
  UiAlertDialogTrigger as AlertDialogTrigger,
};

export interface AlertDialogBackdropProps extends Omit<
  Parameters<typeof UiAlertDialogBackdrop>[0],
  "class"
> {
  class?: string;
}

export function AlertDialogBackdrop(props: AlertDialogBackdropProps) {
  const studia = useStudia();
  const rest = omit(props, "class");

  return (
    <UiAlertDialogBackdrop
      {...rest}
      data-platform={studia.platform()}
      data-theme={studia.theme()}
      data-material={studia.material()}
      data-accent={studia.accent()}
      class={() => (props.class ? `st-dialog-backdrop ${props.class}` : "st-dialog-backdrop")}
    />
  );
}

export type AlertDialogContentProps<Payload = unknown> = Omit<
  Parameters<typeof UiAlertDialogContent<Payload>>[0],
  "class"
> & {
  class?: string;
};

export function AlertDialogContent<Payload = unknown>(props: AlertDialogContentProps<Payload>) {
  const studia = useStudia();
  const rest = omit(props, "class");

  return (
    <UiAlertDialogContent<Payload>
      {...rest}
      data-platform={studia.platform()}
      data-theme={studia.theme()}
      data-material={studia.material()}
      data-accent={studia.accent()}
      data-optics={studia.optics() ? "on" : "off"}
      class={() =>
        props.class
          ? `st-dialog-content st-alert-dialog-content st-popover ${props.class}`
          : "st-dialog-content st-alert-dialog-content st-popover"
      }
    />
  );
}

export interface AlertDialogTitleProps extends Omit<
  Parameters<typeof UiAlertDialogTitle>[0],
  "class"
> {
  class?: string;
}

export function AlertDialogTitle(props: AlertDialogTitleProps) {
  const rest = omit(props, "class");

  return (
    <UiAlertDialogTitle
      {...rest}
      class={() => (props.class ? `st-dialog-title ${props.class}` : "st-dialog-title")}
    />
  );
}

export interface AlertDialogDescriptionProps extends Omit<
  Parameters<typeof UiAlertDialogDescription>[0],
  "class"
> {
  class?: string;
}

export function AlertDialogDescription(props: AlertDialogDescriptionProps) {
  const rest = omit(props, "class");

  return (
    <UiAlertDialogDescription
      {...rest}
      class={() => (props.class ? `st-dialog-description ${props.class}` : "st-dialog-description")}
    />
  );
}

export interface AlertDialogCloseProps extends Omit<
  Parameters<typeof UiAlertDialogClose>[0],
  "class"
> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  class?: string;
}

export function AlertDialogClose(props: AlertDialogCloseProps) {
  const rest = omit(props, "variant", "size", "class");

  return (
    <UiAlertDialogClose
      {...rest}
      data-variant={props.variant}
      data-size={props.variant !== undefined ? (props.size ?? "md") : undefined}
      class={() => {
        const base = props.variant !== undefined ? "st-button st-focus-ring" : "st-focus-ring";
        return props.class ? `${base} ${props.class}` : base;
      }}
    />
  );
}

export type {
  AlertDialogBackdropState,
  AlertDialogCloseActionDetails,
  AlertDialogCloseState,
  AlertDialogContentState,
  AlertDialogController,
  AlertDialogOpenChangeReason,
  AlertDialogProps,
  AlertDialogShortcutState,
  AlertDialogTriggerState,
  ConfirmEntry,
  ConfirmOptions,
};
