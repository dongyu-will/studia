import { toast, type Toaster, type ToastOptions } from "@ui-sdk/core/toast";
import { createSignal, type Accessor } from "solid-js";

export type ToastFeedbackKind = "default" | "success" | "info" | "warning" | "error";

export type ToastFeedbackToaster = Pick<Toaster<string>, "dismiss"> & {
  (message: string, options?: ToastOptions<string>): string;
  success: (message: string, options?: ToastOptions<string>) => string;
  info: (message: string, options?: ToastOptions<string>) => string;
  warning: (message: string, options?: ToastOptions<string>) => string;
  error: (message: string, options?: ToastOptions<string>) => string;
};

interface UndoEntry {
  id: string;
  run: () => void;
}

export interface ToastFeedbackOptions {
  toaster?: ToastFeedbackToaster;
  undoLabel?: string;
}

export interface ToastFeedbackController {
  notify: (title: string, opts?: { duration?: number; type?: ToastFeedbackKind }) => string;
  notifyAction: (
    title: string,
    opts: {
      description?: string;
      actionLabel: string;
      appearance?: "glass";
      onAction: () => void;
      duration?: number;
      type?: ToastFeedbackKind;
    },
  ) => string;
  notifyUndo: (title: string, onUndo: () => void, duration?: number) => string;
  dismissNotice: (id: string) => void;
  hasPendingUndo: Accessor<boolean>;
  dismissPendingUndo: () => void;
  triggerLastUndo: () => boolean;
  invalidateAllUndoToasts: () => void;
  resetAccountNotices: () => void;
}

function dispatchTypedToast(
  toaster: ToastFeedbackToaster,
  type: ToastFeedbackKind,
  title: string,
  options: ToastOptions<string>,
): string {
  if (type === "success") return toaster.success(title, options);
  if (type === "info") return toaster.info(title, options);
  if (type === "warning") return toaster.warning(title, options);
  if (type === "error") return toaster.error(title, options);
  return toaster(title, options);
}

/** Creates an epoch-guarded notification and undo controller backed by `@ui-sdk/core/toast`. */
export function createToastFeedback(options: ToastFeedbackOptions = {}): ToastFeedbackController {
  const toaster = options.toaster ?? toast;
  const undoLabel = options.undoLabel ?? "撤销";

  let lastUndoEntry: UndoEntry | null = null;
  let accountEpoch = 0;
  let undoEpoch = 0;
  const activeUndoToastIds = new Set<string>();
  const [pendingUndo, setPendingUndo] = createSignal(false);

  function setLastUndoEntry(next: UndoEntry | null): void {
    lastUndoEntry = next;
    setPendingUndo(next !== null);
  }

  function invalidateAllUndoToasts(): void {
    undoEpoch += 1;
    setLastUndoEntry(null);
    for (const id of activeUndoToastIds) {
      toaster.dismiss(id);
    }
    activeUndoToastIds.clear();
  }

  function resetAccountNotices(): void {
    accountEpoch += 1;
    invalidateAllUndoToasts();
    toaster.dismiss();
  }

  function notify(title: string, opts?: { duration?: number; type?: ToastFeedbackKind }): string {
    const type = opts?.type ?? "default";
    return dispatchTypedToast(toaster, type, title, {
      duration: opts?.duration ?? (type === "error" || type === "warning" ? 5000 : 3200),
    });
  }

  function notifyAction(
    title: string,
    opts: {
      description?: string;
      actionLabel: string;
      appearance?: "glass";
      onAction: () => void;
      duration?: number;
      type?: ToastFeedbackKind;
    },
  ): string {
    const epoch = accountEpoch;
    return dispatchTypedToast(toaster, opts.type ?? "info", title, {
      duration: opts.duration ?? 10_000,
      description: opts.description,
      data: opts.appearance,
      action: {
        label: opts.actionLabel,
        onAction: () => {
          if (epoch === accountEpoch) opts.onAction();
        },
      },
    });
  }

  function dismissNotice(id: string): void {
    toaster.dismiss(id);
  }

  function notifyUndo(title: string, onUndo: () => void, duration = 5000): string {
    const epoch = accountEpoch;
    const capturedUndoEpoch = undoEpoch;
    let undone = false;
    let toastId = "";

    const runUndo = () => {
      if (undone || epoch !== accountEpoch || capturedUndoEpoch !== undoEpoch) return;
      undone = true;
      activeUndoToastIds.delete(toastId);
      if (lastUndoEntry?.id === toastId) {
        setLastUndoEntry(null);
      }
      onUndo();
    };

    toastId = toaster.success(title, {
      duration,
      action: {
        label: undoLabel,
        onAction: runUndo,
      },
      onDismiss: () => {
        activeUndoToastIds.delete(toastId);
        if (lastUndoEntry?.id === toastId) {
          setLastUndoEntry(null);
        }
      },
    });

    activeUndoToastIds.add(toastId);
    setLastUndoEntry({ id: toastId, run: runUndo });
    return toastId;
  }

  function dismissPendingUndo(): void {
    const entry = lastUndoEntry;
    if (!entry) return;
    setLastUndoEntry(null);
    toaster.dismiss(entry.id);
  }

  function triggerLastUndo(): boolean {
    const entry = lastUndoEntry;
    if (!entry) return false;
    setLastUndoEntry(null);
    entry.run();
    toaster.dismiss(entry.id);
    return true;
  }

  return {
    notify,
    notifyAction,
    notifyUndo,
    dismissNotice,
    hasPendingUndo: pendingUndo,
    dismissPendingUndo,
    triggerLastUndo,
    invalidateAllUndoToasts,
    resetAccountNotices,
  };
}
