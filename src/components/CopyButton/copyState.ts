import { createSignal, onCleanup, type Accessor } from "solid-js";
import { copyTextToClipboard, resolveCopyText } from "./clipboard";

export interface TransientTimerController {
  schedule: (fn: () => void, ms: number) => void;
  clear: () => void;
}

/**
 * Manages a single timeout handle that automatically clears on owner disposal.
 */
export function createTransientTimer(): TransientTimerController {
  let timerId: ReturnType<typeof setTimeout> | undefined;

  function clear() {
    if (timerId !== undefined) {
      clearTimeout(timerId);
      timerId = undefined;
    }
  }

  function schedule(fn: () => void, ms: number) {
    clear();
    if (ms <= 0) return;
    timerId = setTimeout(() => {
      timerId = undefined;
      fn();
    }, ms);
  }

  onCleanup(clear);

  return { schedule, clear };
}

export interface CreateCopyStateOptions {
  /** Auto-reset delay in milliseconds. Set to `<= 0` to keep the copied state until `reset()`. */
  durationMs?: number;
  onCopied?: (text: string) => void;
  onCopyError?: (text: string) => void;
}

export interface CopyFlagController {
  copied: Accessor<boolean>;
  copy: (value: string | (() => string)) => Promise<boolean>;
  reset: () => void;
}

/**
 * Reactive boolean copy state with clipboard fallback, auto-reset, and disposal safety.
 */
export function createCopyFlag(options: CreateCopyStateOptions = {}): CopyFlagController {
  const durationMs = options.durationMs ?? 1600;
  const [copied, setCopied] = createSignal(false);
  const timer = createTransientTimer();
  let disposed = false;

  onCleanup(() => {
    disposed = true;
  });

  function reset() {
    timer.clear();
    setCopied(false);
  }

  async function copy(value: string | (() => string)): Promise<boolean> {
    const text = resolveCopyText(value);
    const ok = await copyTextToClipboard(text);
    if (disposed) return false;
    if (!ok) {
      options.onCopyError?.(text);
      return false;
    }
    setCopied(true);
    options.onCopied?.(text);
    if (durationMs > 0) {
      timer.schedule(() => {
        if (!disposed) {
          setCopied(false);
        }
      }, durationMs);
    } else {
      timer.clear();
    }
    return true;
  }

  return { copied, copy, reset };
}

export interface CopyKeyController<K extends string = string> {
  copiedKey: Accessor<K | null>;
  isCopied: (key: K) => boolean;
  copy: (key: K, value: string | (() => string)) => Promise<boolean>;
  reset: () => void;
}

/**
 * Keyed copy feedback state for lists/tables where only the most recently copied item stays active.
 */
export function createCopyKey<K extends string = string>(
  options: CreateCopyStateOptions = {},
): CopyKeyController<K> {
  const durationMs = options.durationMs ?? 1500;
  const [copiedKey, setCopiedKey] = createSignal<K | null>(null);
  const timer = createTransientTimer();
  let disposed = false;

  onCleanup(() => {
    disposed = true;
  });

  function reset() {
    timer.clear();
    setCopiedKey(null);
  }

  function isCopied(key: K): boolean {
    return copiedKey() === key;
  }

  async function copy(key: K, value: string | (() => string)): Promise<boolean> {
    const text = resolveCopyText(value);
    const ok = await copyTextToClipboard(text);
    if (disposed) return false;
    if (!ok) {
      options.onCopyError?.(text);
      return false;
    }
    setCopiedKey(() => key);
    options.onCopied?.(text);
    if (durationMs > 0) {
      timer.schedule(() => {
        if (!disposed) {
          setCopiedKey((prev) => (prev === key ? null : prev));
        }
      }, durationMs);
    } else {
      timer.clear();
    }
    return true;
  }

  return { copiedKey, isCopied, copy, reset };
}
