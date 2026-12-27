import type { JSX } from "@solidjs/web";
import { createSignal, onCleanup, omit, Show } from "solid-js";
import { mergeTriggerProps } from "../../internal/compose";
import {
  Button,
  type ButtonProps,
  type ButtonShape,
  type ButtonSize,
  type ButtonVariant,
} from "../Button/Button";
import { HintTooltip, type TooltipSide } from "../Tooltip/Tooltip";
import { copyTextToClipboard, resolveCopyText } from "./clipboard";

function CopyIcon() {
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
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      class="size-[1em]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2.2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export interface CopyButtonProps extends Omit<
  JSX.ButtonHTMLAttributes<HTMLButtonElement>,
  "value" | "onClick" | "children" | "class" | "disabled" | "type" | "style"
> {
  style?: ButtonProps["style"];
  value?: string | (() => string);
  copied?: boolean;
  onClick?: (event: MouseEvent) => void;
  timeout?: number;
  label?: JSX.Element;
  copiedLabel?: JSX.Element;
  copyAriaLabel?: string;
  copiedAriaLabel?: string;
  copyErrorAriaLabel?: string;
  onCopied?: (value: string) => void;
  onCopyError?: (error: unknown) => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  shape?: ButtonShape;
  iconOnly?: boolean;
  tooltip?: boolean | string;
  copiedTooltip?: string;
  tooltipSide?: TooltipSide;
  icon?: JSX.Element | ((copied: boolean) => JSX.Element);
  copiedIcon?: JSX.Element;
  focusableWhenDisabled?: boolean;
  disabled?: boolean;
  class?: JSX.HTMLAttributes<HTMLButtonElement>["class"];
}

export function CopyButton(props: CopyButtonProps) {
  const [internalCopied, setInternalCopied] = createSignal(false);
  const [copyFailed, setCopyFailed] = createSignal(false);
  let resetTimer: ReturnType<typeof setTimeout> | undefined;
  let errorTimer: ReturnType<typeof setTimeout> | undefined;
  let disposed = false;

  const clearTimer = () => {
    if (resetTimer !== undefined) {
      clearTimeout(resetTimer);
      resetTimer = undefined;
    }
  };

  const clearErrorTimer = () => {
    if (errorTimer !== undefined) {
      clearTimeout(errorTimer);
      errorTimer = undefined;
    }
  };

  onCleanup(() => {
    disposed = true;
    clearTimer();
    clearErrorTimer();
  });

  const rest = omit(
    props,
    "value",
    "copied",
    "onClick",
    "timeout",
    "label",
    "copiedLabel",
    "copyAriaLabel",
    "copiedAriaLabel",
    "copyErrorAriaLabel",
    "onCopied",
    "onCopyError",
    "variant",
    "size",
    "shape",
    "iconOnly",
    "tooltip",
    "copiedTooltip",
    "tooltipSide",
    "icon",
    "copiedIcon",
    "focusableWhenDisabled",
    "disabled",
    "class",
  );

  const isControlled = () => props.copied !== undefined;
  const isCopied = () => (isControlled() ? Boolean(props.copied) : internalCopied());

  const handleCopy = async () => {
    if (props.value === undefined) return;
    const text = resolveCopyText(props.value);
    clearErrorTimer();
    setCopyFailed(false);
    try {
      const ok = await copyTextToClipboard(text);
      if (disposed) return;
      if (!ok) {
        throw new Error("Clipboard copy unavailable");
      }
      if (!isControlled()) {
        clearTimer();
        setInternalCopied(true);
        const duration = props.timeout ?? 2000;
        if (duration > 0) {
          resetTimer = setTimeout(() => {
            setInternalCopied(false);
            resetTimer = undefined;
          }, duration);
        }
      }
      props.onCopied?.(text);
    } catch (error) {
      if (!disposed) {
        clearErrorTimer();
        setCopyFailed(true);
        const duration = props.timeout ?? 2000;
        if (duration > 0) {
          errorTimer = setTimeout(() => {
            setCopyFailed(false);
            errorTimer = undefined;
          }, duration);
        }
        props.onCopyError?.(error);
      }
    }
  };

  const handlePress = (event: MouseEvent) => {
    if (props.disabled) return;
    props.onClick?.(event);
    if (event.defaultPrevented || props.value === undefined) return;
    void handleCopy();
  };

  const hasVisibleLabel = () =>
    !props.iconOnly && (props.label !== undefined || props.copiedLabel !== undefined);

  const renderIcon = () => {
    const copied = isCopied();
    if (typeof props.icon === "function") return props.icon(copied);
    if (copied) return props.copiedIcon ?? <CheckIcon />;
    return props.icon ?? <CopyIcon />;
  };

  const idleTooltip = () =>
    typeof props.tooltip === "string"
      ? props.tooltip
      : props.tooltip === true
        ? (props.copyAriaLabel ??
          (typeof props.label === "string" ? props.label : "Copy to clipboard"))
        : undefined;

  const activeTooltip = () =>
    props.copiedTooltip ??
    props.copiedAriaLabel ??
    (typeof props.copiedLabel === "string" ? props.copiedLabel : "Copied");

  const renderButton = (tp?: Record<string, unknown>) => (
    <Button
      {...mergeTriggerProps(rest, tp ?? { onClick: handlePress })}
      type="button"
      variant={props.variant ?? "ghost"}
      size={props.size ?? "sm"}
      shape={props.shape}
      iconOnly={props.iconOnly}
      focusableWhenDisabled={props.focusableWhenDisabled}
      disabled={props.disabled}
      data-copied={isCopied() ? "true" : undefined}
      aria-label={
        isCopied()
          ? (props.copiedAriaLabel ?? (hasVisibleLabel() ? undefined : "Copied"))
          : (props.copyAriaLabel ?? (hasVisibleLabel() ? undefined : "Copy to clipboard"))
      }
      leadingIcon={
        <span class="st-copy-button-icon" data-copied={isCopied() ? "true" : undefined}>
          {renderIcon()}
        </span>
      }
      class={["st-copy-button", props.class]}
    >
      <Show when={hasVisibleLabel()}>
        <Show when={isCopied()} fallback={props.label}>
          {props.copiedLabel ?? "Copied"}
        </Show>
      </Show>
    </Button>
  );

  const showTooltip = () =>
    Boolean(idleTooltip()?.trim()) && !(props.disabled && !props.focusableWhenDisabled);

  return (
    <>
      <Show when={showTooltip()} fallback={renderButton()}>
        <HintTooltip
          closeOnPress={false}
          label={isCopied() ? activeTooltip() : idleTooltip()}
          side={props.tooltipSide}
          disabled={props.disabled}
          onPress={handlePress}
          render={(tp) => renderButton(tp)}
        />
      </Show>
      <span class="st-sr-only" role="status" aria-live="polite" aria-atomic="true">
        {isCopied() ? (props.copiedAriaLabel ?? "Copied") : ""}
      </span>
      <span class="st-sr-only" role="alert" aria-atomic="true">
        {copyFailed() ? (props.copyErrorAriaLabel ?? "Failed to copy") : ""}
      </span>
    </>
  );
}

export { copyTextToClipboard, resolveCopyText };
export {
  createCopyFlag,
  createCopyKey,
  createTransientTimer,
  type CopyFlagController,
  type CopyKeyController,
  type CreateCopyStateOptions,
  type TransientTimerController,
} from "./copyState";
