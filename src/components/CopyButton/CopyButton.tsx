import type { JSX } from "@solidjs/web";
import { createSignal, onCleanup, omit, Show } from "solid-js";
import { Button, type ButtonShape, type ButtonSize, type ButtonVariant } from "../Button/Button";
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

export interface CopyButtonProps {
  value: string | (() => string);
  timeout?: number;
  label?: JSX.Element;
  copiedLabel?: JSX.Element;
  copyAriaLabel?: string;
  copiedAriaLabel?: string;
  onCopied?: (value: string) => void;
  onCopyError?: (error: unknown) => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  shape?: ButtonShape;
  disabled?: boolean;
  class?: string;
}

export function CopyButton(props: CopyButtonProps) {
  const [copied, setCopied] = createSignal(false);
  let resetTimer: ReturnType<typeof setTimeout> | undefined;
  let disposed = false;

  const clearTimer = () => {
    if (resetTimer !== undefined) {
      clearTimeout(resetTimer);
      resetTimer = undefined;
    }
  };

  onCleanup(() => {
    disposed = true;
    clearTimer();
  });

  const rest = omit(
    props,
    "value",
    "timeout",
    "label",
    "copiedLabel",
    "copyAriaLabel",
    "copiedAriaLabel",
    "onCopied",
    "onCopyError",
    "variant",
    "size",
    "class",
  );

  const handleCopy = async () => {
    const text = resolveCopyText(props.value);
    try {
      const ok = await copyTextToClipboard(text);
      if (disposed) return;
      if (!ok) {
        throw new Error("Clipboard copy unavailable");
      }
      clearTimer();
      setCopied(true);
      props.onCopied?.(text);
      const duration = props.timeout ?? 2000;
      if (duration > 0) {
        resetTimer = setTimeout(() => {
          setCopied(false);
          resetTimer = undefined;
        }, duration);
      }
    } catch (error) {
      if (!disposed) {
        props.onCopyError?.(error);
      }
    }
  };

  const hasLabel = () => props.label !== undefined || props.copiedLabel !== undefined;

  return (
    <Button
      {...rest}
      variant={props.variant ?? "ghost"}
      size={props.size ?? "sm"}
      data-copied={copied() ? "true" : undefined}
      aria-label={
        copied()
          ? (props.copiedAriaLabel ?? (hasLabel() ? undefined : "Copied"))
          : (props.copyAriaLabel ?? (hasLabel() ? undefined : "Copy to clipboard"))
      }
      leadingIcon={copied() ? <CheckIcon /> : <CopyIcon />}
      onClick={() => void handleCopy()}
      class={props.class ? `st-copy-button ${props.class}` : "st-copy-button"}
    >
      <Show when={hasLabel()}>
        <Show when={copied()} fallback={props.label}>
          {props.copiedLabel ?? "Copied"}
        </Show>
      </Show>
      <span class="st-sr-only" aria-live="polite">
        {copied() ? (props.copiedAriaLabel ?? "Copied") : ""}
      </span>
    </Button>
  );
}

export { copyTextToClipboard, resolveCopyText };
