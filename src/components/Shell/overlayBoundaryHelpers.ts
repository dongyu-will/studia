import { toast } from "@ui-sdk/core/toast";

export interface OverlayBoundaryToastFeedback {
  notify: (title: string, opts?: { duration?: number; type?: "error" }) => string;
  notifyAction: (
    title: string,
    opts: {
      description?: string;
      actionLabel: string;
      onAction: () => void;
      duration?: number;
      type?: "error";
    },
  ) => string;
  dismissNotice: (id: string) => void;
}

export interface OverlayBoundaryErrorContext {
  error: unknown;
  label?: string;
  reset: () => void;
  onDismiss?: () => void;
  onRetry?: () => void;
  onError?: (error: unknown) => void;
  feedback?: OverlayBoundaryToastFeedback;
  formatTitle?: (label?: string) => string;
  retryLabel?: string;
  notifyFn?: OverlayBoundaryToastFeedback["notify"];
  notifyActionFn?: OverlayBoundaryToastFeedback["notifyAction"];
  dismissNoticeFn?: OverlayBoundaryToastFeedback["dismissNotice"];
}

export function formatOverlayErrorTitle(label?: string): string {
  return label ? `Failed to load ${label}` : "Failed to load overlay";
}

export function formatOverlayErrorDescription(error: unknown): string | undefined {
  if (error instanceof Error) {
    const msg = error.message.trim();
    return msg || error.name || undefined;
  }
  if (typeof error === "string") {
    const trimmed = error.trim();
    return trimmed || undefined;
  }
  return undefined;
}

function defaultNotify(title: string): string {
  return toast.error(title, { duration: 5000 });
}

function defaultNotifyAction(
  title: string,
  opts: {
    description?: string;
    actionLabel: string;
    onAction: () => void;
    duration?: number;
  },
): string {
  return toast.error(title, {
    duration: opts.duration ?? 10_000,
    description: opts.description,
    action: {
      label: opts.actionLabel,
      onAction: opts.onAction,
    },
  });
}

function defaultDismissNotice(id: string): void {
  toast.dismiss(id);
}

/**
 * Dismisses the failed overlay's open state and reports a non-blocking action toast
 * that resets the boundary and optionally re-opens the overlay on retry.
 * Returns a cleanup callback that dismisses the toast if the boundary recovers first.
 */
export function handleOverlayBoundaryError(ctx: OverlayBoundaryErrorContext): () => void {
  const sendNoticeToast = ctx.notifyFn ?? ctx.feedback?.notify ?? defaultNotify;
  const sendActionToast = ctx.notifyActionFn ?? ctx.feedback?.notifyAction ?? defaultNotifyAction;
  const dismissToast = ctx.dismissNoticeFn ?? ctx.feedback?.dismissNotice ?? defaultDismissNotice;
  const formatTitle = ctx.formatTitle ?? formatOverlayErrorTitle;

  try {
    ctx.onError?.(ctx.error);
  } catch {
    // Keep error reporting isolated so it cannot crash the host boundary.
  }

  try {
    ctx.onDismiss?.();
  } catch {
    // Never let a dismiss handler throw and bubble to the root error boundary.
  }

  let toastId: string | undefined;
  try {
    const title = formatTitle(ctx.label);
    const description = formatOverlayErrorDescription(ctx.error);
    if (ctx.onRetry) {
      toastId = sendActionToast(title, {
        description,
        actionLabel: ctx.retryLabel ?? "Retry",
        type: "error",
        onAction: () => {
          ctx.reset();
          ctx.onRetry?.();
        },
      });
    } else {
      const message = description ? `${title}: ${description}` : title;
      toastId = sendNoticeToast(message, { type: "error" });
    }
  } catch {
    // Ignore toast failures so the boundary stays isolated.
  }

  return () => {
    if (toastId) {
      try {
        dismissToast(toastId);
      } catch {
        // Ignore dismiss failures during cleanup.
      }
    }
  };
}
