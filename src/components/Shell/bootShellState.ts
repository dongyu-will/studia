import { createSignal, type Accessor } from "solid-js";

export type BootShellPhase = "grace" | "loading" | "stalled";

const DEFAULT_BOOT_GRACE_MS = 250;
const DEFAULT_BOOT_STALL_TIMEOUT_MS = 6000;

type TimerHandle = ReturnType<typeof setTimeout>;
type DurationInput = number | (() => number | undefined);

export interface BootShellControllerOptions {
  /** Fast-boot grace period before revealing the loading indicator. Defaults to 250 ms. */
  graceMs?: DurationInput;
  /** Threshold before escalating from loading to stalled fallback. Defaults to 6000 ms. */
  stallMs?: DurationInput;
  /** When false, timers wait until `start()` is invoked (avoids SSR timer leaks). Defaults to true. */
  autoStart?: boolean;
  onRetry?: () => void;
  onReload?: () => void;
  setTimer?: (fn: () => void, ms: number) => TimerHandle;
  clearTimer?: (handle: TimerHandle) => void;
}

export interface BootShellController {
  phase: Accessor<BootShellPhase>;
  start: () => void;
  retry: () => void;
  reload: () => void;
  dispose: () => void;
}

function resolveDuration(input: DurationInput | undefined, fallback: number): number {
  const value = typeof input === "function" ? input() : input;
  return value === undefined ? fallback : value;
}

/** Manages fast-boot grace, loading, and stalled recovery phases for startup screens. */
export function createBootShellController(
  options: BootShellControllerOptions = {},
): BootShellController {
  const setTimer =
    options.setTimer ??
    ((fn: () => void, ms: number) =>
      (typeof window !== "undefined"
        ? window.setTimeout(fn, ms)
        : setTimeout(fn, ms)) as TimerHandle);
  const clearTimer =
    options.clearTimer ??
    ((handle: TimerHandle) => {
      if (typeof window !== "undefined") window.clearTimeout(handle as unknown as number);
      else clearTimeout(handle);
    });

  const initialGraceMs = resolveDuration(options.graceMs, DEFAULT_BOOT_GRACE_MS);
  const [phase, setPhase] = createSignal<BootShellPhase>(initialGraceMs <= 0 ? "loading" : "grace");
  let graceTimer: TimerHandle | undefined;
  let stallTimer: TimerHandle | undefined;
  let started = false;
  let disposed = false;

  function clearTimers() {
    if (graceTimer !== undefined) {
      clearTimer(graceTimer);
      graceTimer = undefined;
    }
    if (stallTimer !== undefined) {
      clearTimer(stallTimer);
      stallTimer = undefined;
    }
  }

  function scheduleStallTimer() {
    const stallMs = resolveDuration(options.stallMs, DEFAULT_BOOT_STALL_TIMEOUT_MS);
    stallTimer = setTimer(() => {
      stallTimer = undefined;
      if (disposed) return;
      setPhase("stalled");
    }, stallMs);
  }

  function start() {
    if (started || disposed) return;
    started = true;
    const graceMs = resolveDuration(options.graceMs, DEFAULT_BOOT_GRACE_MS);
    if (graceMs > 0) {
      setPhase("grace");
      graceTimer = setTimer(() => {
        graceTimer = undefined;
        if (disposed) return;
        setPhase((current) => (current === "grace" ? "loading" : current));
      }, graceMs);
    } else {
      setPhase("loading");
    }
    scheduleStallTimer();
  }

  if (options.autoStart !== false) {
    start();
  }

  function retry() {
    if (disposed) return;
    started = true;
    clearTimers();
    setPhase("loading");
    scheduleStallTimer();
    options.onRetry?.();
  }

  function reload() {
    if (disposed) return;
    if (options.onReload) {
      options.onReload();
      return;
    }
    if (typeof window !== "undefined") {
      window.location.reload();
    }
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    clearTimers();
  }

  return {
    phase,
    start,
    retry,
    reload,
    dispose,
  };
}
