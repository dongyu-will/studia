import { confirm, type ConfirmOptions } from "@ui-sdk/solid/alert-dialog";
import { createSignal } from "solid-js";

export interface ConfirmDialogOptions extends ConfirmOptions {
  destructive?: boolean;
  confirmPhrase?: string;
  confirmPhrasePlaceholder?: string;
  confirmPhrasePrompt?: (phrase: string) => string;
}

export interface ConfirmDialogEntry {
  id: number;
  options: ConfirmDialogOptions;
  resolve: (confirmed: boolean) => void;
}

export interface ConfirmController {
  confirm: (options: ConfirmDialogOptions) => Promise<boolean>;
  active: () => ConfirmDialogEntry | null;
  resolve: (entry: ConfirmDialogEntry, confirmed: boolean) => void;
  registerHost: () => () => void;
}

/** Creates an isolated confirm queue controller supporting destructive styles and phrase confirmation. */
export function createConfirmController(
  defaults: Pick<ConfirmOptions, "confirmLabel" | "cancelLabel"> = {},
): ConfirmController {
  const [queue, setQueue] = createSignal<ConfirmDialogEntry[]>([]);
  let nextId = 1;
  let mountedHosts = 0;

  function registerHost(): () => void {
    mountedHosts += 1;
    let released = false;
    return () => {
      if (released) return;
      released = true;
      mountedHosts = Math.max(0, mountedHosts - 1);
      if (mountedHosts === 0) {
        let pending: ConfirmDialogEntry[] = [];
        setQueue((prev) => {
          pending = prev;
          return [];
        });
        for (const entry of pending) {
          entry.resolve(false);
        }
      }
    };
  }

  function active(): ConfirmDialogEntry | null {
    return queue()[0] ?? null;
  }

  function resolve(entry: ConfirmDialogEntry, confirmed: boolean): void {
    let removed = false;
    setQueue((prev) => {
      if (!prev.some((item) => item.id === entry.id)) return prev;
      removed = true;
      return prev.filter((item) => item.id !== entry.id);
    });
    if (removed) {
      entry.resolve(confirmed);
    }
  }

  async function runConfirm(options: ConfirmDialogOptions): Promise<boolean> {
    const merged: ConfirmDialogOptions = {
      ...(defaults.confirmLabel !== undefined ? { confirmLabel: defaults.confirmLabel } : {}),
      ...(defaults.cancelLabel !== undefined ? { cancelLabel: defaults.cancelLabel } : {}),
      ...options,
    };
    if (mountedHosts > 0) {
      return new Promise<boolean>((resolvePromise) => {
        const entry: ConfirmDialogEntry = {
          id: nextId++,
          options: merged,
          resolve: resolvePromise,
        };
        setQueue((prev) => [...prev, entry]);
      });
    }
    if (merged.confirmPhrase?.trim()) {
      return false;
    }
    return confirm({
      confirmLabel: "Confirm",
      cancelLabel: "Cancel",
      ...merged,
    });
  }

  return {
    confirm: runConfirm,
    active,
    resolve,
    registerHost,
  };
}

export const defaultConfirmController = createConfirmController();

export function confirmAction(options: ConfirmDialogOptions): Promise<boolean> {
  return defaultConfirmController.confirm(options);
}

export interface DismissGuardOpenChangeDetails {
  cancel?: () => void;
}

export interface DismissGuardOptions {
  isDirty: () => boolean;
  onDismiss: () => void;
  getConfirmOptions: () => ConfirmDialogOptions;
  confirmFn?: (options: ConfirmDialogOptions) => Promise<boolean>;
}

export interface DismissGuard {
  requestDismiss: () => Promise<boolean>;
  handleOpenChange: (
    next: boolean,
    details?: DismissGuardOpenChangeDetails,
    onOpen?: () => void,
  ) => void;
}

/**
 * Intercepts dialog or sheet close requests when unsaved edits exist.
 * Closes synchronously when clean and ignores duplicate triggers while confirmation is open.
 */
export function createDismissGuard(options: DismissGuardOptions): DismissGuard {
  let confirming = false;
  const runConfirm = options.confirmFn ?? confirmAction;

  async function requestDismiss(): Promise<boolean> {
    if (confirming) return false;
    if (!options.isDirty()) {
      options.onDismiss();
      return true;
    }
    confirming = true;
    try {
      const ok = await runConfirm({
        confirmLabel: "Discard and close",
        cancelLabel: "Keep editing",
        ...options.getConfirmOptions(),
      });
      if (!ok) return false;
      options.onDismiss();
      return true;
    } finally {
      confirming = false;
    }
  }

  function handleOpenChange(
    next: boolean,
    details?: DismissGuardOpenChangeDetails,
    onOpen?: () => void,
  ): void {
    if (next) {
      onOpen?.();
      return;
    }
    if (confirming || options.isDirty()) {
      details?.cancel?.();
    }
    void requestDismiss();
  }

  return { requestDismiss, handleOpenChange };
}
