import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, Errored, Loading, onSettled, Show } from "solid-js";
import { Button } from "../Button/Button";
import { ErrorBoundaryFallback } from "./ErrorBoundaryFallback";
import {
  formatOverlayErrorTitle as defaultFormatOverlayErrorTitle,
  handleOverlayBoundaryError,
  type OverlayBoundaryToastFeedback,
} from "./overlayBoundaryHelpers";

export interface OverlayBoundaryProps {
  children: JSX.Element;
  /** Localized overlay name used in toast and inline fallback messages. */
  label?: string;
  /** Optional fallback passed to Solid `<Loading>`. Defaults to null. */
  loadingFallback?: JSX.Element;
  /**
   * `"toast"` (default): dismisses the failed overlay via `onDismiss` and emits an error toast with optional retry.
   * `"inline"`: renders a compact `ErrorBoundaryFallback` inside the already-open dialog or sheet body.
   */
  mode?: "toast" | "inline";
  /** Resets the failed overlay's open state in toast mode, or closes the host shell in inline mode. */
  onDismiss?: () => void;
  /** Invoked after `reset()` when the user clicks Retry in the error toast. */
  onRetry?: () => void;
  /** Optional error observer invoked safely when the boundary catches an error. */
  onError?: (error: unknown) => void;
  /** Optional toast feedback adapter (compatible with `createToastFeedback()`). Defaults to `@ui-sdk/core/toast`. */
  feedback?: OverlayBoundaryToastFeedback;
  /** Custom title formatter for toast and inline error headings. */
  formatErrorTitle?: (label?: string) => string;
  /** Label for the retry action button. Defaults to `"Retry"`. */
  retryLabel?: string;
  /** Label for the close action button in inline mode. Defaults to `"Close"`. */
  closeLabel?: string;
  /** Optional custom icon slot forwarded to `ErrorBoundaryFallback`. */
  errorIcon?: JSX.Element;
  /** Optional custom retry icon slot forwarded to `ErrorBoundaryFallback`. */
  retryIcon?: JSX.Element;
  /**
   * Optional reactive open state for toast-mode overlays. When it transitions `false -> true`
   * after an error, the boundary resets automatically so re-opening recovers cleanly.
   */
  open?: boolean;
}

function OverlayErrorDismissBridge(props: {
  error: unknown;
  reset: () => void;
  label?: string;
  open?: boolean;
  onDismiss?: () => void;
  onRetry?: () => void;
  onError?: (error: unknown) => void;
  feedback?: OverlayBoundaryToastFeedback;
  formatErrorTitle?: (label?: string) => string;
  retryLabel?: string;
}) {
  onSettled(() =>
    handleOverlayBoundaryError({
      error: props.error,
      label: props.label,
      reset: props.reset,
      onDismiss: props.onDismiss,
      onRetry: props.onRetry,
      onError: props.onError,
      feedback: props.feedback,
      formatTitle: props.formatErrorTitle,
      retryLabel: props.retryLabel,
    }),
  );

  const isOpen = createMemo(() => Boolean(props.open));
  createEffect(
    () => isOpen(),
    (openNow, openPrev) => {
      if (openNow && openPrev === false) {
        props.reset();
      }
    },
  );

  return null;
}

/** Isolates lazy overlay failures with either toast-driven dismiss/retry or inline fallback recovery. */
export function OverlayBoundary(props: OverlayBoundaryProps) {
  const titleFormatter = () => props.formatErrorTitle ?? defaultFormatOverlayErrorTitle;

  return (
    <Errored
      fallback={(err, reset) => (
        <Show
          when={props.mode === "inline"}
          fallback={
            <OverlayErrorDismissBridge
              error={err()}
              reset={reset}
              label={props.label}
              open={props.open}
              onDismiss={props.onDismiss}
              onRetry={props.onRetry}
              onError={props.onError}
              feedback={props.feedback}
              formatErrorTitle={props.formatErrorTitle}
              retryLabel={props.retryLabel}
            />
          }
        >
          <ErrorBoundaryFallback
            error={err()}
            label={titleFormatter()(props.label)}
            retryLabel={props.retryLabel}
            icon={props.errorIcon}
            retryIcon={props.retryIcon}
            onReset={reset}
            secondaryAction={
              <Show when={props.onDismiss}>
                {(dismiss) => (
                  <Button
                    variant="ghost"
                    size="md"
                    lang={props.closeLabel === undefined ? "en" : undefined}
                    onClick={() => dismiss()()}
                  >
                    {props.closeLabel ?? "Close"}
                  </Button>
                )}
              </Show>
            }
          />
        </Show>
      )}
    >
      <Loading fallback={props.loadingFallback ?? null}>{props.children}</Loading>
    </Errored>
  );
}
