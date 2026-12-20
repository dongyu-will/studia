import type { JSX } from "@solidjs/web";
import { omit, Show } from "solid-js";
import { useStudia } from "../../provider";
import { Button, type ButtonProps } from "../Button/Button";
import { HintTooltip } from "../Tooltip/Tooltip";
import { DialogClose } from "./Dialog";

function DefaultCloseSvg() {
  return (
    <svg
      aria-hidden="true"
      class="st-dialog-close-svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

export interface DialogCloseButtonProps {
  label: string;
  title?: string;
  shortcut?: string;
  icon?: JSX.Element;
  class?: string;
}

export function DialogCloseButton(props: DialogCloseButtonProps) {
  return (
    <HintTooltip
      label={props.title ?? props.label}
      shortcut={props.shortcut}
      render={(tp) => (
        <DialogClose
          {...tp}
          aria-label={props.label}
          class={props.class ? `st-dialog-close-button ${props.class}` : "st-dialog-close-button"}
        >
          <Show when={props.icon !== undefined} fallback={<DefaultCloseSvg />}>
            {props.icon}
          </Show>
        </DialogClose>
      )}
    />
  );
}

export interface DialogActionButtonProps extends Omit<ButtonProps, "iconOnly"> {
  mobile?: boolean;
}

export function DialogActionButton(props: DialogActionButtonProps) {
  const studia = useStudia();
  const rest = omit(props, "mobile", "size", "variant", "shape", "children");
  const isMobile = () => props.mobile ?? studia.platform() === "mobile";

  return (
    <Button
      {...rest}
      variant={props.variant ?? (isMobile() ? "secondary" : "primary")}
      size={props.size ?? (isMobile() ? "sm" : "md")}
      shape={props.shape ?? (isMobile() ? "capsule" : "default")}
    >
      {props.children}
    </Button>
  );
}

export interface DialogCancelButtonProps {
  mobile?: boolean;
  children?: JSX.Element;
  class?: string;
}

export function DialogCancelButton(props: DialogCancelButtonProps) {
  const studia = useStudia();
  const isMobile = () => props.mobile ?? studia.platform() === "mobile";

  return (
    <DialogClose
      data-variant="tinted"
      class={[
        isMobile()
          ? "st-button st-button-sm st-button-capsule st-focus-ring"
          : "st-button st-dialog-cancel-button st-focus-ring",
        props.class,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {props.children ?? "Cancel"}
    </DialogClose>
  );
}
